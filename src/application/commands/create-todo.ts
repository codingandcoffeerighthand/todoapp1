/**
 * CQRS Command: Create Todo
 */
export interface CreateTodoCommand {
  title: string;
  description?: string | null;
}
