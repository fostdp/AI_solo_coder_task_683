import { WaterState, LockState } from '../../../shared/types.js';

const GRAVITY = 9.81;
const FLOW_COEFFICIENT = 0.6;

export interface WaterwayHydraulicsConfig {
  chamberLength: number;
  chamberWidth: number;
  upstreamWaterLevel: number;
  downstreamWaterLevel: number;
  gateHeight: number;
}

export class WaterwayHydraulics {
  private config: WaterwayHydraulicsConfig;
  private state: WaterState;
  private prevFillingRate: number;
  private fillingRateMultiplier: number;

  constructor(config: WaterwayHydraulicsConfig) {
    this.config = config;
    this.prevFillingRate = 0;
    this.fillingRateMultiplier = 1.0;
    this.state = this.createInitialState();
  }

  setFillingRateMultiplier(multiplier: number): void {
    this.fillingRateMultiplier = Math.max(0.2, Math.min(3.0, multiplier));
  }

  getFillingRateMultiplier(): number {
    return this.fillingRateMultiplier;
  }

  private createInitialState(): WaterState {
    return {
      flowVelocity: 0,
      flowDirection: 0,
      waterLevelUpstream: this.config.upstreamWaterLevel,
      waterLevelDownstream: this.config.downstreamWaterLevel,
      waterLevelChamber: this.config.upstreamWaterLevel,
      fillingRate: { rate: 0, acceleration: 0, direction: 'stable' },
      upstreamFlow: 0,
      downstreamFlow: 0,
    };
  }

  getState(): WaterState {
    return { ...this.state, fillingRate: { ...this.state.fillingRate } };
  }

  reset(): void {
    this.state = this.createInitialState();
    this.prevFillingRate = 0;
  }

  step(lockState: LockState, dt: number): WaterState {
    let upstreamFlow = 0;
    let downstreamFlow = 0;

    if (lockState.upstreamGateOpen > 0.01) {
      const levelDiff = this.state.waterLevelUpstream - this.state.waterLevelChamber;
      upstreamFlow = this.calculateFlowThroughGate(levelDiff, lockState.upstreamGateOpen);
    }

    if (lockState.downstreamGateOpen > 0.01) {
      const levelDiff = this.state.waterLevelChamber - this.state.waterLevelDownstream;
      downstreamFlow = this.calculateFlowThroughGate(levelDiff, lockState.downstreamGateOpen);
    }

    this.state.upstreamFlow = upstreamFlow;
    this.state.downstreamFlow = downstreamFlow;

    const chamberArea = this.config.chamberLength * this.config.chamberWidth;
    const totalFlow = (upstreamFlow - downstreamFlow) * this.fillingRateMultiplier;
    const fillingRate = totalFlow / chamberArea;

    this.state.fillingRate = {
      rate: fillingRate,
      acceleration: (fillingRate - this.prevFillingRate) / Math.max(dt, 0.001),
      direction: fillingRate > 0.001 ? 'filling' : fillingRate < -0.001 ? 'draining' : 'stable',
    };
    this.prevFillingRate = fillingRate;

    this.state.waterLevelChamber += fillingRate * dt;

    const minLevel = Math.min(this.config.upstreamWaterLevel, this.config.downstreamWaterLevel);
    const maxLevel = Math.max(this.config.upstreamWaterLevel, this.config.downstreamWaterLevel);
    this.state.waterLevelChamber = Math.max(minLevel, Math.min(maxLevel, this.state.waterLevelChamber));

    const avgFlowVelocity = totalFlow / (this.config.chamberWidth * Math.max(1, this.state.waterLevelChamber));
    const damping = 0.95;
    this.state.flowVelocity = this.state.flowVelocity * damping + avgFlowVelocity * (1 - damping);
    this.state.flowDirection = this.state.flowVelocity >= 0 ? 1 : -1;

    return this.getState();
  }

  private calculateFlowThroughGate(levelDiff: number, gateOpen: number): number {
    const absDiff = Math.abs(levelDiff);
    const sign = Math.sign(levelDiff);
    const effectiveHeight = gateOpen * this.config.gateHeight;
    const velocity = Math.sqrt(2 * GRAVITY * absDiff);
    const flowArea = effectiveHeight * this.config.chamberWidth;
    return sign * FLOW_COEFFICIENT * flowArea * velocity;
  }

  getChamberArea(): number {
    return this.config.chamberLength * this.config.chamberWidth;
  }

  getChamberLength(): number {
    return this.config.chamberLength;
  }
}
