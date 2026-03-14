import type { DomainEvent } from "../../domain/events.js";
import { withSpan } from "../../infrastructure/tracing.js";
import { logDomainEvent } from "../../infrastructure/event-logger.js";
import { recordDomainEvent } from "../../infrastructure/metrics.js";

/**
 * Process a single domain event: ghi log + metrics qua OTEL (→ OpenObserve) và xử lý notification.
 */
export async function handleEvent(event: DomainEvent): Promise<void> {
  recordDomainEvent(event.type);
  await withSpan(
    "notification.handle",
    async () => {
      logDomainEvent(event);
    },
    { "event.type": event.type, "event.aggregateId": event.aggregateId }
  );
}
