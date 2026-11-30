import { NextResponse, after } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendNewLeadNotification } from '@/lib/email/notifier'
import { sendEmail, getConfiguredEmailProvider } from '@/lib/email/sender'
import { buildAcknowledgementEmail } from '@/lib/email/client-templates'
import { scheduleRequestFollowUp } from '@/lib/followups/scheduler'
import { labelSource } from '@/lib/attribution'

/**
 * Fire-and-forget: send the client an instant acknowledgement and record it
 * against their request so it shows in the portal's communication log.
 */
async function sendClientAcknowledgement(params: {
  name: string
  email: string
  formType: string
  eventDate?: string | null
  bookedGame?: string | null
  requestId?: string | null
}) {
  if (!getConfiguredEmailProvider()) return // no provider configured — skip silently
  const ack = buildAcknowledgementEmail({
    name: params.name,
    formType: params.formType,
    eventDate: params.eventDate,
    bookedGame: params.bookedGame,
  })
  const res = await sendEmail({ to: params.email, subject: ack.subject, html: ack.html, text: ack.text })
  try {
    await createAdminClient().from('client_communications').insert({
      request_id: params.requestId || null,
      client_name: params.name,
      client_email: params.email.trim().toLowerCase(),
      direction: 'outbound',
      channel: 'email',
      subject: ack.subject,
      body: ack.text,
      status: res.success ? 'sent' : 'failed',
      external_id: res.id || null,
      sent_by: 'System (auto-reply)',
    })
  } catch (err) {
    console.error('[forms/submit] Failed to log acknowledgement:', err)
  }
}

export const maxDuration = 30

const ATTRIBUTION_KEYS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'referrer', 'landing_page', 'captured_at'] as const

function sanitizeAttribution(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== 'object') return null
  const out: Record<string, string> = {}
  for (const k of ATTRIBUTION_KEYS) {
    const v = (raw as Record<string, unknown>)[k]
    if (typeof v === 'string' && v.trim()) out[k] = v.trim().slice(0, 300)
  }
  return Object.keys(out).length ? out : null
}

// Public endpoint — receives form submissions from the website
export async function POST(request: Request) {
  const body = await request.json()
  const { name, phone, suburb, event_date, event_time, form_type = 'contact', game_title, game_id, package: pkg, guests } = body
  // Email is optional on the website form (many parents prefer WhatsApp).
  // form_requests.email is NOT NULL, so a missing email is stored as ''.
  const email: string = typeof body.email === 'string' ? body.email.trim() : ''

  if (!name || (!email && !phone)) {
    return NextResponse.json({ error: 'Please give your name and a phone number or email' }, { status: 400 })
  }

  // The website form now treats the message as optional and collects package
  // and group size separately; fold those into the message so every view
  // (portal, owner email) shows them without a schema change.
  const detailLines: string[] = []
  if (pkg) detailLines.push(`Package: ${String(pkg).charAt(0).toUpperCase()}${String(pkg).slice(1)}`)
  if (guests) detailLines.push(`Group size: ${guests}`)
  const userMessage = typeof body.message === 'string' ? body.message.trim() : ''
  const message = [detailLines.join('\n'), userMessage].filter(Boolean).join('\n\n') || '(No message — see event details)'

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (email && !emailRegex.test(email)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
  }

  // Prepend metadata headers (game, event date, event time & suburb) so they are preserved across all views
  const metaHeaders: string[] = []
  if (game_title) metaHeaders.push(`[Booked Game: ${game_title}${game_id ? ` (ID: ${game_id})` : ''}]`)
  if (event_date) metaHeaders.push(`[Event Date: ${event_date}]`)
  if (event_time) metaHeaders.push(`[Event Time: ${event_time}]`)
  if (suburb) metaHeaders.push(`[Suburb: ${suburb}]`)

  const formattedMessage = metaHeaders.length > 0
    ? `${metaHeaders.join(' ')}\n\n${message}`
    : message

  const admin = createAdminClient()

  // Build insert payload
  const insertPayload: Record<string, any> = {
    name,
    email,
    phone: phone || null,
    message: formattedMessage,
    form_type,
    status: 'new',
  }
  if (suburb) {
    insertPayload.suburb = suburb
  }

  // Lead source (Google Ads / organic / Facebook / direct ...) captured by the
  // site in the visitor's browser. Only known keys are kept, values trimmed.
  const attribution = sanitizeAttribution(body.attribution)
  const leadSource = attribution ? labelSource(attribution) : 'Unknown'
  insertPayload.lead_source = leadSource
  if (attribution) insertPayload.attribution = attribution

  let { data, error } = await admin
    .from('form_requests')
    .insert(insertPayload)
    .select()
    .single()

  // Graceful fallback if the database is missing one of the optional columns:
  // drop only the column the error names and retry, so the enquiry is never lost.
  const optionalColumns = ['suburb', 'lead_source', 'attribution']
  for (let attempt = 0; attempt < optionalColumns.length && error; attempt++) {
    const missing = optionalColumns.find((c) => c in insertPayload && error?.message?.includes(c))
    if (!missing) break
    console.warn(`[forms/submit] Column "${missing}" missing on form_requests — saving without it`)
    delete insertPayload[missing]
    const retry = await admin
      .from('form_requests')
      .insert(insertPayload)
      .select()
      .single()
    data = retry.data
    error = retry.error
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Run notification, client acknowledgement and follow-up scheduling AFTER the
  // response is sent. `after()` keeps the serverless function alive until these
  // finish; bare fire-and-forget promises are frozen when the function returns on
  // Vercel, which meant the owner notification, client acknowledgement and
  // follow-up were silently dropped.
  const leadId: string | null = data?.id || null
  after(async () => {
    // 1. Notify the business owners of the new lead
    await sendNewLeadNotification({
      name,
      email,
      phone: phone || null,
      suburb: suburb || null,
      eventDate: event_date || null,
      eventTime: event_time || null,
      formType: form_type,
      bookedGame: game_title || null,
      message,
      source: form_type === 'game_booking' ? 'Game Page Booking' : form_type === 'chatbot_booking' ? 'AI Chatbot' : 'Website Form',
      leadSource,
      requestId: leadId,
    }).catch((err) => {
      console.error('[forms/submit] Email notification error:', err)
    })

    // 2. Instant acknowledgement to the client (only when they gave an email)
    if (email) await sendClientAcknowledgement({
      name,
      email,
      formType: form_type,
      eventDate: event_date || null,
      bookedGame: game_title || null,
      requestId: leadId,
    }).catch((err) => {
      console.error('[forms/submit] Client acknowledgement error:', err)
    })

    // 3. Schedule a follow-up so this enquiry can't be forgotten if not quoted
    if (leadId) {
      await scheduleRequestFollowUp({ id: leadId, name, email: email || null, phone: phone || null }).catch((err) => {
        console.error('[forms/submit] Follow-up scheduling error:', err)
      })
    }
  })

  return NextResponse.json({ success: true, id: data.id }, { status: 201 })
}
