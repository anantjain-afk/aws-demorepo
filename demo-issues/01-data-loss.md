# Tasks disappear whenever the server restarts

## Description

Every task is lost after the Node.js process restarts or the application is
redeployed. This makes the application unusable for anyone relying on it as
their task list.

## Steps to reproduce

1. Start the server and create two tasks.
2. Stop the server with Ctrl+C.
3. Start the server again.
4. Observe that the task list is empty.

## Expected behavior

Tasks should survive restarts. Add persistent storage and include a migration
or setup path suitable for local development.
