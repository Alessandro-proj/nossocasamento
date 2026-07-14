import type { ServiceResult } from "@/types/domain";

export function ok<T>(data: T): ServiceResult<T> {
  return { success: true, data };
}

export function fail<T = never>(error: string): ServiceResult<T> {
  return { success: false, error };
}

export function friendlyError(error: unknown, fallback: string) {
  if (process.env.NODE_ENV === "development") {
    console.error(error);
  }

  return fallback;
}
