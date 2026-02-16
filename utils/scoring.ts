
import { AssessmentResult, CognitiveScores, PersonalityScores, Question } from "../types";

export const calculateInitialScores = (answers: Record<string, number>, questions: Question[]): { cognitive: CognitiveScores, personality: PersonalityScores } => {
  const cog: CognitiveScores = { logicalReasoning: 0, patternRecognition: 0, memory: 0, problemSolving: 0 };
  // Fixed: Added emotionalIntelligence to ensure the object satisfies the PersonalityScores interface
  const pers: PersonalityScores = { 
    extroversion: 0, 
    riskTaking: 0, 
    creativity: 0, 
    leadership: 0, 
    emotionalIntelligence: 0 
  };

  questions.forEach(q => {
    const score = answers[q.id] || 0;
    if (q.type === 'cognitive') {
      cog[q.category as keyof CognitiveScores] += score;
    } else {
      pers[q.category as keyof PersonalityScores] += score;
    }
  });

  return { cognitive: cog, personality: pers };
};
