import { useEffect, useState } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Clock3, FileText, Filter, PackageOpen, Trash2 } from 'lucide-react'
import { apiRequestBlob } from '../config/apiClient.js'
import {
  eliminarObjetoEnAlerta,
  listarAlertasVencimiento,
  notificarAlertasActualizadas,
} from '../services/alertasService.js'
import { formatearRut } from '../utils/rut.js'

const formatoFecha = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium' })

function ImagenAlerta({ registro }) {
  const [imagen, setImagen] = useState({ clave: '', url: '' })
  const clave = `${registro.id}:${registro.imagen || ''}`

  useEffect(() => {
    if (!registro.imagen) return undefined

    let vigente = true
    let urlTemporal = ''
    apiRequestBlob(`/objeto/${registro.id}/imagen`)
      .then((blob) => {
        if (!vigente) return
        urlTemporal = URL.createObjectURL(blob)
        setImagen({ clave, url: urlTemporal })
      })
      .catch(() => undefined)

    return () => {
      vigente = false
      if (urlTemporal) URL.revokeObjectURL(urlTemporal)
    }
  }, [clave, registro.id, registro.imagen])

  if (!registro.imagen || imagen.clave !== clave || !imagen.url) {
    const esDocumento = registro.categoria?.nombre === 'Documento personal'
    return (
      <span className="grid size-10 shrink-0 place-items-center rounded bg-[#e9f4f8] text-[#16769c]">
        {esDocumento ? <FileText aria-hidden="true" size={17} /> : <PackageOpen aria-hidden="true" size={17} />}
      </span>
    )
  }

  return (
    <img
      alt={`Fotografía de ${registro.descripcion}`}
      className="size-10 shrink-0 rounded bg-[#e8eef1] object-contain"
      src={imagen.url}
    />
  )
}

