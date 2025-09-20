import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = "EUR") {
  return new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency,
  }).format(amount)
}

export function formatRelativeTime(date: Date | string) {
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
  const now = new Date()
  const target = new Date(date)
  const diffInSeconds = (target.getTime() - now.getTime()) / 1000
  
  if (Math.abs(diffInSeconds) < 60) return "just now"
  if (Math.abs(diffInSeconds) < 3600) {
    return rtf.format(Math.round(diffInSeconds / 60), "minute")
  }
  if (Math.abs(diffInSeconds) < 86400) {
    return rtf.format(Math.round(diffInSeconds / 3600), "hour") 
  }
  return rtf.format(Math.round(diffInSeconds / 86400), "day")
}