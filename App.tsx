import React, { useState, useRef, useEffect } from 'react';
import { GameStatus, Difficulty } from './types';
import { LEVEL_CONFIGS } from './constants';
import GameCanvas from './components/GameCanvas';
import LevelSelector from './components/LevelSelector';
import ResultModal from './components/ResultModal';
import { Zap, Shuffle } from 'lucide-react';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [startTime, setStartTime] = useState<number>(0);
  const [finalTime, setFinalTime] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [mapVariant, setMapVariant] = useState<number>(0); // 0-3 for transform variations
  const timerRef = useRef<number | null>(null);

  // Timer effect
  useEffect(() => {
    if (status === GameStatus.PLAYING) {
      timerRef.current = window.setInterval(() => {
        setCurrentTime((Date.now() - startTime) / 1000);
      }, 50);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, startTime]);

  const handleStart = () => {
    if (status !== GameStatus.IDLE && status !== GameStatus.WON && status !== GameStatus.LOST) return;
    setStatus(GameStatus.PLAYING);
    setStartTime(Date.now());
    setCurrentTime(0);
  };

  const handleWin = () => {
    if (status !== GameStatus.PLAYING) return;
    const end = Date.now();
    setFinalTime((end - startTime) / 1000);
    setStatus(GameStatus.WON);
  };

  const handleLose = () => {
    if (status !== GameStatus.PLAYING) return;
    const end = Date.now();
    setFinalTime((end - startTime) / 1000);
    setStatus(GameStatus.LOST);
  };

  const handleReset = () => {
    setStatus(GameStatus.IDLE);
    setFinalTime(0);
    setCurrentTime(0);
  };

  const handleDifficultySelect = (d: Difficulty) => {
    setDifficulty(d);
    setMapVariant(0); // Reset variant when changing difficulty
    handleReset();
  };

  const handleVariantChange = () => {
    if (status === GameStatus.PLAYING) return;
    setMapVariant((prev) => (prev + 1) % 4);
    handleReset();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center p-4 font-sans selection:bg-purple-500/30 overflow-x-hidden">
      
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between py-6 mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-br from-cyan-400 to-purple-600 p-2 rounded-lg shadow-neon animate-[pulse_3s_infinite]">
            <Zap className="text-white fill-current" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500">
              电流急急棒
            </h1>
            <p className="text-xs text-gray-400 tracking-[0.2em] uppercase">NEON BUZZ WIRE</p>
          </div>
        </div>

        {/* Timer Display */}
        <div className="flex flex-col items-end">
            <span className="text-xs text-gray-500 uppercase font-mono tracking-wider">当前用时</span>
            <div className={`font-mono text-3xl font-bold tabular-nums tracking-tight ${status === GameStatus.PLAYING ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'text-gray-600'}`}>
                {status === GameStatus.PLAYING 
                  ? currentTime.toFixed(2) 
                  : finalTime > 0 ? finalTime.toFixed(2) : "0.00"
                }
                <span className="text-sm ml-1 text-gray-500">s</span>
            </div>
        </div>
      </header>

      {/* Difficulty Selector */}
      <LevelSelector 
        currentDifficulty={difficulty} 
        gameStatus={status} 
        onSelect={handleDifficultySelect} 
      />

      {/* Main Game Area */}
      <div className="relative w-full flex flex-col items-center">
        {/* Info Bar */}
        <div className="w-full max-w-4xl mb-3 flex justify-between items-end px-2">
           <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-white tracking-wide">{LEVEL_CONFIGS[difficulty].name}</p>
                <button 
                  onClick={handleVariantChange}
                  disabled={status === GameStatus.PLAYING}
                  className={`
                     flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono border transition-all
                     ${status === GameStatus.PLAYING 
                        ? 'border-gray-800 text-gray-600 cursor-not-allowed' 
                        : 'border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/20 active:scale-95 cursor-pointer'}
                  `}
                  title="镜像翻转地图"
                >
                  <Shuffle size={10} />
                  {mapVariant === 0 ? "默认地图" : `变体 ${mapVariant}`}
                </button>
              </div>
              <p className="text-xs text-gray-500">{LEVEL_CONFIGS[difficulty].description}</p>
           </div>
           
           <div className={`
             px-3 py-1 rounded text-xs font-bold uppercase tracking-wider transition-colors
             ${status === GameStatus.PLAYING ? 'bg-green-500/20 text-green-400 animate-pulse border border-green-500/30' : 'bg-gray-800 text-gray-500 border border-gray-700'}
           `}>
             {status === GameStatus.PLAYING ? '系统运行中' : '等待输入'}
           </div>
        </div>
        
        <GameCanvas 
          level={LEVEL_CONFIGS[difficulty]}
          status={status}
          mapVariant={mapVariant}
          onStart={handleStart}
          onWin={handleWin}
          onLose={handleLose}
        />
      </div>

      {/* Footer */}
      <footer className="mt-12 text-gray-600 text-xs text-center max-w-lg leading-relaxed font-mono">
        <p>警告: 高压模拟环境。请勿触碰虚空。</p>
        <p className="opacity-50 mt-2">Powered by React & Gemini AI</p>
      </footer>

      {/* Result Modal Overlay */}
      <ResultModal 
        status={status} 
        difficulty={difficulty} 
        timeTaken={finalTime} 
        onReset={handleReset} 
      />

    </div>
  );
};

export default App;