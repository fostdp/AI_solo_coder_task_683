import { Request, Response } from 'express';
import { LockParamsService } from '../services/LockParamsService.js';
import { LockParams } from '../../shared/types.js';

export class LockParamsController {
  private service: LockParamsService;

  constructor() {
    this.service = new LockParamsService();
  }

  getAll(req: Request, res: Response): void {
    try {
      const params = this.service.getAllLockParams();
      res.json({ success: true, data: params });
    } catch (error) {
      console.error('Error fetching lock params:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch lock parameters', details: error instanceof Error ? error.message : String(error) });
    }
  }

  getById(req: Request, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const params = this.service.getLockParamsById(id);
      if (!params) {
        res.status(404).json({ success: false, error: 'Lock parameters not found' });
        return;
      }
      res.json({ success: true, data: params });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to fetch lock parameters' });
    }
  }

  create(req: Request, res: Response): void {
    try {
      const params: Omit<LockParams, 'id' | 'createdAt' | 'updatedAt'> = req.body;
      const created = this.service.createLockParams(params);
      res.status(201).json({ success: true, data: created });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to create lock parameters' });
    }
  }

  update(req: Request, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const params: Partial<Omit<LockParams, 'id' | 'createdAt'>> = req.body;
      const updated = this.service.updateLockParams(id, params);
      if (!updated) {
        res.status(404).json({ success: false, error: 'Lock parameters not found' });
        return;
      }
      res.json({ success: true, data: updated });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to update lock parameters' });
    }
  }

  delete(req: Request, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const success = this.service.deleteLockParams(id);
      if (!success) {
        res.status(404).json({ success: false, error: 'Lock parameters not found' });
        return;
      }
      res.json({ success: true, message: 'Lock parameters deleted successfully' });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to delete lock parameters' });
    }
  }
}

export default LockParamsController;
