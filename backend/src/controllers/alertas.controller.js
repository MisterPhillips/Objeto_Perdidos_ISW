import { obtenerAlertasVencimiento } from '../services/alertas.service.js';

const NIVELES_VALIDOS = ['TODOS', 'VENCIDO', 'PROXIMO_A_VENCER'];

export const listarAlertasVencimiento = async (req, res) => {
  try {
    const nivel = req.query.nivel ? String(req.query.nivel).trim().toUpperCase() : 'TODOS';

    if (!NIVELES_VALIDOS.includes(nivel)) {
      return res.status(400).json({ error: 'El nivel de alerta indicado no es válido.' });
    }

    const alertas = await obtenerAlertasVencimiento(nivel);
    return res.status(200).json(alertas);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      error: error.message || 'Error interno del servidor.',
    });
  }
};
