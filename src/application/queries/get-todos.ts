import type { Todo } from "../../domain/todo.js";

/**
 * CQRS Query: Get all todos
 */
export type GetTodosQuery = Record<string, never>;

export type GetTodosResult = Todo[];
