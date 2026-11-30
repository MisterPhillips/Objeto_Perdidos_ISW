import bcrypt from 'bcrypt';
import prisma from '../src/config/prisma.js';

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const haceDias = (dias) => new Date(Date.now() - dias * MS_POR_DIA);

const usuariosSeed = [
  {
    nombre: 'Administrador de prueba',
    rut: '11111111-1',
    correo: 'admin.prueba@ubiobio.cl',
    contrasena: 'admin123',
    rol: 'ADMIN',
  },
  {
    nombre: 'Funcionario de prueba',
    rut: '22222222-2',
    correo: 'funcionario.prueba@ubiobio.cl',
    contrasena: 'funcionario123',
    rol: 'FUNCIONARIO',
  },
  {
    nombre: 'Estudiante de prueba',
    rut: '33333333-3',
    correo: 'estudiante.prueba@alumnos.ubiobio.cl',
    contrasena: 'estudiante123',
    rol: 'ESTUDIANTE',
  },
];

const categoriasSeed = [
  {
    nombre: 'Electrónica',
    descripcion: 'Dispositivos y accesorios electrónicos.',
  },
  {
    nombre: 'Accesorios personales',
    descripcion: 'Accesorios de uso personal.',
  },
  {
    nombre: 'Documento personal',
    descripcion: 'Documentos personales extraviados.',
  },
];

const puntosRetiroSeed = [
  {
    nombre: 'FACE',
    facultad: 'FACE',
    descripcion: 'Mesón de atención primer piso, Facultad de Ciencias Empresariales.',
    habilitado: true,
    latitud: -36.8217798015008,
    longitud: -73.0110812187195,
  },
  {
    nombre: 'GANTES',
    facultad: 'GANTES',
    descripcion: 'Conserjería principal del edificio Gantes.',
    habilitado: true,
    latitud: -36.82180556691236,
    longitud: -73.014053106308,
  },
  {
    nombre: 'SALAS AB',
    facultad: 'SALAS AB',
    descripcion: 'Oficina de coordinación de aulas bloque AB.',
    habilitado: true,
    latitud: -36.82229618163532,
    longitud: -73.01141917705537,
  },
  {
    nombre: 'SALA AC',
    facultad: 'SALA AC',
    descripcion: 'Portería y recepción del sector de salas AC.',
    habilitado: true,
    latitud: -36.82256510587649,
    longitud: -73.01114290952684,
  },
];

// 13 objetos DISPONIBLE:
// - Activa paginación del catálogo (12 por página -> Página 1 de 2)
// - Cubre filtros de antigüedad (<7d, 8-30d, 31-90d, >90d)
// - Incluye 1 objeto privado (objetoPrivado: true)
// - Incluye 2 próximos a vencer (335-364d) y 2 vencidos (365+d) para alertas
const objetosDisponiblesSeed = [
  {
    descripcion: 'Notebook negro Lenovo ThinkPad',
    categoria: 'Electrónica',
    puntoRetiro: 'FACE',
    diasAntiguedad: 1,
  },
  {
    descripcion: 'Billetera de cuero café con tarjetas bancarias',
    categoria: 'Accesorios personales',
    puntoRetiro: 'FACE',
    objetoPrivado: true,
    diasAntiguedad: 2,
  },
  {
    descripcion: 'Audífonos inalámbricos blancos con estuche',
    categoria: 'Electrónica',
    puntoRetiro: 'GANTES',
    diasAntiguedad: 3,
  },
  {
    descripcion: 'Llavero azul con tres llaves y colgante UBB',
    categoria: 'Accesorios personales',
    puntoRetiro: 'GANTES',
    diasAntiguedad: 4,
  },
  {
    descripcion: 'Botella térmica metálica gris de 750 ml',
    categoria: 'Accesorios personales',
    puntoRetiro: 'SALAS AB',
    diasAntiguedad: 5,
  },
  {
    descripcion: 'Mouse inalámbrico Logitech negro',
    categoria: 'Electrónica',
    puntoRetiro: 'SALA AC',
    diasAntiguedad: 14,
  },
  {
    descripcion: 'Estuche de tela azul con lápices y destacadores',
    categoria: 'Accesorios personales',
    puntoRetiro: 'SALAS AB',
    diasAntiguedad: 22,
  },
  {
    descripcion: 'Adaptador HDMI a USB-C plateado',
    categoria: 'Electrónica',
    puntoRetiro: 'FACE',
    diasAntiguedad: 45,
  },
  {
    descripcion: 'Lentes ópticos con marco negro en funda rígida',
    categoria: 'Accesorios personales',
    puntoRetiro: 'SALA AC',
    diasAntiguedad: 68,
  },
  {
    descripcion: 'Calculadora científica Casio de prueba',
    categoria: 'Electrónica',
    puntoRetiro: 'FACE',
    diasAntiguedad: 345,
  },
  {
    descripcion: 'Credencial universitaria extraviada',
    categoria: 'Documento personal',
    puntoRetiro: 'SALAS AB',
    nombrePropietario: 'Estudiante de prueba',
    rutPropietario: '33333333-3',
    diasAntiguedad: 358,
  },
  {
    descripcion: 'Paraguas negro plegable de prueba',
    categoria: 'Accesorios personales',
    puntoRetiro: 'GANTES',
    diasAntiguedad: 380,
  },
  {
    descripcion: 'Cargador USB-C de 65W color negro',
    categoria: 'Electrónica',
    puntoRetiro: 'SALA AC',
    diasAntiguedad: 400,
  },
];

