#!/bin/bash
# Premium Futuristic 3D Developer Portfolio - one-click local run (Mac / Linux)
# Run: ./run.sh   (or double-click it)
# It starts the portfolio at http://localhost:3000
# Do NOT open public/index.html directly - the backend (inbox, Manage) needs the server.
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed."
  echo "Please install Node.js 18 or newer from https://nodejs.org/ and run ./run.sh again."
  exit 1
fi
if [ ! -d "node_modules/express" ]; then
  echo "First run: installing the only dependency (Express)..."
  npm install
fi
if command -v xdg-open >/dev/null 2>&1; then
  (sleep 2 && xdg-open "http://localhost:3000") &
elif command -v open >/dev/null 2>&1; then
  (sleep 2 && open "http://localhost:3000") &
fi
echo "Portfolio starting at http://localhost:3000 - press Ctrl + C to stop."
node server.js
