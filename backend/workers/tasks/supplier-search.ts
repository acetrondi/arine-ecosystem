/**
 * SUPPLIER_SEARCH sub-task
 * Finds Indian suppliers and manufacturers via Google Search
 */

import { scrapeSuppliers } from '../../lib/proxy.js'
import { callOpenRouter } from '../../lib/openrouter.js'
import { SubTaskError } from '../../lib/errors.js'

export interface SupplierResult {
  suppliers: Array<{
    name: string
    url: string
    location?: string
    type: string // Manufacturer/Wholesaler/Distributor
    moqEstimate?: string
    priceEstimate?: string
  }>
  insights: string[]
}

export async function runSupplierSearch(
  sessionId: string,
  productIdea: string,
  category?: string
): Promise<SupplierResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 2200 + Math.random() * 2000))
    return {
      suppliers: [
        { name: 'Krishna Agro Industries', url: 'https://indiamart.com/krishna-agro', location: 'Rajkot, Gujarat', type: 'Manufacturer', moqEstimate: '50 kg', priceEstimate: '₹280 - ₹450/kg' },
        { name: 'Shree Balaji Enterprises', url: 'https://indiamart.com/balaji-ent', location: 'Jaipur, Rajasthan', type: 'Wholesaler', moqEstimate: '100 kg', priceEstimate: '₹220 - ₹380/kg' },
        { name: 'PureSource Organics Pvt Ltd', url: 'https://puresource.in', location: 'Nashik, Maharashtra', type: 'Manufacturer', moqEstimate: '25 kg', priceEstimate: '₹350 - ₹550/kg' },
        { name: 'Bharat Dry Fruits Co.', url: 'https://indiamart.com/bharat-dryfruits', location: 'Delhi NCR', type: 'Distributor', moqEstimate: '200 kg', priceEstimate: '₹200 - ₹340/kg' }
      ],
      insights: [
        'Gujarat and Rajasthan are primary sourcing hubs with competitive pricing',
        'MOQ ranges from 25kg (boutique) to 200kg (bulk) — good for phased scaling',
        'Organic-certified suppliers command 30-40% premium but enable higher retail margins',
        'Direct manufacturer relationships cut 15-20% vs going through distributors',
        'Request samples from at least 3 suppliers before committing to bulk orders'
      ]
    }
  }

  try {
    // Search for suppliers in India
    const results = await scrapeSuppliers(productIdea)

    if (!results || results.length === 0) {
      throw new Error('No suppliers found')
    }

    // Filter for India-specific suppliers
    const indianSuppliers = results
      .filter((result: any) => {
        const text = `${result.title} ${result.description || result.snippet}`.toLowerCase()
        return text.includes('india') ||
               text.includes('mumbai') ||
               text.includes('delhi') ||
               text.includes('bangalore') ||
               text.includes('manufacturer') ||
               text.includes('supplier')
      })
      .slice(0, 10)

    // Use Claude to extract structured supplier info
    const response = await callOpenRouter([
      {
        role: 'system',
        content: 'You are a B2B sourcing specialist for Indian D2C brands. Extract supplier information from search results.'
      },
      {
        role: 'user',
        content: `Product: ${productIdea}
Category: ${category || 'Not specified'}

Search Results:
${indianSuppliers.map((r: any) => `
Title: ${r.title}
URL: ${r.url}
Description: ${r.description || r.snippet}
`).join('\n---\n')}

Extract the top 3-5 most promising suppliers and provide:
1. Company name
2. Website URL
3. Location in India (if mentioned)
4. Type (Manufacturer/Wholesaler/Distributor)
5. Estimated MOQ (if mentioned)
6. Estimated price range (if mentioned)

Format as JSON:
{
  "suppliers": [
    {
      "name": "Company Name",
      "url": "https://...",
      "location": "City, State",
      "type": "Manufacturer/Wholesaler/Distributor",
      "moqEstimate": "100 units / Not specified",
      "priceEstimate": "₹X - ₹Y / Not specified"
    }
  ],
  "insights": [
    "insight about sourcing landscape",
    "recommendation for negotiation"
  ]
}

Be realistic. If information is not available, mark as "Not specified".`
      }
    ], {
      max_tokens: 2000,
      output_config: { effort: 'high' }
    })

    const content = response.choices[0]?.message.content
    if (!content) throw new Error('No response from Claude')

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Failed to parse supplier data')

    const result = JSON.parse(jsonMatch[0])

    return {
      suppliers: result.suppliers || [],
      insights: result.insights || []
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'Supplier search failed',
      'SUPPLIER_SEARCH',
      sessionId
    )
  }
}
