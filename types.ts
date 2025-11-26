export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  EXPERT = 'EXPERT',
  HELL = 'HELL',
  ULTIMATE = 'ULTIMATE'
}

export type ObstacleType = 'patroller' | 'spinner';

export interface Obstacle {
  id: string;
  type: ObstacleType;
  x: number;
  y: number;
  size: number; // Radius for patroller, Length for spinner
  width?: number; // Thickness for spinner
  speed?: number;
  rangeX?: number;
  rangeY?: number;
  rotationSpeed?: number; // Degrees per frame or second
  initialAngle?: number;
}

export interface LevelConfig {
  id: Difficulty;
  name: string;
  pathData: string;
  strokeWidth: number;
  startPoint: { x: number; y: number };
  endPoint: { x: number; y: number };
  color: string;
  description: string;
  obstacles?: Obstacle[];
}

export interface GameResult {
  status: GameStatus;
  difficulty: Difficulty;
  timeTaken: number;
}