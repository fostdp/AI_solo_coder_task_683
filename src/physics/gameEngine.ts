import {
  AncientWaterwayFramework,
  AncientFrameworkConfig,
} from './ancient/index.js';
import { GameState, WaterParticle, CollisionEvent } from '../../shared/types.js';
import { WaterwayHydraulicsConfig } from './ancient/WaterwayHydraulics.js';
import { ShipManeuverConfig } from './ancient/ShipManeuver.js';
import { WaveDynamicsConfig } from './ancient/WaveDynamics.js';

export interface GameEngineConfig {
  waterConfig: WaterwayHydraulicsConfig;
  shipConfig: ShipManeuverConfig;
}

export class GameEngine {
  private framework: AncientWaterwayFramework;
  private config: GameEngineConfig;

  constructor(config: GameEngineConfig) {
    this.config = config;
    const waveConfig: WaveDynamicsConfig = {
      chamberWidth: config.waterConfig.chamberWidth,
    };
    const frameworkConfig: AncientFrameworkConfig = {
      hydraulicsConfig: config.waterConfig,
      shipConfig: config.shipConfig,
      waveConfig,
    };
    this.framework = new AncientWaterwayFramework(frameworkConfig);
  }

  addShip(config: Partial<ShipManeuverConfig> = {}): void {
    this.framework.addShip(config);
  }

  getShipCount(): number {
    return this.framework.getShipCount();
  }

  getState(): GameState {
    return this.framework.getState();
  }

  getParticles(): WaterParticle[] {
    return this.framework.getParticles();
  }

  setGateSpeed(speed: number): void {
    this.framework.setGateSpeed(speed);
  }

  setFillingRateMultiplier(multiplier: number): void {
    this.framework.setFillingRateMultiplier(multiplier);
  }

  getFillingRateMultiplier(): number {
    return this.framework.getFillingRateMultiplier();
  }

  setShipDraft(draft: number, shipIndex = 0): void {
    this.framework.setShipDraft(draft, shipIndex);
  }

  setThrust(thrust: number, shipIndex = 0): void {
    this.framework.setThrust(thrust, shipIndex);
  }

  setTargetHeading(heading: number, shipIndex = 0): void {
    this.framework.setTargetHeading(heading, shipIndex);
  }

  setAllShipsThrust(thrust: number): void {
    this.framework.setAllShipsThrust(thrust);
  }

  setAllShipsHeading(heading: number): void {
    this.framework.setAllShipsHeading(heading);
  }

  openGate(gate: 'upstream' | 'downstream', open: boolean): void {
    this.framework.openGate(gate, open);
  }

  reset(): void {
    this.framework.reset();
  }

  step(dt: number): GameState {
    return this.framework.step(dt);
  }

  start(): void {
    this.framework.start();
  }

  pause(): void {
    this.framework.pause();
  }

  resume(): void {
    this.framework.resume();
  }

  getCollisionEvents(): CollisionEvent[] {
    return this.framework.getCollisionEvents();
  }

  calculateScore(): number {
    return this.framework.calculateScore();
  }

  getFramework(): AncientWaterwayFramework {
    return this.framework;
  }
}

export default GameEngine;
