
import { GoogleGenAI, Type, Modality, LiveServerMessage } from "@google/genai";
import { AssessmentResult, PotentialAnalysis, MarketInsight, MapOpportunity } from "../types";

// Manual base64 encoding as per guidelines
export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) { binary += String.fromCharCode(bytes[i]); }
  return btoa(binary);
}

// Manual base64 decoding as per guidelines
export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); }
  return bytes;
}

// Manual raw PCM audio decoding as per Live API rules
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) { channelData[i] = dataInt16[i * numChannels + channel] / 32768.0; }
  }
  return buffer;
}

// Helper to initialize AI client with fresh instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getDeepAnalysis = async (data: AssessmentResult): Promise<PotentialAnalysis> => {
  const ai = getAI();
  
  const parts: any[] = [
    { text: `Perform an exhaustive Master-Level FutureFit Potential Analysis for ${data.profile.name}. 
    
    Data Context:
    - Profile: ${JSON.stringify(data.profile)}
    - Cognitive Metrics: ${JSON.stringify(data.cognitive)}
    - Personality DNA: ${JSON.stringify(data.personality)}
    
    REQUIRED: Generate a massive JSON payload. Use the thinking process to evaluate skill gaps, automation risks, and 10+ specialized growth features. 
    
    You MUST include these 10+ ADVANCED AI FEATURES:
    1. Skill Acquisition Strategy (how to learn the missing pieces).
    2. Daily Routine Optimizer (an hourly schedule for peak performance).
    3. AI-Proofing Strategy (specific ways to prevent automation of their role).
    4. Global Talent Hubs (beyond their location).
    5. Burnout Risk Index (based on their habits).
    6. Mentorship Personas (who they should look for).
    7. Curated Learning Links (specific online providers).
    8. Salary Negotiation Scripts.
    9. Role-Play Scenarios for their Live AI Coach.
    10. Portfolio Project Ideas.
    11. 2026+ Industry Trend Predictions.
    12. Personal Brand Visual Prompt for AI image generation.` }
  ];

  if (data.profile.workspaceImage) {
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg',
        data: data.profile.workspaceImage.split(',')[1]
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: { parts },
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          strengthScore: { type: Type.NUMBER },
          weaknessScore: { type: Type.NUMBER },
          growthPotential: { type: Type.NUMBER },
          learningSpeedIndex: { type: Type.NUMBER },
          eqScore: { type: Type.NUMBER },
          automationRisk: { type: Type.NUMBER },
          cultureFit: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedDomains: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                relevance: { type: Type.NUMBER },
                description: { type: Type.STRING },
                avgSalary: { type: Type.NUMBER },
                marketDemand: { type: Type.STRING },
                topCompanies: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                resources: { type: Type.ARRAY, items: { type: Type.STRING } },
                milestoneAward: { type: Type.STRING }
              }
            }
          },
          hiddenTalents: { type: Type.ARRAY, items: { type: Type.STRING } },
          skillGap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { 
                skill: { type: Type.STRING }, 
                current: { type: Type.NUMBER }, 
                required: { type: Type.NUMBER },
                timeToLearn: { type: Type.STRING },
                marketPremium: { type: Type.STRING },
                acquisitionStrategy: { type: Type.STRING }
              }
            }
          },
          habitFeedback: { type: Type.STRING },
          personalBrand: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              bio: { type: Type.STRING },
              tagline: { type: Type.STRING },
              brandArchetype: { type: Type.STRING },
              toneOfVoice: { type: Type.ARRAY, items: { type: Type.STRING } },
              brandVisualPrompt: { type: Type.STRING }
            }
          },
          pivots: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                target: { type: Type.STRING },
                difficulty: { type: Type.NUMBER },
                reason: { type: Type.STRING }
              }
            }
          },
          interviewPrep: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                starAnswer: { type: Type.STRING },
                focus: { type: Type.STRING }
              }
            }
          },
          networkingScripts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                platform: { type: Type.STRING },
                template: { type: Type.STRING }
              }
            }
          },
          productivityAudit: {
            type: Type.OBJECT,
            properties: {
              workspaceScore: { type: Type.NUMBER },
              distractionAnalysis: { type: Type.STRING },
              improvementTips: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          marketBattlecards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                strategy: { type: Type.STRING }
              }
            }
          },
          futureResumePreview: {
            type: Type.OBJECT,
            properties: {
              targetTitle: { type: Type.STRING },
              keyAchievements: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          dailyQuest: { type: Type.STRING },
          dailyRoutine: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                activity: { type: Type.STRING },
                purpose: { type: Type.STRING }
              }
            }
          },
          automationStrategy: { type: Type.ARRAY, items: { type: Type.STRING } },
          globalTalentHubs: { type: Type.ARRAY, items: { type: Type.STRING } },
          burnoutRiskScore: { type: Type.NUMBER },
          burnoutMitigation: { type: Type.STRING },
          mentorshipPersonas: { type: Type.ARRAY, items: { type: Type.STRING } },
          learningPathLinks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                provider: { type: Type.STRING },
                url: { type: Type.STRING }
              }
            }
          },
          salaryNegotiationScripts: { type: Type.ARRAY, items: { type: Type.STRING } },
          rolePlayScenarios: { type: Type.ARRAY, items: { type: Type.STRING } },
          portfolioProjectIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
          futureIndustryTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
          sustainabilityRating: { type: Type.NUMBER }
        },
        required: ["strengthScore", "suggestedDomains", "roadmap", "personalBrand", "dailyRoutine", "automationStrategy"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const visualizeBrandLogo = async (prompt: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: `A professional, modern personal brand aesthetic or logo based on: "${prompt}". Minimalist, high-end, 4k.` }] },
    config: { imageConfig: { aspectRatio: "1:1" } },
  });
  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  return part ? `data:image/png;base64,${part.inlineData.data}` : "";
};

