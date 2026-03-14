import type { ITransactionRunner } from "../../ports/unit-of-work.js";
import type { DeleteTodoCommand } from "../commands/delete-todo.js";
import type { DomainEvent, TodoDeletedPayload } from "../../domain/events.js";
import { randomUUID } from "crypto";
import { withSpan } from "../../infrastructure/tracing.js";

export class DeleteTodoHandler {
  constructor(private readonly transactionRunner: ITransactionRunner) {}

  async execute(command: DeleteTodoCommand): Promise<void> {
    return withSpan(
      "DeleteTodo.execute",
      async () =>
        this.transactionRunner.run(async (uow) => {
          const todo = await uow.todos.findById(command.id);
          if (!todo) throw new Error(`Todo not found: ${command.id}`);

          await uow.todos.delete(command.id);

          const event: DomainEvent<TodoDeletedPayload> = {
            id: randomUUID(),
            type: "TodoDeleted",
            aggregateId: command.id,
            aggregateType: "Todo",
            payload: { todoId: command.id },
            occurredAt: new Date(),
            version: 1,
          };
          await uow.eventDispatcher.dispatch(event);
        }),
      { "todo.id": command.id }
    );
  }
}
