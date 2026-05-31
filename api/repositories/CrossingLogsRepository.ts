import { db } from '../db/database.js';
import { CrossingLog } from '../../shared/types.js';

export class CrossingLogsRepository {
  findAll(limit = 20): CrossingLog[] {
    const stmt = db.prepare(`
      SELECT 
        id, ship_name as shipName, ship_draft as shipDraft, gate_speed as gateSpeed,
        crossing_time as crossingTime, collision_risk as collisionRisk,
        has_collision as hasCollision, score, water_level_diff as waterLevelDiff,
        collision_events as collisionEvents,
        created_at as createdAt
      FROM crossing_logs
      ORDER BY created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit) as CrossingLog[];
  }

  findById(id: number): CrossingLog | null {
    const stmt = db.prepare(`
      SELECT 
        id, ship_name as shipName, ship_draft as shipDraft, gate_speed as gateSpeed,
        crossing_time as crossingTime, collision_risk as collisionRisk,
        has_collision as hasCollision, score, water_level_diff as waterLevelDiff,
        collision_events as collisionEvents,
        created_at as createdAt
      FROM crossing_logs
      WHERE id = ?
    `);
    const result = stmt.get(id) as CrossingLog | undefined;
    return result || null;
  }

  findHighScore(): CrossingLog | null {
    const stmt = db.prepare(`
      SELECT 
        id, ship_name as shipName, ship_draft as shipDraft, gate_speed as gateSpeed,
        crossing_time as crossingTime, collision_risk as collisionRisk,
        has_collision as hasCollision, score, water_level_diff as waterLevelDiff,
        collision_events as collisionEvents,
        created_at as createdAt
      FROM crossing_logs
      ORDER BY score DESC
      LIMIT 1
    `);
    const result = stmt.get() as CrossingLog | undefined;
    return result || null;
  }

  create(log: Omit<CrossingLog, 'id' | 'createdAt'>): number {
    const stmt = db.prepare(`
      INSERT INTO crossing_logs 
      (ship_name, ship_draft, gate_speed, crossing_time, collision_risk, has_collision, score, water_level_diff, collision_events)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      log.shipName,
      log.shipDraft,
      log.gateSpeed,
      log.crossingTime,
      log.collisionRisk,
      log.hasCollision ? 1 : 0,
      log.score,
      log.waterLevelDiff,
      log.collisionEvents || null
    );
    return Number(result.lastInsertRowid);
  }

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM crossing_logs WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}

export default CrossingLogsRepository;
