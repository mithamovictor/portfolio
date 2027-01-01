export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const MAX_DEPTH = 6;
const MAX_STRING_LENGTH = 2000;
const MAX_ARRAY_ITEMS = 100;
const MAX_OBJECT_KEYS = 100;

export function truncate(value: string, max = MAX_STRING_LENGTH) {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}…[truncated ${value.length - max} chars]`;
}

export function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    const digest = 'digest' in error ? (error as Error & { digest?: unknown }).digest : undefined;
    return {
      name: error.name,
      message: error.message,
      stack: truncate(error.stack || '', 4000),
      ...(digest === undefined ? {} : { digest }),
    };
  }
  return { message: String(error) };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function redactValue(value: unknown, depth = 0, seen = new WeakSet<object>()): unknown {
  if (value === null || value === undefined) return value ?? null;
  if (typeof value === 'string') return truncate(value);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'function' || typeof value === 'symbol') return `[${typeof value}]`;
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Error) return serializeError(value);
  if (depth >= MAX_DEPTH) return '[MaxDepth]';
  if (Array.isArray(value)) {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);
    const items = value.slice(0, MAX_ARRAY_ITEMS).map((item) => redactValue(item, depth + 1, seen));
    if (value.length > MAX_ARRAY_ITEMS) items.push(`[${value.length - MAX_ARRAY_ITEMS} more items]`);
    seen.delete(value);
    return items;
  }
  if (typeof value === 'object') {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);
    const output: Record<string, unknown> = {};
    const entries = Object.entries(value as Record<string, unknown>).slice(0, MAX_OBJECT_KEYS);
    for (const [childKey, childValue] of entries) {
      output[childKey] = redactValue(childValue, depth + 1, seen);
    }
    const remaining = Object.keys(value as Record<string, unknown>).length - MAX_OBJECT_KEYS;
    if (remaining > 0) output['__truncated_keys'] = remaining;
    seen.delete(value);
    return isPlainObject(value) ? output : { ...output, __type: value.constructor?.name || 'Object' };
  }
  return String(value);
}

function write(level: LogLevel, event: string, data?: Record<string, unknown>) {
  try {
    const input = { ...(data || {}) } as Record<string, unknown>;
    if (input.traceId == null && input.requestId != null) {
      input.traceId = input.requestId;
      delete input.requestId;
    }
    const { message, ...rest } = input;
    const payload = redactValue({
      timestamp: new Date().toISOString(),
      level,
      event,
      message: typeof message === 'string' ? message : event,
      ...rest,
    }) as Record<string, unknown>;
    const line = JSON.stringify(payload);
    if (level === 'error') console.error(line);
    else if (level === 'warn') console.warn(line);
    else if (level === 'debug') console.debug(line);
    else console.log(line);
  } catch {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'error',
        event: 'logger.failure',
        originalEvent: event,
      }),
    );
  }
}

export function logEvent(level: LogLevel, event: string, data?: Record<string, unknown>) {
  write(level, event, data);
}

export function logDebug(event: string, data?: Record<string, unknown>) {
  write('debug', event, data);
}

export function logInfo(event: string, data?: Record<string, unknown>) {
  write('info', event, data);
}

export function logWarn(event: string, data?: Record<string, unknown>) {
  write('warn', event, data);
}

export function logError(event: string, data?: Record<string, unknown>) {
  write('error', event, data);
}

export function logException(error: unknown, context?: Record<string, unknown>) {
  const serialized = serializeError(error);
  const message = typeof context?.message === 'string' ? context.message : String(serialized.message || 'Exception');
  write('error', 'exception', {
    ...(context || {}),
    message,
    error: serialized,
  });
}
