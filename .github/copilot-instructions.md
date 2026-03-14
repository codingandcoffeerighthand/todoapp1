# Project Guidelines

## Code Style
- TypeScript with strict mode enabled, ES2022 target, NodeNext module resolution
- Path aliases: `@domain/*`, `@application/*`, `@ports/*`, `@adapters/*`, `@infrastructure/*`
- ESM imports: Always include `.js` extensions in relative imports
- Naming: PascalCase for classes/types (e.g., `CreateTodoHandler`), camelCase for functions

## Architecture
- Hexagonal architecture with CQRS (Commands for writes, Queries for reads)
- Unit of Work for atomic transactions
- Event sourcing with PostgreSQL event store (append-only log)
- In-process event dispatcher (subscribers called after transaction commit)
- OpenTelemetry observability (tracing, metrics, logs) - optional

Major components:
- **domain/**: Business logic (entities, events)
- **ports/**: Interface boundaries
- **application/**: CQRS handlers
- **adapters/**: Drizzle ORM, PostgreSQL, HTTP routes
- **infrastructure/**: DB connection, tracing, metrics
- **modules/**: Event subscriptions (e.g., notification)

## Build and Test
```bash
# Install & setup
npm install
docker compose up -d postgres
npm run db:push  # Apply migrations

# Development
npm run dev      # Auto-reload on changes
npm run build    # TypeScript compilation → dist/
npm run start    # Run compiled code

# Database
npm run db:push            # Apply migrations
npm run db:generate        # Generate migrations from schema
npm run db:migrate         # Custom migration runner
npm run db:studio          # Drizzle Studio UI

# Testing
npm run stress-test        # 10 concurrent users for 10 min
npm run stress-test:30m    # Run for 30 minutes
npm run stress-test:10     # Run 10 times

# Observability
npm run sidecar  # Run OTEL collector locally
```

## Conventions
- Event pattern: Events dispatched → persisted to DB (within transaction) + queued for subscribers → subscribers called after commit
- Tracing: All async operations wrapped in `withSpan(name, asyncFn, attributes)`
- Transaction flow: DB transaction → set event store context → create UoW → execute handler → flush subscribers after commit
- Event dispatcher lifecycle: Must call `setCurrentStore()` before transaction and `clearCurrentStore()` after
- Subscribers flush after commit, so failures don't rollback transaction
- In-process events only (single-instance deployment)
- Connection pool: Drizzle max 10 connections

Potential pitfalls:
- No test suite yet; follow handler pattern when adding tests
- Observability optional; API runs without sidecar if OTEL endpoint unreachable
- Event store `processedAt` field unused (for future idempotency)</content>
<parameter name="filePath">/home/j/workspace/todoapp/.github/copilot-instructions.md