import { db } from '../db/database.js';
import { LockParams } from '../../shared/types.js';

export class LockParamsRepository {
  findAll(): LockParams[] {
    const stmt = db.prepare(`
      SELECT 
        id, name, chamber_length as chamberLength, chamber_width as chamberWidth,
        upstream_water_level as upstreamWaterLevel, downstream_water_level as downstreamWaterLevel,
        gate_height as gateHeight, max_gate_speed as maxGateSpeed,
        created_at as createdAt, updated_at as updatedAt
      FROM lock_params
      ORDER BY id ASC
    `);
    return stmt.all() as LockParams[];
  }

  findById(id: number): LockParams | null {
    const stmt = db.prepare(`
      SELECT 
        id, name, chamber_length as chamberLength, chamber_width as chamberWidth,
        upstream_water_level as upstreamWaterLevel, downstream_water_level as downstreamWaterLevel,
        gate_height as gateHeight, max_gate_speed as maxGateSpeed,
        created_at as createdAt, updated_at as updatedAt
      FROM lock_params
      WHERE id = ?
    `);
    const result = stmt.get(id) as LockParams | undefined;
    return result || null;
  }

  create(params: Omit<LockParams, 'id' | 'createdAt' | 'updatedAt'>): number {
    const stmt = db.prepare(`
      INSERT INTO lock_params 
      (name, chamber_length, chamber_width, upstream_water_level, downstream_water_level, gate_height, max_gate_speed)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      params.name,
      params.chamberLength,
      params.chamberWidth,
      params.upstreamWaterLevel,
      params.downstreamWaterLevel,
      params.gateHeight,
      params.maxGateSpeed
    );
    return Number(result.lastInsertRowid);
  }

  update(id: number, params: Partial<Omit<LockParams, 'id' | 'createdAt'>>): boolean {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (params.name !== undefined) {
      fields.push('name = ?');
      values.push(params.name);
    }
    if (params.chamberLength !== undefined) {
      fields.push('chamber_length = ?');
      values.push(params.chamberLength);
    }
    if (params.chamberWidth !== undefined) {
      fields.push('chamber_width = ?');
      values.push(params.chamberWidth);
    }
    if (params.upstreamWaterLevel !== undefined) {
      fields.push('upstream_water_level = ?');
      values.push(params.upstreamWaterLevel);
    }
    if (params.downstreamWaterLevel !== undefined) {
      fields.push('downstream_water_level = ?');
      values.push(params.downstreamWaterLevel);
    }
    if (params.gateHeight !== undefined) {
      fields.push('gate_height = ?');
      values.push(params.gateHeight);
    }
    if (params.maxGateSpeed !== undefined) {
      fields.push('max_gate_speed = ?');
      values.push(params.maxGateSpeed);
    }
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(`
      UPDATE lock_params
      SET ${fields.join(', ')}
      WHERE id = ?
    `);
    const result = stmt.run(...values);
    return result.changes > 0;
  }

  delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM lock_params WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}

export default LockParamsRepository;
