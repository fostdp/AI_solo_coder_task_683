import { Request, Response } from 'express';
import { NavigationService } from '../services/NavigationService.js';

export class NavigationController {
  private service: NavigationService;

  constructor() {
    this.service = new NavigationService();
  }

  getAnalysis(_req: Request, res: Response): void {
    try {
      const analysis = this.service.getNavigationAnalysis();
      res.json({ success: true, data: analysis });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to compute navigation analysis' });
    }
  }

  getAllCanals(_req: Request, res: Response): void {
    try {
      const canals = this.service.getAllCanals();
      res.json({ success: true, data: canals });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to fetch canal records' });
    }
  }

  getCanalById(req: Request, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const canal = this.service.getCanalById(id);
      if (!canal) {
        res.status(404).json({ success: false, error: 'Canal record not found' });
        return;
      }
      res.json({ success: true, data: canal });
    } catch (_error) {
      res.status(500).json({ success: false, error: 'Failed to fetch canal record' });
    }
  }
}
