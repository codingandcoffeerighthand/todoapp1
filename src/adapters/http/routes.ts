import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { swaggerUI } from "@hono/swagger-ui";
import { recordHttpRequest } from "../../infrastructure/metrics.js";
import type { CreateTodoHandler } from "../../application/handlers/create-todo-handler.js";
import type { UpdateTodoHandler } from "../../application/handlers/update-todo-handler.js";
import type { DeleteTodoHandler } from "../../application/handlers/delete-todo-handler.js";
import type { GetTodosHandler } from "../../application/handlers/get-todos-handler.js";
import type { GetTodoByIdHandler } from "../../application/handlers/get-todo-by-id-handler.js";

const createTodoSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().max(2000).nullable().optional(),
});

const updateTodoSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: z.enum(["pending", "in_progress", "done"]).optional(),
});

const openApiDoc = {
  openapi: "3.0.0",
  info: {
    title: "TodoApp API",
    version: "1.0.0",
    description: "REST API for TodoApp (CQRS, Hexagonal, Event-driven)",
  },
  servers: [{ url: "/", description: "Current host" }],
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        tags: ["System"],
        responses: { "200": { description: "OK" } },
      },
    },
    "/todos": {
      get: {
        summary: "List all todos",
        tags: ["Todos"],
        responses: {
          "200": {
            description: "List of todos",
            content: {
              "application/json": {
                schema: { type: "array", items: { $ref: "#/components/schemas/Todo" } },
              },
            },
          },
        },
      },
      post: {
        summary: "Create a todo",
        tags: ["Todos"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateTodo" },
            },
          },
        },
        responses: {
          "201": {
            description: "Created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateTodoResponse" },
              },
            },
          },
        },
      },
    },
    "/todos/{id}": {
      get: {
        summary: "Get todo by ID",
        tags: ["Todos"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Todo", content: { "application/json": { schema: { $ref: "#/components/schemas/Todo" } } } },
          "404": { description: "Not found" },
        },
      },
      patch: {
        summary: "Update a todo",
        tags: ["Todos"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateTodo" },
            },
          },
        },
        responses: {
          "200": { description: "Updated" },
          "404": { description: "Not found" },
        },
      },
      delete: {
        summary: "Delete a todo",
        tags: ["Todos"],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          "200": { description: "Deleted" },
          "404": { description: "Not found" },
        },
      },
    },
  },
  components: {
    schemas: {
      Todo: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          title: { type: "string" },
          description: { type: "string", nullable: true },
          status: { type: "string", enum: ["pending", "in_progress", "done"] },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      CreateTodo: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string", maxLength: 255 },
          description: { type: "string", maxLength: 2000, nullable: true },
        },
      },
      CreateTodoResponse: {
        type: "object",
        properties: { id: { type: "string", format: "uuid" } },
      },
      UpdateTodo: {
        type: "object",
        properties: {
          title: { type: "string", maxLength: 255 },
          description: { type: "string", maxLength: 2000, nullable: true },
          status: { type: "string", enum: ["pending", "in_progress", "done"] },
        },
      },
    },
  },
} as const;

function routeId(path: string, method: string): string {
  const p = path.replace(/^\/+/, "").replace(/\/[0-9a-f-]{36}$/i, "/:id");
  return `${method} ${p || "/"}`;
}

export function createApp(deps: {
  createTodoHandler: CreateTodoHandler;
  updateTodoHandler: UpdateTodoHandler;
  deleteTodoHandler: DeleteTodoHandler;
  getTodosHandler: GetTodosHandler;
  getTodoByIdHandler: GetTodoByIdHandler;
}) {
  const app = new Hono();

  app.use("*", async (c, next) => {
    const start = performance.now();
    const method = c.req.method;
    const path = c.req.path;
    await next();
    const durationMs = Math.round(performance.now() - start);
    const status = c.res.status;
    const route = routeId(path, method);
    recordHttpRequest({ method, route, statusCode: status, durationMs });
    // Ghi nhận request ra log (backend thấy từng request)
    console.log(`${method} ${path} ${status} ${durationMs}ms`);
  });

  app.get("/doc", (c) => c.json(openApiDoc));
  app.get("/ui", swaggerUI({ url: "/doc" }));

  app.get("/health", (c) => c.json({ status: "ok" }));

  app.get("/todos", async (c) => {
    const todos = await deps.getTodosHandler.execute({});
    return c.json(todos);
  });

  app.get("/todos/:id", async (c) => {
    const id = c.req.param("id");
    const todo = await deps.getTodoByIdHandler.execute({ id });
    if (!todo) return c.json({ error: "Not found" }, 404);
    return c.json(todo);
  });

  app.post("/todos", zValidator("json", createTodoSchema), async (c) => {
    const body = c.req.valid("json");
    const { id } = await deps.createTodoHandler.execute({
      title: body.title,
      description: body.description ?? null,
    });
    return c.json({ id }, 201);
  });

  app.patch("/todos/:id", zValidator("json", updateTodoSchema), async (c) => {
    const id = c.req.param("id");
    const body = c.req.valid("json");
    await deps.updateTodoHandler.execute({
      id,
      title: body.title,
      description: body.description,
      status: body.status,
    });
    return c.json({ ok: true });
  });

  app.delete("/todos/:id", async (c) => {
    const id = c.req.param("id");
    await deps.deleteTodoHandler.execute({ id });
    return c.json({ ok: true });
  });

  return app;
}
