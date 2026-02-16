
import { Question } from './types';

export const INTEREST_OPTIONS = [
  "Artificial Intelligence", "Sustainability", "Creative Arts", "Data Analysis",
  "Public Speaking", "Writing", "Scientific Research", "Entrepreneurship",
  "Engineering", "Psychology", "Finance", "Gaming", "Health & Wellness",
  "Robotics", "Fashion Design", "Law", "Cybersecurity", "Blockchain"
];

export const SKILL_OPTIONS = [
  "Programming", "Project Management", "UI/UX Design", "Copywriting",
  "Problem Solving", "Strategic Planning", "Negotiation", "Critical Thinking",
  "Emotional Intelligence", "Technical Writing", "Public Speaking", "Data Viz",
  "Financial Modeling", "Agile", "Cloud Computing"
];

export const COGNITIVE_QUESTIONS: Question[] = [
  { id: 'c1', text: "If all Bloops are Razzies and all Razzies are Lazzies, are all Bloops definitely Lazzies?", options: [{ label: "Yes", score: 10 }, { label: "No", score: 0 }, { label: "Impossible to tell", score: 5 }], category: 'logicalReasoning', type: 'cognitive' },
  { id: 'c2', text: "Sequence: 2, 6, 12, 20, 30, ... what's next?", options: [{ label: "42", score: 10 }, { label: "40", score: 0 }, { label: "44", score: 0 }], category: 'patternRecognition', type: 'cognitive' },
  { id: 'c3', text: "A box of pens costs $12. If the box costs $10 more than the pens, how much do the pens cost?", options: [{ label: "$1.00", score: 10 }, { label: "$2.00", score: 0 }, { label: "$0.50", score: 5 }], category: 'problemSolving', type: 'cognitive' },
  { id: 'c4', text: "Memory check: You saw these 5 words (Apple, Chair, River, Cloud, Clock). Which was 3rd?", options: [{ label: "River", score: 10 }, { label: "Cloud", score: 0 }, { label: "Chair", score: 0 }], category: 'memory', type: 'cognitive' },
  { id: 'c5', text: "If you rotate a cube once clockwise and once backward, where does the top face go?", options: [{ label: "Stays Top", score: 10 }, { label: "Bottom", score: 0 }, { label: "Right", score: 0 }], category: 'patternRecognition', type: 'cognitive' },
  { id: 'c6', text: "If 5 machines make 5 widgets in 5 minutes, how long does it take 100 machines to make 100 widgets?", options: [{ label: "5 minutes", score: 10 }, { label: "100 minutes", score: 0 }, { label: "1 minute", score: 0 }], category: 'logicalReasoning', type: 'cognitive' },
  { id: 'c7', text: "Find the odd one out: 121, 144, 169, 182, 196", options: [{ label: "182", score: 10 }, { label: "196", score: 0 }, { label: "169", score: 0 }], category: 'patternRecognition', type: 'cognitive' },
  { id: 'c8', text: "In a race, if you pass the person in 2nd place, what place are you in?", options: [{ label: "2nd place", score: 10 }, { label: "1st place", score: 0 }, { label: "3rd place", score: 0 }], category: 'logicalReasoning', type: 'cognitive' },
  { id: 'c9', text: "If today is Monday, what day will it be in 45 days?", options: [{ label: "Thursday", score: 10 }, { label: "Wednesday", score: 0 }, { label: "Friday", score: 0 }], category: 'problemSolving', type: 'cognitive' },
  { id: 'c10', text: "What is 15% of 200?", options: [{ label: "30", score: 10 }, { label: "25", score: 0 }, { label: "35", score: 0 }], category: 'problemSolving', type: 'cognitive' }
];

export const PERSONALITY_QUESTIONS: Question[] = [
  { id: 'p1', text: "Recharging involves:", options: [{ label: "Social events", score: 10 }, { label: "Solitude", score: 2 }, { label: "Intimate group", score: 6 }], category: 'extroversion', type: 'personality' },
  { id: 'p2', text: "During a crisis, you are:", options: [{ label: "Decisive & intuitive", score: 10 }, { label: "Paralyzed", score: 2 }, { label: "Analytical", score: 6 }], category: 'riskTaking', type: 'personality' },
  { id: 'p3', text: "Inefficient rules should be:", options: [{ label: "Rewritten", score: 10 }, { label: "Followed", score: 4 }, { label: "Improved slowly", score: 7 }], category: 'creativity', type: 'personality' },
  { id: 'p4', text: "In chaos, you:", options: [{ label: "Lead & structure", score: 10 }, { label: "Support", score: 4 }, { label: "Work alone", score: 2 }], category: 'leadership', type: 'personality' },
  { id: 'p5', text: "Colleague is upset. You:", options: [{ label: "Offer support", score: 10 }, { label: "Wait", score: 4 }, { label: "Ignore", score: 1 }], category: 'emotionalIntelligence', type: 'personality' },
  { id: 'p6', text: "New technology excites you:", options: [{ label: "Always", score: 10 }, { label: "Rarely", score: 2 }, { label: "Sometimes", score: 6 }], category: 'creativity', type: 'personality' },
  { id: 'p7', text: "Public speaking is:", options: [{ label: "Energizing", score: 10 }, { label: "Terrifying", score: 2 }, { label: "Okay", score: 6 }], category: 'extroversion', type: 'personality' },
  { id: 'p8', text: "Conflict at work should be:", options: [{ label: "Addressed head-on", score: 10 }, { label: "Avoided", score: 2 }, { label: "Mediated", score: 8 }], category: 'emotionalIntelligence', type: 'personality' },
  { id: 'p9', text: "Uncertainty is:", options: [{ label: "An opportunity", score: 10 }, { label: "A threat", score: 2 }, { label: "A nuisance", score: 5 }], category: 'riskTaking', type: 'personality' },
  { id: 'p10', text: "Delegation is:", options: [{ label: "Essential", score: 10 }, { label: "Hard", score: 4 }, { label: "Unnecessary", score: 1 }], category: 'leadership', type: 'personality' }
];
