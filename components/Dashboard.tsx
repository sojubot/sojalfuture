
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, AreaChart, Area } from 'recharts';
import { AssessmentResult, MarketInsight, MapOpportunity, SkillGap } from '../types';
import { 
  getMarketInsights, speakReportSummary, createCareerChat, getNearbyOpportunities, 
  generateCareerVideo, extendCareerVideo, visualizeMilestone, connectLiveCoach,
  decodeAudioData, decode, encode, visualizeBrandLogo
} from '../services/geminiService';
import { GenerateContentResponse } from "@google/genai";
import { 
  TrendingUp, Map, Target, Briefcase, Award, Zap, BookOpen, 
  UserCheck, BarChart3, Clock, ChevronRight, CheckCircle2, Mic, MicOff, Camera, Wand2, PlusCircle,
  ShieldAlert, RefreshCcw, Sparkles, Megaphone, Users, Lightbulb, GraduationCap, Layout,
  Cpu, Rocket, Network, FileCode, Search, MessageCircle, Copy, Trophy, ShieldCheck, Globe, Activity, HeartPulse, GraduationCap as SchoolIcon, DollarSign, RotateCcw, Database
} from 'lucide-react';

interface Props { result: AssessmentResult; onLogout: () => void; }

export const Dashboard: React.FC<Props> = ({ result, onLogout }) => {
  const { profile, cognitive, personality, analysis } = result;
  const [activeTab, setActiveTab] = useState('overview');
  const [marketInsight, setMarketInsight] = useState<MarketInsight | null>(null);
  const [localOps, setLocalOps] = useState<MapOpportunity | null>(null);
  const [futureVideo, setFutureVideo] = useState<{uri: string, op: any} | null>(null);
  const [brandLogo, setBrandLogo] = useState<string | null>(null);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [extendingVideo, setExtendingVideo] = useState(false);
  const [milestoneImages, setMilestoneImages] = useState<Record<number, string>>({});
  
  // Live Coaching
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const liveSessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Chat
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const chatRef = useRef<any>(null);

  if (!analysis) return <div className="p-20 text-center animate-pulse text-indigo-400 font-heading">Constructing Neural Profile...</div>;

  useEffect(() => {
    fetchInsights(analysis.suggestedDomains[0].name);
    fetchLocalOps(analysis.suggestedDomains[0].name);
    chatRef.current = createCareerChat();
    handleGenerateBrandLogo();
    return () => stopLiveSession();
  }, [analysis]);

  const fetchLocalOps = async (domain: string) => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const ops = await getNearbyOpportunities(domain, pos.coords.latitude, pos.coords.longitude);
        setLocalOps(ops);
      } catch (e) { console.error(e); }
    });
  };

  const fetchInsights = async (domain: string) => {
    try {
      const insight = await getMarketInsights(domain);
      setMarketInsight(insight);
    } catch (e) { console.error(e); }
  };

  const handleGenerateBrandLogo = async () => {
    if (brandLogo) return;
    try {
      const img = await visualizeBrandLogo(analysis.personalBrand.brandVisualPrompt);
      setBrandLogo(img);
    } catch (e) { console.error(e); }
  };

  const handleGenerateVideo = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio && !(await aistudio.hasSelectedApiKey())) {
      await aistudio.openSelectKey();
    }
    setGeneratingVideo(true);
    try {
      const res = await generateCareerVideo(analysis.suggestedDomains[0].name);
      setFutureVideo(res);
    } catch (e: any) { 
      console.error(e);
      if (e.message?.includes("Requested entity was not found.") && aistudio) {
        await aistudio.openSelectKey();
      }
    } finally { setGeneratingVideo(false); }
  };

  const handleExtendVideo = async () => {
    if (!futureVideo) return;
    setExtendingVideo(true);
    try {
      const newUri = await extendCareerVideo(futureVideo.op, "scaling the impact and leading a global team");
      setFutureVideo({ ...futureVideo, uri: newUri });
    } catch (e) { console.error(e); } finally { setExtendingVideo(false); }
  };

  const handleVisualizeStep = async (idx: number, step: string) => {
    if (milestoneImages[idx]) return;
    try {
      const img = await visualizeMilestone(step);
      setMilestoneImages(prev => ({ ...prev, [idx]: img }));
    } catch (e) { console.error(e); }
  };

  const startLiveSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioCtx({ sampleRate: 24000 });
      const inputContext = new AudioCtx({ sampleRate: 16000 });
      
      const sessionPromise = connectLiveCoach(
        async (base64) => {
          if (!audioContextRef.current) return;
          const buffer = await decodeAudioData(decode(base64), audioContextRef.current, 24000, 1);
          const source = audioContextRef.current.createBufferSource();
          source.buffer = buffer;
          source.connect(audioContextRef.current.destination);
          nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextRef.current.currentTime);
          source.start(nextStartTimeRef.current);
          nextStartTimeRef.current += buffer.duration;
          audioSourcesRef.current.add(source);
        },
        (text) => setLiveTranscript(prev => prev + ' ' + text),
        () => {
          audioSourcesRef.current.forEach(s => s.stop());
          audioSourcesRef.current.clear();
          nextStartTimeRef.current = 0;
        }
      );

      liveSessionRef.current = await sessionPromise;
      setIsLiveActive(true);

      const source = inputContext.createMediaStreamSource(stream);
      const processor = inputContext.createScriptProcessor(4096, 1, 1);
      processor.onaudioprocess = (e) => {
        const input = e.inputBuffer.getChannelData(0);
        const int16 = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) int16[i] = input[i] * 32768;
        liveSessionRef.current?.sendRealtimeInput({ 
          media: { 
            data: encode(new Uint8Array(int16.buffer)), 
            mimeType: 'audio/pcm;rate=16000' 
          } 
        });
      };
      source.connect(processor);
      processor.connect(inputContext.destination);
    } catch (e) { alert('Mic access required.'); }
  };

  const stopLiveSession = () => {
    liveSessionRef.current?.close();
    liveSessionRef.current = null;
    setIsLiveActive(false);
    audioSourcesRef.current.forEach(s => s.stop());
    audioSourcesRef.current.clear();
  };

  const handleSendMessage = async () => {
    if (!currentInput.trim()) return;
    const msg = currentInput;
    setChatMessages(prev => [...prev, { role: 'user', text: msg }]);
    setCurrentInput('');
    setIsChatting(true);
    try {
      const response = await chatRef.current.sendMessageStream({ message: `Context: ${JSON.stringify(analysis)}. User: ${msg}` });
      let fullText = '';
      setChatMessages(prev => [...prev, { role: 'ai', text: '' }]);
      for await (const chunk of response) {
        const c = chunk as GenerateContentResponse;
        fullText += c.text;
        setChatMessages(prev => {
          const n = [...prev];
          n[n.length - 1].text = fullText;
          return n;
        });
      }
    } catch (e) { console.error(e); } finally { setIsChatting(false); }
  };

  // Fixed error: Operator '+' cannot be applied to types 'unknown' and 'unknown' by explicitly typing 'a' and 'b' as numbers.
  const totalCognitiveScore = (Object.values(cognitive) as number[]).reduce((a: number, b: number) => a + b, 0);

  return (
    <div className="min-h-screen bg-[#11102b] text-white">
      {/* Header matching screenshot */}
      <header className="flex items-center justify-between px-10 py-6 border-b border-white/5 bg-[#11102b]">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold font-heading">
            <span className="text-cyan-400">FutureFit</span>
            <span className="text-pink-500">.AI</span>
          </h1>
        </div>
        <div className="flex items-center gap-8 text-sm font-medium">
          <button className="flex items-center gap-2 text-white/80 hover:text-white transition-colors">
            Save to DB
          </button>
          <button onClick={onLogout} className="text-white/80 hover:text-white transition-colors">
            Restart
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto py-12 px-6 space-y-12">
        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
           <div className="flex gap-2 p-1.5 bg-slate-900/40 rounded-[2rem] border border-slate-800/50 backdrop-blur-xl">
            {['overview', 'brand', 'strategy', 'market', 'vision'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-10 py-3 rounded-[1.5rem] text-[11px] font-bold uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-indigo-600 text-white shadow-2xl scale-105' : 'text-slate-500 hover:text-slate-300'}`}>{tab}</button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-12">
              {/* Greeting */}
              <div className="text-center space-y-2">
                <h2 className="text-5xl font-bold font-heading">Hello, {profile.name}</h2>
                <p className="text-slate-400 text-lg">Here is your comprehensive potential analysis.</p>
              </div>

              {/* Main Metric Grid matching screenshot */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Cognitive Score Card */}
                <div className="bg-[#242345] p-10 rounded-[2rem] text-center flex flex-col items-center justify-center space-y-4 shadow-xl border border-white/5 min-h-[300px]">
                  <h3 className="text-lg font-semibold text-slate-300">Cognitive Score</h3>
                  <div className="text-7xl font-bold text-cyan-400 font-heading">
                    {totalCognitiveScore}
                  </div>
                  <p className="text-slate-500 text-sm">Logic & Problem Solving</p>
                </div>

                {/* Personality Type Card */}
                <div className="bg-[#242345] p-10 rounded-[2rem] text-center flex flex-col items-center justify-center space-y-4 shadow-xl border border-white/5 min-h-[300px]">
                  <h3 className="text-lg font-semibold text-slate-300">Personality Type</h3>
                  <div className="text-4xl font-bold text-pink-500 font-heading">
                    {analysis.personalBrand.brandArchetype || "Deep Thinker"}
                  </div>
                  <p className="text-slate-500 text-sm">Dominant Trait</p>
                </div>

                {/* Growth Potential Card */}
                <div className="bg-[#242345] p-10 rounded-[2rem] text-center flex flex-col items-center justify-center space-y-4 shadow-xl border border-white/5 min-h-[300px]">
                  <h3 className="text-lg font-semibold text-slate-300">Growth Potential</h3>
                  <div className="text-7xl font-bold text-emerald-400 font-heading">
                    {analysis.growthPotential}%
                  </div>
                  <p className="text-slate-500 text-sm">Based on learning speed</p>
                </div>
              </div>

              {/* Lower Section matching screenshot */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Section: Alignment */}
                <div className="lg:col-span-2 bg-[#242345] p-10 rounded-[2rem] shadow-xl border border-white/5 min-h-[400px]">
                  <h3 className="text-xl font-bold mb-8">Skill vs Interest Alignment</h3>
                  <div className="space-y-8">
                    {analysis.skillGap.slice(0, 3).map((s, i) => (
                      <div key={i} className="space-y-3">
                        <div className="flex justify-between items-center text-sm font-medium">
                          <span className="text-slate-200">{s.skill}</span>
                          <span className="text-cyan-400">{Math.round((s.current/s.required)*100)}% Match</span>
                        </div>
                        <div className="w-full h-2 bg-[#11102b] rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }} 
                            animate={{ width: `${(s.current/s.required)*100}%` }} 
                            className="h-full bg-cyan-400"
                          />
                        </div>
                      </div>
                    ))}
                    <div className="pt-8 grid grid-cols-2 gap-4">
                       <div className="p-4 bg-[#11102b] rounded-2xl border border-white/5">
                          <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Automation Risk</p>
                          <p className="text-xl font-bold text-red-400">{analysis.automationRisk}%</p>
                       </div>
                       <div className="p-4 bg-[#11102b] rounded-2xl border border-white/5">
                          <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">EQ Index</p>
                          <p className="text-xl font-bold text-pink-400">{analysis.eqScore}</p>
                       </div>
                    </div>
                  </div>
                </div>

                {/* Right Section: Careers */}
                <div className="bg-[#242345] p-10 rounded-[2rem] shadow-xl border border-white/5 min-h-[400px]">
                  <div className="flex items-center gap-3 mb-2 text-white">
                    <Briefcase size={24} />
                    <h3 className="text-xl font-bold">Recommended Careers</h3>
                  </div>
                  <p className="text-slate-400 text-sm mb-8">Based on your unique profile mix.</p>
                  
                  <div className="space-y-4">
                    {analysis.suggestedDomains.slice(0, 4).map((domain, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-[#11102b] rounded-2xl border border-white/5 hover:border-cyan-400 transition-all cursor-pointer group">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">{domain.name}</span>
                          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">${domain.avgSalary.toLocaleString()}</span>
                        </div>
                        <ChevronRight className="text-slate-600 group-hover:text-cyan-400 transition-colors" size={20} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Additional Tabs maintained from previous version */}
          {activeTab === 'brand' && (
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
               <div className="bg-[#242345] p-12 rounded-[4rem] border-t-8 border-t-purple-600 shadow-2xl">
                 <h3 className="text-2xl font-heading font-bold mb-10 flex items-center gap-4 text-white"><Megaphone size={28} className="text-purple-400" /> AI Identity Studio</h3>
                 <div className="space-y-8">
                   {brandLogo && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="aspect-square w-48 mx-auto rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 ring-1 ring-purple-500/50">
                         <img src={brandLogo} className="w-full h-full object-cover" alt="Brand Logo" />
                      </motion.div>
                   )}
                   <div className="p-8 bg-[#11102b] rounded-3xl border border-white/5 group hover:border-purple-500/30 transition-all">
                     <p className="text-[11px] font-bold text-purple-400 uppercase tracking-[0.3em] mb-4">Elite Headline</p>
                     <p className="text-xl font-heading font-bold text-slate-200 italic leading-relaxed">"{analysis.personalBrand.headline}"</p>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="p-6 bg-slate-800/40 rounded-3xl border border-slate-700 text-center">
                        <p className="text-[9px] uppercase font-bold text-slate-500 mb-2">Archetype</p>
                        <p className="text-lg font-heading font-bold text-purple-400">{analysis.personalBrand.brandArchetype}</p>
                      </div>
                      <div className="p-6 bg-slate-800/40 rounded-3xl border border-slate-700 text-center">
                        <p className="text-[9px] uppercase font-bold text-slate-500 mb-2">Tone Profile</p>
                        <div className="flex flex-wrap gap-1 justify-center">
                          {analysis.personalBrand.toneOfVoice.map(t => <span key={t} className="px-2 py-0.5 bg-slate-900 rounded-md text-[9px] text-slate-400 font-bold">{t}</span>)}
                        </div>
                      </div>
                   </div>
                 </div>
              </div>
              <div className="space-y-10">
                <div className="bg-[#242345] p-10 rounded-[3rem] border-l-4 border-l-indigo-600 shadow-xl">
                  <h3 className="text-xl font-heading font-bold mb-8 flex items-center gap-3 text-white"><FileCode size={24} className="text-indigo-400" /> Future Resume Preview</h3>
                  <div className="space-y-6">
                     <div className="border-b border-white/5 pb-4">
                        <p className="text-xl font-heading font-bold text-white">{analysis.futureResumePreview.targetTitle}</p>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">Projection Horizon 2028</p>
                     </div>
                     <div className="space-y-3">
                        {analysis.futureResumePreview.keyAchievements.map((a, i) => (
                          <div key={i} className="flex gap-4 items-start">
                             <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                             <p className="text-xs text-slate-300 leading-relaxed">{a}</p>
                          </div>
                        ))}
                     </div>
                  </div>
                </div>
                <div className="bg-[#242345] p-10 rounded-[3rem] border-l-4 border-l-orange-500 shadow-xl">
                  <h3 className="text-xl font-heading font-bold mb-6 flex items-center gap-3 text-white"><Users size={24} className="text-orange-400" /> High-Signal Mentors</h3>
                  <div className="grid gap-3">
                    {analysis.mentorshipPersonas.map((persona, i) => (
                      <div key={i} className="p-4 bg-[#11102b] border border-white/5 rounded-2xl flex items-center gap-4 group hover:border-orange-500 transition-all">
                        <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400 font-bold text-xs">{i+1}</div>
                        <span className="text-xs font-bold text-slate-300">{persona}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'strategy' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
               <div className="bg-[#242345] p-12 rounded-[4rem] border-l-[12px] border-l-indigo-600 shadow-2xl">
                  <h3 className="text-3xl font-heading font-bold mb-10 flex items-center gap-4 text-white"><Target size={32} className="text-indigo-400" /> Master Career Roadmap</h3>
                  <div className="space-y-8">
                     {analysis.roadmap.map((r, i) => (
                       <div key={i} className="p-8 bg-[#11102b] rounded-[2.5rem] border border-white/5 hover:border-indigo-500 transition-all">
                          <div className="flex justify-between items-start">
                             <div className="flex gap-6 items-start">
                                <span className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-400 flex items-center justify-center font-bold text-xl border border-indigo-500/20">{i+1}</span>
                                <div>
                                   <p className="text-xl font-heading font-bold text-slate-200">{r.step}</p>
                                   <span className={`text-[10px] font-bold uppercase tracking-widest ${r.difficulty === 'Hard' ? 'text-red-500' : 'text-emerald-500'}`}>{r.difficulty} Project</span>
                                </div>
                             </div>
                             <button onClick={() => handleVisualizeStep(i, r.step)} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-bold hover:bg-indigo-500 transition-all flex items-center gap-3">
                                <Wand2 size={16} /> {milestoneImages[i] ? 'Remaster' : 'Visualize'}
                             </button>
                          </div>
                          {milestoneImages[i] && (
                             <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 aspect-video rounded-[2rem] overflow-hidden border-2 border-slate-800 shadow-2xl">
                               <img src={milestoneImages[i]} className="w-full h-full object-cover" alt="Milestone" />
                             </motion.div>
                          )}
                          <div className="flex flex-wrap gap-2 mt-4">
                             {r.resources.map(res => <span key={res} className="px-3 py-1 bg-[#242345] rounded-lg text-[9px] text-slate-400 font-bold border border-white/5">🔗 {res}</span>)}
                          </div>
                       </div>
                     ))}
                  </div>
               </div>
               <div className="space-y-10">
                  <div className="bg-[#242345] p-10 rounded-[3rem] border-l-4 border-l-blue-600 shadow-xl">
                     <h3 className="text-2xl font-heading font-bold mb-6 flex items-center gap-3 text-white"><SchoolIcon size={28} className="text-blue-400" /> AI-Curated Learning Path</h3>
                     <div className="space-y-4">
                        {analysis.learningPathLinks.map((path, i) => (
                          <a key={i} href={path.url} target="_blank" className="block p-5 bg-[#11102b] border border-white/5 rounded-3xl group hover:border-blue-500 transition-all">
                             <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">{path.provider}</p>
                             <p className="text-sm font-bold text-slate-200 group-hover:text-white">{path.title}</p>
                          </a>
                        ))}
                     </div>
                  </div>
                  <div className="bg-[#242345] p-10 rounded-[3rem] border-l-4 border-l-emerald-600 shadow-xl">
                     <h3 className="text-2xl font-heading font-bold mb-6 flex items-center gap-3 text-white"><DollarSign size={28} className="text-emerald-500" /> Negotiation Strategy</h3>
                     <div className="space-y-4">
                        {analysis.salaryNegotiationScripts.map((script, i) => (
                          <div key={i} className="p-5 bg-slate-800/40 rounded-2xl border border-slate-700">
                             <p className="text-[11px] text-slate-300 leading-relaxed italic">"{script}"</p>
                          </div>
                        ))}
                     </div>
                  </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'market' && (
            <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="bg-[#242345] p-12 rounded-[4rem] border-l-[10px] border-l-emerald-600 shadow-2xl">
                 <h3 className="text-2xl font-heading font-bold mb-8 flex items-center gap-4 text-white"><Search size={32} className="text-emerald-500" /> Market Intelligence</h3>
                 <p className="text-sm text-slate-300 leading-relaxed mb-12 italic border-l-4 border-indigo-500/30 pl-6">"{marketInsight?.text}"</p>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {marketInsight?.links.map((l, i) => (
                      <a key={i} href={l.uri} target="_blank" className="p-8 bg-[#11102b] border border-white/5 rounded-[2rem] hover:border-indigo-500 transition-all shadow-xl">
                         <div className="text-[10px] font-bold text-indigo-400 mb-2 uppercase tracking-widest">Signal Source {i+1}</div>
                         <div className="text-sm font-bold text-slate-200 line-clamp-2">{l.title}</div>
                      </a>
                    ))}
                 </div>
              </div>
              <div className="bg-[#242345] p-12 rounded-[4rem] border-l-[10px] border-l-blue-600 shadow-2xl">
                 <h3 className="text-2xl font-heading font-bold mb-8 flex items-center gap-4 text-white"><Globe size={32} className="text-blue-500" /> Global Talent Hubs</h3>
                 <div className="grid gap-4">
                    {analysis.globalTalentHubs.map((hub, i) => (
                      <div key={i} className="p-6 bg-[#11102b] rounded-[2rem] border border-white/5 flex justify-between items-center shadow-xl">
                         <span className="text-sm font-bold text-slate-200">{hub}</span>
                         <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-[9px] font-bold uppercase tracking-widest">Strategic Hub</span>
                      </div>
                    ))}
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'vision' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto w-full space-y-12">
              <div className="bg-[#242345] p-16 rounded-[5rem] border-t-[12px] border-t-indigo-600 shadow-4xl relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-16 opacity-[0.03]"><Sparkles size={240} /></div>
                 <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-10">
                    <div className="space-y-4">
                       <h3 className="text-4xl font-heading font-bold tracking-tight text-white">Career Cinematic Vision</h3>
                       <p className="text-base text-slate-400 max-w-2xl leading-relaxed">Synthesizing a dynamic visual preview of your projected status in the landscape.</p>
                    </div>
                    {futureVideo && (
                      <button onClick={handleExtendVideo} disabled={extendingVideo} className="px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2rem] font-bold text-xs flex items-center gap-4 shadow-2xl transition-all">
                        {extendingVideo ? <PlusCircle size={20} className="animate-spin" /> : <PlusCircle size={20} />}
                        Extend Story (+7s)
                      </button>
                    )}
                 </div>
                 <div className="aspect-video bg-[#11102b] rounded-[3.5rem] border-2 border-white/5 overflow-hidden relative group shadow-5xl">
                   {futureVideo ? (
                     <video src={futureVideo.uri} controls autoPlay className="w-full h-full object-cover" />
                   ) : (
                     <div className="h-full flex flex-col items-center justify-center text-center p-20">
                       <div className="w-32 h-32 bg-indigo-600/10 rounded-[2.5rem] flex items-center justify-center mb-10"><Rocket size={56} className="text-indigo-500" /></div>
                       <button onClick={handleGenerateVideo} disabled={generatingVideo} className={`px-16 py-6 rounded-[2.5rem] font-bold text-lg transition-all shadow-3xl ${generatingVideo ? 'bg-slate-800 text-slate-600' : 'btn-primary text-white scale-110 hover:scale-115 active:scale-95'}`}>
                          {generatingVideo ? '📽️ Rendering Reality...' : '🎬 Construct Full Vision'}
                       </button>
                       <p className="text-[11px] text-slate-600 mt-10 uppercase font-bold tracking-[0.5em]">Veo 3.1 Neural Engine</p>
                     </div>
                   )}
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Live Coach Sidebar if Active */}
        {isLiveActive && (
          <div className="fixed bottom-10 right-10 w-80 bg-[#242345] rounded-[2rem] border border-cyan-400 shadow-2xl p-6 space-y-4 z-[100] ring-4 ring-cyan-400/10">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-sm font-bold text-cyan-400">Live AI Coach</h4>
              <button onClick={stopLiveSession} className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-all">
                <MicOff size={16} />
              </button>
            </div>
            <div className="flex gap-1 h-12 items-center justify-center">
               {[1,2,3,4,5,6].map(i => <motion.div key={i} animate={{ height: [10, 30, 10] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }} className="w-1 bg-cyan-400 rounded-full" />)}
            </div>
            <p className="text-[11px] text-slate-400 italic text-center line-clamp-3">"{liveTranscript || 'Listening to your career vision...'}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, val, color, unit = "" }: { icon: any, label: string, val: number, color: string, unit?: string }) => (
  <div className="bg-[#242345] p-6 rounded-[2rem] border border-white/5 hover:border-indigo-500/40 transition-all group flex flex-col items-center justify-center">
    <div className="flex items-center gap-3 text-slate-500 mb-3 group-hover:text-indigo-400 transition-colors">{icon} <span className="text-[10px] uppercase font-bold tracking-widest">{label}</span></div>
    <div className={`text-3xl font-bold font-heading ${color}`}>{val}{unit}</div>
  </div>
);