// 7 objetos ENTREGADO con su Retiro histórico:
// - Activa paginación de bitácora de entregas (6 por página -> 2 páginas en "Todas")
// - Cubre filtros de fecha: Últimos 7 días (2), 30 días (4), 90 días (6), Todas (7)
const objetosEntregadosSeed = [
  {
    descripcion: 'Pendrive Kingston 64 GB plateado',
    categoria: 'Electrónica',
    puntoRetiro: 'FACE',
    diasAntiguedad: 5,
    diasRetiro: 2,
  },
  {
    descripcion: 'Bufanda de lana gris oscuro',
    categoria: 'Accesorios personales',
    puntoRetiro: 'GANTES',
    diasAntiguedad: 8,
    diasRetiro: 5,
  },
  {
    descripcion: 'Cargador de celular Samsung blanco',
    categoria: 'Electrónica',
    puntoRetiro: 'SALAS AB',
    diasAntiguedad: 16,
    diasRetiro: 12,
  },
  {
    descripcion: 'Tarjeta TNE de educación superior',
    categoria: 'Documento personal',
    puntoRetiro: 'FACE',
    nombrePropietario: 'Estudiante de prueba',
    rutPropietario: '33333333-3',
    diasAntiguedad: 26,
    diasRetiro: 22,
  },
  {
    descripcion: 'Reloj deportivo negro con correa de silicona',
    categoria: 'Accesorios personales',
    puntoRetiro: 'SALA AC',
    diasAntiguedad: 50,
    diasRetiro: 45,
  },
  {
    descripcion: 'Teclado compacto inalámbrico gris',
    categoria: 'Electrónica',
    puntoRetiro: 'GANTES',
    diasAntiguedad: 75,
    diasRetiro: 70,
  },
  {
    descripcion: 'Mochila negra con cierre lateral',
    categoria: 'Accesorios personales',
    puntoRetiro: 'SALAS AB',
    diasAntiguedad: 126,
    diasRetiro: 120,
  },
];

const obtenerOCrearObjeto = async (datos, registradoPorId) => {
  const [categoria, puntoRetiro] = await Promise.all([
    prisma.categoria.findUnique({ where: { nombre: datos.categoria } }),
    prisma.puntoRetiro.findUnique({ where: { nombre: datos.puntoRetiro } }),
  ]);

  if (!categoria || !puntoRetiro) {
    throw new Error(`No se encontraron relaciones para el objeto "${datos.descripcion}".`);
  }

  const esEntregado = Number.isFinite(datos.diasRetiro);
  const camposObjeto = {
    categoriaId: categoria.id,
    puntoRetiroId: puntoRetiro.id,
    estado: esEntregado ? 'ENTREGADO' : 'DISPONIBLE',
    objetoPrivado: Boolean(datos.objetoPrivado),
    nombrePropietario: datos.nombrePropietario || null,
    rutPropietario: datos.rutPropietario || null,
    createdAt: Number.isFinite(datos.diasAntiguedad) ? haceDias(datos.diasAntiguedad) : new Date(),
  };

  const objetoExistente = await prisma.objeto.findFirst({
    where: { descripcion: datos.descripcion, registradoPorId },
  });

  if (objetoExistente) {
    await prisma.retiro.deleteMany({ where: { objetoId: objetoExistente.id } });
    return prisma.objeto.update({ where: { id: objetoExistente.id }, data: camposObjeto });
  }

  return prisma.objeto.create({
    data: { descripcion: datos.descripcion, registradoPorId, ...camposObjeto },
  });
};

