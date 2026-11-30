import { Router } from 'express';
import { listarAlertasVencimiento } from '../controllers/alertas.controller.js';
import { verifyToken } from '../middlewares/auth.middlewares.js';
import { soloFuncionario } from '../middlewares/roles.middlewares.js';

const router = Router();

router.get('/objeto/alertas-vencimiento', verifyToken, soloFuncionario, listarAlertasVencimiento);

export default router;
