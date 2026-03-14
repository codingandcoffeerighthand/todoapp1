import type { ITodoRepository } from "./repositories.js";
import type { IEventDispatcher } from "./event-dispatcher.js";

/**
 * Port: Unit of Work - coordinates transactions (repositories + event store)
 */
export interface IUnitOfWork {
  readonly todos: ITodoRepository;
  readonly eventDispatcher: IEventDispatcher;
}

/**
 * Port: Runs a callback inside a single transaction (UoW)
 */
export interface ITransactionRunner {
  run<T>(fn: (uow: IUnitOfWork) => Promise<T>): Promise<T>;
}
