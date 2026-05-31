import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { Trophy, Save, X } from 'lucide-react';

export default function ScorePanel() {
  const { gameState, highScore, isLoading, saveScore } = useGameStore();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [shipName, setShipName] = useState('漕运一号');
  const [displayScore, setDisplayScore] = useState(0);

  const isCompleted = gameState?.status === 'completed';
  const currentScore = gameState?.score || 0;

  useEffect(() => {
    if (isCompleted) {
      setShowSaveDialog(true);
      const targetScore = currentScore;
      const duration = 1000;
      const startTime = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayScore(Math.round(targetScore * eased));
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      animate();
    } else {
      setDisplayScore(currentScore);
    }
  }, [isCompleted, currentScore]);

  const handleSave = async () => {
    if (shipName.trim()) {
      await saveScore(shipName.trim());
      setShowSaveDialog(false);
    }
  };

  const getScoreRating = (score: number) => {
    if (score >= 90) return { text: '完美', color: 'text-amber-400', emoji: '🏆' };
    if (score >= 75) return { text: '优秀', color: 'text-emerald-400', emoji: '⭐' };
    if (score >= 60) return { text: '良好', color: 'text-cyan-400', emoji: '👍' };
    if (score >= 40) return { text: '及格', color: 'text-amber-400', emoji: '✅' };
    return { text: '失败', color: 'text-red-400', emoji: '❌' };
  };

  const rating = getScoreRating(displayScore);

  return (
    <>
      <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-xl p-5 shadow-2xl border-2 border-amber-600">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-amber-100" style={{ fontFamily: '"Ma Shan Zheng", serif' }}>
            得分榜
          </h3>
          <Trophy size={24} className="text-amber-400" />
        </div>

        <div className="space-y-4">
          <div className="bg-gradient-to-br from-amber-800/80 to-amber-900/80 rounded-lg p-4 border border-amber-600">
            <div className="text-amber-300 text-sm mb-1">当前得分</div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold text-amber-100">
                {displayScore}
              </span>
              <span className="text-2xl">{rating.emoji}</span>
            </div>
            <div className={`text-lg font-bold ${rating.color} mt-1`}>
              {rating.text}
            </div>
          </div>

          {highScore && (
            <div className="bg-amber-800/30 rounded-lg p-3 border border-amber-700">
              <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
                <Trophy size={14} className="text-amber-400" />
                历史最高
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-amber-200">
                  {highScore.score.toFixed(0)}
                </span>
                <span className="text-amber-400 text-xs">
                  {highScore.shipName}
                </span>
              </div>
              <div className="text-amber-500 text-xs mt-1">
                用时 {highScore.crossingTime.toFixed(0)}s
              </div>
            </div>
          )}

          {gameState && gameState.status === 'running' && (
            <div className="space-y-2">
              <div className="text-amber-300 text-xs">得分预估</div>
              <div className="w-full bg-amber-950 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-amber-400 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, displayScore)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-amber-500">
                <span>0</span>
                <span>100</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {showSaveDialog && isCompleted && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-2xl p-8 max-w-md w-full mx-4 border-4 border-amber-500 shadow-2xl transform animate-scaleIn">
            <div className="text-center">
              <div className="text-6xl mb-4">{rating.emoji}</div>
              <h2 className="text-3xl font-bold text-amber-100 mb-2" style={{ fontFamily: '"Ma Shan Zheng", serif' }}>
                过闸{rating.text}！
              </h2>
              <div className="text-6xl font-bold text-amber-300 mb-4">
                {displayScore} 分
              </div>
              
              {gameState && (
                <div className="bg-amber-900/50 rounded-lg p-4 mb-6 text-left">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="text-amber-300">过闸用时:</div>
                    <div className="text-amber-100 font-bold">{gameState.timeElapsed.toFixed(1)} 秒</div>
                    <div className="text-amber-300">最大碰撞风险:</div>
                    <div className={`font-bold ${gameState.maxCollisionRisk > 0.5 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {(gameState.maxCollisionRisk * 100).toFixed(0)}%
                    </div>
                    <div className="text-amber-300">是否碰撞:</div>
                    <div className={`font-bold ${gameState.hasCollision ? 'text-red-400' : 'text-emerald-400'}`}>
                      {gameState.hasCollision ? '是' : '否'}
                    </div>
                    <div className="text-amber-300">船舶吃水:</div>
                    <div className="text-amber-100 font-bold">{gameState.ship.draft.toFixed(1)}m</div>
                  </div>
                </div>
              )}

              <div className="mb-6">
                <label className="block text-amber-300 text-sm mb-2">请输入船名保存记录</label>
                <input
                  type="text"
                  value={shipName}
                  onChange={(e) => setShipName(e.target.value)}
                  placeholder="请输入船名..."
                  className="w-full px-4 py-3 rounded-lg bg-amber-900/50 border-2 border-amber-600 text-amber-100 
                           placeholder-amber-500 focus:outline-none focus:border-amber-400 transition-colors
                           text-center text-lg"
                  maxLength={20}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowSaveDialog(false)}
                  className="flex-1 py-3 px-6 rounded-lg bg-amber-700 hover:bg-amber-600 
                           text-amber-100 font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <X size={20} />
                  跳过
                </button>
                <button
                  onClick={handleSave}
                  disabled={isLoading || !shipName.trim()}
                  className="flex-1 py-3 px-6 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 
                           hover:from-emerald-500 hover:to-teal-500 text-white font-bold 
                           transition-all transform hover:scale-105 disabled:opacity-50 
                           disabled:cursor-not-allowed disabled:transform-none
                           flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  {isLoading ? '保存中...' : '保存记录'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
