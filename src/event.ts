export interface EventEnvelope {
  version: "0.1";
  id: string;
  origin: string;
  audience: string;
  type: string;
  data: Record<string, unknown>;
}
export function validateOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && url.origin === value;
  } catch { return false; }
}
export function parseEvent(value: unknown): EventEnvelope {
  if (!value || typeof value !== "object") throw new Error("Invalid event");
  const e = value as Record<string, unknown>;
  if (Object.keys(e).length !== 6 || e.version !== "0.1" || typeof e.id !== "string" || !e.id || e.id.length > 256 ||
      typeof e.origin !== "string" || !validateOrigin(e.origin) || typeof e.audience !== "string" || !validateOrigin(e.audience) ||
      typeof e.type !== "string" || !/^[a-z][a-z0-9_.-]{0,127}$/.test(e.type) ||
      !e.data || typeof e.data !== "object" || Array.isArray(e.data)) throw new Error("Invalid event envelope");
  return e as unknown as EventEnvelope;
}
