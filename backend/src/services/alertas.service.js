import prisma from '../config/prisma.js';

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const DIAS_PROXIMO_VENCIMIENTO = 335;
const DIAS_VENCIDO = 365;

export const obtenerAlertasVencimiento = async (nivel = 'TODOS') => {
  const ahora = Date.now();
  const objetos = await prisma.objeto.findMany({
    where: {
      estado: 'DISPONIBLE',
      createdAt: { lte: new Date(ahora - DIAS_PROXIMO_VENCIMIENTO * MS_POR_DIA) },
    },
    include: {
      categoria: { select: { id: true, nombre: true } },
      puntoRetiro: { select: { id: true, nombre: true, facultad: true } },
    },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });

  let vencidos = 0;
  let proximosAVencer = 0;

  const todosEnAlerta = objetos.map((objeto) => {
    const diasEnCustodia = Math.floor((ahora - objeto.createdAt.getTime()) / MS_POR_DIA);
    const nivelAlerta = diasEnCustodia >= DIAS_VENCIDO ? 'VENCIDO' : 'PROXIMO_A_VENCER';
    if (nivelAlerta === 'VENCIDO') vencidos += 1;
    else proximosAVencer += 1;

    return {
      id: objeto.id,
      descripcion: objeto.descripcion,
      imagen: objeto.imagen,
      objetoPrivado: objeto.objetoPrivado,
      nombrePropietario: objeto.nombrePropietario,
      rutPropietario: objeto.rutPropietario,
      categoria: objeto.categoria,
      puntoRetiro: objeto.puntoRetiro?.nombre || 'Sin punto',
      facultad: objeto.puntoRetiro?.facultad || 'Sin facultad',
      fechaRecepcion: objeto.createdAt,
      diasEnCustodia,
      nivelAlerta,
    };
  });

  return {
    resumen: { totalAlertas: vencidos + proximosAVencer, vencidos, proximosAVencer },
    registros: nivel === 'TODOS' ? todosEnAlerta : todosEnAlerta.filter((r) => r.nivelAlerta === nivel),
  };
};
