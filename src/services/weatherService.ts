import { GoogleGenAI } from "@google/genai";

export interface WeatherData {
  temperature: string;
  condition: string;
  humidity: string;
  windSpeed: string;
  description: string;
  forecast: { day: string; temp: string; condition: string }[];
  sources: { title: string; uri: string }[];
}

export async function fetchWeather(city: string, country: string): Promise<WeatherData> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const model = "gemini-3-flash-preview";
  
  const prompt = `Provide the current weather conditions for ${city}, ${country}. 
  Include temperature (Celsius), general condition (e.g., Sunny, Rainy, Cloudy), humidity, wind speed, and a brief description.
  Also provide a 3-day simple forecast.
  Return the data in a structured JSON format with the following keys:
  {
    "temperature": "string (e.g. 25°C)",
    "condition": "string (one of: Sunny, Cloudy, Rainy, Snowy, Stormy, Partly Cloudy)",
    "humidity": "string (e.g. 60%)",
    "windSpeed": "string (e.g. 15 km/h)",
    "description": "string (brief summary)",
    "forecast": [
      {"day": "Tomorrow", "temp": "24°C", "condition": "Sunny"},
      ...
    ]
  }`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
    },
  });

  const rawText = response.text || "{}";
  // Strip markdown code blocks if present
  const jsonMatch = rawText.match(/```json\n([\s\S]*?)\n```/) || rawText.match(/```\n([\s\S]*?)\n```/);
  const cleanJson = jsonMatch ? jsonMatch[1] : rawText;
  
  const data = JSON.parse(cleanJson);
  
  // Extract grounding sources
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(chunk => ({
    title: chunk.web?.title || "Source",
    uri: chunk.web?.uri || "#"
  })) || [];

  return {
    ...data,
    sources
  };
}
