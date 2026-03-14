import { trace, SpanStatusCode, type Span, type Tracer } from "@opentelemetry/api";

const TRACER_NAME = "todoapp";
const TRACER_VERSION = "1.0.0";

export const tracer: Tracer = trace.getTracer(TRACER_NAME, TRACER_VERSION);

export async function withSpan<T>(
  name: string,
  fn: (span: Span) => Promise<T>,
  attributes?: Record<string, string | number | boolean>
): Promise<T> {
  const span = tracer.startSpan(name);
  if (attributes) {
    for (const [k, v] of Object.entries(attributes)) span.setAttribute(k, v);
  }
  try {
    const result = await fn(span);
    span.setStatus({ code: SpanStatusCode.OK });
    return result;
  } catch (e) {
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: e instanceof Error ? e.message : String(e),
    });
    span.recordException(e instanceof Error ? e : new Error(String(e)));
    throw e;
  } finally {
    span.end();
  }
}
