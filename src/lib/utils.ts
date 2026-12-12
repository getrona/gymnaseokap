import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(
  amountMinor: number,
  currency: "HTG" | "USD",
  locale: string
): string {
  const amount = amountMinor / 100;
  const formatLocale = locale === "ht" ? "fr" : locale;

  try {
    return new Intl.NumberFormat(formatLocale, {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    // Fallback if Intl fails
    return `${currency === "USD" ? "$" : "G"} ${amount.toLocaleString()}`;
  }
}

export function formatDate(date: Date | string, locale: string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const formatLocale = locale === "ht" ? "fr" : locale;

  try {
    return new Intl.DateTimeFormat(formatLocale, {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(dateObj);
  } catch {
    return dateObj.toLocaleDateString();
  }
}

export function formatDateTime(
  date: Date | string,
  locale: string,
  timeZone = "America/Port-au-Prince"
): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const formatLocale = locale === "ht" ? "fr" : locale;

  try {
    return new Intl.DateTimeFormat(formatLocale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone,
    }).format(dateObj);
  } catch {
    return dateObj.toLocaleString();
  }
}
