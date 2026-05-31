import { Router } from 'express';
import { CrossingLogsController } from '../controllers/CrossingLogsController.js';

const router = Router();
const controller = new CrossingLogsController();

router.get('/', (req, res) => controller.getAll(req, res));
router.get('/high-score', (req, res) => controller.getHighScore(req, res));
router.post('/', (req, res) => controller.create(req, res));
router.delete('/:id', (req, res) => controller.delete(req, res));

export default router;
