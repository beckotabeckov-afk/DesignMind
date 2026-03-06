
import { UserSelections, DesignResult, ChoiceSummary } from "./types";
import { GoogleGenAI, Type } from "@google/genai";

export const generateResult = async (
  selections: UserSelections, 
  choicesSummary: ChoiceSummary[]
): Promise<DesignResult> => {
  // Инициализация API ключа согласно запросу пользователя
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("API key is missing");
  }
  const ai = new GoogleGenAI({ apiKey });

  const objectName = (selections['objectName'] as string) || "Новый объект";
  const projectTypeChoice = (selections['projectType'] as string) || "Интерьер";

  const answersContext = choicesSummary
    .map(c => `${c.stepTitle}: ${c.label}`)
    .join('\n');

  const textPrompt = `
    Действуй как ведущий архитектор-дизайнер премиального сегмента. 
    Твоя задача — составить экспертное концептуальное описание и ТЗ для проекта "${objectName}".
    Тип: ${projectTypeChoice}.
    
    Выбор клиента:
    ${answersContext}

    ТРЕБОВАНИЯ К ОТВЕТУ (JSON):
    1. technicalAssignment: Сформируй профессиональное архитектурное ТЗ на русском языке в формате Markdown.
       Структура ТЗ:
       # Концепция проекта
       - Описание стиля и атмосферы.
       # Планировочные решения
       - Основные рекомендации по зонированию.
       # Материалы и отделка
       - Спецификация основных материалов (напольные покрытия, стены, потолок).
       # Сценарии освещения
       - Рекомендации по типам освещения (общее, акцентное, функциональное).
       # Мебель и декор
       - Рекомендации по стилистике мебели и ключевым элементам декора.
       # Решения для санузла
       - Спецификация материалов и сантехники.
    2. moodboardDescription: Короткое, поэтичное название концепции (до 10 слов).
    3. mainMoodboardPrompt: Промпт для Flat-lay коллажа ОБЩИХ материалов (wood, paint, textiles, metal) на английском.
    4. interiorVisualPrompt: Промпт для фотореалистичной визуализации ИНТЕРЬЕРА (гостиная/спальня) на английском.
    5. bathroomVisualPrompt: Промпт для фотореалистичной визуализации САНУЗЛА на английском.
    6. bathroomMoodboardPrompt: Промпт для Flat-lay коллажа материалов именно для САНУЗЛА (плитка, сантехника, керамогранит) на английском.

    Ответь строго в формате JSON.
  `;

  try {
    // Этап 1: Текст и Промпты
    const textResponse = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: textPrompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            technicalAssignment: { type: Type.STRING },
            moodboardDescription: { type: Type.STRING },
            mainMoodboardPrompt: { type: Type.STRING },
            interiorVisualPrompt: { type: Type.STRING },
            bathroomVisualPrompt: { type: Type.STRING },
            bathroomMoodboardPrompt: { type: Type.STRING },
          },
          required: ["technicalAssignment", "moodboardDescription", "mainMoodboardPrompt", "interiorVisualPrompt", "bathroomVisualPrompt", "bathroomMoodboardPrompt"],
        },
      },
    });

    const parsed = JSON.parse(textResponse.text || "{}");
    
    // Функция для генерации одного изображения
    const generateOneImage = async (prompt: string, isMoodboard: boolean, additionalContext: string): Promise<string | undefined> => {
      const finalPrompt = isMoodboard 
        ? `Professional material moodboard collage, flat-lay view from above. ${prompt}. ${additionalContext}. High-quality textures, studio lighting, architectural samples, 8k. No furniture, no rooms, only material swatches.`
        : `Photorealistic interior design visualization. ${prompt}. ${additionalContext}. High-end architectural photography, cinematic lighting, 8k resolution, realistic textures.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: finalPrompt,
        config: {
          imageConfig: {
            aspectRatio: "16:9",
            imageSize: "1K"
          }
        }
      });

      if (response.candidates?.[0]?.content?.parts) {
        const imgPart = response.candidates[0].content.parts.find(p => p.inlineData);
        if (imgPart?.inlineData) {
          return `data:image/png;base64,${imgPart.inlineData.data}`;
        }
      }
      return undefined;
    };

    const choicesContext = choicesSummary.map(c => c.label).join(', ');

    // Генерируем все 4 изображения параллельно для скорости
    const [
      moodboardImageUrl,
      interiorVisualUrl,
      bathroomVisualUrl,
      bathroomMoodboardUrl
    ] = await Promise.all([
      generateOneImage(parsed.mainMoodboardPrompt, true, `General palette: ${choicesContext}`),
      generateOneImage(parsed.interiorVisualPrompt, false, `Based on style: ${choicesContext}`),
      generateOneImage(parsed.bathroomVisualPrompt, false, `Bathroom focus with: ${choicesContext}`),
      generateOneImage(parsed.bathroomMoodboardPrompt, true, `Bathroom materials: ${choicesContext}`)
    ]);

    return {
      technicalAssignment: parsed.technicalAssignment,
      moodboardDescription: parsed.moodboardDescription,
      moodboardImageUrl,
      interiorVisualUrl,
      bathroomVisualUrl,
      bathroomMoodboardUrl,
      choices: choicesSummary
    };
  } catch (error: any) {
    console.error("AI Suite Error:", error);
    throw error;
  }
};
