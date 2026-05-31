import { useEffect, useState } from 'react';
import { NavigationAnalysis, CanalRecord } from '../../shared/types.js';
import { BarChart3, TrendingUp, TrendingDown, Minus, Ship, Shield, Clock, Waves, BookOpen } from 'lucide-react';

const API_BASE = '/api/navigation';

async function fetchAnalysis(): Promise<NavigationAnalysis | null> {
  try {
    const res = await fetch(`${API_BASE}/analysis`);
    const data = await res.json();
    return data.success ? data.data : null;
  } catch { return null; }
}

async function fetchCanals(): Promise<CanalRecord[]> {
  try {
    const res = await fetch(`${API_BASE}/canals`);
    const data = await res.json();
    return data.success ? data.data : [];
  } catch { return []; }
}

export default function NavigationAnalysisPanel() {
  const [analysis, setAnalysis] = useState<NavigationAnalysis | null>(null);
  const [canals, setCanals] = useState<CanalRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'analysis' | 'canals'>('analysis');

  useEffect(() => {
    fetchAnalysis().then(setAnalysis);
    fetchCanals().then(setCanals);
  }, []);

  const getTrendIcon = (trend: NavigationAnalysis['recentTrend']) => {
    if (trend === 'improving') return <TrendingUp size={14} className="text-emerald-400" />;
    if (trend === 'declining') return <TrendingDown size={14} className="text-red-400" />;
    return <Minus size={14} className="text-slate-400" />;
  };

  const getTrendText = (trend: NavigationAnalysis['recentTrend']) => {
    if (trend === 'improving') return '趋势向好';
    if (trend === 'declining') return '需加注意';
    return '表现平稳';
  };

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-5 shadow-2xl border-2 border-slate-600">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2" style={{ fontFamily: '"Ma Shan Zheng", serif' }}>
          <BarChart3 size={20} />
          通航分析
        </h3>
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              activeTab === 'analysis' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            统计
          </button>
          <button
            onClick={() => setActiveTab('canals')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              activeTab === 'canals' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            运河志
          </button>
        </div>
      </div>

      {activeTab === 'analysis' && analysis && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
              <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                <Ship size={12} />总过闸次数
              </div>
              <div className="text-xl font-bold text-cyan-400">{analysis.totalCrossings}</div>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
              <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                <Clock size={12} />平均用时
              </div>
              <div className="text-xl font-bold text-amber-400">{analysis.avgCrossingTime.toFixed(0)}s</div>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
              <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                <Shield size={12} />安全评分
              </div>
              <div className={`text-xl font-bold ${analysis.safetyScore > 70 ? 'text-emerald-400' : analysis.safetyScore > 40 ? 'text-amber-400' : 'text-red-400'}`}>
                {analysis.safetyScore.toFixed(0)}
              </div>
            </div>
            <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
              <div className="flex items-center gap-1 text-slate-400 text-xs mb-1">
                <Waves size={12} />充水-碰撞关联
              </div>
              <div className="text-xl font-bold text-blue-400">{(analysis.fillingRateCorrelation * 100).toFixed(0)}%</div>
            </div>
          </div>

          <div className="bg-slate-700/30 rounded-lg p-3 border border-slate-600">
            <div className="text-slate-300 text-xs mb-2">风险分布</div>
            <div className="flex gap-2 items-end h-16">
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full bg-emerald-600 rounded-t transition-all" style={{ height: `${analysis.riskDistribution.low > 0 ? Math.max(10, (analysis.riskDistribution.low / Math.max(1, analysis.totalCrossings)) * 100) : 2}%` }} />
                <span className="text-xs text-emerald-400 mt-1">{analysis.riskDistribution.low}</span>
                <span className="text-xs text-slate-500">低</span>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full bg-amber-600 rounded-t transition-all" style={{ height: `${analysis.riskDistribution.medium > 0 ? Math.max(10, (analysis.riskDistribution.medium / Math.max(1, analysis.totalCrossings)) * 100) : 2}%` }} />
                <span className="text-xs text-amber-400 mt-1">{analysis.riskDistribution.medium}</span>
                <span className="text-xs text-slate-500">中</span>
              </div>
              <div className="flex-1 flex flex-col items-center">
                <div className="w-full bg-red-600 rounded-t transition-all" style={{ height: `${analysis.riskDistribution.high > 0 ? Math.max(10, (analysis.riskDistribution.high / Math.max(1, analysis.totalCrossings)) * 100) : 2}%` }} />
                <span className="text-xs text-red-400 mt-1">{analysis.riskDistribution.high}</span>
                <span className="text-xs text-slate-500">高</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between bg-slate-700/30 rounded-lg p-3 border border-slate-600">
            <div className="flex items-center gap-2 text-slate-300 text-sm">
              {getTrendIcon(analysis.recentTrend)}
              近期趋势
            </div>
            <span className={`text-sm font-bold ${
              analysis.recentTrend === 'improving' ? 'text-emerald-400' :
              analysis.recentTrend === 'declining' ? 'text-red-400' : 'text-slate-400'
            }`}>
              {getTrendText(analysis.recentTrend)}
            </span>
          </div>

          <div className="text-xs text-slate-500 text-center">
            平均得分: {analysis.avgScore.toFixed(1)} · 碰撞率: {(analysis.collisionRate * 100).toFixed(1)}%
          </div>
        </div>
      )}

      {activeTab === 'analysis' && !analysis && (
        <div className="text-center py-6 text-slate-400 text-sm">暂无数据，请先完成过闸</div>
      )}

      {activeTab === 'canals' && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {canals.map(canal => (
            <div key={canal.id} className="bg-slate-700/30 rounded-lg p-3 border border-slate-600">
              <div className="flex items-center justify-between mb-1">
                <span className="text-slate-200 font-bold text-sm flex items-center gap-1">
                  <BookOpen size={12} className="text-amber-400" />
                  {canal.name}
                </span>
                <span className="text-xs text-amber-400 bg-amber-900/30 px-2 py-0.5 rounded">
                  {canal.dynasty}
                </span>
              </div>
              <div className="text-slate-400 text-xs">{canal.description}</div>
              <div className="flex gap-3 mt-1 text-xs text-slate-500">
                <span>{canal.location}</span>
                <span>长{canal.length}km</span>
                <span>{canal.lockCount}闸</span>
                <span>吃水{canal.maxDraft}m</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
