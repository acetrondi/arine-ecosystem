/**
 * MARKET_SIZE sub-task
 * Uses Google Search scraper + Claude to synthesize market size data
 */

import { scrapeGoogleSearch } from '../../lib/proxy.js'
import { callOpenRouter } from '../../lib/openrouter.js'
import { SubTaskError } from '../../lib/errors.js'

export interface MarketSizeResult {
  tam: string // Total Addressable Market
  sam: string // Serviceable Addressable Market
  indiaMarketSize: string
  cagr: string // Compound Annual Growth Rate
  keyInsights: string[]
  sources: string[]
}

export async function runMarketSize(
  sessionId: string,
  productIdea: string,
  category?: string
): Promise<MarketSizeResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 2000 + Math.random() * 2000))
    return {
      tam: '₹8,500 Cr / $1.02 B',
      sam: '₹1,200 Cr / $144 M',
      indiaMarketSize: '₹3,200 Cr growing at 18% CAGR',
      cagr: '15% - 22%',
      keyInsights: [
        `${productIdea} market in India is growing rapidly driven by D2C adoption`,
        'Tier-2 and Tier-3 cities showing 2x growth vs metros',
        'Online penetration still under 12% — large offline-to-online shift expected',
        'Festive season (Oct-Dec) drives 35% of annual sales',
        'Average order value trending upward at ₹850-1,200 range'
      ],
      sources: [
        'Statista India E-commerce Report 2024',
        'RedSeer D2C Market Sizing',
        'Inc42 India Internet Report'
      ]
    }
  }

  try {
    // Search for market size data
    const queries = [
      `${productIdea} market size India 2024`,
      `${category || productIdea} industry growth rate India CAGR`,
      `${productIdea} TAM SAM India ecommerce`
    ]

    const searchResults = await Promise.all(
      queries.map(q => scrapeGoogleSearch(q, 5).catch(() => []))
    )

    // Flatten and extract text snippets
    const snippets = searchResults
      .flat()
      .map((result: any) => result.description || result.snippet)
      .filter(Boolean)
      .slice(0, 15)

    // Use Claude to synthesize market size estimate
    const response = await callOpenRouter([
      {
        role: 'system',
        content: 'You are a market research analyst specializing in Indian D2C and ecommerce markets. Provide data-driven market size estimates.'
      },
      {
        role: 'user',
        content: `Product: ${productIdea}
Category: ${category || 'Not specified'}

Search Results:
${snippets.join('\n\n')}

Analyze these search results and provide:
1. TAM (Total Addressable Market) - India market size in INR/USD
2. SAM (Serviceable Addressable Market) - realistic target segment
3. India-specific market size for this product category
4. CAGR (growth rate) for next 3-5 years
5. 3-5 key market insights

Format as JSON:
{
  "tam": "₹X Cr / $X M",
  "sam": "₹X Cr / $X M",
  "indiaMarketSize": "₹X Cr growing at Y% CAGR",
  "cagr": "X% - Y%",
  "keyInsights": ["...", "...", "..."],
  "sources": ["..."]
}

Be realistic. If data is limited, state assumptions clearly.`
      }
    ], {
      max_tokens: 2000,
      output_config: { effort: 'high' }
    })

    const content = response.choices[0]?.message.content
    if (!content) throw new Error('No response from Claude')

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Failed to parse market size data')

    const result = JSON.parse(jsonMatch[0])

    return {
      tam: result.tam || 'Data not available',
      sam: result.sam || 'Data not available',
      indiaMarketSize: result.indiaMarketSize || 'Data not available',
      cagr: result.cagr || 'Data not available',
      keyInsights: result.keyInsights || [],
      sources: result.sources || []
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'Market size analysis failed',
      'MARKET_SIZE',
      sessionId
    )
  }
}
