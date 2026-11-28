// Conversion tracking for booking / enquiry submissions.
//
// GTM container: GTM-TH738M36 (loaded in app/layout.tsx).
// Google Ads conversion "Website Booking Request" (conversion action 7916238412,
// account 312-213-9807) is fired directly via gtag when
// NEXT_PUBLIC_GOOGLE_ADS_CONVERSION is set, in the form "AW-XXXXXXXXX/LabelXXXX"
// (copy it from Google Ads > Goals > Conversions > Website Booking Request > Tag setup).

export const GTM_ID = "GTM-TH738M36"

/** "AW-123456789/AbCdEfGhIj" or undefined when not configured. */
export const GOOGLE_ADS_CONVERSION = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION?.trim() || undefined

/** The "AW-123456789" part, used to load and configure gtag for Google Ads. */
export const GOOGLE_ADS_ID = GOOGLE_ADS_CONVERSION?.split("/")[0]

type Extra = Record<string, string | number | undefined>

/**
 * Call once after a booking / enquiry was successfully saved.
 * - pushes `form_submission_success` to the dataLayer (for GTM / GA4 triggers)
 * - fires the Google Ads "Website Booking Request" conversion
 */
export function trackLead(formType: string, extra: Extra = {}) {
  if (typeof window === "undefined") return
  const w = window as any
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event: "form_submission_success", form_type: formType, ...extra })

  if (GOOGLE_ADS_CONVERSION && typeof w.gtag === "function") {
    w.gtag("event", "conversion", {
      send_to: GOOGLE_ADS_CONVERSION,
      value: 1.0,
      currency: "ZAR",
      transport_type: "beacon",
    })
  }
}
