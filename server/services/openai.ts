import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function processImageForAnonymization(base64Image: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert at face stylization. Analyze the image and describe how to anonymize the face while preserving recognizable features like hairstyle, glasses, facial hair, etc. Provide specific styling instructions."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this face and provide stylization instructions to make it anonymous but recognizable. Focus on key features to preserve."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0].message.content || "Unable to process image for anonymization";
  } catch (error) {
    console.error("Failed to process image for anonymization:", error);
    throw new Error("Image anonymization failed");
  }
}

export async function generateAutoCaption(stats: {
  satisfactionLevel: number;
  totalPunches: number;
  weaponUsed: string;
  level: number;
}): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a witty social media caption generator for a stress relief game. Create ironic, humorous captions that encourage sharing. Respond with JSON format: { 'caption': 'your caption' }"
        },
        {
          role: "user",
          content: `Generate an ironic social media caption for these game stats: satisfaction ${stats.satisfactionLevel}%, ${stats.totalPunches} punches, used ${stats.weaponUsed}, level ${stats.level}. Make it funny and shareable in Russian.`
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 200,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"caption":""}');
    return result.caption || `Мой уровень снятия стресса: ${stats.satisfactionLevel}%. Я победил сегодня своего демона! 🎯💪 #RageRelease`;
  } catch (error) {
    console.error("Failed to generate auto caption:", error);
    return `Мой уровень снятия стресса: ${stats.satisfactionLevel}%. Я победил сегодня своего демона! 🎯💪 #RageRelease`;
  }
}

export async function detectFaceInImage(base64Image: string): Promise<{
  hasFace: boolean;
  confidence: number;
  faceRegion?: { x: number; y: number; width: number; height: number };
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a face detection expert. Analyze the image and detect if there's a human face. Respond with JSON format: { 'hasFace': boolean, 'confidence': number (0-1), 'description': string }"
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Detect if this image contains a human face and provide confidence level."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 300,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"hasFace":false,"confidence":0}');
    return {
      hasFace: result.hasFace || false,
      confidence: Math.max(0, Math.min(1, result.confidence || 0)),
      faceRegion: result.faceRegion
    };
  } catch (error) {
    console.error("Failed to detect face:", error);
    return { hasFace: false, confidence: 0 };
  }
}
