import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { GameState, WaterParticle, LockParams, ShipState } from '../../shared/types.js';

interface GameCanvasProps {
  className?: string;
}

export default function GameCanvas({ className = '' }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { gameState, particles, lockParams } = useGameStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState || !lockParams) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    render(ctx, rect.width, rect.height, gameState, particles, lockParams);
  }, [gameState, particles, lockParams]);

  return (
    <canvas
      ref={canvasRef}
      className={`w-full h-full bg-gradient-to-b from-amber-50 to-amber-100 rounded-lg ${className}`}
      style={{ aspectRatio: '4/3' }}
    />
  );
}

function render(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  gameState: GameState,
  particles: WaterParticle[],
  lockParams: LockParams
) {
  ctx.clearRect(0, 0, width, height);

  const padding = 40;
  const availableWidth = width - padding * 2;
  const availableHeight = height - padding * 2;

  const worldWidth = lockParams.chamberLength + 200;
  const worldHeight = 80;
  const scaleX = availableWidth / worldWidth;
  const scaleY = availableHeight / worldHeight;
  const scale = Math.min(scaleX, scaleY);

  const offsetX = padding + (availableWidth - worldWidth * scale) / 2;
  const offsetY = height / 2;

  const toCanvasX = (x: number) => offsetX + (x + worldWidth / 2) * scale;
  const toCanvasY = (y: number) => offsetY + y * scale;

  drawBackground(ctx, width, height);
  drawCanal(ctx, toCanvasX, toCanvasY, lockParams, gameState, scale);
  drawLock(ctx, toCanvasX, toCanvasY, lockParams, gameState, scale);
  drawWaterSurface(ctx, toCanvasX, toCanvasY, lockParams, gameState, scale);
  drawWaterParticles(ctx, toCanvasX, toCanvasY, particles, scale);
  drawAllShips(ctx, toCanvasX, toCanvasY, gameState, scale);
  drawFillingRateGauge(ctx, width, height, gameState);
  drawCollisionWarningOverlay(ctx, width, height, gameState);
}

function drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#fef3c7');
  gradient.addColorStop(0.5, '#fde68a');
  gradient.addColorStop(1, '#fcd34d');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(139, 69, 19, 0.1)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(
      width * (0.2 + i * 0.15),
      height * (0.3 + Math.sin(i) * 0.1),
      50 + i * 10,
      20 + i * 5,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function drawCanal(
  ctx: CanvasRenderingContext2D,
  toCanvasX: (x: number) => number,
  toCanvasY: (y: number) => number,
  lockParams: LockParams,
  gameState: GameState,
  scale: number
) {
  const canalHalfWidth = lockParams.chamberWidth / 2;

  ctx.fillStyle = '#8B7355';
  ctx.fillRect(
    toCanvasX(-500),
    toCanvasY(canalHalfWidth + 5),
    toCanvasX(500) - toCanvasX(-500),
    20 * scale
  );
  ctx.fillRect(
    toCanvasX(-500),
    toCanvasY(-canalHalfWidth - 25),
    toCanvasX(500) - toCanvasX(-500),
    20 * scale
  );

  const waterGradient = ctx.createLinearGradient(
    toCanvasX(-500),
    toCanvasY(-canalHalfWidth),
    toCanvasX(-500),
    toCanvasY(canalHalfWidth)
  );
  waterGradient.addColorStop(0, 'rgba(52, 152, 219, 0.8)');
  waterGradient.addColorStop(0.5, 'rgba(41, 128, 185, 0.9)');
  waterGradient.addColorStop(1, 'rgba(30, 116, 166, 0.9)');

  ctx.fillStyle = waterGradient;
  ctx.fillRect(
    toCanvasX(-500),
    toCanvasY(-canalHalfWidth),
    toCanvasX(500) - toCanvasX(-500),
    toCanvasY(canalHalfWidth) - toCanvasY(-canalHalfWidth)
  );

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1;
  for (let x = -500; x < 500; x += 30) {
    ctx.beginPath();
    ctx.moveTo(toCanvasX(x), toCanvasY(-canalHalfWidth));
    ctx.lineTo(toCanvasX(x + 20), toCanvasY(-canalHalfWidth));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(toCanvasX(x), toCanvasY(canalHalfWidth));
    ctx.lineTo(toCanvasX(x + 20), toCanvasY(canalHalfWidth));
    ctx.stroke();
  }

  void gameState;
}

function drawLock(
  ctx: CanvasRenderingContext2D,
  toCanvasX: (x: number) => number,
  toCanvasY: (y: number) => number,
  lockParams: LockParams,
  gameState: GameState,
  scale: number
) {
  const chamberHalfLength = lockParams.chamberLength / 2;
  const canalHalfWidth = lockParams.chamberWidth / 2;

  ctx.fillStyle = '#5D4037';
  ctx.fillRect(
    toCanvasX(-chamberHalfLength),
    toCanvasY(canalHalfWidth),
    (chamberHalfLength * 2) * scale,
    5 * scale
  );
  ctx.fillRect(
    toCanvasX(-chamberHalfLength),
    toCanvasY(-canalHalfWidth - 5),
    (chamberHalfLength * 2) * scale,
    5 * scale
  );

  drawGate(
    ctx,
    toCanvasX(-chamberHalfLength),
    toCanvasY(-canalHalfWidth),
    toCanvasY(canalHalfWidth),
    gameState.lock.upstreamGateOpen,
    scale
  );

  drawGate(
    ctx,
    toCanvasX(chamberHalfLength),
    toCanvasY(-canalHalfWidth),
    toCanvasY(canalHalfWidth),
    gameState.lock.downstreamGateOpen,
    scale
  );

  const chamberGradient = ctx.createLinearGradient(
    toCanvasX(-chamberHalfLength),
    0,
    toCanvasX(chamberHalfLength),
    0
  );
  chamberGradient.addColorStop(0, 'rgba(26, 188, 156, 0.3)');
  chamberGradient.addColorStop(0.5, 'rgba(22, 160, 133, 0.3)');
  chamberGradient.addColorStop(1, 'rgba(26, 188, 156, 0.3)');

  ctx.fillStyle = chamberGradient;
  ctx.fillRect(
    toCanvasX(-chamberHalfLength) + 2 * scale,
    toCanvasY(-canalHalfWidth) + 2 * scale,
    (chamberHalfLength * 2 - 4) * scale,
    (canalHalfWidth * 2 - 4) * scale
  );

  ctx.fillStyle = '#3E2723';
  ctx.font = `${12 * scale}px "Ma Shan Zheng", serif`;
  ctx.textAlign = 'center';
  ctx.fillText('上', toCanvasX(-chamberHalfLength), toCanvasY(canalHalfWidth + 10));
  ctx.fillText('游', toCanvasX(-chamberHalfLength), toCanvasY(canalHalfWidth + 25));
  ctx.fillText('下', toCanvasX(chamberHalfLength), toCanvasY(canalHalfWidth + 10));
  ctx.fillText('游', toCanvasX(chamberHalfLength), toCanvasY(canalHalfWidth + 25));
}

function drawGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  bottomY: number,
  openRatio: number,
  scale: number
) {
  const gateHeight = bottomY - topY;
  const openHeight = gateHeight * openRatio;
  const closedHeight = gateHeight - openHeight;

  const gateGradient = ctx.createLinearGradient(x - 4 * scale, 0, x + 4 * scale, 0);
  gateGradient.addColorStop(0, '#8B4513');
  gateGradient.addColorStop(0.3, '#A0522D');
  gateGradient.addColorStop(0.7, '#8B4513');
  gateGradient.addColorStop(1, '#654321');

  ctx.fillStyle = gateGradient;
  ctx.fillRect(x - 4 * scale, topY + openHeight, 8 * scale, closedHeight);

  ctx.strokeStyle = '#5D4037';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const y = topY + openHeight + (closedHeight / 5) * i;
    ctx.beginPath();
    ctx.moveTo(x - 4 * scale, y);
    ctx.lineTo(x + 4 * scale, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#B8860B';
  ctx.beginPath();
  ctx.arc(x, topY + openHeight + closedHeight / 2, 3 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8B6914';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawWaterParticles(
  ctx: CanvasRenderingContext2D,
  toCanvasX: (x: number) => number,
  toCanvasY: (y: number) => number,
  particles: WaterParticle[],
  scale: number
) {
  particles.forEach((p) => {
    const x = toCanvasX(p.x);
    const y = toCanvasY(p.y);

    ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, 2 * scale, 0, Math.PI * 2);
    ctx.fill();

    const trailGradient = ctx.createLinearGradient(
      x - p.vx * 5 * scale,
      y,
      x,
      y
    );
    trailGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
    trailGradient.addColorStop(1, `rgba(255, 255, 255, ${p.alpha * 0.5})`);
    ctx.fillStyle = trailGradient;
    ctx.fillRect(x - p.vx * 5 * scale, y - 1 * scale, p.vx * 5 * scale, 2 * scale);
  });
}

function drawAllShips(
  ctx: CanvasRenderingContext2D,
  toCanvasX: (x: number) => number,
  toCanvasY: (y: number) => number,
  gameState: GameState,
  scale: number
) {
  const ships = gameState.ships || [gameState.ship];
  ships.forEach((ship, index) => {
    drawSingleShip(ctx, toCanvasX, toCanvasY, ship, gameState, scale, index);
  });
}

const SHIP_HULL_COLORS = [
  { top: '#8B4513', mid: '#A0522D', low: '#8B4513', bottom: '#654321' },
  { top: '#2E4057', mid: '#3E5C76', low: '#2E4057', bottom: '#1B2838' },
  { top: '#5B3A29', mid: '#7B5B3A', low: '#5B3A29', bottom: '#3E2518' },
];

function drawSingleShip(
  ctx: CanvasRenderingContext2D,
  toCanvasX: (x: number) => number,
  toCanvasY: (y: number) => number,
  ship: ShipState,
  gameState: GameState,
  scale: number,
  shipIndex: number
) {
  const x = toCanvasX(ship.x);
  const y = toCanvasY(ship.y);
  const length = ship.length * scale;
  const width = ship.width * scale;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.heading);

  const isPrimaryShip = shipIndex === 0;
  if ((gameState.hasCollision || gameState.maxCollisionRisk > 0.7) && isPrimaryShip) {
    const pulse = Math.sin(Date.now() / 100) * 0.5 + 0.5;
    ctx.shadowColor = `rgba(231, 76, 60, ${0.5 + pulse * 0.5})`;
    ctx.shadowBlur = 20 * scale;
  }

  const colors = SHIP_HULL_COLORS[shipIndex % SHIP_HULL_COLORS.length];
  const hullGradient = ctx.createLinearGradient(0, -width / 2, 0, width / 2);
  hullGradient.addColorStop(0, colors.top);
  hullGradient.addColorStop(0.3, colors.mid);
  hullGradient.addColorStop(0.7, colors.low);
  hullGradient.addColorStop(1, colors.bottom);

  ctx.fillStyle = hullGradient;
  ctx.beginPath();
  ctx.moveTo(-length / 2, 0);
  ctx.quadraticCurveTo(-length / 2 + 5 * scale, -width / 2, 0, -width / 2);
  ctx.lineTo(length / 2 - 5 * scale, -width / 2);
  ctx.quadraticCurveTo(length / 2, -width / 3, length / 2, 0);
  ctx.quadraticCurveTo(length / 2, width / 3, length / 2 - 5 * scale, width / 2);
  ctx.lineTo(0, width / 2);
  ctx.quadraticCurveTo(-length / 2 + 5 * scale, width / 2, -length / 2, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#3E2723';
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  ctx.fillStyle = '#D2B48C';
  ctx.fillRect(-length / 4, -width / 3, length / 2, width * 0.5);

  ctx.strokeStyle = '#8B7355';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-length / 4, -width / 3 + (width * 0.5 / 3) * (i + 1));
    ctx.lineTo(length / 4, -width / 3 + (width * 0.5 / 3) * (i + 1));
    ctx.stroke();
  }

  ctx.fillStyle = '#654321';
  ctx.fillRect(-length / 6, -width / 4, length / 8, width / 2);
  ctx.fillRect(length / 12, -width / 4, length / 8, width / 2);

  ctx.fillStyle = '#D4AC6E';
  ctx.fillRect(-3 * scale, -width / 2 - 10 * scale, 6 * scale, 8 * scale);

  ctx.fillStyle = '#C0392B';
  ctx.beginPath();
  ctx.moveTo(3 * scale, -width / 2 - 10 * scale);
  ctx.lineTo(12 * scale, -width / 2 - 7 * scale);
  ctx.lineTo(3 * scale, -width / 2 - 4 * scale);
  ctx.closePath();
  ctx.fill();

  if (Math.abs(ship.speed) > 0.3) {
    const wakeDirection = ship.speed > 0 ? -1 : 1;
    const wakeIntensity = Math.min(1, Math.abs(ship.speed) / 4);
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 * wakeIntensity})`;
    ctx.lineWidth = 1.5 * scale;
    for (let w = 1; w <= 3; w++) {
      const wakeY = w * 2 * scale;
      ctx.beginPath();
      ctx.moveTo(wakeDirection * length / 2, -wakeY);
      ctx.quadraticCurveTo(
        wakeDirection * (length / 2 + 10 * w * scale),
        0,
        wakeDirection * length / 2,
        wakeY
      );
      ctx.stroke();
    }
  }

  ctx.restore();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.font = `${10 * scale}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(`吃水: ${ship.draft.toFixed(1)}m`, x, y + width / 2 + 15 * scale);

  if (!isPrimaryShip) {
    ctx.fillStyle = 'rgba(46, 64, 87, 0.7)';
    ctx.font = `${9 * scale}px sans-serif`;
    ctx.fillText(`漕船${shipIndex + 1}`, x, y - width / 2 - 8 * scale);
  }

  if (isPrimaryShip && gameState.maxCollisionRisk > 0.5) {
    ctx.fillStyle = gameState.maxCollisionRisk > 0.8 ? '#E74C3C' : '#F39C12';
    ctx.font = `bold ${12 * scale}px sans-serif`;
    ctx.fillText(
      `⚠ ${(gameState.maxCollisionRisk * 100).toFixed(0)}%`,
      x,
      y - width / 2 - 15 * scale
    );
  }
}

