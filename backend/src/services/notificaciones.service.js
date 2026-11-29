import nodemailer from 'nodemailer';
import prisma from '../config/prisma.js';

const enviarCorreo = async ({ to, subject, text }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  const port = Number(SMTP_PORT);

  if (
    !SMTP_HOST
    || !Number.isInteger(port)
    || port < 1
    || port > 65535
    || !SMTP_USER
    || !SMTP_PASSWORD
    || !SMTP_FROM
  ) {
    return { enviado: false, motivo: 'smtp_no_configurado' };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({ from: SMTP_FROM, to, subject, text });
  return { enviado: true };
};

export const notificarDocumentoRegistrado = async ({ rutPropietario, facultad }) => {
  if (!rutPropietario) {
    return { enviado: false, motivo: 'rut_faltante' };
  }

  const usuario = await prisma.usuario.findUnique({
    where: { rut: rutPropietario },
    select: { correo: true },
  });

  if (!usuario) {
    return { enviado: false, motivo: 'sin_coincidencia' };
  }

  return enviarCorreo({
    to: usuario.correo,
    subject: 'Documento personal encontrado',
    text: `Se encontró un documento personal asociado a tus datos. Puedes consultar con el funcionario en la facultad: ${facultad}.`,
  });
};

export const notificarEntregaRegistrada = async (retiro) => {
  if (!retiro?.correoRetirante) {
    return { enviado: false, motivo: 'correo_faltante' };
  }

  const formatoFecha = new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const fechaRegistro = formatoFecha.format(new Date(retiro.objeto.createdAt));
  const fechaEntrega = formatoFecha.format(new Date(retiro.fechaRetiro));

  return enviarCorreo({
    to: retiro.correoRetirante,
    subject: 'Comprobante de entrega de objeto perdido - FINDUBB',
    text: [
      `Hola ${retiro.nombreRetirante},`,
      '',
      'Se ha registrado la entrega de un objeto perdido con el siguiente detalle:',
      '',
      `- Objeto: ${retiro.objeto.descripcion}`,
      `- ID del objeto: #${retiro.objeto.id}`,
      `- Categoría: ${retiro.objeto.categoria?.nombre || 'Sin categoría'}`,
      `- Punto de retiro: ${retiro.objeto.puntoRetiro?.nombre || 'No especificado'}`,
      `- Facultad: ${retiro.objeto.puntoRetiro?.facultad || 'No especificada'}`,
      `- Fecha y hora de registro del objeto: ${fechaRegistro}`,
      `- Fecha y hora de entrega: ${fechaEntrega}`,
      `- Retirado por: ${retiro.nombreRetirante} (${retiro.rutRetirante})`,
      `- Entregado por: ${retiro.funcionario?.nombre || 'Funcionario'}`,
      '',
      'Si no reconoces este retiro, comunícate con el punto de retiro correspondiente.',
      '',
      'Atentamente,',
      'FINDUBB - Universidad del Bío-Bío',
    ].join('\n'),
  });
};
