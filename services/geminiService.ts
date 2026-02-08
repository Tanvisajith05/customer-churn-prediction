
import { GoogleGenAI } from "@google/genai";
import { UserActivity, PredictionResult } from "../types";

export const getChurnExplanation = async (user: UserActivity, prediction: PredictionResult): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Act as a senior retention strategist. Analyze this customer churn risk:
    User: ${user.name} (${user.subscriptionTier} tier)
    Activity: ${user.totalVisits} visits, last seen ${user.daysSinceLastVisit} days ago.
    Engagement: Average session ${user.avgSessionDuration} mins, ${user.contentConsumed} pieces of content consumed.
    AI Prediction Churn Probability: ${(prediction.churnProbability * 100).toFixed(1)}%
    
    Top Contributing Factors: ${prediction.contributingFactors.map(f => `${f.factor} (${f.impact.toFixed(2)})`).join(', ')}
    
    Format your response EXACTLY with these sections:
    [SUMMARY]
    Provide a concise 2-sentence executive summary of the risk profile.
    
    [STRATEGIES]
    Provide exactly 3 distinct retention strategies. 
    IMPORTANT: Format each strategy exactly as "Short Descriptive Title: Brief one-sentence execution step."
    
    [CONTEXT]
    Describe the user's likely emotional context in 5-10 words (e.g., "Disengaged enterprise power-user seeking more specialized automation").
    
    Keep it professional and avoid conversational filler.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "Failed to generate explanation.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating AI insights. Please check your connection and API key.";
  }
};
