#!/bin/bash

echo "🚀 Starting Arine Backend Services"
echo ""

# Check if Redis is running
if ! docker ps | grep -q arine-redis; then
  echo "📦 Starting Redis..."
  docker compose up -d
  sleep 3
else
  echo "✅ Redis already running"
fi

echo ""
echo "🌐 Starting SSE Server (port 4000)..."
echo "   Open new terminal and run: cd backend && bun run sse"
echo ""
echo "🔄 Starting BullMQ Worker..."
echo "   Open new terminal and run: cd backend && bun run worker"
echo ""
echo "💻 Starting Frontend (port 3000)..."
echo "   Open new terminal and run: cd frontend && npm run dev"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 Quick Start Commands:"
echo ""
echo "   Terminal 1: cd /home/ubuntu/arine/backend && bun run sse"
echo "   Terminal 2: cd /home/ubuntu/arine/backend && bun run worker"
echo "   Terminal 3: cd /home/ubuntu/arine/frontend && npm run dev"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🔍 Check Status:"
echo ""
echo "   Redis:    docker ps | grep arine-redis"
echo "   SSE:      curl http://localhost:4000/health"
echo "   Database: npm run prisma:studio"
echo ""
echo "🧪 Test Backend:"
echo ""
echo "   cd backend && bun test-setup.ts"
echo ""
echo "✅ Redis is running. Start the other services in separate terminals!"
