export const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`
export const todayISO = () => new Date().toISOString().slice(0, 10)
export const fmtTime = (value) => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
export const percent = (num, den) => (den ? Math.round((num / den) * 100) : 0)
export const safeJson = (value, fallback = null) => { try { return JSON.parse(value) } catch { return fallback } }
export const downloadBlob = (blob, fileName) => { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = fileName; a.click(); URL.revokeObjectURL(url) }
export const hashToken = async (input) => {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 24)
  }
  return btoa(input).replace(/=/g, '').slice(0, 24)
}
