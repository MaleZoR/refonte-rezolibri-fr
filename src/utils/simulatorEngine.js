export const DEFAULT_SIM_CONFIG = {
  marginPerEtp: 350,
  platformFee: 284,
  ambitionTaxRate: 0.256,
  calendlyUrl: 'https://calendly.com/stephanie-laval/60min',
}

export function calcRequiredEtp(targetIncome, config = DEFAULT_SIM_CONFIG) {
  const target = Number(targetIncome) || 0
  if (target <= 0) return 0
  const margin = Number(config.marginPerEtp) || 350
  const fixed = Number(config.platformFee) ?? 284
  const tax = Math.min(Math.max(Number(config.ambitionTaxRate) || 0, 0), 0.89)
  const raw = (target + fixed) / (margin * (1 - tax))
  return Math.max(0.5, Math.round(raw * 2) / 2)
}

export function calcSimulation({ etp, chargesFixes = [], chargesVariables = [], config = DEFAULT_SIM_CONFIG }) {
  const safeEtp = Math.max(0.5, Number(etp) || 0.5)
  const margin = Number(config.marginPerEtp) || 350
  const caMensuel = Math.round(safeEtp * margin)
  const caAnnuel = Math.round(caMensuel * 12)
  const allCharges = [...chargesFixes, ...chargesVariables]
  const chargesMensuelles = Math.round(
    allCharges.reduce((sum, item) => sum + (parseFloat(item.value) || 0), 0)
  )
  const revenuNet = Math.round(caMensuel - chargesMensuelles)
  return { caMensuel, caAnnuel, chargesMensuelles, revenuNet }
}

export function getDefaultChargesFixes(platformFee = 284) {
  return [
    { id: 1, label: 'Accès Plateforme Rézolibri', value: Number(platformFee) || 284, locked: true },
    { id: 2, label: 'Forfait Mobile & Cloud', value: 0, locked: false },
    { id: 3, label: 'Protection RC Pro', value: 0, locked: false },
    { id: 4, label: 'Solution Bancaire Pro', value: 0, locked: false },
  ]
}

export function getDefaultChargesVariables() {
  return [
    { id: 5, label: 'Frais de carburant', value: 0 },
    { id: 7, label: 'Transport / déplacement', value: 0 },
  ]
}

export function getSessionId() {
  const key = 'rz_sim_session_id'
  let id = sessionStorage.getItem(key)
  if (!id) {
    id = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `sim_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    sessionStorage.setItem(key, id)
  }
  return id
}

export function getSourceFromUrl() {
  if (typeof window === 'undefined') return 'direct'
  const src = new URLSearchParams(window.location.search).get('src') || 'direct'
  return src.toLowerCase().replace(/[^a-z0-9-_]/g, '').slice(0, 60) || 'direct'
}

export async function trackSimStep(step, source = 'direct') {
  try {
    await fetch('/api/simulator/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: getSessionId(), source, step }),
    })
  } catch {
    // Silencieux pour ne jamais bloquer le tunnel
  }
}
