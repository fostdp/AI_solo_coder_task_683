import { Request, Response } from 'express';
import { CrossingLogsService } from '../services/CrossingLogsService.js';
import { CrossingLog } from '../../shared/types.js';

export class CrossingLogsController {
  private service: CrossingLogsService;

  constructor() {
    this.service = new CrossingLogsService();
  }

  getAll(req: Request, res: Response): void {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const logs = this.service.getAllLogs(limit);
      res.json({ success: true, data: logs });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to fetch crossing logs' });
    }
  }

  getHighScore(_req: Request, res: Response): void {
    try {
      const highScore = this.service.getHighScore();
      res.json({ success: true, data: highScore });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to fetch high score' });
    }
  }

  create(req: Request, res: Response): void {
    try {
      const log: Omit<CrossingLog, 'id' | 'createdAt'> = req.body;
      const created = this.service.createLog(log);
      res.status(201).json({ success: true, data: created });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to create crossing log' });
    }
  }

  delete(req: Request, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const success = this.service.deleteLog(id);
      if (!success) {
        res.status(404).json({ success: false, error: 'Crossing log not found' });
        return;
      }
      res.json({ success: true, message: 'Crossing log deleted successfully' });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to delete crossing log' });
    }
  }
}

export default CrossingLogsController;
