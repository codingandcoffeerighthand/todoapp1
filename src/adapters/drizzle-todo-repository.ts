import type { ITodoRepository } from "../ports/repositories.js";
import type { Todo } from "../domain/todo.js";
import type { Db } from "../infrastructure/db/connection.js";
import { todos } from "../infrastructure/db/schema.js";
import { eq } from "drizzle-orm";

export class DrizzleTodoRepository implements ITodoRepository {
  constructor(
    private readonly db: Db,
    private readonly tx?: Parameters<Parameters<Db["transaction"]>[0]>[0]
  ) {}

  private get client() {
    return this.tx ?? this.db;
  }

  async findById(id: string): Promise<Todo | null> {
    const rows = await this.client
      .select()
      .from(todos)
      .where(eq(todos.id, id))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return rowToTodo(row);
  }

  async findAll(): Promise<Todo[]> {
    const rows = await this.client.select().from(todos);
    return rows.map(rowToTodo);
  }

  async save(todo: Todo): Promise<void> {
    await this.client
      .insert(todos)
      .values({
        id: todo.id,
        title: todo.title,
        description: todo.description,
        status: todo.status,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt,
      })
      .onConflictDoUpdate({
        target: todos.id,
        set: {
          title: todo.title,
          description: todo.description,
          status: todo.status,
          updatedAt: todo.updatedAt,
        },
      });
  }

  async delete(id: string): Promise<void> {
    await this.client.delete(todos).where(eq(todos.id, id));
  }
}

function rowToTodo(row: {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): Todo {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as Todo["status"],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
