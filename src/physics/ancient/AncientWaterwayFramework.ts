import { GameState, LockState, GameStatus, WaterParticle, CollisionEvent, ShipState } from '../../../shared/types.js';
import { WaterwayHydraulics, WaterwayHydraulicsConfig } from './WaterwayHydraulics.js';
import { WaveDynamics, WaveDynamicsConfig } from './WaveDynamics.js';
import { ShipManeuver, ShipManeuverConfig } from './ShipManeuver.js';
import { CollisionEventStore } from './CollisionEventStore.js';

const WAVE_RESISTANCE_COEFF = 0.15;
const SHIP_INTERACTION_DIST = 50;
const SHIP_SUCTION_COEFF = 0.3;

export interface AncientFrameworkConfig {
  hydraulicsConfig: WaterwayHydraulicsConfig;
  shipConfig: ShipManeuverConfig;
  waveConfig: WaveDynamicsConfig;
}

export class AncientWaterwayFramework {
  private hydraulics: WaterwayHydraulics;
  private waveDynamics: WaveDynamics;
  private ships: ShipManeuver[];
  private collisionStore: CollisionEventStore;
  private config: AncientFrameworkConfig;
  private lockState: LockState;
  private timeElapsed: number;
  private maxCollisionRisk: number;
  private hasCollision: boolean;
  private particles: WaterParticle[];
  private lastParticleTime: number;
  private status: GameStatus;

  constructor(config: AncientFrameworkConfig) {
    this.config = config;
    this.hydraulics = new WaterwayHydraulics(config.hydraulicsConfig);
    this.waveDynamics = new WaveDynamics(config.waveConfig);
    this.ships = [new ShipManeuver(config.shipConfig)];
    this.collisionStore = new CollisionEventStore();
    this.lockState = {
      upstreamGateOpen: 0,
      downstreamGateOpen: 0,
      gateSpeed: 0.5,
      chamberWaterLevel: config.hydraulicsConfig.upstreamWaterLevel,
    };
    this.timeElapsed = 0;
    this.maxCollisionRisk = 0;
    this.hasCollision = false;
    this.particles = [];
    this.lastParticleTime = 0;
    this.status = 'idle';
  }

  addShip(config: Partial<ShipManeuverConfig> = {}): number {
    const defaultConfig = this.config.shipConfig;
    const newConfig: ShipManeuverConfig = {
      ...defaultConfig,
      initialX: (defaultConfig.initialX || 0) - 30 * this.ships.length,
      initialY: (defaultConfig.initialY || 0) + (Math.random() - 0.5) * 5,
      ...config,
    };
    this.ships.push(new ShipManeuver(newConfig));
    return this.ships.length - 1;
  }

  getShipCount(): number {
    return this.ships.length;
  }

  getCollisionEvents(): CollisionEvent[] {
    return this.collisionStore.getAll();
  }

  setGateSpeed(speed: number): void {
    this.lockState.gateSpeed = Math.max(0.1, Math.min(1, speed));
  }

  setFillingRateMultiplier(multiplier: number): void {
    this.hydraulics.setFillingRateMultiplier(multiplier);
  }

  getFillingRateMultiplier(): number {
    return this.hydraulics.getFillingRateMultiplier();
  }

  setShipDraft(draft: number, shipIndex = 0): void {
    if (this.ships[shipIndex]) {
      this.ships[shipIndex].setDraft(draft);
    }
  }

  setThrust(thrust: number, shipIndex = 0): void {
    if (this.ships[shipIndex]) {
      this.ships[shipIndex].setThrust(thrust);
    }
  }

  setTargetHeading(heading: number, shipIndex = 0): void {
    if (this.ships[shipIndex]) {
      this.ships[shipIndex].setTargetHeading(heading);
    }
  }

  setAllShipsThrust(thrust: number): void {
    this.ships.forEach(ship => ship.setThrust(thrust));
  }

  setAllShipsHeading(heading: number): void {
    this.ships.forEach(ship => ship.setTargetHeading(heading));
  }

  openGate(gate: 'upstream' | 'downstream', open: boolean): void {
    if (gate === 'upstream') {
      this.lockState.upstreamGateOpen = open ? 1 : 0;
    } else {
      this.lockState.downstreamGateOpen = open ? 1 : 0;
    }
  }

  reset(): void {
    this.hydraulics.reset();
    this.waveDynamics.reset();
    this.ships.forEach(ship => ship.reset());
    while (this.ships.length > 1) {
      this.ships.pop();
    }
    this.collisionStore.clear();
    this.lockState = {
      upstreamGateOpen: 0,
      downstreamGateOpen: 0,
      gateSpeed: 0.5,
      chamberWaterLevel: this.config.hydraulicsConfig.upstreamWaterLevel,
    };
    this.timeElapsed = 0;
    this.maxCollisionRisk = 0;
    this.hasCollision = false;
    this.particles = [];
    this.lastParticleTime = 0;
    this.status = 'idle';
  }

