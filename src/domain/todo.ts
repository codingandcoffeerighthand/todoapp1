/**
 * Domain entity: Todo
 */
export type TodoStatus = "pending" | "in_progress" | "done";

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  createdAt: Date;
  updatedAt: Date;
}

export function createTodo(
  id: string,
  title: string,
  description: string | null = null
): Todo {
  const now = new Date();
  return {
    id,
    title,
    description,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };
}
