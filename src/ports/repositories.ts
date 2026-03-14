import type { Todo } from "../domain/todo.js";

/**
 * Port: Todo repository (driven / secondary)
 */
export interface ITodoRepository {
  findById(id: string): Promise<Todo | null>;
  findAll(): Promise<Todo[]>;
  save(todo: Todo): Promise<void>;
  delete(id: string): Promise<void>;
}
