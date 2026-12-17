"use client";

import { useEffect } from "react";
import { trackGeminiProEvent } from "./track";

export function GeminiProTracker() {
  useEffect(() => {
    trackGeminiProEvent("view_offer");
  }, []);
  return null;
}
