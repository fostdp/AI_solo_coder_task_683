import { CrossingLogsRepository } from '../repositories/CrossingLogsRepository.js';
import { CrossingLog } from '../../shared/types.js';

export class CrossingLogsService {
  private repository: CrossingLogsRepository;

  constructor() {
    this.repository = new CrossingLogsRepository();
  }

  getAllLogs(limit?: number): CrossingLog[] {
    return this.repository.findAll(limit);
  }

  getLogById(id: number): CrossingLog | null {
    return this.repository.findById(id);
  }

  getHighScore(): CrossingLog | null {
    return this.repository.findHighScore();
  }

  createLog(log: Omit<CrossingLog, 'id' | 'createdAt'>): CrossingLog {
    const id = this.repository.create(log);
    return this.repository.findById(id)!;
  }

  deleteLog(id: number): boolean {
    return this.repository.delete(id);
  }
}

export default CrossingLogsService;
