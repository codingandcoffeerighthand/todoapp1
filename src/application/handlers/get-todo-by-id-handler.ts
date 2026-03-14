import type { ITodoRepository } from "../../ports/repositories.js";
import type {
  GetTodoByIdQuery,
  GetTodoByIdResult,
} from "../queries/get-todo-by-id.js";
import { withSpan } from "../../infrastructure/tracing.js";

export class GetTodoByIdHandler {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(query: GetTodoByIdQuery): Promise<GetTodoByIdResult> {
    return withSpan("GetTodoById.execute", () =>
      this.todoRepository.findById(query.id),
      { "todo.id": query.id }
    );
  }
}
