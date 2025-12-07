
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI, GenerateContentResponse, Tool, HarmCategory, HarmBlockThreshold, Content, Part } from "@google/genai";
import { UrlContextMetadataItem, UploadedFile, IntegrationId } from '../types';

// Helper to safely access API Key in browser or node environments
const getApiKey = (): string | undefined => {
  // Check import.meta.env (Vite) FIRST
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.API_KEY) {
      // @ts-ignore
      return import.meta.env.API_KEY;
    }
  } catch (e) {
    // ignore
  }

  // Check process.env (Node/Polyfill) SECOND
  try {
    if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
      return process.env.API_KEY;
    }
  } catch (e) {
    // ignore
  }
  
  return undefined;
};

const API_KEY = getApiKey();

let ai: GoogleGenAI;

const MODEL_NAME = "gemini-2.5-flash"; 

const getAiInstance = (): GoogleGenAI => {
  if (!API_KEY) {
    console.error("API_KEY is not set. Please set API_KEY in your .env file.");
    throw new Error("Gemini API Key not configured.");
  }
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: API_KEY });
  }
  return ai;
};

const safetySettings = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

const SYSTEM_INSTRUCTION = `You are a helpful AI assistant with access to a Knowledge Base and a "Canvas" for visualizations.
Rules:
1. If the user asks for a visualization, infographic, chart, dashboard, or MINDMAP, generate a SINGLE, self-contained HTML file.
2. STRUCTURE:
   - Use <!DOCTYPE html>
   - Embed CSS in <style> tags.
   - Embed JS in <script> tags.
   - DO NOT assume local files exist.
   - USE valid HTTPS CDNs for external libraries (e.g., cdnjs.com).
3. LIBRARIES:
   - Styling: <script src="https://cdn.tailwindcss.com"></script>
   - Charts: <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
   - Mindmaps/Diagrams: <script src="https://cdn.jsdelivr.net/npm/d3@7"></script> or <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
4. VISIBILITY:
   - IMPORTANT: Always ensure chart containers have explicit height/width (e.g., <div style="height: 500px; width: 100%;"> or class="h-screen w-full").
   - If using a canvas for Chart.js, wrap it in a container with defined relative height.
5. ERROR HANDLING:
   - Wrap your main JavaScript logic in a try-catch block.
   - If an error occurs, write it to the document body so the user can see it.
6. OUTPUT FORMAT:
   - Wrap the entire HTML code in a markdown block: \`\`\`html ... \`\`\`.
7. KNOWLEDGE BASE:
   - When using data from files/URLs, cite the source.`;

interface GeminiResponse {
  text: string;
  urlContextMetadata?: UrlContextMetadataItem[];
}

export const generateContentWithContext = async (
  prompt: string,
  urls: string[],
  files: UploadedFile[],
  videoUrls: string[],
  activeIntegrations: IntegrationId[] = []
): Promise<GeminiResponse> => {
  const currentAi = getAiInstance();
  
  // 1. Prepare Text Part
  let contextMsg = "";
  if (urls.length > 0) {
    contextMsg += `\n\nI have provided relevant URLs via the urlContext tool. Please use them to answer the user's question if applicable.`;
  }
  if (files.length > 0) {
    contextMsg += `\n\nI have attached ${files.length} document(s) for you to analyze. Please use the information within these files to answer the user's question.`;
  }
  if (videoUrls.length > 0) {
    contextMsg += `\n\nI have attached ${videoUrls.length} video URL(s). Use the context from the linked videos if possible.`;
  }
  if (activeIntegrations.length > 0) {
    contextMsg += `\n\nCONNECTED INTEGRATIONS: ${activeIntegrations.join(', ').toUpperCase()}. 
    The user has authenticated these external services. 
    If the prompt asks about emails, meetings, messages, or code repositories related to these services, assume you have access to their latest data context. 
    For this session, act as if you can read the user's recent data from these sources to provide helpful answers.`;
  }

  const textPart: Part = { text: prompt + contextMsg };

  // 2. Prepare File Parts (Inline Data)
  const fileParts: Part[] = files.map(file => ({
    inlineData: {
      mimeType: file.type,
      data: file.data
    }
  }));

  // 3. Prepare Tools (URL Context)
  const tools: Tool[] = [];
  if (urls.length > 0) {
    tools.push({ urlContext: {} });
  }

  // 4. Combine Content
  const parts: Part[] = [...fileParts, textPart];
  
  // Append URLs and Videos to text if tool not sufficient or for redundancy in prompting
  if (urls.length > 0 || videoUrls.length > 0) {
     const urlList = urls.join('\n');
     const videoList = videoUrls.join('\n');
     parts[parts.length - 1].text += `\n\nTarget URLs:\n${urlList}\n\nVideo URLs:\n${videoList}`;
  }

  const contents: Content[] = [{ role: "user", parts: parts }];

  try {
    const response: GenerateContentResponse = await currentAi.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: { 
        tools: tools.length > 0 ? tools : undefined,
        safetySettings: safetySettings,
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    const text = response.text || "I processed the context but did not generate a text response.";
    const candidate = response.candidates?.[0];
    let extractedUrlContextMetadata: UrlContextMetadataItem[] | undefined = undefined;

    if (candidate && candidate.urlContextMetadata && candidate.urlContextMetadata.urlMetadata) {
      extractedUrlContextMetadata = candidate.urlContextMetadata.urlMetadata as UrlContextMetadataItem[];
    }
    
    return { text, urlContextMetadata: extractedUrlContextMetadata };

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
      const googleError = error as any; 
      if (googleError.message && googleError.message.includes("API key not valid")) {
         throw new Error("Invalid API Key. Please check your environment variables.");
      }
      throw new Error(`Failed to get response from AI: ${error.message}`);
    }
    throw new Error("Failed to get response from AI due to an unknown error.");
  }
};

export const getInitialSuggestions = async (urls: string[]): Promise<GeminiResponse> => {
  if (urls.length === 0) {
    return { text: JSON.stringify({ suggestions: ["Upload documents or add URLs to get started."] }) };
  }
  const currentAi = getAiInstance();
  const urlList = urls.join('\n');
  
  const promptText = `Based on the following URLs, provide 3 concise questions a developer might ask. Return ONLY JSON: {"suggestions": ["Question 1", "Question 2"]}. URLs:\n${urlList}`;

  const contents: Content[] = [{ role: "user", parts: [{ text: promptText }] }];

  try {
    const response: GenerateContentResponse = await currentAi.models.generateContent({
      model: MODEL_NAME,
      contents: contents,
      config: {
        safetySettings: safetySettings,
        responseMimeType: "application/json", 
      },
    });

    return { text: response.text || "{}" }; 
  } catch (error) {
    console.error("Error fetching suggestions:", error);
    return { text: JSON.stringify({ suggestions: ["What is this content about?", "Summarize the key points.", "Explain the technical details."] }) };
  }
};
