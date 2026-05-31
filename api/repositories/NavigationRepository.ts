import { db } from '../db/database.js';
import { CanalRecord, CrossingLog } from '../../shared/types.js';

export class NavigationRepository {
  findAllCanals(): CanalRecord[] {
    const stmt = db.prepare(`
      SELECT id, name, dynasty, location, length, lock_count as lockCount, 
             max_draft as maxDraft, description, created_at as createdAt
      FROM canal_records
      ORDER BY length DESC
    `);
    return stmt.all() as CanalRecord[];
  }

  findCanalById(id: number): CanalRecord | null {
    const stmt = db.prepare(`
      SELECT id, name, dynasty, location, length, lock_count as lockCount,
             max_draft as maxDraft, description, created_at as createdAt
      FROM canal_records
      WHERE id = ?
    `);
    return stmt.get(id) as CanalRecord | undefined ?? null;
  }

  getAllCrossingStats(): CrossingLog[] {
    const stmt = db.prepare(`
      SELECT id, ship_name as shipName, ship_draft as shipDraft, gate_speed as gateSpeed,
             crossing_time as crossingTime, collision_risk as collisionRisk,
             has_collision as hasCollision, score, water_level_diff as waterLevelDiff,
             collision_events as collisionEvents, created_at as createdAt
      FROM crossing_logs
      ORDER BY created_at DESC
    `);
    return stmt.all() as CrossingLog[];
  }

  getRecentCrossings(limit: number): CrossingLog[] {
    const stmt = db.prepare(`
      SELECT id, ship_name as shipName, ship_draft as shipDraft, gate_speed as gateSpeed,
             crossing_time as crossingTime, collision_risk as collisionRisk,
             has_collision as hasCollision, score, water_level_diff as waterLevelDiff,
             collision_events as collisionEvents, created_at as createdAt
      FROM crossing_logs
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit) as CrossingLog[];
  }

  getCollisionEventCount(): number {
    const stmt = db.prepare(`
      SELECT collision_events FROM crossing_logs WHERE collision_events IS NOT NULL
    `);
    const rows = stmt.all() as { collision_events: string }[];
    let total = 0;
    for (const row of rows) {
      try {
        const events = JSON.parse(row.collision_events);
        if (Array.isArray(events)) total += events.length;
      } catch { /* skip */ }
    }
    return total;
  }
}
