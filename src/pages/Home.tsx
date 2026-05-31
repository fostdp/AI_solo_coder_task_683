import { useEffect } from 'react';
import GameCanvas from '../components/GameCanvas.js';
import ControlPanel from '../components/ControlPanel.js';
import StatusPanel from '../components/StatusPanel.js';
import ScorePanel from '../components/ScorePanel.js';
import HistoryPanel from '../components/HistoryPanel.js';
import CollisionWarning from '../components/CollisionWarning.js';
import NavigationAnalysisPanel from '../components/NavigationAnalysisPanel.js';
import { useGameStore } from '../store/gameStore.js';
import { Info } from 'lucide-react';

export default function Home() {
  const { fetchLockParams, fetchCrossingLogs, fetchHighScore, gameState } = useGameStore();

  useEffect(() => {
    fetchLockParams();
    fetchCrossingLogs();
    fetchHighScore();
  }, [fetchLockParams, fetchCrossingLogs, fetchHighScore]);

  const getStatusText = () => {
    switch (gameState?.status) {
      case 'idle': return '准备就绪，点击开始过闸';
      case 'running': return '过闸进行中...';
      case 'paused': return '游戏已暂停';
      case 'completed': return '过闸完成！';
      default: return '加载中...';
    }
  };

  const getStatusColor = () => {
    switch (gameState?.status) {
      case 'idle': return 'bg-emerald-600';
      case 'running': return 'bg-cyan-600 animate-pulse';
      case 'paused': return 'bg-amber-600';
      case 'completed': return 'bg-purple-600';
      default: return 'bg-slate-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-orange-50 to-amber-100">
      <header className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-white py-4 px-6 shadow-2xl border-b-4 border-amber-600">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-4xl">🚢</div>
            <div>
              <h1 
                className="text-3xl font-bold tracking-wider" 
                style={{ fontFamily: '"Ma Shan Zheng", "STKaiti", serif' }}
              >
                古代运河漕船过闸模拟
              </h1>
              <p className="text-amber-300 text-sm mt-1" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
                体验京杭运河智慧，感受古代水利工程魅力
              </p>
            </div>
          </div>
          <div className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusColor()}`}>
            {getStatusText()}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6 rounded-r-lg shadow-md">
          <div className="flex items-start gap-3">
            <Info size={24} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-amber-900" style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
              <p className="font-bold mb-1">游戏说明：</p>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>调节<strong>闸门启闭速度</strong>和<strong>船舶吃水深度</strong>（开始前可调）</li>
                <li>点击<strong>开始过闸</strong>启动模拟</li>
                <li>运行中可调节<strong>船舶动力</strong>、<strong>航向</strong>以及<strong>开关闸门</strong></li>
                <li>先打开上游闸门让船进入闸室，关闭上游闸门后注水/放水，再打开下游闸门驶出</li>
                <li>得分 = 100 - 0.3×时间 - 50×碰撞风险 - 碰撞惩罚 + 速通奖励</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-amber-200 to-amber-300 rounded-2xl p-4 shadow-2xl border-4 border-amber-600">
              <GameCanvas />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <StatusPanel />
              <ScorePanel />
            </div>
          </div>

          <div className="space-y-6">
            <ControlPanel />
            <NavigationAnalysisPanel />
            <HistoryPanel />
          </div>
        </div>
      </main>

      <CollisionWarning />

      <footer className="mt-12 py-6 bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 text-amber-200 text-center">
        <p style={{ fontFamily: '"ZCOOL XiaoWei", serif' }}>
          © 2024 古代运河漕船过闸模拟 | 基于物理引擎的教育娱乐游戏
        </p>
        <p className="text-amber-400 text-sm mt-2">
          京杭运河淮安闸 · 水位差 7.3米 · 闸室 280m × 34m
        </p>
      </footer>
    </div>
  );
}
