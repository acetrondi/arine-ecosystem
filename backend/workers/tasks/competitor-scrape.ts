/**
 * COMPETITOR_SCRAPE sub-task
 * Uses Apify Amazon scraper to find top competitors
 */

import { scrapeAmazonProducts } from '../../lib/proxy.js'
import { SubTaskError } from '../../lib/errors.js'

export interface CompetitorResult {
  competitors: Array<{
    name: string
    url: string
    price: string
    rating: number
    reviewCount: number
    badge?: string // "Amazon's Choice", "Bestseller", etc.
  }>
  priceRange: {
    min: number
    max: number
    average: number
  }
  insights: string[]
}

export async function runCompetitorScrape(
  sessionId: string,
  productIdea: string,
  competitors?: string[]
): Promise<CompetitorResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 3000 + Math.random() * 2000))
    return {
      competitors: [
        { name: `${productIdea} Premium - NatureCraft`, url: 'https://amazon.in/dp/B0MOCK001', price: '₹1,299', rating: 4.3, reviewCount: 2847, badge: "Amazon's Choice" },
        { name: `${productIdea} Organic - PureRoots India`, url: 'https://amazon.in/dp/B0MOCK002', price: '₹899', rating: 4.1, reviewCount: 1523 },
        { name: `${productIdea} Value Pack - DesiGoods`, url: 'https://amazon.in/dp/B0MOCK003', price: '₹649', rating: 3.9, reviewCount: 4210, badge: 'Bestseller' },
        { name: `${productIdea} Gold Standard - Kayawell`, url: 'https://amazon.in/dp/B0MOCK004', price: '₹1,799', rating: 4.5, reviewCount: 892 },
        { name: `${productIdea} Budget - QuickMart`, url: 'https://amazon.in/dp/B0MOCK005', price: '₹399', rating: 3.6, reviewCount: 6103 }
      ],
      priceRange: { min: 399, max: 1799, average: 1009 },
      insights: [
        'Found 5 active competitors on Amazon India',
        'Price range: ₹399 - ₹1,799 with sweet spot at ₹899-1,299',
        'Average rating: 4.1/5 — room for quality differentiation',
        'Top seller has 6,103 reviews — strong market demand signal',
        'Premium segment (₹1,500+) is underserved with only 1 player'
      ]
    }
  }

  try {
    // Use provided competitors or search by product idea
    const searchTerms = competitors && competitors.length > 0
      ? competitors
      : [productIdea]

    const results = await scrapeAmazonProducts(searchTerms, 10)

    if (!results || results.length === 0) {
      throw new Error('No competitor products found on Amazon India')
    }

    // Extract top 5 competitors
    const topCompetitors = results
      .filter((item: any) => item.title && item.price)
      .slice(0, 5)
      .map((item: any) => ({
        name: item.title || 'Unknown',
        url: item.url || `https://www.amazon.in/dp/${item.asin}`,
        price: item.price || '₹0',
        rating: parseFloat(item.stars || '0'),
        reviewCount: parseInt(item.reviews || '0', 10),
        badge: item.badge || undefined
      }))

    // Calculate price range
    const prices = topCompetitors
      .map(c => {
        const match = c.price.match(/[\d,]+/)
        return match ? parseInt(match[0].replace(/,/g, ''), 10) : 0
      })
      .filter(p => p > 0)

    const priceRange = {
      min: Math.min(...prices),
      max: Math.max(...prices),
      average: Math.round(prices.reduce((a, b) => a + b, 0) / prices.length)
    }

    // Generate insights
    const insights = [
      `Found ${topCompetitors.length} active competitors on Amazon India`,
      `Price range: ₹${priceRange.min.toLocaleString('en-IN')} - ₹${priceRange.max.toLocaleString('en-IN')}`,
      `Average rating: ${(topCompetitors.reduce((sum, c) => sum + c.rating, 0) / topCompetitors.length).toFixed(1)}/5`,
      topCompetitors.some(c => c.badge) ? 'Some products have premium badges (Bestseller/Amazon\'s Choice)' : null
    ].filter(Boolean) as string[]

    return {
      competitors: topCompetitors,
      priceRange,
      insights
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'Competitor scraping failed',
      'COMPETITOR_SCRAPE',
      sessionId
    )
  }
}