function PaginaAlertasVencimiento() {
  const [nivel, setNivel] = useState('TODOS')
  const [resumen, setResumen] = useState({ totalAlertas: 0, vencidos: 0, proximosAVencer: 0 })
  const [registros, setRegistros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [eliminandoId, setEliminandoId] = useState(null)
  const [recarga, setRecarga] = useState(0)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    if (!aviso) return undefined

    const temporizador = setTimeout(() => setAviso(''), 4500)
    return () => clearTimeout(temporizador)
  }, [aviso])

  useEffect(() => {
    let vigente = true

    listarAlertasVencimiento(nivel)
      .then((respuesta) => {
        if (!vigente) return
        setResumen(respuesta.resumen)
        setRegistros(respuesta.registros)
        setError('')
      })
      .catch((requestError) => {
        if (!vigente) return
        setRegistros([])
        setError(requestError.message || 'No se pudieron cargar las alertas de vencimiento.')
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })

    return () => {
      vigente = false
    }
  }, [nivel, recarga])

  function cambiarNivel(nuevoNivel) {
    setCargando(true)
    setError('')
    setNivel(nuevoNivel)
  }

  async function confirmarEliminacion(registro) {
    const etiqueta = registro.nivelAlerta === 'VENCIDO' ? 'vencido' : 'próximo a vencer'
    const confirmado = window.confirm(
      `¿Eliminar el registro ${etiqueta} "${registro.descripcion}" (ID #${registro.id})? Esta acción no se puede deshacer.`,
    )
    if (!confirmado) return

    setEliminandoId(registro.id)
    setError('')
    setAviso('')

    try {
      await eliminarObjetoEnAlerta(registro.id)
      setCargando(true)
      setRecarga((actual) => actual + 1)
      notificarAlertasActualizadas()
      setAviso(`El registro "${registro.descripcion}" fue eliminado correctamente.`)
    } catch (requestError) {
      setError(requestError.message || 'No se pudo eliminar el registro seleccionado.')
    } finally {
      setEliminandoId(null)
    }
  }

  return (
    <section aria-label="Alertas de vencimiento" className="mt-7">
      {error && (
        <p className="mb-4 flex items-start gap-2 rounded-md border border-[#eccaca] bg-[#fff5f4] px-3 py-2.5 text-sm text-[#963d38]" role="alert">
          <AlertCircle className="mt-0.5 shrink-0" size={16} />
          {error}
        </p>
      )}
      {aviso && (
        <p className="mb-4 flex items-start gap-2 rounded-md border border-[#c7e4d3] bg-[#f1faf4] px-3 py-2.5 text-sm text-[#24744e]" role="status">
          <CheckCircle2 className="mt-0.5 shrink-0" size={16} />
          {aviso}
        </p>
      )}

      <p className="mb-5 mt-0 text-sm text-[#687f8d]">
        Control de objetos y documentos disponibles próximos a cumplir o que superaron el plazo máximo de 365 días en custodia.
      </p>

      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <article className="rounded-md border border-[#dbe4e8] bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#536d7c]">Total en alerta</span>
            <span className="grid size-8 place-items-center rounded-md bg-[#e9f4f8] text-[#16769c]">
              <Clock3 aria-hidden="true" size={16} />
            </span>
          </div>
          <p className="mb-0 mt-3 text-2xl font-semibold text-[#193449]">{resumen.totalAlertas}</p>
          <p className="mb-0 mt-1 text-[11px] text-[#81929f]">Elementos disponibles con 335 o más días</p>
        </article>

        <article className="rounded-md border border-[#eccaca] bg-[#fffafa] p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#963d38]">Vencidos (365+ días)</span>
            <span className="grid size-8 place-items-center rounded-md bg-[#fde8e8] text-[#963d38]">
              <AlertCircle aria-hidden="true" size={16} />
            </span>
          </div>
          <p className="mb-0 mt-3 text-2xl font-semibold text-[#963d38]">{resumen.vencidos}</p>
          <p className="mb-0 mt-1 text-[11px] text-[#963d38]/80">Prioridad alta para baja y descarte físico</p>
        </article>

        <article className="rounded-md border border-[#eadcb8] bg-[#fffdf7] p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#805d23]">Próximos a vencer (335-364 días)</span>
            <span className="grid size-8 place-items-center rounded-md bg-[#fef3c7] text-[#92400e]">
              <AlertTriangle aria-hidden="true" size={16} />
            </span>
          </div>
          <p className="mb-0 mt-3 text-2xl font-semibold text-[#805d23]">{resumen.proximosAVencer}</p>
          <p className="mb-0 mt-1 text-[11px] text-[#805d23]/80">Dentro de los últimos 30 días de custodia</p>
        </article>
      </div>

      <section className="overflow-hidden rounded-md border border-[#dbe4e8] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dbe4e8] p-4">
          <div className="flex items-center gap-2">
            <Filter aria-hidden="true" className="text-[#6e8998]" size={15} />
            <label className="text-xs font-semibold text-[#31566a]" htmlFor="filtro-nivel-alerta">
              Nivel de alerta:
            </label>
            <select
              aria-label="Filtrar por nivel de alerta"
              className="h-9 rounded border border-[#cbd8df] bg-white px-2.5 text-xs text-[#31566a] outline-none focus:border-[#1781a8]"
              id="filtro-nivel-alerta"
              value={nivel}
              onChange={(event) => cambiarNivel(event.target.value)}
            >
              <option value="TODOS">Todos</option>
              <option value="VENCIDO">Vencidos</option>
              <option value="PROXIMO_A_VENCER">Próximos a vencer</option>
            </select>
          </div>
          <span className="text-xs text-[#687f8d]">Ordenado por mayor antigüedad en custodia</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead className="bg-[#f5f9fa] text-[10px] uppercase tracking-[.08em] text-[#658090]">
              <tr>
                <th className="px-4 py-3 font-bold">Objeto / Documento</th>
                <th className="px-4 py-3 font-bold">Punto de retiro y facultad</th>
                <th className="px-4 py-3 font-bold">Fecha de recepción</th>
                <th className="px-4 py-3 font-bold">Días en custodia</th>
                <th className="px-4 py-3 font-bold">Estado de alerta</th>
                <th className="px-4 py-3 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando && (
                <tr>
                  <td className="px-4 py-8 text-center text-[#81929f]" colSpan="6">
                    Cargando alertas de vencimiento...
                  </td>
                </tr>
              )}
              {!cargando && registros.length === 0 && (
                <tr>
                  <td className="px-4 py-10 text-center text-sm text-[#81929f]" colSpan="6">
                    No hay objetos ni documentos vencidos o próximos a vencer
                  </td>
                </tr>
              )}
              {!cargando && registros.map((registro) => {
                const esVencido = registro.nivelAlerta === 'VENCIDO'
                return (
                  <tr
                    className={`border-t border-[#edf1f3] transition hover:bg-[#f8fcfd] ${esVencido ? 'bg-[#fffafa]/60' : ''}`}
                    key={registro.id}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ImagenAlerta registro={registro} />
                        <div className="min-w-0">
                          <strong className="block text-[#193449]">{registro.descripcion}</strong>
                          <span className="mt-0.5 block text-[11px] text-[#687f8d]">
                            ID: #{registro.id} · {registro.categoria?.nombre || 'Sin categoría'}
                          </span>
                          {(registro.nombrePropietario || registro.rutPropietario) && (
                            <span className="mt-0.5 block text-[11px] text-[#536d7c]">
                              Propietario: {registro.nombrePropietario || 'Sin nombre'}
                              {registro.rutPropietario ? ` · RUT: ${formatearRut(registro.rutPropietario)}` : ''}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#536d7c]">
                      <strong className="block text-[#31566a]">{registro.puntoRetiro}</strong>
                      <span className="text-[11px] text-[#687f8d]">{registro.facultad}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#536d7c]">
                      {formatoFecha.format(new Date(registro.fechaRecepcion))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#193449]">
                      {registro.diasEnCustodia} días
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {esVencido ? (
                        <span className="inline-flex rounded-full border border-[#eccaca] bg-[#fde8e8] px-2.5 py-1 text-[10px] font-semibold text-[#963d38]">
                          Vencido
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-[#eadcb8] bg-[#fef3c7] px-2.5 py-1 text-[10px] font-semibold text-[#92400e]">
                          Próximo a vencer
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        aria-label={`Eliminar ${registro.descripcion}`}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded border border-[#e6c5c2] bg-white px-2.5 text-xs font-semibold text-[#963d38] transition hover:bg-[#fff5f4] disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={eliminandoId !== null}
                        onClick={() => confirmarEliminacion(registro)}
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={13} />
                        {eliminandoId === registro.id ? 'Eliminando...' : 'Eliminar'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}

export default PaginaAlertasVencimiento
