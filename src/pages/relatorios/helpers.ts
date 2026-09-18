import { format, parseISO } from "date-fns";

export const formatCurrency = (v: number, decimals = 2): string =>
  v.toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

export const formatCurrencyShort = (v: number): string =>
  v.toLocaleString("pt-PT", { maximumFractionDigits: 0 });

export const getFormattedDate = (date: string | Date) => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy");
};

export const getDateTime = (date: string | Date) => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy HH:mm");
};

export const parseDate = (date: string | Date | undefined): Date | null => {
  if (!date) return null;
  if (date instanceof Date) return date;
  try {
    const parsed = parseISO(date);
    return isNaN(parsed.getTime()) ? null : parsed;
  } catch {
    return null;
  }
};