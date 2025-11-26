import React, { useEffect, useState } from 'react';
import { GameStatus, Difficulty } from '../types';
import { getGeminiCommentary } from '../services/geminiService';
import { RefreshCw, Zap, Trophy, Skull } from 'lucide-react';

interface ResultModalProps {
  status: GameStatus;
  difficulty: Difficulty;
  timeTaken: number;
  onReset: () => void;
}

const ResultModal: React.FC<ResultModalProps> = ({ status, difficulty, timeTaken, onReset }) => {
  const [commentary, setCommentary] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === GameStatus.WON || status === GameStatus.LOST) {
      setLoading(true);
      setCommentary('');
      getGeminiCommentary(status, difficulty, timeTaken)
        .then(text => setCommentary(text))
        .finally(() => setLoading(false));
    }
  }, [status, difficulty, timeTaken]);

  if (status !== GameStatus.WON && status !== GameStatus.LOST) return null;

  const isWin = status === GameStatus.WON;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className={`
        relative w-full max-w-md p-8 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border-2 transform transition-all scale-100
        ${isWin ? 'border-green-500 bg-gray-900 shadow-green-900/50' : 'border-red-500 bg-gray-900 shadow-red-900/50'}
      `}>
        <div className="flex flex-col items-center text-center space-y-6">
          {/* Icon */}
          <div className={`p-6 rounded-full ${isWin ? 'bg-green-500/20 text-green-400 animate-bounce' : 'bg-red-500/20 text-red-400 animate-pulse'}`}>
            {isWin ? <Trophy size={56} /> : <Skull size={56} />}
          </div>

          {/* Title */}
          <div className="space-y-1">
            <h2 className={`text-4xl font-black uppercase tracking-widest ${isWin ? 'text-green-400' : 'text-red-500'}`}>
                {isWin ? '通关成功' : '系统过载'}
            </h2>
            <p className={`text-sm tracking-widest font-mono opacity-70 ${isWin ? 'text-green-300' : 'text-red-300'}`}>
                {isWin ? 'CIRCUIT COMPLETE' : 'SYSTEM FAILURE'}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 w-full bg-black/40 p-4 rounded-lg border border-gray-800">
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs uppercase">难度等级</span>
              <span className="text-white font-bold text-lg">{difficulty}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-gray-400 text-xs uppercase">最终耗时</span>
              <span className="text-white font-bold text-lg font-mono">{timeTaken.toFixed(2)}s</span>
            </div>
          </div>

          {/* AI Commentary */}
          <div className="min-h-[80px] flex items-center justify-center w-full bg-gray-800/30 rounded-lg p-3">
            {loading ? (
              <div className="flex items-center space-x-2 text-cyan-400 animate-pulse">
                <Zap size={16} />
                <span className="text-sm font-mono">AI 正在分析您的操作...</span>
              </div>
            ) : (
              <p className="text-lg italic text-gray-200 font-serif leading-relaxed">
                "{commentary}"
              </p>
            )}
          </div>

          {/* Action Button */}
          <button
            onClick={onReset}
            className={`
              w-full py-4 px-6 rounded-lg font-bold text-lg flex items-center justify-center space-x-2 transition-all active:scale-95 hover:brightness-110 shadow-lg
              ${isWin ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-900/50' : 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/50'}
            `}
          >
            <RefreshCw size={22} className={isWin ? "" : "animate-[spin_1s_ease-in-out]"} />
            <span>再试一次</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultModal;