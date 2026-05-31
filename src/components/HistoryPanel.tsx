import { useGameStore } from '../store/gameStore.js';
import { History, Award, Clock, AlertTriangle, Zap } from 'lucide-react';
import { CollisionEvent } from '../../shared/types.js';

export default function HistoryPanel() {
  const { crossingLogs, isLoading } = useGameStore();

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-amber-400';
    if (score >= 75) return 'text-emerald-400';
    if (score >= 60) return 'text-cyan-400';
    if (score >= 40) return 'text-amber-400';
    return 'text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-amber-900/30 border-amber-600';
    if (score >= 75) return 'bg-emerald-900/30 border-emerald-600';
    if (score >= 60) return 'bg-cyan-900/30 border-cyan-600';
    if (score >= 40) return 'bg-amber-900/30 border-amber-600';
    return 'bg-red-900/30 border-red-600';
  };

  const parseCollisionEvents = (eventsStr?: string): CollisionEvent[] => {
    if (!eventsStr) return [];
    try {
      const parsed = JSON.parse(eventsStr);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-5 shadow-2xl border-2 border-slate-600">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2" style={{ fontFamily: '"Ma Shan Zheng", serif' }}>
          <History size={20} />
          历史记录
        </h3>
        <span className="text-xs text-slate-400 bg-slate-700 px-2 py-1 rounded">
          最近 {crossingLogs.length} 条
        </span>
      </div>

      {isLoading && (
        <div className="text-center py-8 text-slate-400">
          <div className="animate-spin w-8 h-8 border-4 border-slate-600 border-t-cyan-500 rounded-full mx-auto mb-2" />
          加载中...
        </div>
      )}

      {!isLoading && crossingLogs.length === 0 && (
        <div className="text-center py-8 text-slate-400">
          <History size={48} className="mx-auto mb-3 opacity-30" />
          <p>暂无过闸记录</p>
          <p className="text-xs mt-1">完成一次过闸后记录将显示在这里</p>
        </div>
      )}

      {!isLoading && crossingLogs.length > 0 && (
        <div className="space-y-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
          {crossingLogs.map((log, index) => {
            const collisionEvents = parseCollisionEvents(log.collisionEvents);
            return (
              <div
                key={log.id}
                className={`rounded-lg p-3 border transition-all hover:scale-[1.02] ${getScoreBg(log.score)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {index === 0 && <Award size={16} className="text-amber-400" />}
                    <span className="text-slate-200 font-bold">{log.shipName}</span>
                  </div>
                  <span className={`text-2xl font-bold ${getScoreColor(log.score)}`}>
                    {log.score.toFixed(0)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Clock size={12} />
                    {log.crossingTime.toFixed(0)}s
                  </div>
                  <div className="flex items-center gap-1 text-slate-400">
                    <AlertTriangle size={12} className={log.hasCollision ? 'text-red-400' : ''} />
                    {log.hasCollision ? '碰撞' : '安全'}
                  </div>
                  <div className="text-slate-400 text-right">
                    吃水 {log.shipDraft.toFixed(1)}m
                  </div>
                </div>

                {collisionEvents.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-600/50">
                    <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
                      <Zap size={10} />
                      碰撞事件 ({collisionEvents.length})
                    </div>
                    <div className="space-y-1">
                      {collisionEvents.slice(0, 3).map((event, i) => (
                        <div key={event.id || i} className="flex items-center gap-2 text-xs">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                            event.type === 'wall' ? 'bg-amber-400' :
                            event.type === 'gate' ? 'bg-red-400' : 'bg-orange-400'
                          }`} />
                          <span className="text-slate-300">
                            {event.timestamp?.toFixed(1) || '?'}s
                          </span>
                          <span className="text-slate-400">
                            {event.type === 'wall' ? '撞壁' :
                             event.type === 'gate' ? '撞闸' : '船碰'}
                          </span>
                          <span className={`ml-auto ${
                            event.severity > 0.7 ? 'text-red-400' :
                            event.severity > 0.4 ? 'text-amber-400' : 'text-slate-400'
                          }`}>
                            {(event.severity * 100).toFixed(0)}%
                          </span>
                        </div>
                      ))}
                      {collisionEvents.length > 3 && (
                        <div className="text-xs text-slate-500">
                          +{collisionEvents.length - 3} 更多事件
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="text-xs text-slate-500 mt-2 flex justify-between">
                  <span>水位差 {log.waterLevelDiff.toFixed(1)}m</span>
                  <span>{formatDate(log.createdAt || '')}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(100, 116, 139, 0.2);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(100, 116, 139, 0.5);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(100, 116, 139, 0.7);
        }
      `}</style>
    </div>
  );
}
