import React from 'react';
import { Difficulty, GameStatus } from '../types';
import { LEVEL_CONFIGS } from '../constants';
import { AlertTriangle, Zap, Skull, ShieldCheck, Star, Crown } from 'lucide-react';

interface LevelSelectorProps {
  currentDifficulty: Difficulty;
  gameStatus: GameStatus;
  onSelect: (d: Difficulty) => void;
}

const LevelSelector: React.FC<LevelSelectorProps> = ({ currentDifficulty, gameStatus, onSelect }) => {
  const getIcon = (d: Difficulty) => {
    switch (d) {
      case Difficulty.EASY: return <ShieldCheck size={20} />;
      case Difficulty.MEDIUM: return <Zap size={20} />;
      case Difficulty.HARD: return <AlertTriangle size={20} />;
      case Difficulty.EXPERT: return <Star size={20} />;
      case Difficulty.HELL: return <Skull size={20} />;
      case Difficulty.ULTIMATE: return <Crown size={20} />;
    }
  };

  const getColor = (d: Difficulty, isSelected: boolean) => {
    switch (d) {
      case Difficulty.EASY: return isSelected ? 'bg-cyan-500 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.5)]' : 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10';
      case Difficulty.MEDIUM: return isSelected ? 'bg-violet-500 border-violet-400 text-white shadow-[0_0_15px_rgba(139,92,246,0.5)]' : 'border-violet-500/30 text-violet-400 hover:bg-violet-500/10';
      case Difficulty.HARD: return isSelected ? 'bg-pink-500 border-pink-400 text-white shadow-[0_0_15px_rgba(236,72,153,0.5)]' : 'border-pink-500/30 text-pink-400 hover:bg-pink-500/10';
      case Difficulty.EXPERT: return isSelected ? 'bg-yellow-500 border-yellow-400 text-white shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10';
      case Difficulty.HELL: return isSelected ? 'bg-red-600 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]' : 'border-red-500/30 text-red-500 hover:bg-red-500/10';
      case Difficulty.ULTIMATE: return isSelected ? 'bg-fuchsia-600 border-fuchsia-500 text-white shadow-[0_0_15px_rgba(217,70,239,0.5)]' : 'border-fuchsia-500/30 text-fuchsia-500 hover:bg-fuchsia-500/10';
    }
  };

  const getLabel = (d: Difficulty) => {
     switch (d) {
        case Difficulty.EASY: return "简单";
        case Difficulty.MEDIUM: return "中等";
        case Difficulty.HARD: return "困难";
        case Difficulty.EXPERT: return "专家";
        case Difficulty.HELL: return "地狱";
        case Difficulty.ULTIMATE: return "终极";
     }
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-4xl mb-8">
      {(Object.values(Difficulty) as Difficulty[]).map((diff) => {
        const config = LEVEL_CONFIGS[diff];
        const isSelected = currentDifficulty === diff;
        const isDisabled = gameStatus === GameStatus.PLAYING;

        return (
          <button
            key={diff}
            onClick={() => onSelect(diff)}
            disabled={isDisabled}
            className={`
              relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-300 overflow-hidden group
              ${isDisabled ? 'opacity-50 cursor-not-allowed grayscale' : 'cursor-pointer hover:-translate-y-1'}
              ${getColor(diff, isSelected)}
            `}
          >
            {/* Background Glow */}
            {isSelected && <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />}
            
            <div className={`mb-2 transition-transform duration-300 ${isSelected ? 'scale-110' : 'group-hover:scale-110'}`}>{getIcon(diff)}</div>
            <span className="font-bold tracking-wider text-sm">{getLabel(diff)}</span>
            <span className="text-[10px] opacity-70 mt-1 uppercase tracking-widest font-mono">{config.name}</span>
          </button>
        );
      })}
    </div>
  );
};

export default LevelSelector;