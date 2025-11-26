import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { GameStatus, LevelConfig, Obstacle } from '../types';

interface GameCanvasProps {
  level: LevelConfig;
  status: GameStatus;
  mapVariant: number; // 0: Normal, 1: Flip X, 2: Flip Y, 3: Both
  onStart: () => void;
  onWin: () => void;
  onLose: () => void;
}

// Helper: Point to Line Segment squared distance
function distToSegmentSquared(p: {x: number, y: number}, v: {x: number, y: number}, w: {x: number, y: number}) {
  const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
  if (l2 === 0) return (p.x - v.x) ** 2 + (p.y - v.y) ** 2;
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return (p.x - (v.x + t * (w.x - v.x))) ** 2 + (p.y - (v.y + t * (w.y - v.y))) ** 2;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ level, status, mapVariant, onStart, onWin, onLose }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [particles, setParticles] = useState<{x: number, y: number, vx: number, vy: number, life: number, color: string}[]>([]);
  
  // Ref for collision context to avoid re-creating constantly
  const collisionCtxRef = useRef<CanvasRenderingContext2D | null>(null);
  
  // Game loop state
  const requestRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  // Initialize collision helper
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    collisionCtxRef.current = canvas.getContext('2d', { willReadFrequently: true });
  }, []);

  // Compute map transform functions
  const getTransform = useCallback((x: number, y: number) => {
    let tx = x;
    let ty = y;
    if (mapVariant === 1 || mapVariant === 3) tx = 800 - x;
    if (mapVariant === 2 || mapVariant === 3) ty = 600 - y;
    return { x: tx, y: ty };
  }, [mapVariant]);

  // Transform Point back to Map Space (for logic)
  const toMapSpace = useCallback((screenX: number, screenY: number) => {
     return getTransform(screenX, screenY); // Inversion is symmetrical for flip
  }, [getTransform]);

  // Memoize Path2D for collision
  const pathObject = useMemo(() => {
    return new Path2D(level.pathData);
  }, [level.pathData]);

  // Start/End Points (Visual)
  const startPos = getTransform(level.startPoint.x, level.startPoint.y);
  const endPos = getTransform(level.endPoint.x, level.endPoint.y);

  // Particle System
  const spawnParticles = (x: number, y: number, count: number, color: string) => {
    const newParticles = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      newParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color
      });
    }
    setParticles(prev => [...prev, ...newParticles]);
  };

  // Main Game Loop
  const animate = useCallback((time: number) => {
    timeRef.current = time;

    // 1. Update Particles
    setParticles(prev => prev.map(p => ({
      ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 0.05
    })).filter(p => p.life > 0));

    // 2. Obstacle Logic & Collision (Only if playing)
    if (status === GameStatus.PLAYING) {
      const ctx = collisionCtxRef.current;
      if (ctx) {
        // Map space cursor
        const mapCursor = toMapSpace(mousePos.x, mousePos.y);

        // A. Wall Collision
        ctx.lineWidth = level.strokeWidth;
        const isSafe = ctx.isPointInStroke(pathObject, mapCursor.x, mapCursor.y);
        
        if (!isSafe) {
           spawnParticles(mousePos.x, mousePos.y, 20, '#ef4444');
           onLose();
           return;
        }

        // B. Obstacle Collision
        if (level.obstacles) {
          const tSeconds = time / 1000;
          for (const obs of level.obstacles) {
             let hit = false;

             if (obs.type === 'patroller') {
                const offsetX = obs.rangeX ? Math.sin(tSeconds * (obs.speed || 1)) * obs.rangeX : 0;
                const offsetY = obs.rangeY ? Math.sin(tSeconds * (obs.speed || 1)) * obs.rangeY : 0;
                const ox = obs.x + offsetX;
                const oy = obs.y + offsetY;
                
                const dist = Math.sqrt((mapCursor.x - ox) ** 2 + (mapCursor.y - oy) ** 2);
                if (dist < obs.size + 4) hit = true; // +4 for cursor radius
             } else if (obs.type === 'spinner') {
                const angle = (obs.initialAngle || 0) + tSeconds * (obs.rotationSpeed || 1);
                // Spinner endpoints relative to center
                const rad = angle;
                const dx = Math.cos(rad) * (obs.size / 2);
                const dy = Math.sin(rad) * (obs.size / 2);
                
                const p1 = { x: obs.x - dx, y: obs.y - dy };
                const p2 = { x: obs.x + dx, y: obs.y + dy };
                
                const distSq = distToSegmentSquared(mapCursor, p1, p2);
                const threshold = ((obs.width || 5) / 2 + 4);
                if (distSq < threshold * threshold) hit = true;
             }

             if (hit) {
               spawnParticles(mousePos.x, mousePos.y, 20, '#facc15');
               onLose();
               return;
             }
          }
        }

        // C. Win Condition
        const distToEnd = Math.sqrt((mapCursor.x - level.endPoint.x) ** 2 + (mapCursor.y - level.endPoint.y) ** 2);
        if (distToEnd < 20) { // Tolerance
          spawnParticles(mousePos.x, mousePos.y, 30, '#4ade80');
          onWin();
          return;
        }
      }
    }

    requestRef.current = requestAnimationFrame(animate);
  }, [status, mousePos, level, mapVariant, onLose, onWin, pathObject, toMapSpace]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [animate]);


  // Event Handlers
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!svgRef.current) return;
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
    setMousePos({ x: svgP.x, y: svgP.y });

    // Check Start Condition
    if (status === GameStatus.IDLE || status === GameStatus.WON || status === GameStatus.LOST) {
      const mapP = toMapSpace(svgP.x, svgP.y);
      const distToStart = Math.sqrt((mapP.x - level.startPoint.x) ** 2 + (mapP.y - level.startPoint.y) ** 2);
      if (distToStart < 30) {
        onStart();
      }
    }
  };

  // Render Helpers
  const renderObstacles = () => {
    if (!level.obstacles) return null;
    const tSeconds = timeRef.current / 1000;

    return level.obstacles.map(obs => {
      if (obs.type === 'patroller') {
        const offsetX = obs.rangeX ? Math.sin(tSeconds * (obs.speed || 1)) * obs.rangeX : 0;
        const offsetY = obs.rangeY ? Math.sin(tSeconds * (obs.speed || 1)) * obs.rangeY : 0;
        return (
          <circle 
            key={obs.id}
            cx={obs.x + offsetX}
            cy={obs.y + offsetY}
            r={obs.size}
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth="2"
            className="animate-pulse shadow-lg"
          />
        );
      } else if (obs.type === 'spinner') {
         const angle = (obs.initialAngle || 0) + tSeconds * (obs.rotationSpeed || 1);
         return (
           <g key={obs.id} transform={`translate(${obs.x}, ${obs.y}) rotate(${angle * 180 / Math.PI})`}>
              <rect 
                x={-obs.size / 2} 
                y={-(obs.width || 5) / 2} 
                width={obs.size} 
                height={obs.width || 5} 
                fill="#ec4899"
                className="drop-shadow-[0_0_5px_rgba(236,72,153,0.8)]"
              />
              <circle r={(obs.width || 5)} fill="#ec4899" />
           </g>
         );
      }
      return null;
    });
  };

  // SVG Transform string for the Map Group
  const mapTransformStr = `
    translate(${mapVariant === 1 || mapVariant === 3 ? 800 : 0}, ${mapVariant === 2 || mapVariant === 3 ? 600 : 0}) 
    scale(${mapVariant === 1 || mapVariant === 3 ? -1 : 1}, ${mapVariant === 2 || mapVariant === 3 ? -1 : 1})
  `;

  return (
    <div className="relative cursor-none touch-none select-none">
      <svg
        ref={svgRef}
        width="800"
        height="600"
        viewBox="0 0 800 600"
        className="bg-black/80 rounded-xl border border-gray-800 shadow-2xl max-w-full h-auto"
        onMouseMove={handleMouseMove}
        onTouchMove={(e) => {
           // Basic touch support
           if (!svgRef.current) return;
           const touch = e.touches[0];
           const pt = svgRef.current.createSVGPoint();
           pt.x = touch.clientX;
           pt.y = touch.clientY;
           const svgP = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
           setMousePos({ x: svgP.x, y: svgP.y });
        }}
      >
        {/* Background Grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          </pattern>
          <filter id="glow">
             <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
             <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
             </feMerge>
          </filter>
        </defs>
        <rect width="800" height="600" fill="url(#grid)" />

        {/* --- MAP LAYER (Transformed) --- */}
        <g transform={mapTransformStr}>
           {/* Path (Hit Area visual) */}
           <path 
             d={level.pathData} 
             stroke={status === GameStatus.LOST ? '#ef4444' : (status === GameStatus.WON ? '#4ade80' : level.color)}
             strokeWidth={level.strokeWidth}
             fill="none"
             opacity="0.2"
             strokeLinecap="round"
             strokeLinejoin="round"
           />
           {/* Path (Core visual) */}
           <path 
             d={level.pathData} 
             stroke={status === GameStatus.LOST ? '#ef4444' : (status === GameStatus.WON ? '#4ade80' : 'white')}
             strokeWidth={level.strokeWidth > 10 ? 2 : 1}
             fill="none"
             strokeDasharray={status === GameStatus.PLAYING ? "10,10" : "none"}
             className={status === GameStatus.PLAYING ? "animate-[dash_1s_linear_infinite]" : ""}
           />
           
           {/* Start Zone */}
           <circle cx={level.startPoint.x} cy={level.startPoint.y} r={25} fill={status === GameStatus.PLAYING ? '#333' : '#22c55e'} opacity="0.5" />
           <circle cx={level.startPoint.x} cy={level.startPoint.y} r={status === GameStatus.IDLE ? 30 : 25} stroke="#22c55e" strokeWidth="2" fill="none" className="animate-ping" />
           <text x={level.startPoint.x} y={level.startPoint.y + 5} textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">START</text>

           {/* End Zone */}
           <circle cx={level.endPoint.x} cy={level.endPoint.y} r={25} fill="#3b82f6" opacity="0.5" />
           <text x={level.endPoint.x} y={level.endPoint.y + 5} textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">END</text>

           {/* Obstacles */}
           {renderObstacles()}
        </g>

        {/* --- UI LAYER (Untransformed) --- */}
        
        {/* Particles */}
        {particles.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.life * 3} fill={p.color} opacity={p.life} />
        ))}

        {/* Player Cursor (Spark) */}
        <g transform={`translate(${mousePos.x}, ${mousePos.y})`} style={{ pointerEvents: 'none' }}>
           <circle r="6" fill="white" filter="url(#glow)" />
           <circle r="10" stroke="white" strokeWidth="1" opacity="0.5" className="animate-ping" />
           {status === GameStatus.PLAYING && (
              <path d="M -8 0 L -20 0" stroke="cyan" strokeWidth="2" className="animate-pulse" transform={`rotate(${Math.random()*360})`} />
           )}
        </g>
        
      </svg>
      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: -20; }
        }
      `}</style>
    </div>
  );
};

export default GameCanvas;