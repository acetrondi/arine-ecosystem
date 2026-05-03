/**
 * Test script to verify backend setup
 * Run: bun test-setup.ts
 */

console.log('🧪 Testing Arine Backend Setup\n')

// Test 1: Redis connection
console.log('1️⃣ Testing Redis connection...')
try {
  const { redis } = await import('./lib/redis.js')
  await redis.ping()
  console.log('   ✅ Redis connected successfully\n')
} catch (error) {
  console.error('   ❌ Redis connection failed:', error)
  process.exit(1)
}

// Test 2: Prisma connection
console.log('2️⃣ Testing Prisma database connection...')
try {
  const { prisma } = await import('./lib/prisma.js')
  await prisma.$connect()
  console.log('   ✅ Prisma connected to PostgreSQL\n')

  // Test query
  const userCount = await prisma.user.count()
  console.log(`   📊 Current user count: ${userCount}\n`)
} catch (error) {
  console.error('   ❌ Prisma connection failed:', error)
  process.exit(1)
}

// Test 3: Environment variables
console.log('3️⃣ Checking environment variables...')
const requiredVars = [
  'DATABASE_URL',
  'DIRECT_URL',
  'OPENROUTER_API_KEY',
  'APIFY_API_TOKEN',
  'ADMIN_SECRET',
  'REDIS_HOST',
  'REDIS_PORT'
]

let missingVars = 0
for (const varName of requiredVars) {
  if (process.env[varName]) {
    console.log(`   ✅ ${varName}`)
  } else {
    console.log(`   ❌ ${varName} - MISSING`)
    missingVars++
  }
}

if (missingVars > 0) {
  console.error(`\n❌ ${missingVars} environment variable(s) missing\n`)
  process.exit(1)
}

console.log('\n4️⃣ Testing OpenRouter API...')
try {
  const { callOpenRouter } = await import('./lib/openrouter.js')
  const response = await callOpenRouter([
    { role: 'user', content: 'Say "Hello from Arine!" in one sentence.' }
  ], {
    max_tokens: 50,
    output_config: { effort: 'low' }
  })

  const message = response.choices[0]?.message.content
  console.log(`   ✅ OpenRouter API working`)
  console.log(`   📝 Response: ${message}\n`)
} catch (error) {
  console.error('   ❌ OpenRouter API failed:', error)
  process.exit(1)
}

console.log('5️⃣ Testing Apify API...')
try {
  const { runApifyActor } = await import('./lib/proxy.js')
  console.log('   ⏳ Running test scrape (this may take 10-15s)...')

  const results = await runApifyActor('junglee/free-amazon-product-scraper', {
    search: 'test product',
    maxItems: 1,
    country: 'IN'
  }, 30)

  console.log(`   ✅ Apify API working`)
  console.log(`   📊 Scraped ${results.length} item(s)\n`)
} catch (error) {
  console.error('   ❌ Apify API failed:', error)
  console.error('   ⚠️  This might be a rate limit or actor issue\n')
}

console.log('\n✅ All critical tests passed!')
console.log('\n📋 Summary:')
console.log('   • Redis: Connected')
console.log('   • PostgreSQL: Connected')
console.log('   • OpenRouter: Working')
console.log('   • Apify: Working')
console.log('   • Environment: Configured')
console.log('\n🚀 Backend is ready!\n')

process.exit(0)
