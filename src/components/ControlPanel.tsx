import { useGameStore } from '../store/gameStore.js';
import { Play, Pause, RotateCcw, ChevronUp, ChevronDown, Anchor, Droplets } from 'lucide-react';

export default function ControlPanel() {
  const {
    gameState,
    gateSpeed,
    shipDraft,
    shipThrust,
    shipHeading,
    fillingRateMultiplier,
    upstreamGateOpen,
    downstreamGateOpen,
    setGateSpeed,
    setFillingRateMultiplier,
    setShipDraft,
    setShipThrust,
    setShipHeading,
    toggleUpstreamGate,
    toggleDownstreamGate,
    startGame,
    pauseGame,
    resumeGame,
    resetGame,
  } = useGameStore();

  const isRunning = gameState?.status === 'running';
  const isPaused = gameState?.status === 'paused';
  const isCompleted = gameState?.status === 'completed';
  const isIdle = gameState?.status === 'idle';

  return (
    <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-xl p-5 shadow-2xl border-4 border-amber-600">
      <h3 className="text-xl font-bold text-amber-100 mb-4 text-center" style={{ fontFamily: '"Ma Shan Zheng", serif' }}>
        控制面板
      </h3>

      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-amber-200 text-sm font-medium">闸门启闭速度</label>
            <span className="text-amber-100 text-sm font-bold bg-amber-700 px-2 py-1 rounded">
              {gateSpeed.toFixed(2)} m/s
            </span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={gateSpeed}
            onChange={(e) => setGateSpeed(parseFloat(e.target.value))}
            disabled={isRunning}
            className="w-full h-2 bg-amber-700 rounded-lg appearance-none cursor-pointer 
                       [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 
                       [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full 
                       [&::-webkit-slider-thumb]:bg-amber-400 [&::-webkit-slider-thumb]:border-2 
                       [&::-webkit-slider-thumb]:border-amber-600 [&::-webkit-slider-thumb]:cursor-pointer
                       [&::-webkit-slider-thumb]:hover:bg-amber-300 [&::-webkit-slider-thumb]:transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>慢</span>
            <span>快</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-amber-200 text-sm font-medium flex items-center gap-1">
              <Droplets size={14} />
              充水速率系数
            </label>
            <span className="text-amber-100 text-sm font-bold bg-amber-700 px-2 py-1 rounded">
              {fillingRateMultiplier.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0.2"
            max="3"
            step="0.1"
            value={fillingRateMultiplier}
            onChange={(e) => setFillingRateMultiplier(parseFloat(e.target.value))}
            className="w-full h-2 bg-amber-700 rounded-lg appearance-none cursor-pointer 
                       [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 
                       [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full 
                       [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:border-2 
                       [&::-webkit-slider-thumb]:border-cyan-700 [&::-webkit-slider-thumb]:cursor-pointer
                       [&::-webkit-slider-thumb]:hover:bg-cyan-400 [&::-webkit-slider-thumb]:transition-colors"
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>缓 (0.2x)</span>
            <span>标准</span>
            <span>急 (3.0x)</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-amber-200 text-sm font-medium flex items-center gap-1">
              <Anchor size={14} />
              船舶吃水深度
            </label>
            <span className="text-amber-100 text-sm font-bold bg-amber-700 px-2 py-1 rounded">
              {shipDraft.toFixed(1)} m
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="4"
            step="0.1"
            value={shipDraft}
            onChange={(e) => setShipDraft(parseFloat(e.target.value))}
            disabled={isRunning}
            className="w-full h-2 bg-amber-700 rounded-lg appearance-none cursor-pointer 
                       [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 
                       [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full 
                       [&::-webkit-slider-thumb]:bg-cyan-500 [&::-webkit-slider-thumb]:border-2 
                       [&::-webkit-slider-thumb]:border-cyan-700 [&::-webkit-slider-thumb]:cursor-pointer
                       [&::-webkit-slider-thumb]:hover:bg-cyan-400 [&::-webkit-slider-thumb]:transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>浅 (1m)</span>
            <span>深 (4m)</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-amber-200 text-sm font-medium">船舶动力</label>
            <span className="text-amber-100 text-sm font-bold bg-amber-700 px-2 py-1 rounded">
              {(shipThrust * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            min="-1"
            max="1"
            step="0.1"
            value={shipThrust}
            onChange={(e) => setShipThrust(parseFloat(e.target.value))}
            className="w-full h-2 bg-amber-700 rounded-lg appearance-none cursor-pointer 
                       [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 
                       [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full 
                       [&::-webkit-slider-thumb]:bg-orange-500 [&::-webkit-slider-thumb]:border-2 
                       [&::-webkit-slider-thumb]:border-orange-700 [&::-webkit-slider-thumb]:cursor-pointer
                       [&::-webkit-slider-thumb]:hover:bg-orange-400 [&::-webkit-slider-thumb]:transition-colors"
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>倒车</span>
            <span>停止</span>
            <span>前进</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-amber-200 text-sm font-medium">船舶航向</label>
            <span className="text-amber-100 text-sm font-bold bg-amber-700 px-2 py-1 rounded">
              {(shipHeading * 180 / Math.PI).toFixed(0)}°
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShipHeading(Math.max(-0.3, shipHeading - 0.1))}
              className="flex-1 bg-amber-700 hover:bg-amber-600 text-amber-100 py-2 rounded-lg 
                         transition-colors flex items-center justify-center"
            >
              <ChevronDown className="rotate-90" size={20} />
            </button>
            <button
              onClick={() => setShipHeading(0)}
              className="bg-amber-600 hover:bg-amber-500 text-amber-100 px-4 py-2 rounded-lg 
                         transition-colors text-sm font-medium"
            >
              居中
            </button>
            <button
              onClick={() => setShipHeading(Math.min(0.3, shipHeading + 0.1))}
              className="flex-1 bg-amber-700 hover:bg-amber-600 text-amber-100 py-2 rounded-lg 
                         transition-colors flex items-center justify-center"
            >
              <ChevronUp className="rotate-90" size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={toggleUpstreamGate}
            disabled={!isRunning && !isIdle && !isPaused}
            className={`py-3 px-3 rounded-lg font-bold text-sm transition-all transform hover:scale-105 
                       ${upstreamGateOpen 
                         ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/50' 
                         : 'bg-red-700 hover:bg-red-600 text-amber-100 shadow-lg shadow-red-900/50'}
                       disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
          >
            <div className="text-xs opacity-80">上游闸门</div>
            <div>{upstreamGateOpen ? '开启中' : '关闭'}</div>
          </button>
          <button
            onClick={toggleDownstreamGate}
            disabled={!isRunning && !isIdle && !isPaused}
            className={`py-3 px-3 rounded-lg font-bold text-sm transition-all transform hover:scale-105 
                       ${downstreamGateOpen 
                         ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/50' 
                         : 'bg-red-700 hover:bg-red-600 text-amber-100 shadow-lg shadow-red-900/50'}
                       disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
          >
            <div className="text-xs opacity-80">下游闸门</div>
            <div>{downstreamGateOpen ? '开启中' : '关闭'}</div>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2">
          {isIdle && (
            <button
              onClick={startGame}
              className="col-span-3 bg-gradient-to-r from-emerald-600 to-teal-600 
                         hover:from-emerald-500 hover:to-teal-500 text-white py-3 rounded-lg 
                         font-bold text-lg transition-all transform hover:scale-105 
                         shadow-lg shadow-emerald-900/50 flex items-center justify-center gap-2"
            >
              <Play size={20} />
              开始过闸
            </button>
          )}
          {isRunning && (
            <button
              onClick={pauseGame}
              className="col-span-3 bg-gradient-to-r from-amber-600 to-orange-600 
                         hover:from-amber-500 hover:to-orange-500 text-white py-3 rounded-lg 
                         font-bold text-lg transition-all transform hover:scale-105 
                         shadow-lg shadow-amber-900/50 flex items-center justify-center gap-2"
            >
              <Pause size={20} />
              暂停
            </button>
          )}
          {isPaused && (
            <>
              <button
                onClick={resumeGame}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 
                           hover:from-emerald-500 hover:to-teal-500 text-white py-3 rounded-lg 
                           font-bold transition-all transform hover:scale-105 
                           shadow-lg shadow-emerald-900/50 flex items-center justify-center gap-1"
              >
                <Play size={18} />
                继续
              </button>
              <button
                onClick={resetGame}
                className="col-span-2 bg-gradient-to-r from-slate-600 to-slate-700 
                           hover:from-slate-500 hover:to-slate-600 text-white py-3 rounded-lg 
                           font-bold transition-all transform hover:scale-105 
                           shadow-lg shadow-slate-900/50 flex items-center justify-center gap-2"
              >
                <RotateCcw size={18} />
                重新开始
              </button>
            </>
          )}
          {(isCompleted || isIdle || isPaused) && !isRunning && (
            <button
              onClick={resetGame}
              className={`${isCompleted ? 'col-span-3' : 'hidden'} 
                         bg-gradient-to-r from-slate-600 to-slate-700 
                         hover:from-slate-500 hover:to-slate-600 text-white py-3 rounded-lg 
                         font-bold text-lg transition-all transform hover:scale-105 
                         shadow-lg shadow-slate-900/50 flex items-center justify-center gap-2`}
            >
              <RotateCcw size={20} />
              再来一次
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
