
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserProfile, AssessmentResult, EducationLevel } from './types';
import { INTEREST_OPTIONS, SKILL_OPTIONS, COGNITIVE_QUESTIONS, PERSONALITY_QUESTIONS } from './constants';
import { AssessmentStep } from './components/AssessmentStep';
import { Dashboard } from './components/Dashboard';
import { calculateInitialScores } from './utils/scoring';
import { getDeepAnalysis } from './services/geminiService';
import { dbService } from './services/dbService';
import { LogIn, UserPlus, Sparkles, Brain, Briefcase, Globe, FileText, Camera, Upload, GraduationCap, Mail, Lock, User } from 'lucide-react';

type Step = 'welcome' | 'login' | 'signup' | 'profile' | 'multimodal' | 'cognitive' | 'personality' | 'analyzing' | 'result';

const App: React.FC = () => {
  const [step, setStep] = useState<Step>('welcome');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    password: '',
    age: 22,
    education: 'Bachelor',
    sscScore: '',
    hscScore: '',
    currentSkills: [],
    interests: [],
    dailyHabits: { sleep: 7, focus: 5, learning: 1 }
  });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finalResult, setFinalResult] = useState<AssessmentResult | null>(null);

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (dbService.findUser(profile.email)) {
      alert("Email already exists. Please login.");
      setStep('login');
      return;
    }
    const saved = dbService.saveUser(profile);
    setCurrentUser(saved);
    setStep('profile');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = dbService.findUser(profile.email);
    if (user && user.password === profile.password) {
      setCurrentUser(user);
      const existing = dbService.getResult(user.id!);
      if (existing) {
        setFinalResult(existing);
        setStep('result');
      } else {
        setStep('profile');
      }
    } else {
      alert("Invalid credentials.");
    }
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('multimodal');
  };

  const handleMultimodalComplete = () => setStep('cognitive');

  const handleCognitiveComplete = (cogAnswers: Record<string, number>) => {
    setAnswers(prev => ({ ...prev, ...cogAnswers }));
    setStep('personality');
  };

  const handlePersonalityComplete = async (persAnswers: Record<string, number>) => {
    const allAnswers = { ...answers, ...persAnswers };
    setAnswers(allAnswers);
    setStep('analyzing');

    try {
      const { cognitive, personality } = calculateInitialScores(allAnswers, [...COGNITIVE_QUESTIONS, ...PERSONALITY_QUESTIONS]);
      const initialResult: AssessmentResult = { profile: currentUser!, cognitive, personality };
      const analysis = await getDeepAnalysis(initialResult);
      const fullResult = { ...initialResult, analysis };
      setFinalResult(fullResult);
      dbService.saveResult(currentUser!.id!, fullResult);
      setStep('result');
    } catch (e) {
      console.error(e);
      alert("Deep analysis timed out. Using fallback.");
      setStep('welcome');
    }
  };

  const toggleList = (list: string[], item: string) => 
    list.includes(item) ? list.filter(i => i !== item) : [...list, item];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans">
      <nav className="fixed top-0 w-full z-50 glass border-b border-slate-800/50">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setStep('welcome')}>
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center font-bold">FF</div>
            <span className="font-heading font-bold text-xl tracking-tight">FutureFit<span className="text-indigo-400">Goal</span></span>
          </div>
          <div className="flex items-center gap-4">
            {step === 'welcome' && (
              <button onClick={() => setStep('login')} className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-all">Login</button>
            )}
            {(step === 'welcome' || step === 'login') && (
              <button onClick={() => setStep('signup')} className="px-5 py-2 bg-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-lg">Join Labs</button>
            )}
          </div>
        </div>
      </nav>

      <main className="relative pt-20">
        <AnimatePresence mode="wait">
          {step === 'welcome' && (
            <motion.div key="welcome" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto px-6 py-20 text-center">
              <h1 className="text-6xl md:text-8xl font-heading font-bold mb-8 leading-[1.1]">Your Potential, <br /><span className="gradient-text">Fully Decoded.</span></h1>
              <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto italic">Identifying hidden abilities through 20-point cognitive mapping and AI multi-dimensional visioning.</p>
              <button onClick={() => setStep('signup')} className="btn-primary px-12 py-5 rounded-full font-bold text-lg shadow-2xl flex items-center gap-3 mx-auto">Start Analysis</button>
            </motion.div>
          )}

          {step === 'signup' && (
            <motion.div key="signup" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto px-6 py-12">
              <div className="glass-card p-10 rounded-[2rem] border border-slate-800 shadow-2xl">
                <h2 className="text-3xl font-heading font-bold mb-8">Create Profile</h2>
                <form onSubmit={handleSignup} className="space-y-4">
                  <FormInput label="Full Name" icon={<User size={16}/>} value={profile.name} onChange={v => setProfile({...profile, name: v})} placeholder="Enter name" />
                  <FormInput label="Email" icon={<Mail size={16}/>} type="email" value={profile.email} onChange={v => setProfile({...profile, email: v})} placeholder="name@company.com" />
                  <FormInput label="Password" icon={<Lock size={16}/>} type="password" value={profile.password!} onChange={v => setProfile({...profile, password: v})} placeholder="••••••••" />
                  <button type="submit" className="w-full btn-primary py-4 rounded-xl font-bold mt-6">Continue Registration</button>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'login' && (
            <motion.div key="login" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto px-6 py-12">
              <div className="glass-card p-10 rounded-[2rem] border border-slate-800 shadow-2xl">
                <h2 className="text-3xl font-heading font-bold mb-8 text-indigo-400">Welcome Back</h2>
                <form onSubmit={handleLogin} className="space-y-4">
                  <FormInput label="Email" icon={<Mail size={16}/>} type="email" value={profile.email} onChange={v => setProfile({...profile, email: v})} />
                  <FormInput label="Password" icon={<Lock size={16}/>} type="password" value={profile.password!} onChange={v => setProfile({...profile, password: v})} />
                  <button type="submit" className="w-full btn-primary py-4 rounded-xl font-bold mt-6">Secure Login</button>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'profile' && (
            <motion.div key="profile" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-3xl mx-auto px-6 py-12">
              <div className="glass-card p-10 rounded-[2.5rem] shadow-2xl border-l-4 border-l-indigo-500">
                <h2 className="text-3xl font-heading font-bold mb-8 text-indigo-400">Academic & Skill Calibration</h2>
                <form onSubmit={handleProfileSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput label="Age" type="number" value={profile.age.toString()} onChange={v => setProfile({...profile, age: parseInt(v)})} />
                    <FormInput label="Current Education" value={profile.education} onChange={v => setProfile({...profile, education: v as EducationLevel})} isSelect options={['SSC', 'HSC', 'Bachelor', 'Master', 'PhD']} />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput label="SSC Result (%)" value={profile.sscScore!} onChange={v => setProfile({...profile, sscScore: v})} placeholder="e.g. 85%" />
                    <FormInput label="HSC Result (%)" value={profile.hscScore!} onChange={v => setProfile({...profile, hscScore: v})} placeholder="e.g. 90%" />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Core Skills</label>
                    <div className="flex flex-wrap gap-2">
                      {SKILL_OPTIONS.map(skill => (
                        <button key={skill} type="button" onClick={() => setProfile({...profile, currentSkills: toggleList(profile.currentSkills, skill)})} className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all ${profile.currentSkills.includes(skill) ? 'bg-indigo-600 border-indigo-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>{skill}</button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Industry Interests</label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_OPTIONS.map(interest => (
                        <button key={interest} type="button" onClick={() => setProfile({...profile, interests: toggleList(profile.interests, interest)})} className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all ${profile.interests.includes(interest) ? 'bg-purple-600 border-purple-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>{interest}</button>
                      ))}
                    </div>
                  </div>
                  <button type="submit" className="w-full btn-primary py-5 rounded-2xl font-bold mt-8 shadow-2xl">Confirm Academic Profile</button>
                </form>
              </div>
            </motion.div>
          )}

          {step === 'multimodal' && (
            <motion.div key="multimodal" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto px-6 py-12">
              <div className="glass-card p-10 rounded-[2.5rem] shadow-2xl border-l-4 border-l-emerald-500">
                <h2 className="text-3xl font-heading font-bold mb-8">AI Workspace Audit</h2>
                <p className="text-sm text-slate-400 mb-10">Optionally capture your environment for productivity mapping.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                   <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col items-center text-center">
                     <Camera size={40} className="text-emerald-400 mb-4" />
                     <h3 className="text-xs font-bold uppercase mb-2">Workspace Scan</h3>
                     <label className="cursor-pointer px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-bold border border-slate-700 mt-4">Take Snap</label>
                   </div>
                   <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col items-center text-center">
                     <FileText size={40} className="text-indigo-400 mb-4" />
                     <h3 className="text-xs font-bold uppercase mb-2">CV Intelligence</h3>
                     <label className="cursor-pointer px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-bold border border-slate-700 mt-4">Upload Resume</label>
                   </div>
                </div>
                <button onClick={handleMultimodalComplete} className="w-full btn-primary py-5 rounded-2xl font-bold shadow-xl">Begin 20-Point Neural Test</button>
              </div>
            </motion.div>
          )}

          {step === 'cognitive' && <AssessmentStep title="Cognitive Core" description="Mapping logic, math, and pattern recognition (10 Questions)." questions={COGNITIVE_QUESTIONS} onComplete={handleCognitiveComplete} />}
          {step === 'personality' && <AssessmentStep title="Personality DNA" description="Calibrating leadership, EQ, and risk traits (10 Questions)." questions={PERSONALITY_QUESTIONS} onComplete={handlePersonalityComplete} />}

          {step === 'analyzing' && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto py-32 text-center">
              <div className="relative w-24 h-24 mx-auto mb-12">
                <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h2 className="text-4xl font-heading font-bold mb-4 text-indigo-400">Decoding Human Potential...</h2>
              <p className="text-slate-500 text-xs tracking-widest uppercase">Calculating Multi-Dimensional Growth Vectors</p>
            </motion.div>
          )}

          {step === 'result' && finalResult && <Dashboard result={finalResult} onLogout={() => { setCurrentUser(null); setStep('welcome'); }} />}
        </AnimatePresence>
      </main>
    </div>
  );
};

const FormInput = ({ label, value, onChange, type = "text", placeholder = "", icon, isSelect = false, options = [] }: any) => (
  <div className="space-y-1 text-left">
    <label className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">{icon} {label}</label>
    {isSelect ? (
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-indigo-500">
        {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
      </select>
    ) : (
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 outline-none" />
    )}
  </div>
);

export default App;
