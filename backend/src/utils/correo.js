const correoAlumnoRegex = /^[^\s@]+@alumnos\.ubiobio\.cl$/i
const correoUbiobioRegex = /^[^\s@]+@ubiobio\.cl$/i
const correoValidoRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const esCorreoAlumno = (correo) =>
  typeof correo === 'string' && correoAlumnoRegex.test(correo.trim())

export const esCorreoUbiobio = (correo) =>
  typeof correo === 'string' && correoUbiobioRegex.test(correo.trim())

export const esCorreoDeRol = (correo, rol) => {
  if (rol === 'ESTUDIANTE') return esCorreoAlumno(correo)
  if (rol === 'FUNCIONARIO' || rol === 'ADMIN') return esCorreoUbiobio(correo)
  return false
}

export const esCorreoValido = (correo) =>
  typeof correo === 'string' && correoValidoRegex.test(correo.trim())

export const mensajeCorreoDeRol = (rol) => (
  rol === 'ESTUDIANTE'
    ? 'Usa un correo terminado en @alumnos.ubiobio.cl.'
    : 'Usa un correo terminado en @ubiobio.cl.'
)
