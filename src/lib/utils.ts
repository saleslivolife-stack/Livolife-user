import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const compareArrays = (a: any[], b: any[]) => {
  return a.toString() === b.toString();
};

// The name segment is cosmetic (the page reads only the id), so keep it to
// URL-safe characters: a raw "%" (e.g. "99% Pure") is a malformed escape that
// the server rejects before the page even runs.
export const productHref = (id: string | number, name?: string | null) =>
  `/shop/product/${id}/${(name ?? "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}`;
