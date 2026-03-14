import type { IUnitOfWork } from "../ports/unit-of-work.js";
import type { IEventDispatcher } from "../ports/event-dispatcher.js";
import type { Db } from "../infrastructure/db/connection.js";
import { DrizzleTodoRepository } from "./drizzle-todo-repository.js";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/**
 * Unit of Work backed by a single Drizzle transaction
 */
export class DrizzleUnitOfWork implements IUnitOfWork {
  readonly todos: DrizzleTodoRepository;
  readonly eventDispatcher: IEventDispatcher;

  constructor(db: Db, tx: Tx, eventDispatcher: IEventDispatcher) {
    this.todos = new DrizzleTodoRepository(db, tx);
    this.eventDispatcher = eventDispatcher;
  }
}
