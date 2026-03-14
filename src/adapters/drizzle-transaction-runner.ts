import type { IUnitOfWork, ITransactionRunner } from "../ports/unit-of-work.js";
import type { Db } from "../infrastructure/db/connection.js";
import { DrizzleUnitOfWork } from "./drizzle-unit-of-work.js";
import { EventDispatcherWithSubscribers } from "./event-dispatcher-with-subscribers.js";
import { PostgresEventStore } from "./postgres-event-store.js";

/**
 * Runs a callback inside a single database transaction (Unit of Work).
 * After commit, flushes event dispatcher subscribers (in-process, no Postgres channel).
 */
export class DrizzleTransactionRunner implements ITransactionRunner {
  constructor(
    private readonly db: Db,
    private readonly eventDispatcher: EventDispatcherWithSubscribers
  ) {}

  async run<T>(fn: (uow: IUnitOfWork) => Promise<T>): Promise<T> {
    const result = await this.db.transaction(async (tx) => {
      const store = new PostgresEventStore(this.db, tx);
      this.eventDispatcher.setCurrentStore(store);
      const uow = new DrizzleUnitOfWork(this.db, tx, this.eventDispatcher);
      return fn(uow);
    });
    await this.eventDispatcher.flushAfterCommit();
    this.eventDispatcher.clearCurrentStore();
    return result;
  }
}
