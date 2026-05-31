import { WaterState } from '../../../shared/types.js';

const WAVE_BASE_AMPLITUDE = 0.12;
const WAVE_FREQUENCY = 1.2;
const WAVE_LENGTH = 20;
const WATER_DENSITY = 1000;
const GRAVITY = 9.81;

export interface WaveDynamicsConfig {
  chamberWidth: number;
}

export class WaveDynamics {
  private config: WaveDynamicsConfig;
  private elapsedTime: number;
  private hydraulics: WaterState | null;

  constructor(config: WaveDynamicsConfig) {
    this.config = config;
    this.elapsedTime = 0;
    this.hydraulics = null;
  }

  step(hydraulicsState: WaterState, dt: number): void {
    this.elapsedTime += dt;
    this.hydraulics = hydraulicsState;
  }

  reset(): void {
    this.elapsedTime = 0;
    this.hydraulics = null;
  }

  private getFillingRateFactor(): number {
    if (!this.hydraulics) return 0;
    const absRate = Math.abs(this.hydraulics.fillingRate.rate);
    return Math.min(1.5, absRate * 50 + 0.1);
  }

  private getFlowFactor(): number {
    if (!this.hydraulics) return 0;
    return Math.min(1, Math.abs(this.hydraulics.flowVelocity) * 2);
  }

  getWaveAmplitude(): number {
    const fillingFactor = this.getFillingRateFactor();
    const flowFactor = this.getFlowFactor();
    return WAVE_BASE_AMPLITUDE * (fillingFactor + flowFactor);
  }

  getWaveHeightAtPosition(x: number): number {
    const amplitude = this.getWaveAmplitude();
    const fillingFactor = this.getFillingRateFactor();
    const phase1 = (x / WAVE_LENGTH) * Math.PI * 2 + this.elapsedTime * WAVE_FREQUENCY;
    const phase2 = (x / (WAVE_LENGTH * 0.6)) * Math.PI * 2 + this.elapsedTime * WAVE_FREQUENCY * 1.7;
    return amplitude * Math.sin(phase1) + amplitude * fillingFactor * 0.3 * Math.sin(phase2);
  }

  getWaveSlopeAtPosition(x: number): number {
    const amplitude = this.getWaveAmplitude();
    const fillingFactor = this.getFillingRateFactor();
    const phase1 = (x / WAVE_LENGTH) * Math.PI * 2 + this.elapsedTime * WAVE_FREQUENCY;
    const phase2 = (x / (WAVE_LENGTH * 0.6)) * Math.PI * 2 + this.elapsedTime * WAVE_FREQUENCY * 1.7;
    const slope1 = (amplitude * Math.PI * 2 / WAVE_LENGTH) * Math.cos(phase1);
    const slope2 = (amplitude * fillingFactor * 0.3 * Math.PI * 2 / (WAVE_LENGTH * 0.6)) * Math.cos(phase2);
    return slope1 + slope2;
  }

  getWaveForceAtPosition(x: number, shipDraft: number): { fx: number; fy: number } {
    if (!this.hydraulics) return { fx: 0, fy: 0 };

    const velocity = this.hydraulics.flowVelocity;
    const direction = this.hydraulics.flowDirection;
    const chamberWidth = this.config.chamberWidth;

    const forceMagnitude = 0.5 * WATER_DENSITY * shipDraft * velocity * velocity * chamberWidth * 0.1;
    const waveSlope = this.getWaveSlopeAtPosition(x);
    const buoyancyForce = WATER_DENSITY * GRAVITY * shipDraft * chamberWidth * 0.01;
    const fy = buoyancyForce * waveSlope;

    const fillingRateFactor = this.getFillingRateFactor();

    return {
      fx: direction * forceMagnitude * Math.abs(velocity) * fillingRateFactor,
      fy: fy * fillingRateFactor,
    };
  }
}