function drawFillingRateGauge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  gameState: GameState
) {
  const gaugeX = 20;
  const gaugeY = height - 60;
  const gaugeWidth = 120;
  const gaugeHeight = 40;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.beginPath();
  ctx.roundRect(gaugeX, gaugeY, gaugeWidth, gaugeHeight, 6);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '10px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('充水速率', gaugeX + 6, gaugeY + 13);

  const fillingRate = gameState.water.fillingRate;
  const absRate = Math.abs(fillingRate.rate);
  const maxDisplayRate = 0.05;
  const barRatio = Math.min(1, absRate / maxDisplayRate);
  const barWidth = gaugeWidth - 12;
  const barHeight = 8;
  const barX = gaugeX + 6;
  const barY = gaugeY + 18;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fillRect(barX, barY, barWidth, barHeight);

  let barColor: string;
  if (absRate < 0.01) {
    barColor = '#34d399';
  } else if (absRate < 0.03) {
    barColor = '#fbbf24';
  } else {
    barColor = '#ef4444';
  }

  ctx.fillStyle = barColor;
  ctx.fillRect(barX, barY, barWidth * barRatio, barHeight);

  const directionLabel = fillingRate.direction === 'filling' ? '↑充水' :
                         fillingRate.direction === 'draining' ? '↓泄水' : '—稳定';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '9px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(directionLabel, gaugeX + gaugeWidth - 6, gaugeY + 36);
  ctx.fillText(`${absRate.toFixed(4)} m/s`, gaugeX + gaugeWidth - 6, gaugeY + 13);
}

