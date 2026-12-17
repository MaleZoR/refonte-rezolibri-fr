import { ref, computed } from 'vue'

const STORAGE_KEY = 'rz_cookie_consent_v1'
const CRISP_ID = 'e3f3a98a-8d31-4d59-83d8-9c400282cd84'

function readStoredConsent() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (typeof parsed?.chat !== 'boolean') return null
    return { essential: true, chat: parsed.chat, updatedAt: parsed.updatedAt || null }
  } catch {
    return null
  }
}

const stored = readStoredConsent()
export const consentState = ref(stored || { essential: true, chat: false, updatedAt: null })
export const hasDecided = computed(() => Boolean(consentState.value.updatedAt))
export const bannerOpen = ref(!stored)
export const customizeOpen = ref(false)

let crispInjected = false

export function loadCrispIfConsented(onReady) {
  if (typeof window === 'undefined' || !consentState.value.chat) return
  if (crispInjected) {
    if (typeof onReady === 'function') onReady()
    return
  }
  crispInjected = true
  window.$crisp = window.$crisp || []
  window.CRISP_WEBSITE_ID = CRISP_ID
  const script = document.createElement('script')
  script.src = 'https://client.crisp.chat/l.js'
  script.async = true
  script.onload = () => {
    if (typeof onReady === 'function') onReady()
  }
  document.head.appendChild(script)
}

function persist(chat) {
  const next = { essential: true, chat: Boolean(chat), updatedAt: new Date().toISOString() }
  consentState.value = next
  bannerOpen.value = false
  customizeOpen.value = false
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore quota errors
    }
    if (!next.chat && window.$crisp && typeof window.$crisp.push === 'function') {
      window.$crisp.push(['do', 'chat:hide'])
    }
  }
  if (next.chat) loadCrispIfConsented()
}

export function acceptAll() {
  persist(true)
}

export function rejectAll() {
  persist(false)
}

export function savePreferences({ chat }) {
  persist(chat)
}

export function openPreferences() {
  customizeOpen.value = true
  bannerOpen.value = true
}
