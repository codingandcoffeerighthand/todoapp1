import type { Todo } from "../../domain/todo.js";

/**
 * CQRS Query: Get todo by id
 */
export interface GetTodoByIdQuery {
  id: string;
}

export type GetTodoByIdResult = Todo | null;
