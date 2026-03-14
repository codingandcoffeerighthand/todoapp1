import type { DomainEvent } from "../domain/events.js";
import type { Db } from "../infrastructure/db/connection.js";
import { domainEvents } from "../infrastructure/db/schema.js";

/**
 * Event store: persists domain events to PostgreSQL only.
 * Subscribers are notified by EventDispatcherWithSubscribers (in-process), not Postgres channel.
 */
export class PostgresEventStore {
  constructor(
    private readonly db: Db,
    private readonly tx?: Parameters<Parameters<Db["transaction"]>[0]>[0]
  ) {}

  private get client() {
    return this.tx ?? this.db;
  }

  async dispatch(event: DomainEvent): Promise<void> {
    await this.client.insert(domainEvents).values({
      id: event.id,
      type: event.type,
      aggregateId: event.aggregateId,
      aggregateType: event.aggregateType,
      payload: event.payload as object,
      occurredAt: event.occurredAt,
      version: String(event.version),
    });
  }
}