// 21 registros de auditoría para activar la paginación (20 por página -> Página 1 de 2)
const poblarAuditoriaSeed = async ({ admin, usuarios, categorias }) => {
  await prisma.registroAuditoria.deleteMany({ where: { actorId: admin.id } });

  const accionesCiclo = ['CREAR', 'EDITAR', 'DESACTIVAR', 'ACTIVAR'];
  const registros = Array.from({ length: 21 }, (_, indice) => {
    const esCategoria = indice % 2 === 0;
    const entidadId = esCategoria
      ? categorias[indice % categorias.length].id
      : usuarios[indice % usuarios.length].id;

    return {
      tipoEntidad: esCategoria ? 'CATEGORIA' : 'USUARIO',
      entidadId,
      accion: accionesCiclo[indice % accionesCiclo.length],
      actorId: admin.id,
      createdAt: haceDias(21 - indice),
    };
  });

  await prisma.registroAuditoria.createMany({ data: registros });
};

const seed = async () => {
  const contrasenasHasheadas = new Map(
    await Promise.all(
      usuariosSeed.map(async (usuario) => [usuario.correo, await bcrypt.hash(usuario.contrasena, 10)]),
    ),
  );

  const usuarios = {};
  for (const datos of usuariosSeed) {
    const contrasena = contrasenasHasheadas.get(datos.correo);
    usuarios[datos.rol] = await prisma.usuario.upsert({
      where: { rut: datos.rut },
      update: {
        nombre: datos.nombre,
        rut: datos.rut,
        correo: datos.correo,
        contrasena,
        rol: datos.rol,
        activo: true,
      },
      create: {
        nombre: datos.nombre,
        rut: datos.rut,
        correo: datos.correo,
        contrasena,
        rol: datos.rol,
      },
    });
  }

  const categorias = [];
  for (const datos of categoriasSeed) {
    const categoria = await prisma.categoria.upsert({
      where: { nombre: datos.nombre },
      update: {
        descripcion: datos.descripcion,
        activa: true,
      },
      create: datos,
    });
    categorias.push(categoria);
  }

  for (const datos of puntosRetiroSeed) {
    await prisma.puntoRetiro.upsert({
      where: { nombre: datos.nombre },
      update: {
        facultad: datos.facultad,
        descripcion: datos.descripcion,
        habilitado: datos.habilitado,
        latitud: datos.latitud,
        longitud: datos.longitud,
      },
      create: datos,
    });
  }

  for (const datos of objetosDisponiblesSeed) {
    await obtenerOCrearObjeto(datos, usuarios.FUNCIONARIO.id);
  }

  for (const datos of objetosEntregadosSeed) {
    const objeto = await obtenerOCrearObjeto(datos, usuarios.FUNCIONARIO.id);
    await prisma.retiro.create({
      data: {
        objetoId: objeto.id,
        funcionarioId: usuarios.FUNCIONARIO.id,
        nombreRetirante: usuarios.ESTUDIANTE.nombre,
        rutRetirante: usuarios.ESTUDIANTE.rut,
        correoRetirante: usuarios.ESTUDIANTE.correo,
        fechaRetiro: haceDias(datos.diasRetiro),
      },
    });
  }

  await poblarAuditoriaSeed({
    admin: usuarios.ADMIN,
    usuarios: Object.values(usuarios),
    categorias,
  });

  console.log('Seed de desarrollo ejecutada correctamente.');
};

try {
  await seed();
} finally {
  await prisma.$disconnect();
}
