import type { Currency } from "./domain";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate));
}

export function formatBudget(min: number, max: number, currency: Currency): string {
  return `${currency} ${min} - ${max}`;
}
