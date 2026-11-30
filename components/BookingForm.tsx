"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { ArrowRight, Gamepad2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CyberButton } from "@/components/ui/cyber-button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SHOW_PRICES, PRICES, rand, FROM_PRICE, fromSuffix, PACKAGES_PRICE_TEXT, ADDONS_TEXT, TRANSPORT_TEXT, offerPrice } from "@/lib/pricing"
import { trackLead } from "@/lib/analytics"
import { getAttribution } from "@/lib/attribution"

type EventType = "birthday" | "school" | "corporate" | "festival" | "contact"

function BookingFormInner({ defaultType = "birthday" }: { defaultType?: EventType }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const gameParam = searchParams?.get("game") || ""
  const packageParam = (searchParams?.get("package") || "").toLowerCase()
  const typeParam = (searchParams?.get("type") || "").toLowerCase()
  const validTypes = ["birthday", "school", "corporate", "festival", "contact"]
  const validPackages = ["starter", "standard", "premium", "custom"]

  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")
  const [formType, setFormType] = useState(
    validTypes.includes(typeParam) ? typeParam : gameParam || packageParam ? "birthday" : defaultType
  )
  const [pkg, setPkg] = useState(validPackages.includes(packageParam) ? packageParam : "")

  // Keep the form in sync when a "Book Starter/Standard/Premium" button changes the URL
  useEffect(() => {
    if (validPackages.includes(packageParam)) {
      setPkg(packageParam)
      setFormType("birthday")
    }
  }, [packageParam])
  useEffect(() => {
    if (validTypes.includes(typeParam)) setFormType(typeParam)
  }, [typeParam])

  const isQuoteType = formType === "school" || formType === "corporate" || formType === "festival"

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus("sending")
    const fd = new FormData(e.currentTarget)

    const body = {
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      suburb: fd.get("suburb"),
      event_date: fd.get("event_date"),
      event_time: fd.get("event_time"),
      message: fd.get("message"),
      guests: fd.get("guests"),
      package: !isQuoteType && pkg ? pkg : undefined,
      form_type: gameParam ? "game_booking" : formType,
      game_title: gameParam || undefined,
      attribution: getAttribution(),
    }

    const res = await fetch("/api/forms/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (res.ok) {
      setStatus("success")
      ;(e.target as HTMLFormElement).reset()
      trackLead(String(body.form_type))
      router.push("/thank-you")
    } else {
      const d = await res.json()
      setErrorMsg(d.error ?? "Something went wrong")
      setStatus("error")
    }
  }

  if (status === "success") {
    return (
      <div className="bg-secondary rounded-2xl p-8 border border-border text-center space-y-3">
        <div className="text-4xl">🎮</div>
        <h3 className="font-bold text-xl">Request Sent!</h3>
        <p className="text-muted-foreground">We'll get back to you within 24 hours to discuss your VR experience.</p>
        <Button variant="outline" onClick={() => setStatus("idle")}>Send Another</Button>
      </div>
    )
  }

  return (
    <div className="bg-secondary rounded-2xl p-8 border border-border space-y-4">
      {gameParam && (
        <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-4 w-4 text-purple-400" />
            <span>Selected Experience: <strong className="text-white">{gameParam}</strong></span>
          </div>
          <span className="text-[10px] font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full">
            Direct Game Lead
          </span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">Name</label>
            <Input id="name" name="name" autoComplete="name" placeholder="Your name" className="bg-background" required />
          </div>
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">Phone / WhatsApp</label>
            <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="071 000 0000" className="bg-background" required />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">Email <span className="text-muted-foreground font-normal">(optional)</span></label>
            <Input id="email" name="email" type="email" autoComplete="email" placeholder="your@email.com" className="bg-background" />
          </div>
          <div className="space-y-2">
            <label htmlFor="suburb" className="text-sm font-medium">Suburb / Area</label>
            <Input id="suburb" name="suburb" placeholder="e.g. Camps Bay, Durbanville, Somerset West..." className="bg-background" required />
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label htmlFor="event-type" className="text-sm font-medium">Event Type</label>
            <Select value={formType} onValueChange={setFormType}>
              <SelectTrigger id="event-type" className="bg-background" aria-label="Event Type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="birthday">Birthday Party</SelectItem>
                <SelectItem value="school">School Event</SelectItem>
                <SelectItem value="corporate">Corporate Event</SelectItem>
                <SelectItem value="festival">Festival</SelectItem>
                <SelectItem value="contact">Other / General</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label htmlFor="event_date" className="text-sm font-medium">Event Date</label>
            <Input
              id="event_date"
              name="event_date"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              className="bg-background text-sm"
              required={formType !== "contact"}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="event_time" className="text-sm font-medium">Preferred Time</label>
            <Input
              id="event_time"
              name="event_time"
              type="time"
              defaultValue="14:00"
              className="bg-background text-sm"
            />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {!isQuoteType && (
            <div className="space-y-2">
              <label htmlFor="package" className="text-sm font-medium">Package</label>
              <Select value={pkg || "unsure"} onValueChange={(v) => setPkg(v === "unsure" ? "" : v)}>
                <SelectTrigger id="package" className="bg-background" aria-label="Package">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unsure">Not sure yet</SelectItem>
                  <SelectItem value="starter">Starter{SHOW_PRICES ? ` · ${rand(PRICES.starter)}` : ""} (up to 8 players)</SelectItem>
                  <SelectItem value="standard">Standard{SHOW_PRICES ? ` · ${rand(PRICES.standard)}` : ""} (up to 12 players)</SelectItem>
                  <SelectItem value="premium">Premium{SHOW_PRICES ? ` · ${rand(PRICES.premium)}` : ""} (up to 20 players)</SelectItem>
                  <SelectItem value="custom">Custom / bigger group</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className={`space-y-2 ${isQuoteType ? "sm:col-span-2" : ""}`}>
            <label htmlFor="guests" className="text-sm font-medium">
              {isQuoteType ? "Number of attendees" : "Number of players"}
            </label>
            <Input id="guests" name="guests" type="number" inputMode="numeric" min={1} placeholder={isQuoteType ? "e.g. 120" : "e.g. 10"} className="bg-background" />
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="message" className="text-sm font-medium">
            Anything else? <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <Textarea id="message" name="message" placeholder="Venue, ages, special requests..." rows={3} className="bg-background" />
        </div>
        {status === "error" && (
          <p className="text-sm text-destructive">{errorMsg}</p>
        )}
        <CyberButton
          type="submit"
          size="full"
          disabled={status === "sending"}
        >
          {status === "sending" ? (
            "Sending…"
          ) : (
            <>
              <span>{isQuoteType ? "Request a Quote" : "Check Availability"}</span>
              <ArrowRight className="ml-2 h-5 w-5" />
            </>
          )}
        </CyberButton>
        <p className="text-xs text-muted-foreground text-center">
          No payment now. We reply within 24 hours, and a 50% deposit secures your date.
        </p>
      </form>
    </div>
  )
}

export default function BookingForm({ defaultType = "birthday" }: { defaultType?: EventType } = {}) {
  return (
    <Suspense fallback={
      <div className="bg-secondary rounded-2xl p-8 border border-border text-center space-y-3">
        <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
        <p className="text-xs text-muted-foreground">Loading booking form...</p>
      </div>
    }>
      <BookingFormInner defaultType={defaultType} />
    </Suspense>
  )
}
