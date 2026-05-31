import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { Shield, ShieldAlert, Bell } from 'lucide-react';

export default function CollisionWarning() {
  const { gameState } = useGameStore();
  const [visible, setVisible] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  const risk = gameState?.maxCollisionRisk ?? 0;
  const hasCollision = gameState?.hasCollision ?? false;
  const isRunning = gameState?.status === 'running';

  useEffect(() => {
    if (risk > 0.5 && isRunning) {
      setVisible(true);
      setAcknowledged(false);
    } else {
      setVisible(false);
      setAcknowledged(false);
    }
  }, [risk, isRunning]);

  if (!visible || acknowledged) return null;

  const isHighRisk = risk > 0.7;
  const isCritical = hasCollision;

  const getWarningStyle = () => {
    if (isCritical) return {
      bg: 'bg-red-900/90 border-red-500',
      text: 'text-red-100',
      icon: <ShieldAlert className="text-red-400" size={20} />,
      label: '碰撞！',
    };
    if (isHighRisk) return {
      bg: 'bg-red-800/80 border-red-400',
      text: 'text-red-100',
      icon: <ShieldAlert className="text-red-300" size={20} />,
      label: '高危预警',
    };
    return {
      bg: 'bg-amber-800/80 border-amber-400',
      text: 'text-amber-100',
      icon: <Shield className="text-amber-300" size={20} />,
      label: '碰撞预警',
    };
  };

  const style = getWarningStyle();

  return (
    <div className={`fixed top-20 right-6 z-50 max-w-xs ${style.bg} border-2 rounded-xl p-4 shadow-2xl animate-slideIn`}>
      <div className="flex items-start gap-3">
        <div className="animate-pulse flex-shrink-0">
          {style.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Bell size={14} className={style.text} />
            <span className={`font-bold text-sm ${style.text}`}>{style.label}</span>
          </div>
          <div className={`${style.text} text-xs opacity-90`}>
            碰撞风险: {(risk * 100).toFixed(0)}%
          </div>
          {isCritical && (
            <div className="text-red-300 text-xs mt-1 font-bold animate-pulse">
              船体已发生碰撞！请减速调整航向
            </div>
          )}
          {!isCritical && isHighRisk && (
            <div className="text-red-200 text-xs mt-1">
              建议减速并调整航向远离闸壁
            </div>
          )}
          {!isCritical && !isHighRisk && (
            <div className="text-amber-200 text-xs mt-1">
              注意保持安全距离
            </div>
          )}
        </div>
        <button
          onClick={() => setAcknowledged(true)}
          className={`${style.text} opacity-60 hover:opacity-100 transition-opacity text-lg leading-none`}
        >
          ×
        </button>
      </div>
      <div className="mt-2 w-full bg-black/30 rounded-full h-1.5">
        <div
          className={`h-1.5 rounded-full transition-all duration-300 ${
            isCritical ? 'bg-red-400' : isHighRisk ? 'bg-red-500' : 'bg-amber-400'
          }`}
          style={{ width: `${risk * 100}%` }}
        />
      </div>
    </div>
  );
}
