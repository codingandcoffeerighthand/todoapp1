import type { ITransactionRunner } from "../../ports/unit-of-work.js";
import type { CreateTodoCommand } from "../commands/create-todo.js";
import { createTodo } from "../../domain/todo.js";
import {
  type DomainEvent,
  type TodoCreatedPayload,
} from "../../domain/events.js";
import { randomUUID } from "crypto";
import { withSpan } from "../../infrastructure/tracing.js";

export class CreateTodoHandler {
  constructor(private readonly transactionRunner: ITransactionRunner) {}

  async execute(command: CreateTodoCommand): Promise<{ id: string }> {
    return withSpan(
      "CreateTodo.execute",
      async () =>
        this.transactionRunner.run(async (uow) => {
          const id = randomUUID();
          const todo = createTodo(id, command.title, command.description ?? null);

          await uow.todos.save(todo);

          const event: DomainEvent<TodoCreatedPayload> = {
            id: randomUUID(),
            type: "TodoCreated",
            aggregateId: id,
            aggregateType: "Todo",
            payload: {
              todoId: id,
              title: todo.title,
              description: todo.description,
            },
            occurredAt: new Date(),
            version: 1,
          };

          uow.eventDispatcher.dispatch(event);

          return { id };
        }),
      { "todo.title": command.title }
    );
  }
}
