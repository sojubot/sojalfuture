export const calculateInitialScores = (answers, questions) => {
    const cog = { logicalReasoning: 0, patternRecognition: 0, memory: 0, problemSolving: 0 };
    const pers = {
        extroversion: 0,
        riskTaking: 0,
        creativity: 0,
        leadership: 0,
        emotionalIntelligence: 0
    };

    questions.forEach(q => {
        const score = answers[q.id] || 0;
        if (q.type === 'cognitive') {
            cog[q.category] = (cog[q.category] || 0) + score;
        } else {
            pers[q.category] = (pers[q.category] || 0) + score;
        }
    });

    return { cognitive: cog, personality: pers };
};
