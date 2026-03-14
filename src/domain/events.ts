/**
 * Domain events (for event store & notification service)
 */
export type DomainEventType =
  | "TodoCreated"
  | "TodoUpdated"
  | "TodoDeleted"
  | "TodoStatusChanged";

export interface DomainEvent<T = unknown> {
  id: string;
  type: DomainEventType;
  aggregateId: string;
  aggregateType: string;
  payload: T;
  occurredAt: Date;
  version: number;
}

export interface TodoCreatedPayload {
  todoId: string;
  title: string;
  description: string | null;
}

export interface TodoUpdatedPayload {
  todoId: string;
  title?: string;
  description?: string | null;
  status?: string;
}

export interface TodoDeletedPayload {
  todoId: string;
}
