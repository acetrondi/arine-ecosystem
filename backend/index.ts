/**
 * Arine Backend Entry Point
 * Starts both the BullMQ worker and SSE server
 */

console.log('🚀 Starting Arine Backend...\n')

// Start SSE server
import './sse/server.js'

// Start BullMQ worker
import './workers/index.js'

console.log('\n✅ Arine Backend ready')
console.log(`   Mode: ${process.env.USE_MOCK_DATA === 'true' ? '🧪 MOCK DATA' : '🔴 LIVE APIs'}`)
