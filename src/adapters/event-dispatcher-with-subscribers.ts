import type { IEventDispatcher, EventHandler } from "../ports/event-dispatcher.js";
import type { DomainEvent } from "../domain/events.js";
import { withSpan } from "../infrastructure/tracing.js";

type Store = { dispatch(event: DomainEvent): Promise<void> };

/**
 * Event dispatcher: persists via current store (per tx) and notifies in-process subscribers after commit.
 * No Postgres channel – subscribers register via subscribe().
 */
export class EventDispatcherWithSubscribers implements IEventDispatcher {
  private currentStore: Store | null = null;
  private readonly subscribers: EventHandler[] = [];
  private readonly pending: DomainEvent[] = [];

  setCurrentStore(store: Store): void {
    this.currentStore = store;
  }

  clearCurrentStore(): void {
    this.currentStore = null;
  }

  async dispatch(event: DomainEvent): Promise<void> {
    return withSpan(
      "event.dispatcher.dispatch",
      async () => {
        if (this.currentStore) {
          await this.currentStore.dispatch(event);
        }
        this.pending.push(event);
      },
      { "event.type": event.type, "event.aggregateId": event.aggregateId }
    );
  }

  subscribe(handler: EventHandler): void {
    this.subscribers.push(handler);
  }

  async flushAfterCommit(): Promise<void> {
    const events = [...this.pending];
    this.pending.length = 0;
    await withSpan("event.dispatcher.flush", async () => {
      for (const event of events) {
        for (const sub of this.subscribers) {
          try {
            await Promise.resolve(sub(event));
          } catch (e) {
            console.error("[EventDispatcher] Subscriber error:", e);
          }
        }
      }
    }, { "event.count": events.length });
  }
}