export const visualizeMilestone = async (step: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: `A cinematic masterpiece showing the achievement of milestone: "${step}". Hyper-realistic, professional, 8k, inspiring lighting.` }] },
    config: { imageConfig: { aspectRatio: "16:9" } },
  });
  const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
  return part ? `data:image/png;base64,${part.inlineData.data}` : "";
};

export const generateCareerVideo = async (domain: string): Promise<{ uri: string, operation: any }> => {
  const ai = getAI();
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `A dynamic montage of a professional thriving in the ${domain} sector. Show high-tech tools, collaboration, and a moment of breakthrough. 1080p cinematic style.`,
    config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
  });
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation });
  }
  return { uri: `${operation.response?.generatedVideos?.[0]?.video?.uri}&key=${process.env.API_KEY}`, operation };
};

export const extendCareerVideo = async (prevOp: any, prompt: string): Promise<string> => {
  const ai = getAI();
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-generate-preview',
    prompt: `Continue the career story: ${prompt}`,
    video: prevOp.response?.generatedVideos?.[0]?.video,
    config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
  });
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation });
  }
  return `${operation.response?.generatedVideos?.[0]?.video?.uri}&key=${process.env.API_KEY}`;
};

export const connectLiveCoach = (onAudio: (base64: string) => void, onText: (text: string) => void, onInterrupt: () => void) => {
  const ai = getAI();
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks: {
      onopen: () => console.log('Live coach connected'),
      onmessage: async (message: LiveServerMessage) => {
        const audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (audio) onAudio(audio);
        const transcript = message.serverContent?.outputTranscription?.text;
        if (transcript) onText(transcript);
        if (message.serverContent?.interrupted) onInterrupt();
      },
      onerror: (e) => console.error('Live error', e),
      onclose: () => console.log('Live closed'),
    },
    config: {
      responseModalities: [Modality.AUDIO],
      outputAudioTranscription: {},
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } },
      systemInstruction: 'You are the FutureFit AI Master Coach. Use the provided potential analysis to mentor the user. Be inspiring, direct, and elite in your advice.',
    }
  });
};

export const getMarketInsights = async (domain: string): Promise<MarketInsight> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Deep dive into the 2025-2030 outlook for ${domain}. Focus on disruptive tech, entry barriers, and salary peaks.`,
    config: { tools: [{ googleSearch: {} }] },
  });
  const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.filter(chunk => chunk.web)
    .map(chunk => ({ uri: chunk.web!.uri, title: chunk.web!.title || 'Market Source' })) || [];
  return { text: response.text || "", links };
};

// Fixed model name for maps grounding as it requires Gemini 2.5 series
export const getNearbyOpportunities = async (domain: string, lat: number, lng: number): Promise<MapOpportunity> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Find the most prestigious companies, incubators, and networking events for ${domain} near this location.`,
    config: { tools: [{ googleMaps: {} }], toolConfig: { retrievalConfig: { latLng: { latitude: lat, longitude: lng } } } }
  });
  const places = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.filter(chunk => chunk.maps).map(c => ({ uri: c.maps!.uri, title: c.maps!.title || 'Opportunity Hub' })) || [];
  return { text: response.text || "", places };
};

export const createCareerChat = () => getAI().chats.create({
  model: 'gemini-3-flash-preview',
  config: { systemInstruction: 'High-performance career strategist. Focus on competitive leverage and strategic growth.' }
});

export const speakReportSummary = async (text: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Executive summary: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
    },
  });
  const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (data) {
    // Correct AudioContext initialization for cross-browser support and PCM streaming
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const buffer = await decodeAudioData(decode(data), ctx, 24000, 1);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start();
  }
};
