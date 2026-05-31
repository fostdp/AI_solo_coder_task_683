import { useGameStore } from '../store/gameStore.js';
import { Gauge, Droplets, Ship, AlertTriangle, Clock, Zap, Waves } from 'lucide-react';

export default function StatusPanel() {
  const { gameState, lockParams } = useGameStore();

  if (!gameState || !lockParams) return null;

  const { ship, lock, water, timeElapsed, hasCollision, maxCollisionRisk } = gameState;
  const waterLevelDiff = water.waterLevelUpstream - water.waterLevelDownstream;
  const chamberLevelDiff = water.waterLevelChamber - water.waterLevelDownstream;
  const fillingRate = water.fillingRate;
  const absFillingRate = Math.abs(fillingRate.rate);

  const getCollisionRiskColor = (risk: number) => {
    if (risk < 0.3) return 'text-emerald-400';
    if (risk < 0.6) return 'text-amber-400';
    return 'text-red-400';
  };

  const getCollisionRiskBg = (risk: number) => {
    if (risk < 0.3) return 'bg-emerald-900/50';
    if (risk < 0.6) return 'bg-amber-900/50';
    return 'bg-red-900/50';
  };

  const getFillingRateColor = (rate: number) => {
    if (rate < 0.01) return 'text-emerald-400';
    if (rate < 0.03) return 'text-amber-400';
    return 'text-red-400';
  };

  const getFillingRateBg = (rate: number) => {
    if (rate < 0.01) return 'bg-emerald-900/50';
    if (rate < 0.03) return 'bg-amber-900/50';
    return 'bg-red-900/50';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-5 shadow-2xl border-2 border-slate-600">
      <h3 className="text-xl font-bold text-slate-100 mb-4 text-center" style={{ fontFamily: '"Ma Shan Zheng", serif' }}>
        实时状态
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded-lg p-3 ${getCollisionRiskBg(maxCollisionRisk)} border border-slate-600`}>
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle size={16} className={getCollisionRiskColor(maxCollisionRisk)} />
            <span className="text-slate-300 text-xs">碰撞风险</span>
          </div>
          <div className={`text-2xl font-bold ${getCollisionRiskColor(maxCollisionRisk)}`}>
            {(maxCollisionRisk * 100).toFixed(0)}%
          </div>
          {hasCollision && (
            <div className="text-xs text-red-400 mt-1 animate-pulse">⚠ 已发生碰撞</div>
          )}
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
          <div className="flex items-center gap-2 mb-1">
            <Clock size={16} className="text-cyan-400" />
            <span className="text-slate-300 text-xs">过闸时间</span>
          </div>
          <div className="text-2xl font-bold text-cyan-400">
            {formatTime(timeElapsed)}
          </div>
          {timeElapsed < 120 && timeElapsed > 0 && (
            <div className="text-xs text-emerald-400 mt-1">⚡ 速通奖励中</div>
          )}
        </div>

        <div className={`rounded-lg p-3 ${getFillingRateBg(absFillingRate)} border border-slate-600`}>
          <div className="flex items-center gap-2 mb-1">
            <Waves size={16} className={getFillingRateColor(absFillingRate)} />
            <span className="text-slate-300 text-xs">充水速率</span>
          </div>
          <div className={`text-2xl font-bold ${getFillingRateColor(absFillingRate)}`}>
            {(absFillingRate * 1000).toFixed(1)}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {fillingRate.direction === 'filling' ? '↑ 充水中' :
             fillingRate.direction === 'draining' ? '↓ 泄水中' : '— 稳定'} mm/s
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
          <div className="flex items-center gap-2 mb-1">
            <Droplets size={16} className="text-blue-400" />
            <span className="text-slate-300 text-xs">水位差</span>
          </div>
          <div className="text-2xl font-bold text-blue-400">
            {waterLevelDiff.toFixed(1)}m
          </div>
          <div className="text-xs text-slate-400 mt-1">
            闸室: {chamberLevelDiff.toFixed(1)}m
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={16} className="text-yellow-400" />
            <span className="text-slate-300 text-xs">水流速度</span>
          </div>
          <div className="text-2xl font-bold text-yellow-400">
            {Math.abs(water.flowVelocity).toFixed(2)}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {water.flowDirection > 0 ? '→ 向下游' : water.flowDirection < 0 ? '← 向上游' : '静止'}
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
          <div className="flex items-center gap-2 mb-1">
            <Ship size={16} className="text-amber-400" />
            <span className="text-slate-300 text-xs">船舶速度</span>
          </div>
          <div className="text-2xl font-bold text-amber-400">
            {Math.abs(ship.speed).toFixed(2)}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            位置: {ship.x > 0 ? '下游' : ship.x < -140 ? '上游外' : '闸室内'}
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
          <div className="flex items-center gap-2 mb-1">
            <Gauge size={16} className="text-emerald-400" />
            <span className="text-slate-300 text-xs">闸门状态</span>
          </div>
          <div className="text-sm font-bold text-emerald-400">
            上游: {lock.upstreamGateOpen > 0.5 ? '开' : '关'}
          </div>
          <div className="text-sm font-bold text-emerald-400">
            下游: {lock.downstreamGateOpen > 0.5 ? '开' : '关'}
          </div>
        </div>
      </div>

      <div className="mt-4 bg-slate-700/30 rounded-lg p-3 border border-slate-600">
        <div className="text-slate-300 text-xs mb-2">水位示意图</div>
        <div className="flex items-end gap-2 h-20">
          <div className="flex-1 flex flex-col items-center">
            <div 
              className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t transition-all duration-300"
              style={{ height: `${(water.waterLevelUpstream / 20) * 100}%` }}
            />
            <span className="text-xs text-slate-400 mt-1">上游</span>
          </div>
          <div className="flex-1 flex flex-col items-center">
            <div 
              className="w-full bg-gradient-to-t from-teal-600 to-teal-400 rounded-t transition-all duration-300"
              style={{ height: `${(water.waterLevelChamber / 20) * 100}%` }}
            />
            <span className="text-xs text-slate-400 mt-1">闸室</span>
          </div>
          <div className="flex-1 flex flex-col items-center">
            <div 
              className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t transition-all duration-300"
              style={{ height: `${(water.waterLevelDownstream / 20) * 100}%` }}
            />
            <span className="text-xs text-slate-400 mt-1">下游</span>
          </div>
        </div>
      </div>
    </div>
  );
}
