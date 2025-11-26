import { GoogleGenAI } from "@google/genai";
import { Difficulty, GameStatus } from '../types';

let genAI: GoogleGenAI | null = null;

try {
    if (process.env.API_KEY) {
        genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
} catch (e) {
    console.error("Failed to initialize GoogleGenAI", e);
}

export const getGeminiCommentary = async (
  status: GameStatus,
  difficulty: Difficulty,
  timeTaken: number
): Promise<string> => {
  if (!genAI) return "API Key 缺失。没有它我无法尽情吐槽你。";

  const isWin = status === GameStatus.WON;
  const prompt = `
    你是一个针对“电流急急棒”游戏的毒舌AI解说员，风格类似GLaDOS。
    玩家刚刚完成了一局游戏。
    
    上下文:
    - 结果: ${isWin ? "胜利" : "失败 (触电)"}
    - 难度: ${difficulty}
    - 耗时: ${timeTaken.toFixed(2)} 秒
    
    任务:
    用中文生成一句简短、机智、带有嘲讽意味（如果输了）或勉强承认（如果赢了）的评论。
    - 如果在简单难度失败，请尽情嘲笑。
    - 如果在地狱难度胜利，表现出震惊但保持人设。
    - 字数限制在30字以内。
  `;

  try {
    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return isWin ? "干得不错，再来一次？" : "哎哟，看着都疼。";
  }
};