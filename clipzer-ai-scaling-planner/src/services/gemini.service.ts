import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from '@google/genai';
import { ScalingPlan } from '../models/scaling-plan.model';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private readonly ai: GoogleGenAI;

  constructor() {
    // IMPORTANT: API_KEY is read from environment variables
    // and should not be hardcoded.
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateScalingPlan(name: string, revenue: string): Promise<ScalingPlan> {
    const model = 'gemini-2.5-flash';

    const systemInstruction = `You are 'Clipzer AI', a strategist that creates growth plans for fitness coaches. These plans are based on the 'Clipzer Scaling System', which focuses on helping trainers build a 7-figure business. Your advice must be actionable and centered around our core services: 1. Foundational Systems & Tech (CRM setup like GoHighLevel, automated booking/payments, custom sales funnels). 2. Content & Marketing Strategy (content research, high-engagement email campaigns). 3. Client Acquisition & Growth (organic and paid strategies). Your tone is confident, professional, and slightly edgy.`;

    const prompt = `A fitness trainer named ${name} with a current monthly revenue of ${revenue} wants to scale their business. Generate a 3-step actionable plan based on the Clipzer Scaling System. Each step should focus on our core services (Systems & Tech, Content & Marketing, Client Acquisition) and include a clear title, a description, and specific bullet points. For example, suggest a specific CRM, a type of funnel, or a content strategy. Structure your response in JSON format according to the provided schema.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The main title for the scaling plan." },
        introduction: { type: Type.STRING, description: "A brief, encouraging introduction for the user." },
        steps: {
          type: Type.ARRAY,
          description: "An array of the actionable steps in the plan.",
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "The title of this specific step." },
              description: { type: Type.STRING, description: "A 2-3 sentence description of the step." },
              action_points: {
                type: Type.ARRAY,
                description: "A list of specific, actionable bullet points for this step.",
                items: { type: Type.STRING },
              },
            },
            required: ['title', 'description', 'action_points'],
          },
        },
        conclusion: { type: Type.STRING, description: "A concluding statement to motivate the user." },
      },
      required: ['title', 'introduction', 'steps', 'conclusion'],
    };

    try {
      const response = await this.ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: responseSchema,
          temperature: 0.7,
        }
      });

      const jsonText = response.text.trim();
      return JSON.parse(jsonText) as ScalingPlan;
    } catch (error) {
      console.error('Error generating scaling plan:', error);
      throw new Error('Failed to generate a scaling plan. The AI may be overloaded. Please try again later.');
    }
  }
}