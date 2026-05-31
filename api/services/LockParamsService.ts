import { LockParamsRepository } from '../repositories/LockParamsRepository.js';
import { LockParams } from '../../shared/types.js';

export class LockParamsService {
  private repository: LockParamsRepository;

  constructor() {
    this.repository = new LockParamsRepository();
  }

  getAllLockParams(): LockParams[] {
    return this.repository.findAll();
  }

  getLockParamsById(id: number): LockParams | null {
    return this.repository.findById(id);
  }

  createLockParams(params: Omit<LockParams, 'id' | 'createdAt' | 'updatedAt'>): LockParams {
    const id = this.repository.create(params);
    return this.repository.findById(id)!;
  }

  updateLockParams(id: number, params: Partial<Omit<LockParams, 'id' | 'createdAt'>>): LockParams | null {
    const success = this.repository.update(id, params);
    if (!success) return null;
    return this.repository.findById(id);
  }

  deleteLockParams(id: number): boolean {
    return this.repository.delete(id);
  }
}

export default LockParamsService;
