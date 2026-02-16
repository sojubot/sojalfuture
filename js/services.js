export const geminiService = {
    getDeepAnalysis: async (data, apiKey) => {
        if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
            console.log("Using Mock Analysis Mode");
            await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate AI processing
            const interests = data.profile.interests || [];
            const primaryInterest = interests.length > 0 ? interests[0] : "AI";

            return {
                strengthScore: 85 + Math.floor(Math.random() * 10),
                automationRisk: 15 + Math.floor(Math.random() * 20),
                suggestedDomains: [
                    {
                        name: `${primaryInterest} Solutions Architect`,
                        relevance: 95,
                        description: `Leveraging your strong cognitive patterns for complex ${primaryInterest} system design.`
                    },
                    {
                        name: `Lead ${interests[1] || "AI"} Strategist`,
                        relevance: 88,
                        description: `Applying your skills to drive innovation and transformation in the ${interests[1] || "advanced tech"} sector.`
                    },
                    {
                        name: `Future-Tech ${interests[2] || "Global"} Consultant`,
                        relevance: 82,
                        description: `Analyzing industry trends to provide high-level strategic advice for ${interests[2] || "modern"} companies.`
                    }
                ],
                skillAcquisitionStrategy: `Focus on advanced ${primaryInterest} methodologies and strategic integration.`,
                dailyRoutineOptimizer: "05:00 - Deep Focus, 09:00 - Strategic Planning, 14:00 - Creative Collaborative Sessions.",
                aiProofingStrategy: `Develop high-level empathetic and strategic skills in ${primaryInterest} that AI cannot easily replicate.`,
                globalTalentHubs: "SF, Bangalore, Singapore, Berlin.",
                burnoutRiskIndex: "Low - Keep balance between deep focus and rest.",
                mentorshipPersonas: `Industry pioneers in ${primaryInterest} and ethics.`,
                curatedLearningLinks: "Coursera, EdX, MIT OpenCourseWare.",
                salaryNegotiationScripts: "Emphasize unique cognitive agility and multidisciplinary skills.",
                rolePlayScenarios: "Negotiating high-stakes technology adoption.",
                portfolioProjectIdeas: `A cross-platform ${primaryInterest} roadmap engine.`,
                industryTrendPredictions: `Hyper-personalization in ${primaryInterest} by 2026.`,
                personalBrandVisualPrompt: `A sleek, neon-lit digital architect's studio specialized in ${primaryInterest}.`
            };
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent?key=${apiKey}`;

        const parts = [
            {
                text: `Perform an exhaustive Master-Level FutureFit Potential Analysis for ${data.profile.name}. 
      
      Data Context:
      - Profile: ${JSON.stringify(data.profile)}
      - Cognitive Metrics: ${JSON.stringify(data.cognitive)}
      - Personality DNA: ${JSON.stringify(data.personality)}
      
      REQUIRED: Generate a massive JSON payload. Use the thinking process to evaluate skill gaps, automation risks, and 10+ specialized growth features. 
      
      CRITICAL: You MUST map the 'suggestedDomains' strictly based on the user's provided 'interests' and 'currentSkills'. 
      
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

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            })
        });

        if (!response.ok) throw new Error("AI analysis failed");
        const result = await response.json();
        return JSON.parse(result.candidates[0].content.parts[0].text);
    }
};
