import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function publicUrl(p: string) {
  if (!p) return p;
  const base = import.meta.env.BASE_URL || "/";
  return `${base}${p.replace(/^\//, "")}`;
}
