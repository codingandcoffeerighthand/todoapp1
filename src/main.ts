import "./instrumentation.js";
import { initSystemMetrics } from "./infrastructure/metrics.js";
import { serve } from "@hono/node-server";

initSystemMetrics();
import { createDb } from "./infrastructure/db/connection.js";
import { DrizzleTodoRepository } from "./adapters/drizzle-todo-repository.js";
import { DrizzleTransactionRunner } from "./adapters/drizzle-transaction-runner.js";
import { EventDispatcherWithSubscribers } from "./adapters/event-dispatcher-with-subscribers.js";
import { CreateTodoHandler } from "./application/handlers/create-todo-handler.js";
import { UpdateTodoHandler } from "./application/handlers/update-todo-handler.js";
import { DeleteTodoHandler } from "./application/handlers/delete-todo-handler.js";
import { GetTodosHandler } from "./application/handlers/get-todos-handler.js";
import { GetTodoByIdHandler } from "./application/handlers/get-todo-by-id-handler.js";
import { createApp } from "./adapters/http/routes.js";
import { registerNotificationSubscriber } from "./modules/notification/index.js";

const db = createDb();
const eventDispatcher = new EventDispatcherWithSubscribers();
registerNotificationSubscriber(eventDispatcher);
const transactionRunner = new DrizzleTransactionRunner(db, eventDispatcher);
const todoRepository = new DrizzleTodoRepository(db);

const createTodoHandler = new CreateTodoHandler(transactionRunner);
const updateTodoHandler = new UpdateTodoHandler(transactionRunner);
const deleteTodoHandler = new DeleteTodoHandler(transactionRunner);
const getTodosHandler = new GetTodosHandler(todoRepository);
const getTodoByIdHandler = new GetTodoByIdHandler(todoRepository);

const app = createApp({
  createTodoHandler,
  updateTodoHandler,
  deleteTodoHandler,
  getTodosHandler,
  getTodoByIdHandler,
});

const port = Number(process.env.PORT) || 3000;
serve(
  { fetch: app.fetch, port },
  (info) => console.log(`Listening on http://localhost:${info.port}`)
);