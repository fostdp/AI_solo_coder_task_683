import { create } from 'zustand';
import { GameState, LockParams, CrossingLog, WaterParticle } from '../../shared/types.js';
import { GameEngine, GameEngineConfig } from '../physics/gameEngine.js';
import { crossingLogsApi, lockParamsApi } from '../api/client.js';

interface GameStore {
  gameEngine: GameEngine | null;
  gameState: GameState | null;
  particles: WaterParticle[];
  lockParams: LockParams | null;
  crossingLogs: CrossingLog[];
  highScore: CrossingLog | null;
  isLoading: boolean;
  error: string | null;
  animationFrame: number | null;
  lastTime: number;
  gateSpeed: number;
  shipDraft: number;
  shipThrust: number;
  shipHeading: number;
  fillingRateMultiplier: number;
  upstreamGateOpen: boolean;
  downstreamGateOpen: boolean;

  initGameEngine: (lockParams: LockParams) => void;
  setGateSpeed: (speed: number) => void;
  setFillingRateMultiplier: (multiplier: number) => void;
  setShipDraft: (draft: number) => void;
  setShipThrust: (thrust: number) => void;
  setShipHeading: (heading: number) => void;
  toggleUpstreamGate: () => void;
  toggleDownstreamGate: () => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  gameLoop: () => void;
  saveScore: (shipName: string) => Promise<void>;
  fetchLockParams: () => Promise<void>;
  fetchCrossingLogs: () => Promise<void>;
  fetchHighScore: () => Promise<void>;
}

const DEFAULT_LOCK_PARAMS: LockParams = {
  id: 1,
  name: '京杭运河淮安闸',
  chamberLength: 280,
  chamberWidth: 34,
  upstreamWaterLevel: 15.5,
  downstreamWaterLevel: 8.2,
  gateHeight: 10,
  maxGateSpeed: 1.0,
};

