import express from 'express';
import * as medsController from '../controllers/medsController.js';

const router = express.Router();

router.get('/', medsController.getMeds);
router.get('/:id', medsController.getMedById);
router.post('/', medsController.createMed);
router.put('/:id', medsController.updateMed);
router.delete('/:id', medsController.deleteMed);

export default router;
