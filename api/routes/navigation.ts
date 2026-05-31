import { Router } from 'express';
import { NavigationController } from '../controllers/NavigationController.js';

const router = Router();
const controller = new NavigationController();

router.get('/analysis', (req, res) => controller.getAnalysis(req, res));
router.get('/canals', (req, res) => controller.getAllCanals(req, res));
router.get('/canals/:id', (req, res) => controller.getCanalById(req, res));

export default router;
