import type { TodoStatus } from "../../domain/todo.js";

/**
 * CQRS Command: Update Todo
 */
export interface UpdateTodoCommand {
  id: string;
  title?: string;
  description?: string | null;
  status?: TodoStatus;
}
