import bcrypt from 'bcrypt';
import prisma from '../src/config/prisma.js';

const usuariosSeed = [
  {
    nombre: 'Administrador de prueba',
    rut: '11111111-1',
    correo: 'admin.prueba@alumnos.ubiobio.cl',
    contrasena: 'admin123',
    rol: 'ADMIN',
  },
  {
    nombre: 'Funcionario de prueba',
    rut: '22222222-2',
    correo: 'funcionario.prueba@alumnos.ubiobio.cl',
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
  }
];

const puntosRetiroSeed = [
  {
    nombre: 'FACE',
    facultad: 'FACE',
    habilitado: true,
    latitud: -36.8217798015008,
    longitud: -73.0110812187195,
  },
  {
    nombre: 'GANTES',
    facultad: 'GANTES',
    habilitado: true,
    latitud: -36.82180556691236,
    longitud: -73.014053106308,
  },
  {
    nombre: 'SALAS AB',
    facultad: 'SALAS AB',
    habilitado: true,
    latitud: -36.82229618163532,
    longitud: -73.01141917705537,
  },
  {
    nombre: 'SALA AC',
    facultad: 'SALA AC',
    habilitado: true,
    latitud: -36.82256510587649,
    longitud: -73.01114290952684,
  },
];

const objetosSeed = [
  {
    descripcion: 'Notebook negro de prueba',
    categoria: 'Electrónica',
    puntoRetiro: 'FACE',
  },
  {
    descripcion: 'Llavero azul de prueba',
    categoria: 'Accesorios personales',
    puntoRetiro: 'GANTES',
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
];

const obtenerOCrearObjeto = async (datos, registradoPorId) => {
  const [categoria, puntoRetiro] = await Promise.all([
    prisma.categoria.findUnique({ where: { nombre: datos.categoria } }),
    prisma.puntoRetiro.findUnique({ where: { nombre: datos.puntoRetiro } }),
  ]);

  if (!categoria || !puntoRetiro) {
    throw new Error(`No se encontraron relaciones para el objeto "${datos.descripcion}".`);
  }

  const camposObjeto = {
    categoriaId: categoria.id,
    puntoRetiroId: puntoRetiro.id,
    estado: 'DISPONIBLE',
    nombrePropietario: datos.nombrePropietario || null,
    rutPropietario: datos.rutPropietario || null,
    createdAt: datos.diasAntiguedad
      ? new Date(Date.now() - datos.diasAntiguedad * 24 * 60 * 60 * 1000)
      : new Date(),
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

  for (const datos of categoriasSeed) {
    await prisma.categoria.upsert({
      where: { nombre: datos.nombre },
      update: {
        descripcion: datos.descripcion,
        activa: true,
      },
      create: datos,
    });
  }

  for (const datos of puntosRetiroSeed) {
    await prisma.puntoRetiro.upsert({
      where: { nombre: datos.nombre },
      update: {
        facultad: datos.facultad,
        habilitado: datos.habilitado,
        latitud: datos.latitud,
        longitud: datos.longitud,
      },
      create: datos,
    });
  }

  for (const datos of objetosSeed) {
    await obtenerOCrearObjeto(datos, usuarios.FUNCIONARIO.id);
  }

  console.log('Seed de desarrollo ejecutada correctamente.');
};

try {
  await seed();
} finally {
  await prisma.$disconnect();
}
