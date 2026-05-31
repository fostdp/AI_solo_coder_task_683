export interface LockParams {
  id?: number;
  name: string;
  chamberLength: number;
  chamberWidth: number;
  upstreamWaterLevel: number;
  downstreamWaterLevel: number;
  gateHeight: number;
  maxGateSpeed: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CrossingLog {
  id?: number;
  shipName: string;
  shipDraft: number;
  gateSpeed: number;
  crossingTime: number;
  collisionRisk: number;
  hasCollision: boolean;
  score: number;
  waterLevelDiff: number;
  collisionEvents?: string;
  createdAt?: string;
}

export interface ShipState {
  x: number;
  y: number;
  heading: number;
  speed: number;
  draft: number;
  length: number;
  width: number;
}

export interface LockState {
  upstreamGateOpen: number;
  downstreamGateOpen: number;
  gateSpeed: number;
  chamberWaterLevel: number;
}

export interface FillingRateState {
  rate: number;
  acceleration: number;
  direction: 'filling' | 'draining' | 'stable';
}

export interface WaterState {
  flowVelocity: number;
  flowDirection: number;
  waterLevelUpstream: number;
  waterLevelDownstream: number;
  waterLevelChamber: number;
  fillingRate: FillingRateState;
  upstreamFlow: number;
  downstreamFlow: number;
}

export type GameStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface CollisionEvent {
  id: string;
  timestamp: number;
  position: { x: number; y: number };
  severity: number;
  type: 'wall' | 'gate' | 'ship';
  relativeSpeed: number;
  fillingRateAtEvent: number;
  shipIndex: number;
}

export interface GameState {
  status: GameStatus;
  ship: ShipState;
  ships?: ShipState[];
  lock: LockState;
  water: WaterState;
  score: number;
  timeElapsed: number;
  hasCollision: boolean;
  maxCollisionRisk: number;
  collisionEvents?: CollisionEvent[];
}

export interface NavigationAnalysis {
  totalCrossings: number;
  avgCrossingTime: number;
  avgScore: number;
  collisionRate: number;
  avgCollisionRisk: number;
  fastestCrossing: CrossingLog | null;
  safetyScore: number;
  riskDistribution: { low: number; medium: number; high: number };
  fillingRateCorrelation: number;
  recentTrend: 'improving' | 'stable' | 'declining';
}

export interface CanalRecord {
  id?: number;
  name: string;
  dynasty: string;
  location: string;
  length: number;
  lockCount: number;
  maxDraft: number;
  description: string;
  createdAt?: string;
}

export interface WaterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
}
