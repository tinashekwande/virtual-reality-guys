// Lead-source attribution for website enquiries.
//
// On every page load we look at how the visitor arrived (Google Ads click id,
// UTM tags, referrer) and remember it in localStorage. When a form is
// submitted, the stored attribution is sent along with the enquiry so the
// portal can show "Google Ads", "Google (organic)", "Facebook", "Direct" etc.
//
// Rule: a visit with a clear source (ad click id, UTM tags or an external
// referrer) replaces what we had; a plain direct/internal visit keeps the
// previous source, so someone who clicks an ad and comes back later by typing
// the address is still credited to the ad (within 90 days).

export type Attribution = {
  lead_source: string
  gclid?: string
  gbraid?: string
  wbraid?: string
  fbclid?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_term?: string
  utm_content?: string
  referrer?: string
  landing_page?: string
  captured_at?: string
}

const KEY = "vrg_attribution"
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000

const PARAMS = ["gclid", "gbraid", "wbraid", "fbclid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase()
  } catch {
    return ""
  }
}

/** Turn raw attribution data into a short human label. */
export function labelSource(a: Partial<Attribution>): string {
  const src = (a.utm_source || "").toLowerCase()
  const med = (a.utm_medium || "").toLowerCase()
  const paidMedium = /^(cpc|ppc|paid|paidsearch|paid_search|paid-social|paid_social|cpm|ads?)$/.test(med)

  if (a.gclid || a.gbraid || a.wbraid || (src.includes("google") && paidMedium)) return "Google Ads"
  if (a.fbclid && paidMedium) return "Facebook/Instagram Ads"
  if (src) {
    if (paidMedium) return `${a.utm_source} (paid)`
    if (/facebook|fb|instagram|ig/.test(src)) return "Facebook/Instagram"
    return a.utm_source as string
  }

  const ref = hostOf(a.referrer || "")
  if (!ref) return a.fbclid ? "Facebook/Instagram" : "Direct"
  if (/(^|\.)google\./.test(ref)) return "Google (organic)"
  if (/bing\.|duckduckgo\.|yahoo\./.test(ref)) return "Other search engine"
  if (/facebook\.|fb\.|instagram\.|messenger\./.test(ref)) return "Facebook/Instagram"
  if (/whatsapp|wa\.me/.test(ref)) return "WhatsApp"
  if (/linkedin\./.test(ref)) return "LinkedIn"
  if (/tiktok\./.test(ref)) return "TikTok"
  if (/chatgpt|openai|perplexity|claude\.ai|gemini/.test(ref)) return "AI assistant"
  return `Referral: ${ref}`
}

function read(): Attribution | null {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const a = JSON.parse(raw) as Attribution
    if (a.captured_at && Date.now() - new Date(a.captured_at).getTime() > MAX_AGE_MS) return null
    return a
  } catch {
    return null
  }
}

/** Call on every page load (client side). Returns the attribution it saw. */
export function captureAttribution(): Attribution | undefined {
  if (typeof window === "undefined") return undefined
  try {
    const url = new URL(window.location.href)
    const fresh: Partial<Attribution> = {}
    for (const p of PARAMS) {
      const v = url.searchParams.get(p)
      if (v) fresh[p] = v.slice(0, 200)
    }
    const ref = document.referrer || ""
    const refHost = hostOf(ref)
    const external = !!refHost && refHost !== url.hostname.replace(/^www\./, "").toLowerCase()
    if (external) fresh.referrer = ref.slice(0, 300)

    const hasSignal = Object.keys(fresh).length > 0
    const existing = read()
    if (!hasSignal && existing) return existing // keep earlier source

    const a: Attribution = {
      ...(fresh as Attribution),
      landing_page: (url.pathname + url.search).slice(0, 300),
      captured_at: new Date().toISOString(),
      lead_source: "",
    }
    a.lead_source = labelSource(a)
    try {
      window.localStorage.setItem(KEY, JSON.stringify(a))
    } catch {
      // storage blocked (private mode etc.) — still return what we saw
    }
    return a
  } catch {
    return undefined
  }
}

/** Attribution to send with a form submission. */
export function getAttribution(): Attribution | undefined {
  if (typeof window === "undefined") return undefined
  return read() || captureAttribution()
}
