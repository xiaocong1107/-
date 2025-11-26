import { Difficulty, LevelConfig } from './types';

export const LEVEL_CONFIGS: Record<Difficulty, LevelConfig> = {
  [Difficulty.EASY]: {
    id: Difficulty.EASY,
    name: '新手回路',
    description: '温柔的入门体验。宽阔的通道，平缓的弯道。',
    strokeWidth: 55,
    color: '#22d3ee', // Cyan-400
    startPoint: { x: 50, y: 300 },
    endPoint: { x: 750, y: 300 },
    pathData: 'M 50 300 C 200 300, 200 100, 400 100 C 600 100, 600 300, 750 300'
  },
  [Difficulty.MEDIUM]: {
    id: Difficulty.MEDIUM,
    name: '技术员专线',
    description: '更窄的路径，更急的转弯，考验手稳的时候到了。',
    strokeWidth: 40,
    color: '#a78bfa', // Violet-400
    startPoint: { x: 50, y: 500 },
    endPoint: { x: 750, y: 100 },
    pathData: 'M 50 500 C 150 500, 150 200, 250 200 C 350 200, 350 400, 450 400 C 550 400, 550 100, 750 100'
  },
  [Difficulty.HARD]: {
    id: Difficulty.HARD,
    name: '高压禁区',
    description: '极度危险。锐利折角配合巡逻电球。',
    strokeWidth: 28,
    color: '#f472b6', // Pink-400
    startPoint: { x: 40, y: 40 },
    endPoint: { x: 760, y: 560 },
    pathData: 'M 40 40 L 150 40 L 150 500 L 250 500 L 250 100 L 350 100 L 350 450 L 450 450 L 450 50 L 550 50 L 550 550 L 760 550 L 760 560',
    obstacles: [
      { id: 'h1', type: 'patroller', x: 350, y: 275, size: 15, speed: 2, rangeY: 120 }
    ]
  },
  [Difficulty.EXPERT]: {
    id: Difficulty.EXPERT,
    name: '专家挑战',
    description: '不仅要稳，还要准。注意避开移动的高能粒子。',
    strokeWidth: 24,
    color: '#facc15', // Yellow-400
    startPoint: { x: 50, y: 300 },
    endPoint: { x: 750, y: 300 },
    pathData: 'M 50 300 C 100 300, 100 50, 200 50 L 300 50 L 300 550 L 400 550 L 400 50 L 500 50 L 500 550 L 600 550 C 700 550, 700 300, 750 300',
    obstacles: [
      { id: 'e1', type: 'patroller', x: 250, y: 300, size: 12, speed: 3, rangeY: 200 },
      { id: 'e2', type: 'patroller', x: 450, y: 300, size: 12, speed: 3.5, rangeY: 200 },
      { id: 'e3', type: 'patroller', x: 550, y: 300, size: 12, speed: 2, rangeX: 50 }
    ]
  },
  [Difficulty.HELL]: {
    id: Difficulty.HELL,
    name: '虚空深渊',
    description: '绝望的精准度测试。这里没有容错空间。',
    strokeWidth: 18,
    color: '#ef4444', // Red-500
    startPoint: { x: 400, y: 300 },
    endPoint: { x: 400, y: 40 },
    pathData: `
      M 400 300 
      m -20 0 a 20 20 0 1 0 40 0 a 20 20 0 1 0 -40 0 
      M 400 280 
      C 100 280, 100 500, 400 500 
      C 700 500, 700 200, 400 200 
      C 200 200, 200 400, 400 400 
      C 500 400, 600 300, 600 150 
      S 450 50, 400 40
    `
  },
  [Difficulty.ULTIMATE]: {
    id: Difficulty.ULTIMATE,
    name: '终极试炼',
    description: '旋转的死亡射线。只有神选之人才可能通过。',
    strokeWidth: 35,
    color: '#d946ef', // Fuchsia-500
    startPoint: { x: 100, y: 100 },
    endPoint: { x: 700, y: 500 },
    pathData: 'M 100 100 L 700 100 L 700 500 L 100 500 L 100 200 L 600 200 L 600 400 L 200 400 L 200 300 L 500 300 L 500 350',
    obstacles: [
      { id: 'u1', type: 'spinner', x: 400, y: 100, size: 90, width: 8, rotationSpeed: 2 },
      { id: 'u2', type: 'spinner', x: 400, y: 500, size: 90, width: 8, rotationSpeed: -2 },
      { id: 'u3', type: 'spinner', x: 100, y: 350, size: 70, width: 8, rotationSpeed: 3 },
      { id: 'u4', type: 'spinner', x: 600, y: 300, size: 70, width: 8, rotationSpeed: -3 },
    ]
  }
};