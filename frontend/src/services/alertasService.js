import { apiRequest } from '../config/apiClient.js'

export const EVENTO_ALERTAS_ACTUALIZADAS = 'alertas-actualizadas'

export const notificarAlertasActualizadas = () => {
  window.dispatchEvent(new Event(EVENTO_ALERTAS_ACTUALIZADAS))
}

export const listarAlertasVencimiento = (nivel = 'TODOS') => {
  if (nivel && nivel !== 'TODOS') {
    return apiRequest(`/objeto/alertas-vencimiento?nivel=${encodeURIComponent(nivel)}`)
  }
  return apiRequest('/objeto/alertas-vencimiento')
}

export const eliminarObjetoEnAlerta = (id) => {
  return apiRequest(`/objeto/${id}`, { method: 'DELETE' })
}
