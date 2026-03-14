import { logs, SeverityNumber } from "@opentelemetry/api-logs";
import type { AnyValue } from "@opentelemetry/api-logs";
import type { DomainEvent } from "../domain/events.js";

const logger = logs.getLogger("todoapp-events", "1.0");

/**
 * Ghi domain event ra OTEL logs (→ collector → OpenObserve).
 */
export function logDomainEvent(event: DomainEvent): void {
  logger.emit({
    severityNumber: SeverityNumber.INFO,
    severityText: "INFO",
    body: event.payload as AnyValue,
    attributes: {
      "event.type": event.type,
      "event.id": event.id,
      "event.aggregateId": event.aggregateId,
      "event.aggregateType": event.aggregateType,
      "event.version": event.version,
    },
    timestamp: event.occurredAt,
  });
}
