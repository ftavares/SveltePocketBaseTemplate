#!/bin/sh
set -e

# Start PocketBase in the background
echo "Starting PocketBase..."
pocketbase serve --http=0.0.0.0:8090 --dir=/pb_data &

# Wait for PocketBase to be ready
echo "Waiting for PocketBase to start..."
sleep 3

# Start the Node.js application
echo "Starting SvelteKit application..."
cd /app
exec node build
