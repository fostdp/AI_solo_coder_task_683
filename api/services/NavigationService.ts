import { NavigationRepository } from '../repositories/NavigationRepository.js';
import { NavigationAnalysis, CanalRecord, CrossingLog } from '../../shared/types.js';

export class NavigationService {
  private repository: NavigationRepository;

  constructor() {
    this.repository = new NavigationRepository();
  }

  getAllCanals(): CanalRecord[] {
    return this.repository.findAllCanals();
  }

  getCanalById(id: number): CanalRecord | null {
    return this.repository.findCanalById(id);
  }

  getNavigationAnalysis(): NavigationAnalysis {
    const allLogs = this.repository.getAllCrossingStats();

    if (allLogs.length === 0) {
      return {
        totalCrossings: 0,
        avgCrossingTime: 0,
        avgScore: 0,
        collisionRate: 0,
        avgCollisionRisk: 0,
        fastestCrossing: null,
        safetyScore: 100,
        riskDistribution: { low: 0, medium: 0, high: 0 },
        fillingRateCorrelation: 0,
        recentTrend: 'stable',
      };
    }

    const totalCrossings = allLogs.length;
    const avgCrossingTime = allLogs.reduce((s, l) => s + l.crossingTime, 0) / totalCrossings;
    const avgScore = allLogs.reduce((s, l) => s + l.score, 0) / totalCrossings;
    const collisionCount = allLogs.filter(l => l.hasCollision).length;
    const collisionRate = collisionCount / totalCrossings;
    const avgCollisionRisk = allLogs.reduce((s, l) => s + l.collisionRisk, 0) / totalCrossings;

    const sortedByTime = [...allLogs].sort((a, b) => a.crossingTime - b.crossingTime);
    const fastestCrossing = sortedByTime[0];

    const safetyScore = Math.max(0, 100 - collisionRate * 50 - avgCollisionRisk * 30);

    const low = allLogs.filter(l => l.collisionRisk < 0.3).length;
    const medium = allLogs.filter(l => l.collisionRisk >= 0.3 && l.collisionRisk < 0.6).length;
    const high = allLogs.filter(l => l.collisionRisk >= 0.6).length;
    const riskDistribution = { low, medium, high };

    let fillingRateCorrelation = 0;
    const collisionEvents = this.extractCollisionEvents(allLogs);
    if (collisionEvents.length > 0) {
      const avgFillingRate = collisionEvents.reduce((s, e) => s + Math.abs(e.fillingRateAtEvent || 0), 0) / collisionEvents.length;
      const avgSeverity = collisionEvents.reduce((s, e) => s + (e.severity || 0), 0) / collisionEvents.length;
      fillingRateCorrelation = avgFillingRate > 0 && avgSeverity > 0 ? Math.min(1, avgFillingRate * avgSeverity * 10) : 0;
    }

    let recentTrend: NavigationAnalysis['recentTrend'] = 'stable';
    if (allLogs.length >= 4) {
      const half = Math.floor(allLogs.length / 2);
      const older = allLogs.slice(half);
      const newer = allLogs.slice(0, half);
      const olderAvgScore = older.reduce((s, l) => s + l.score, 0) / older.length;
      const newerAvgScore = newer.reduce((s, l) => s + l.score, 0) / newer.length;
      if (newerAvgScore > olderAvgScore * 1.1) recentTrend = 'improving';
      else if (newerAvgScore < olderAvgScore * 0.9) recentTrend = 'declining';
    }

    return {
      totalCrossings,
      avgCrossingTime,
      avgScore,
      collisionRate,
      avgCollisionRisk,
      fastestCrossing,
      safetyScore,
      riskDistribution,
      fillingRateCorrelation,
      recentTrend,
    };
  }

  private extractCollisionEvents(logs: CrossingLog[]): { severity: number; fillingRateAtEvent: number }[] {
    const events: { severity: number; fillingRateAtEvent: number }[] = [];
    for (const log of logs) {
      if (!log.collisionEvents) continue;
      try {
        const parsed = JSON.parse(log.collisionEvents);
        if (Array.isArray(parsed)) {
          for (const e of parsed) {
            events.push({ severity: e.severity || 0, fillingRateAtEvent: e.fillingRateAtEvent || 0 });
          }
        }
      } catch { /* skip */ }
    }
    return events;
  }
}
