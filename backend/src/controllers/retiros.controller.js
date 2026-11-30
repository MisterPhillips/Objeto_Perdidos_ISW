import {
  buscarRetirante as buscarRetiranteService,
  listarFuncionariosConRetiros as listarFuncionariosConRetirosService,
  listarRetiros as listarRetirosService,
  obtenerRetiroPorId as obtenerRetiroPorIdService,
  registrarRetiro as registrarRetiroService,
} from '../services/retiros.service.js';
import { buscarRetiranteSchema, listarRetirosSchema } from '../schemas/retiros.schema.js';
import { notificarEntregaRegistrada } from '../services/notificaciones.service.js';

const responderError = (res, error) => res.status(error.statusCode || 500).json({
  error: error.message || 'Error interno del servidor.',
});

export const buscarRetirante = async (req, res) => {
  try {
    const resultado = buscarRetiranteSchema.safeParse(req.query);
    if (!resultado.success) {
      return res.status(400).json({
        error: resultado.error.issues[0]?.message || 'El RUT ingresado no es válido.',
      });
    }

    const usuario = await buscarRetiranteService(resultado.data.rutRetirante);
    return res.status(200).json({ usuario });
  } catch (error) {
    return responderError(res, error);
  }
};

export const registrarRetiro = async (req, res) => {
  try {
    const {
      objetoId,
      rutRetirante,
    } = req.body;

    const retiro = await registrarRetiroService({
      objetoId,
      rutRetirante,
      funcionarioId: req.user.id,
    });

    let correo;
    try {
      correo = await notificarEntregaRegistrada(retiro);
    } catch (error) {
      console.error('No se pudo enviar el comprobante de entrega.', error.message);
      correo = { enviado: false, motivo: 'error_envio' };
    }

    return res.status(201).json({
      message: 'Entrega registrada exitosamente.',
      retiro,
      correo,
    });
  } catch (error) {
    return responderError(res, error);
  }
};

export const listarRetiros = async (req, res) => {
  try {
    const resultado = listarRetirosSchema.safeParse(req.query);
    if (!resultado.success) {
      return res.status(400).json({
        error: 'Error de validación en los datos enviados',
        detalles: resultado.error.issues,
      });
    }

    const resultadoBusqueda = await listarRetirosService(resultado.data);
    return res.status(200).json(resultadoBusqueda);
  } catch (error) {
    return responderError(res, error);
  }
};

export const listarFuncionariosConRetiros = async (_req, res) => {
  try {
    const funcionarios = await listarFuncionariosConRetirosService();
    return res.status(200).json({ funcionarios });
  } catch (error) {
    return responderError(res, error);
  }
};

export const reenviarComprobanteRetiro = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'El identificador de la entrega no es válido.' });
    }

    const retiro = await obtenerRetiroPorIdService(id);
    const correo = await notificarEntregaRegistrada(retiro);

    if (!correo.enviado) {
      return res.status(503).json({ error: 'No se pudo reenviar el comprobante de entrega.', correo });
    }

    return res.status(200).json({ message: 'Comprobante de entrega reenviado exitosamente.', correo });
  } catch (error) {
    console.error('No se pudo reenviar el comprobante de entrega.', error.message);
    if (error.statusCode) return responderError(res, error);
    return res.status(502).json({ error: 'No se pudo reenviar el comprobante de entrega.' });
  }
};