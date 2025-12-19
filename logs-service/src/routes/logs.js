import express from 'express';
import * as logsController from '../controllers/logsController.js';

const router = express.Router();

router.get('/', logsController.getLogs);
router.get('/:id', logsController.getLogById);
router.post('/', logsController.createLog);
router.put('/:id', logsController.updateLog);
router.delete('/:id', logsController.deleteLog);

export default router;
