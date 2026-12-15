// Запит до навчального сервера. Змінювати не потрібно.

export interface ConsultationRequest {
  topic: string
  message: string
  needEmail: boolean
  email?: string
}

/** Надіслати заявку (~1 с). Текст зі словом «помилка» сервер відхиляє (HTTP 500). */
export async function sendRequest(data: ConsultationRequest): Promise<void> {
  const res = await fetch('/api/consultation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
}
