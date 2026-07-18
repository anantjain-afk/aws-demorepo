# Add HTTP integration tests for the task API

## Description

The task store has unit tests, but the HTTP routes in `server.mjs` are not
covered. Add tests for:

1. Creating and listing tasks.
2. Updating and deleting a task.
3. Invalid JSON and unknown task IDs.

Use Node's built-in test runner and start the server on an ephemeral port so
the tests do not require extra services.
