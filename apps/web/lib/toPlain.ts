// Converts anything you got from Prisma/fetch into plain JSON-safe data.
export type JSONValue =
  | null
  | boolean
  | number
  | string
  | JSONValue[]
  | { [k: string]: JSONValue };

export function toPlain<T = unknown>(input: T): JSONValue {
  return JSON.parse(
    JSON.stringify(input, (_key, v) => {
      if (v === undefined) return undefined;

      // Dates → ISO
      if (v instanceof Date) return v.toISOString();

      // Prisma.Decimal → number (or string if you prefer)
      if (v && typeof v === 'object' && typeof (v as any).toNumber === 'function') {
        try { return (v as any).toNumber(); } catch { /* fallthrough */ }
      }
      if (v && v.constructor && v.constructor.name === 'Decimal') {
        try { return Number(v as any); } catch { /* fallthrough */ }
      }

      // URL → string
      if (v instanceof URL) return v.toString();

      // Map/Set → plain
      if (v instanceof Map) return Object.fromEntries(v);
      if (v instanceof Set) return Array.from(v);

      // Request/Response/Headers → drop
      if (typeof v === 'object' && v) {
        const name = v.constructor?.name;
        if (name === 'Request' || name === 'Response' || name === 'Headers') return undefined;
      }

      // bigint → number (or String(v) if you need big range)
      if (typeof v === 'bigint') return Number(v);

      // functions/classes → drop/strip to data
      if (typeof v === 'function') return undefined;

      return v;
    })
  );
}