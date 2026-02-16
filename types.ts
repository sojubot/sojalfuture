
export type EducationLevel = 'SSC' | 'HSC' | 'Bachelor' | 'Master' | 'PhD' | 'Self-Taught';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  password?: string;
  age: number;
  sscScore?: string;
  hscScore?: string;
  education: EducationLevel;
  currentSkills: string[];
  interests: string[];
  dailyHabits: {
    sleep: number;
    focus: number;
    learning: number;
  };
  cvData?: string; 
  workspaceImage?: string; 
}

export interface CognitiveScores {
  logicalReasoning: number;
  patternRecognition: number;
  memory: number;
  problemSolving: number;
}

export interface PersonalityScores {
  extroversion: number;
  riskTaking: number;
  creativity: number;
  leadership: number;
  emotionalIntelligence: number;
}

export interface SkillGap {
  skill: string;
  current: number;
  required: number;
  timeToLearn: string;
  marketPremium: string; 
  acquisitionStrategy: string; 
}

export interface PotentialAnalysis {
  strengthScore: number;
  weaknessScore: number;
  growthPotential: number;
  learningSpeedIndex: number;
  eqScore: number;
  automationRisk: number; 
  cultureFit: string[];
  suggestedDomains: Array<{
    name: string;
    relevance: number;
    description: string;
    avgSalary: number;
    marketDemand: 'Low' | 'Medium' | 'High' | 'Explosive';
    topCompanies: string[];
  }>;
  roadmap: Array<{ 
    step: string; 
    difficulty: 'Easy' | 'Medium' | 'Hard'; 
    resources: string[];
    milestoneAward: string;
  }>;
  hiddenTalents: string[];
  skillGap: SkillGap[];
  habitFeedback: string;
  personalBrand: {
    headline: string;
    bio: string;
    tagline: string;
    brandArchetype: string;
    toneOfVoice: string[];
    brandVisualPrompt: string;
  };
  pivots: Array<{ target: string; difficulty: number; reason: string }>;
  interviewPrep: Array<{ question: string; starAnswer: string; focus: string }>;
  networkingScripts: Array<{ platform: string; template: string }>;
  productivityAudit: {
    workspaceScore: number;
    distractionAnalysis: string;
    improvementTips: string[];
  };
  marketBattlecards: Array<{ topic: string; strategy: string }>;
  futureResumePreview: {
    targetTitle: string;
    keyAchievements: string[];
  };
  dailyQuest: string;
  dailyQuestTopic?: string;
  dailyRoutine: Array<{ time: string; activity: string; purpose: string }>; 
  automationStrategy: string[]; 
  globalTalentHubs: string[]; 
  burnoutRiskScore: number; 
  burnoutMitigation: string; 
  mentorshipPersonas: string[]; 
  learningPathLinks: Array<{ title: string; provider: string; url: string }>; 
  salaryNegotiationScripts: string[]; 
  rolePlayScenarios: string[]; 
  portfolioProjectIdeas: string[]; 
  futureIndustryTrends: string[]; 
  sustainabilityRating: number; 
}

export interface AssessmentResult {
  profile: UserProfile;
  cognitive: CognitiveScores;
  personality: PersonalityScores;
  analysis?: PotentialAnalysis;
}

export interface Question {
  id: string;
  text: string;
  options: { label: string; score: number }[];
  category: string;
  type: 'cognitive' | 'personality';
}

// Market insight interface for search grounding
export interface MarketInsight {
  text: string;
  links: Array<{ uri: string; title: string }>;
}

// Opportunity hub interface for maps grounding
export interface MapOpportunity {
  text: string;
  places: Array<{ uri: string; title: string }>;
}
