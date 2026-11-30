"use client"

import { useEffect } from "react"
import { captureAttribution } from "@/lib/attribution"

/** Records how the visitor arrived (ad click, UTM tags, referrer) on first load. */
export default function AttributionCapture() {
  useEffect(() => {
    captureAttribution()
  }, [])
  return null
}
