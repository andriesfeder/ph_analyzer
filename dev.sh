#!/bin/bash
# Start Vite dev server for frontend and Express server for API
cd /home/runner/workspace
npx tsx server/index.ts &
cd client && npx vite --host 0.0.0.0 --port 5173
