import type { ITransactionRunner } from "../../ports/unit-of-work.js";
import type { UpdateTodoCommand } from "../commands/update-todo.js";
import type { DomainEvent, TodoUpdatedPayload } from "../../domain/events.js";
import { randomUUID } from "crypto";
import { withSpan } from "../../infrastructure/tracing.js";

export class UpdateTodoHandler {
  constructor(private readonly transactionRunner: ITransactionRunner) {}

  async execute(command: UpdateTodoCommand): Promise<void> {
    return withSpan(
      "UpdateTodo.execute",
      async () =>
        this.transactionRunner.run(async (uow) => {
          const todo = await uow.todos.findById(command.id);
          if (!todo) throw new Error(`Todo not found: ${command.id}`);

          const updated = {
            ...todo,
            ...(command.title !== undefined && { title: command.title }),
            ...(command.description !== undefined && {
              description: command.description,
            }),
            ...(command.status !== undefined && { status: command.status }),
            updatedAt: new Date(),
          };
          await uow.todos.save(updated);

          const event: DomainEvent<TodoUpdatedPayload> = {
            id: randomUUID(),
            type: "TodoUpdated",
            aggregateId: command.id,
            aggregateType: "Todo",
            payload: {
              todoId: command.id,
              title: command.title,
              description: command.description,
              status: command.status,
            },
            occurredAt: new Date(),
            version: 1,
          };
          await uow.eventDispatcher.dispatch(event);
        }),
      { "todo.id": command.id }
    );
  }
}
