
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateQuestion = async (level: number): Promise<Question> => {
  const difficultyLabel = level < 5 ? 'سهلة' : level < 10 ? 'متوسطة' : 'صعبة جداً';
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `أنت مُعد لبرنامج من سيربح المليون. أنشئ سؤالاً ثقافياً باللغة العربية الفصحى. 
    المستوى الحالي: ${level + 1} من 15.
    الصعوبة المطلوبة: ${difficultyLabel}.
    تأكد من أن السؤال حقيقي ودقيق تاريخياً وعلمياً.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "نص السؤال" },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "أربعة خيارات بالضبط"
          },
          correctIndex: { type: Type.INTEGER, description: "مؤشر الإجابة الصحيحة (0-3)" },
          explanation: { type: Type.STRING, description: "شرح بسيط للإجابة" }
        },
        required: ["text", "options", "correctIndex", "explanation"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return { ...data, difficulty: level + 1 };
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    // Fallback question
    return {
      text: "ما هي عاصمة فرنسا؟",
      options: ["لندن", "باريس", "برلين", "روما"],
      correctIndex: 1,
      explanation: "باريس هي عاصمة فرنسا وأكبر مدنها.",
      difficulty: level + 1
    };
  }
};

export const getPhoneFriendAdvice = async (question: Question): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `أنت صديق يتم الاتصال به في برنامج من سيربح المليون. 
    السؤال: ${question.text}
    الخيارات: ${question.options.join(', ')}
    الإجابة الصحيحة (للمساعدة): ${question.options[question.correctIndex]}
    رد بلهجة عربية ودودة وكن واثقاً أو متردداً قليلاً بناءً على صعوبة السؤال. 
    لا تعطِ الإجابة مباشرة كأنك آلة، بل كأنك تفكر.`,
  });
  return response.text || "أعتقد أن الإجابة هي " + question.options[question.correctIndex];
};

export const getAudiencePoll = async (question: Question): Promise<number[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `قم بمحاكاة تصويت الجمهور لبرنامج من سيربح المليون.
    السؤال: ${question.text}
    الخيارات: ${question.options.join(', ')}
    الإجابة الصحيحة هي الخيار رقم ${question.correctIndex + 1}.
    أعطِ نسباً مئوية (مجموعها 100) تعكس رأي الجمهور. الجمهور غالباً يميل للصواب لكن قد يخطئ في الأسئلة الصعبة.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          percentages: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
            description: "أربع نسب مئوية"
          }
        }
      }
    }
  });
  
  try {
    const data = JSON.parse(response.text || '{"percentages": [25,25,25,25]}');
    return data.percentages;
  } catch {
    return [0, 0, 0, 0].map((_, i) => i === question.correctIndex ? 70 : 10);
  }
};
