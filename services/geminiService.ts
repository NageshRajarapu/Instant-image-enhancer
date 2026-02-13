
import { GoogleGenAI } from "@google/genai";

const AI_INTERNAL_PROMPT = `Transform this photo into a premium, professional studio-quality masterpiece while preserving the original background context. 

CORE RULES:
1. BACKGROUND: Do NOT replace the background. Remaster it to look like a high-end studio set. Improve lighting depth, smooth textures, and add subtle professional depth blur.
2. LIGHTING: Apply soft, diffused "Hollywood-style" studio lighting. Create natural, soft shadows to add depth to the subject and background.
3. SUBJECT: Enhance sharpness, clarity, and textures. Maintain 100% realism and identity.

HAIR RESTORATION & STYLING (CRITICAL):
- Analyze the person's hair status carefully.
- If the person is bald or has thinning hair: Intelligently perform a FULL NATURAL HAIR RESTORATION.
- Restore a full, dense head of hair with a natural, realistic hairline that perfectly matches the subject's age and facial structure.
- HAIRSTYLE: The restored hair MUST be styled in a professional, modern "SIDE-COMBED" fashion (also known as a side-part). The hair should look neatly groomed, swept to the side, and realistically textured with visible strands.
- The hair color and texture must look 100% real, matching the lighting and other facial hair like eyebrows.
- Avoid any artificial or "wig-like" appearance. The result should look like a professional haircut from a high-end barber.
- If hair restoration is inappropriate, produce a "Premium Polished Bald" look with zero glare and perfect scalp tones.

Output a high-resolution, marketing-ready, ultra-detailed image.`;

export async function enhanceImage(base64Image: string, mimeType: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: AI_INTERNAL_PROMPT
          },
        ],
      },
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No candidates returned from AI model");
    }

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data found in AI response");
  } catch (error: any) {
    console.error("AI Enhancement failed:", error);
    throw error;
  }
}