  step(dt: number): GameState {
    if (this.status !== 'running') {
      return this.buildGameState(this.status);
    }

    this.timeElapsed += dt;

    const hydraulicsState = this.hydraulics.step(this.lockState, dt);

    this.waveDynamics.step(hydraulicsState, dt);

    let anyPassed = false;
    for (let i = 0; i < this.ships.length; i++) {
      if (this.ships.length > 1) {
        const interactionForce = this.calculateShipInteractionForce(i);
        const shipState = this.ships[i].getState();
        shipState.x += interactionForce.fx * dt * 0.001;
        shipState.y += interactionForce.fy * dt * 0.001;
        this.ships[i].setState(shipState);
      }

      this.ships[i].step(hydraulicsState, this.waveDynamics, this.lockState, dt);

      const collisionResult = this.ships[i].checkCollision(
        this.lockState,
        this.config.hydraulicsConfig.chamberLength
      );

      if (collisionResult.risk > this.maxCollisionRisk) {
        this.maxCollisionRisk = collisionResult.risk;
      }
      if (collisionResult.collided) {
        this.hasCollision = true;
        const shipState = this.ships[i].getState();
        this.collisionStore.record({
          timestamp: this.timeElapsed,
          position: { x: shipState.x, y: shipState.y },
          severity: collisionResult.risk,
          type: collisionResult.type || 'wall',
          relativeSpeed: collisionResult.relativeSpeed,
          fillingRateAtEvent: hydraulicsState.fillingRate.rate,
          shipIndex: i,
        });
      }

      if (this.ships[i].hasPassedLock(this.config.hydraulicsConfig.chamberLength)) {
        anyPassed = true;
      }
    }

    this.updateParticles(dt, hydraulicsState);

    this.lockState.chamberWaterLevel = hydraulicsState.waterLevelChamber;

    if (anyPassed) {
      this.status = 'completed';
    }

    return this.buildGameState(this.status);
  }

  private calculateShipInteractionForce(shipIndex: number): { fx: number; fy: number } {
    const shipStates = this.ships.map(s => s.getState());
    const currentShip = shipStates[shipIndex];
    let totalFx = 0;
    let totalFy = 0;

    for (let i = 0; i < shipStates.length; i++) {
      if (i === shipIndex) continue;
      const otherShip = shipStates[i];
      const dx = otherShip.x - currentShip.x;
      const dy = otherShip.y - currentShip.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < SHIP_INTERACTION_DIST && distance > 0.1) {
        const normalizedDistance = distance / SHIP_INTERACTION_DIST;
        const distanceFactor = 1 - normalizedDistance;

        const waveResistance = WAVE_RESISTANCE_COEFF * currentShip.speed * otherShip.speed * distanceFactor;
        const suctionForce = SHIP_SUCTION_COEFF * (1 / (distance * distance)) * distanceFactor;

        const directionX = dx / distance;
        const directionY = dy / distance;

        totalFx += -directionX * (waveResistance + suctionForce);
        totalFy += -directionY * suctionForce * 0.5;
      }
    }

    return { fx: totalFx * 100, fy: totalFy * 50 };
  }

  private updateParticles(dt: number, hydraulicsState: { flowVelocity: number; flowDirection: number }): void {
    this.lastParticleTime += dt;
    const flowSpeed = Math.abs(hydraulicsState.flowVelocity);

    if (this.lastParticleTime > 0.05 && flowSpeed > 0.1) {
      this.lastParticleTime = 0;
      const particleCount = Math.floor(flowSpeed * 5) + 1;

      for (let i = 0; i < particleCount; i++) {
        const side = Math.random() > 0.5 ? -1 : 1;
        this.particles.push({
          x: side * this.config.hydraulicsConfig.chamberLength / 2 + (Math.random() - 0.5) * 10,
          y: (Math.random() - 0.5) * 30,
          vx: hydraulicsState.flowDirection * (flowSpeed + Math.random() * 2),
          vy: (Math.random() - 0.5) * 0.5,
          alpha: 0.3 + Math.random() * 0.4,
          life: 1,
        });
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt * 5;
      p.y += p.vy * dt * 5;
      p.life -= dt * 0.5;
      p.alpha = Math.max(0, p.life * 0.7);

      if (p.life <= 0 ||
          Math.abs(p.x) > this.config.hydraulicsConfig.chamberLength / 2 + 50 ||
          Math.abs(p.y) > 40) {
        this.particles.splice(i, 1);
      }
    }

    if (this.particles.length > 200) {
      this.particles = this.particles.slice(-200);
    }
  }

  getParticles(): WaterParticle[] {
    return [...this.particles];
  }

  getState(): GameState {
    return this.buildGameState(this.status);
  }

  start(): void {
    this.status = 'running';
  }

  pause(): void {
    if (this.status === 'running') {
      this.status = 'paused';
    }
  }

  resume(): void {
    if (this.status === 'paused') {
      this.status = 'running';
    }
  }

  calculateScore(): number {
    let score = 100;
    score -= 0.3 * this.timeElapsed;
    score -= 50 * this.maxCollisionRisk;
    if (this.hasCollision) score -= 50;
    if (this.timeElapsed < 120) score += 20;
    return Math.max(0, Math.min(100, score));
  }

  private buildGameState(status: GameStatus): GameState {
    const shipState: ShipState = this.ships[0]?.getState() || {
      x: 0, y: 0, heading: 0, speed: 0, draft: 0, length: 0, width: 0,
    };
    const waterState = this.hydraulics.getState();

    return {
      status,
      ship: shipState,
      ships: this.ships.map(s => s.getState()),
      lock: { ...this.lockState },
      water: waterState,
      score: this.calculateScore(),
      timeElapsed: this.timeElapsed,
      hasCollision: this.hasCollision,
      maxCollisionRisk: this.maxCollisionRisk,
      collisionEvents: this.collisionStore.getAll(),
    };
  }
}
