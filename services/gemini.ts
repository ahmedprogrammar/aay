
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateQuestion = async (level: number): Promise<Question> => {
  const difficultyLabel = level < 5 ? 'سهلة جداً' : level < 10 ? 'متوسطة' : 'صعبة جداً للمحترفين';
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `أنت مُعد برنامج "من سيربح المليون" بشخصية جورج قرداحي. أنشئ سؤالاً ثقافياً ممتعاً باللغة العربية الفصحى.
    المستوى الحالي: ${level + 1} من 15.
    الصعوبة المطلوبة: ${difficultyLabel}.
    يجب أن تكون الخيارات ذكية ومضللة أحياناً.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "نص السؤال" },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "أربعة خيارات (أ، ب، ج، د)"
          },
          correctIndex: { type: Type.INTEGER, description: "رقم الإجابة الصحيحة من 0 إلى 3" },
          explanation: { type: Type.STRING, description: "معلومة إضافية عن الإجابة بأسلوب جورج قرداحي" }
        },
        required: ["text", "options", "correctIndex", "explanation"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return { ...data, difficulty: level + 1 };
  } catch (error) {
    console.error("Gemini failed, providing fallback", error);
    return {
      text: "في أي قارة تقع مصر؟",
      options: ["آسيا", "أفريقيا", "أوروبا", "أمريكا الجنوبية"],
      correctIndex: 1,
      explanation: "تقع مصر في الشمال الشرقي من قارة أفريقيا.",
      difficulty: level + 1
    };
  }
};

export const getPhoneFriendAdvice = async (question: Question): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `تقمص دور صديق يتصل به متسابق في "من سيربح المليون". 
    السؤال هو: ${question.text}
    الخيارات: ${question.options.join(', ')}
    الإجابة الصحيحة هي: ${question.options[question.correctIndex]}
    تحدث بلهجة عربية واثقة ولكن بأسلوب بشري (مثلاً: أهلاً يا صديقي، سؤال مثير... أعتقد أنها...)، لا تكن آلياً.`,
  });
  return response.text || "أهلاً بك! أنا متأكد بنسبة كبيرة أن الإجابة الصحيحة هي " + question.options[question.correctIndex];
};

export const getAudiencePoll = async (question: Question): Promise<number[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `محاكاة تصويت الجمهور. السؤال: ${question.text}. الإجابة الصحيحة هي الخيار ${question.correctIndex}. 
    ولديك 100 نقطة وزعها على 4 خيارات بنسب مئوية تعكس وعي الجمهور العام (الجمهور قد يخطئ في الأسئلة الصعبة).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          percentages: { type: Type.ARRAY, items: { type: Type.NUMBER } }
        }
      }
    }
  });
  try {
    return JSON.parse(response.text).percentages;
  } catch {
    return [0, 0, 0, 0].map((_, i) => i === question.correctIndex ? 65 : 12);
  }
};