export const useGameStore = create<GameStore>((set, get) => ({
  gameEngine: null,
  gameState: null,
  particles: [],
  lockParams: null,
  crossingLogs: [],
  highScore: null,
  isLoading: false,
  error: null,
  animationFrame: null,
  lastTime: 0,
  gateSpeed: 0.5,
  shipDraft: 2.5,
  shipThrust: 0.5,
  shipHeading: 0,
  fillingRateMultiplier: 1.0,
  upstreamGateOpen: false,
  downstreamGateOpen: false,

  initGameEngine: (lockParams: LockParams = DEFAULT_LOCK_PARAMS) => {
    const config: GameEngineConfig = {
      waterConfig: {
        chamberLength: lockParams.chamberLength,
        chamberWidth: lockParams.chamberWidth,
        upstreamWaterLevel: lockParams.upstreamWaterLevel,
        downstreamWaterLevel: lockParams.downstreamWaterLevel,
        gateHeight: lockParams.gateHeight,
      },
      shipConfig: {
        initialX: -lockParams.chamberLength / 2 - 50,
        initialY: 0,
        length: 40,
        width: 10,
        maxDraft: 4,
        minDraft: 1,
      },
    };

    const engine = new GameEngine(config);
    set({
      gameEngine: engine,
      gameState: engine.getState(),
      particles: [],
      lockParams,
      gateSpeed: 0.5,
      shipDraft: 2.5,
      shipThrust: 0.5,
      shipHeading: 0,
      fillingRateMultiplier: 1.0,
      upstreamGateOpen: false,
      downstreamGateOpen: false,
    });
  },

  setGateSpeed: (speed: number) => {
    const { gameEngine } = get();
    if (gameEngine) {
      gameEngine.setGateSpeed(speed);
      set({ gateSpeed: speed });
    }
  },

  setFillingRateMultiplier: (multiplier: number) => {
    const { gameEngine } = get();
    if (gameEngine) {
      gameEngine.setFillingRateMultiplier(multiplier);
      set({ fillingRateMultiplier: multiplier });
    }
  },

  setShipDraft: (draft: number) => {
    const { gameEngine } = get();
    if (gameEngine) {
      gameEngine.setShipDraft(draft);
      set({ shipDraft: draft });
    }
  },

  setShipThrust: (thrust: number) => {
    const { gameEngine } = get();
    if (gameEngine) {
      gameEngine.setThrust(thrust);
      set({ shipThrust: thrust });
    }
  },

  setShipHeading: (heading: number) => {
    const { gameEngine } = get();
    if (gameEngine) {
      gameEngine.setTargetHeading(heading);
      set({ shipHeading: heading });
    }
  },

  toggleUpstreamGate: () => {
    const { gameEngine, upstreamGateOpen } = get();
    if (gameEngine) {
      const newState = !upstreamGateOpen;
      gameEngine.openGate('upstream', newState);
      set({ upstreamGateOpen: newState });
    }
  },

  toggleDownstreamGate: () => {
    const { gameEngine, downstreamGateOpen } = get();
    if (gameEngine) {
      const newState = !downstreamGateOpen;
      gameEngine.openGate('downstream', newState);
      set({ downstreamGateOpen: newState });
    }
  },

  startGame: () => {
    const { gameEngine } = get();
    if (gameEngine) {
      gameEngine.start();
      set({ lastTime: performance.now() });
      get().gameLoop();
    }
  },

  pauseGame: () => {
    const { gameEngine, animationFrame } = get();
    if (gameEngine) {
      gameEngine.pause();
    }
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      set({ animationFrame: null });
    }
  },

  resumeGame: () => {
    const { gameEngine } = get();
    if (gameEngine) {
      gameEngine.resume();
      set({ lastTime: performance.now() });
      get().gameLoop();
    }
  },

  resetGame: () => {
    const { gameEngine, animationFrame } = get();
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }
    if (gameEngine) {
      gameEngine.reset();
      set({
        gameState: gameEngine.getState(),
        particles: [],
        animationFrame: null,
        upstreamGateOpen: false,
        downstreamGateOpen: false,
      });
    }
  },

  gameLoop: () => {
    const { gameEngine, lastTime } = get();
    if (!gameEngine) return;

    const currentTime = performance.now();
    const dt = Math.min((currentTime - lastTime) / 1000, 0.05);

    const newState = gameEngine.step(dt);
    const particles = gameEngine.getParticles();

    set({
      gameState: newState,
      particles,
      lastTime: currentTime,
    });

    if (newState.status === 'running') {
      const frame = requestAnimationFrame(() => get().gameLoop());
      set({ animationFrame: frame });
    } else if (newState.status === 'completed') {
      set({ animationFrame: null });
    }
  },

  saveScore: async (shipName: string) => {
    const { gameState, lockParams } = get();
    if (!gameState || !lockParams) return;

    set({ isLoading: true, error: null });
    try {
      await crossingLogsApi.create({
        shipName,
        shipDraft: gameState.ship.draft,
        gateSpeed: gameState.lock.gateSpeed,
        crossingTime: gameState.timeElapsed,
        collisionRisk: gameState.maxCollisionRisk,
        hasCollision: gameState.hasCollision,
        score: gameState.score,
        waterLevelDiff: lockParams.upstreamWaterLevel - lockParams.downstreamWaterLevel,
        collisionEvents: JSON.stringify(gameState.collisionEvents || []),
      });
      await get().fetchCrossingLogs();
      await get().fetchHighScore();
    } catch (_error) {
      set({ error: '保存失败，请重试' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchLockParams: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await lockParamsApi.getAll();
      if (response.success && response.data.length > 0) {
        get().initGameEngine(response.data[0]);
      } else {
        get().initGameEngine(DEFAULT_LOCK_PARAMS);
      }
    } catch (_error) {
      get().initGameEngine(DEFAULT_LOCK_PARAMS);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchCrossingLogs: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await crossingLogsApi.getAll(20);
      if (response.success) {
        set({ crossingLogs: response.data });
      }
    } catch (_error) {
      set({ error: '加载历史记录失败' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchHighScore: async () => {
    try {
      const response = await crossingLogsApi.getHighScore();
      if (response.success) {
        set({ highScore: response.data });
      }
    } catch (_error) {
      // Silently fail
    }
  },
}));

export default useGameStore;
