import type { DomainEvent } from "../domain/events.js";

export type EventHandler = (event: DomainEvent) => void | Promise<void>;

/**
 * Port: Event dispatcher - persists events and notifies in-process subscribers
 */
export interface IEventDispatcher {
  dispatch(event: DomainEvent): Promise<void>;
  subscribe(handler: EventHandler): void;
}