function drawWaterSurface(
  ctx: CanvasRenderingContext2D,
  toCanvasX: (x: number) => number,
  toCanvasY: (y: number) => number,
  lockParams: LockParams,
  gameState: GameState,
  scale: number
) {
  const canalHalfWidth = lockParams.chamberWidth / 2;
  const chamberHalfLength = lockParams.chamberLength / 2;
  const flowSpeed = Math.abs(gameState.water.flowVelocity);
  const fillingRate = Math.abs(gameState.water.fillingRate.rate);
  const waveIntensity = Math.min(1, flowSpeed * 2 + fillingRate * 30);
  const time = Date.now() / 1000;

  if (waveIntensity < 0.05) return;

  ctx.save();
  ctx.globalAlpha = waveIntensity * 0.4;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5 * scale;

  for (let line = -1; line <= 1; line += 2) {
    const baseY = line * (canalHalfWidth * 0.6);
    ctx.beginPath();
    for (let wx = -chamberHalfLength; wx <= chamberHalfLength; wx += 5) {
      const waveOffset = Math.sin(wx * 0.05 + time * 2 * line) * 2 * waveIntensity * scale;
      const cx = toCanvasX(wx);
      const cy = toCanvasY(baseY) + waveOffset;
      if (wx === -chamberHalfLength) {
        ctx.moveTo(cx, cy);
      } else {
        ctx.lineTo(cx, cy);
      }
    }
    ctx.stroke();
  }

  ctx.restore();
}

function drawCollisionWarningOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  gameState: GameState
) {
  const risk = gameState.maxCollisionRisk;
  if (risk < 0.5) return;

  const isHighRisk = risk > 0.7;
  const pulse = Math.sin(Date.now() / (isHighRisk ? 150 : 300)) * 0.5 + 0.5;
  const alpha = isHighRisk ? 0.08 + pulse * 0.12 : 0.03 + pulse * 0.05;

  ctx.save();
  ctx.fillStyle = isHighRisk ? `rgba(231, 76, 60, ${alpha})` : `rgba(243, 156, 18, ${alpha})`;
  ctx.fillRect(0, 0, width, height);

  if (isHighRisk && gameState.hasCollision) {
    const borderWidth = 3 + pulse * 3;
    ctx.strokeStyle = `rgba(231, 76, 60, ${0.5 + pulse * 0.5})`;
    ctx.lineWidth = borderWidth;
    ctx.strokeRect(borderWidth / 2, borderWidth / 2, width - borderWidth, height - borderWidth);
  }

  ctx.restore();
}
