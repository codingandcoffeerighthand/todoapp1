import type { ITodoRepository } from "../../ports/repositories.js";
import type { GetTodosQuery, GetTodosResult } from "../queries/get-todos.js";
import { withSpan } from "../../infrastructure/tracing.js";

export class GetTodosHandler {
  constructor(private readonly todoRepository: ITodoRepository) {}

  async execute(_query: GetTodosQuery): Promise<GetTodosResult> {
    return withSpan("GetTodos.execute", () => this.todoRepository.findAll());
  }
}
