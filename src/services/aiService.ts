import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface DiagnosisResult {
  diseaseType: string;
  diagnosis: string;
  confidence: number;
  severity?: string;
  reasoning: string[];
  disclaimer: string;
}

export async function analyzeMedicalImage(
  base64Image: string,
  mimeType: string,
  diseaseType: string,
  symptoms?: string
): Promise<DiagnosisResult> {
  const prompt = `Analyze this medical image for ${diseaseType}.
${symptoms ? `Patient reported symptoms: ${symptoms}` : ''}

Provide a detailed diagnostic analysis. Categorize any findings.
Reasoning should explain the prominent features detected in the image that led to the conclusion.
Use severity only if applicable (e.g., grading Diabetic Retinopathy or Pneumonia severity).
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                diseaseType: { type: Type.STRING, description: "The type of disease evaluated." },
                diagnosis: { type: Type.STRING, description: "Detailed diagnostic conclusion." },
                severity: { type: Type.STRING, description: "Severity grade if applicable." },
                confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1." },
                reasoning: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "List of analytical points detailing the findings."
                },
                disclaimer: { type: Type.STRING, description: "Strict medical disclaimer stating this is AI-generated and not a replacement for professional medical advice." }
            },
            required: ["diseaseType", "diagnosis", "confidence", "reasoning", "disclaimer"]
        }
    }
  });

  if (!response.text) {
      throw new Error("Failed to generate diagnosis.");
  }
  
  return JSON.parse(response.text) as DiagnosisResult;
}
