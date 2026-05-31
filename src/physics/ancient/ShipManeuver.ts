import { ShipState, LockState, WaterState } from '../../../shared/types.js';
import { WaveDynamics } from './WaveDynamics.js';

const SHIP_MASS = 50000;
const DAMPING_X = 500;
const DAMPING_Y = 200;
const SHIP_POWER = 20000;
const HEAVE_RESPONSE = 0.8;
const SURGE_RESPONSE = 0.4;
const ROLL_RESPONSE = 0.6;

export interface ShipManeuverConfig {
  initialX: number;
  initialY: number;
  length: number;
  width: number;
  maxDraft: number;
  minDraft: number;
}

interface ShipInternalState extends ShipState {
  velocityY: number;
  heave: number;
  roll: number;
}

export class ShipManeuver {
  private config: ShipManeuverConfig;
  private state: ShipInternalState;
  private targetHeading: number;
  private thrust: number;

  constructor(config: ShipManeuverConfig) {
    this.config = config;
    this.state = this.createInitialState();
    this.targetHeading = 0;
    this.thrust = 0;
  }

  private createInitialState(): ShipInternalState {
    return {
      x: this.config.initialX,
      y: this.config.initialY,
      heading: 0,
      speed: 0,
      velocityY: 0,
      heave: 0,
      roll: 0,
      draft: (this.config.maxDraft + this.config.minDraft) / 2,
      length: this.config.length,
      width: this.config.width,
    };
  }

  getState(): ShipState {
    return {
      x: this.state.x,
      y: this.state.y,
      heading: this.state.heading,
      speed: this.state.speed,
      draft: this.state.draft,
      length: this.state.length,
      width: this.state.width,
    };
  }

  getInternalState(): ShipInternalState {
    return { ...this.state };
  }

  setState(state: Partial<ShipState & { velocityY: number }>): void {
    this.state = { ...this.state, ...state };
  }

  setDraft(draft: number): void {
    this.state.draft = Math.max(this.config.minDraft, Math.min(this.config.maxDraft, draft));
  }

  setTargetHeading(heading: number): void {
    this.targetHeading = heading;
  }

  setThrust(thrust: number): void {
    this.thrust = Math.max(-1, Math.min(1, thrust));
  }

  reset(): void {
    this.state = this.createInitialState();
    this.targetHeading = 0;
    this.thrust = 0;
  }

  step(hydraulicsState: WaterState, waveDynamics: WaveDynamics, lockState: LockState, dt: number): void {
    const waveForce = waveDynamics.getWaveForceAtPosition(this.state.x, this.state.draft);
    const fillingRate = hydraulicsState.fillingRate;
    const draftRatio = this.state.draft / this.config.maxDraft;

    const heaveForce = HEAVE_RESPONSE * fillingRate.rate * SHIP_MASS * draftRatio;
    this.state.heave += heaveForce * dt;
    this.state.heave *= 0.95;

    const surgeForce = SURGE_RESPONSE * fillingRate.rate * hydraulicsState.flowDirection * SHIP_MASS * draftRatio * 0.01;

    const waveSlope = waveDynamics.getWaveSlopeAtPosition(this.state.x);
    const rollFromWaves = ROLL_RESPONSE * waveSlope * draftRatio;
    const rollFromFilling = fillingRate.acceleration * 0.01 * draftRatio;
    this.state.roll = (rollFromWaves + rollFromFilling) * 0.9 + this.state.roll * 0.1;

    const thrustForce = this.thrust * SHIP_POWER * (1 - draftRatio * 0.3);
    const dampingForceX = -DAMPING_X * this.state.speed * Math.abs(this.state.speed);
    const dampingForceY = -DAMPING_Y * this.state.velocityY * Math.abs(this.state.velocityY);

    const totalForceX = waveForce.fx + thrustForce * Math.cos(this.state.heading) + dampingForceX + surgeForce;
    const totalForceY = waveForce.fy + thrustForce * Math.sin(this.state.heading) * 0.5 + dampingForceY;

    const effectiveMass = SHIP_MASS * (1 + draftRatio * 0.5);
    const accelerationX = totalForceX / effectiveMass;
    const accelerationY = totalForceY / (SHIP_MASS * 0.1 * (1 + draftRatio * 0.5));

    this.state.speed += accelerationX * dt;
    this.state.velocityY += accelerationY * dt;

    const maxSpeed = 5 * (1 - draftRatio * 0.4);
    if (Math.abs(this.state.speed) > maxSpeed) {
      this.state.speed = Math.sign(this.state.speed) * maxSpeed;
    }

    this.state.x += this.state.speed * dt;
    this.state.y += this.state.velocityY * dt + Math.sin(this.state.heading) * this.state.speed * dt * 0.1;

    const headingError = this.targetHeading - this.state.heading;
    this.state.heading += headingError * 0.5 * dt / (1 + draftRatio);

    this.enforceWallBounds(lockState);
  }

  private enforceWallBounds(lockState: LockState): void {
    const chamberHalfWidth = 17;
    const wallMargin = this.state.width / 2 + 0.5;
    if (this.state.y > chamberHalfWidth - wallMargin) {
      this.state.y = chamberHalfWidth - wallMargin;
      this.state.velocityY = -Math.abs(this.state.velocityY) * 0.3;
      this.state.speed *= 0.9;
    }
    if (this.state.y < -chamberHalfWidth + wallMargin) {
      this.state.y = -chamberHalfWidth + wallMargin;
      this.state.velocityY = Math.abs(this.state.velocityY) * 0.3;
      this.state.speed *= 0.9;
    }
    void lockState;
  }

  checkCollision(lockState: LockState, chamberLength: number): {
    collided: boolean;
    risk: number;
    type?: 'wall' | 'gate';
    relativeSpeed: number;
  } {
    const chamberHalfWidth = 17;
    const wallMargin = this.state.width / 2 + 0.5;

    const distanceToTopWall = chamberHalfWidth - wallMargin - Math.abs(this.state.y);
    const normalizedDistance = Math.max(0, distanceToTopWall) / chamberHalfWidth;
    const distanceRisk = 1 - normalizedDistance;
    const speedRisk = Math.min(1, Math.abs(this.state.speed) / 5);
    const collisionRisk = 0.7 * distanceRisk + 0.3 * speedRisk;

    let collided = false;
    let collisionType: 'wall' | 'gate' | undefined;

    if (Math.abs(this.state.y) >= chamberHalfWidth - wallMargin * 0.5) {
      collided = true;
      collisionType = 'wall';
    }

    const gateCollisionMargin = this.state.length / 2 + 1;
    const upstreamGateX = -chamberLength / 2;
    const downstreamGateX = chamberLength / 2;

    if (lockState.upstreamGateOpen < 0.9 &&
        this.state.x < upstreamGateX + gateCollisionMargin &&
        this.state.x > upstreamGateX - gateCollisionMargin) {
      collided = true;
      collisionType = 'gate';
    }

    if (lockState.downstreamGateOpen < 0.9 &&
        this.state.x > downstreamGateX - gateCollisionMargin &&
        this.state.x < downstreamGateX + gateCollisionMargin) {
      collided = true;
      collisionType = 'gate';
    }

    return {
      collided,
      risk: Math.max(0, Math.min(1, collisionRisk)),
      type: collisionType,
      relativeSpeed: Math.abs(this.state.speed),
    };
  }

  hasPassedLock(chamberLength: number): boolean {
    return this.state.x > chamberLength / 2 + this.state.length;
  }

  isInChamber(chamberLength: number): boolean {
    return this.state.x > -chamberLength / 2 && this.state.x < chamberLength / 2;
  }
}
