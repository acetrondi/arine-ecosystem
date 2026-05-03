/**
 * REVIEW_MINING sub-task
 * Scrapes Amazon reviews and uses Claude to extract pain points
 */

import { scrapeAmazonReviews, scrapeAmazonProducts } from '../../lib/proxy.js'
import { callOpenRouter } from '../../lib/openrouter.js'
import { SubTaskError } from '../../lib/errors.js'

export interface ReviewMiningResult {
  painPoints: Array<{
    category: string
    description: string
    frequency: string // High/Medium/Low
    sentiment: string // Negative/Mixed
  }>
  positiveFeatures: string[]
  insights: string[]
}

export async function runReviewMining(
  sessionId: string,
  productIdea: string
): Promise<ReviewMiningResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 3500 + Math.random() * 2000))
    return {
      painPoints: [
        { category: 'Quality', description: 'Product quality inconsistent across batches — customers report varying freshness and taste', frequency: 'High', sentiment: 'Negative' },
        { category: 'Packaging', description: 'Poor packaging leads to damage during shipping, especially in summer months', frequency: 'High', sentiment: 'Negative' },
        { category: 'Price', description: 'Perceived as overpriced compared to local market alternatives', frequency: 'Medium', sentiment: 'Mixed' },
        { category: 'Delivery', description: 'Delivery delays of 3-7 days, especially to Tier-2/3 cities', frequency: 'Medium', sentiment: 'Negative' },
        { category: 'Authenticity', description: 'Customers question whether product is genuinely organic/premium as claimed', frequency: 'Low', sentiment: 'Mixed' }
      ],
      positiveFeatures: [
        'Convenient online ordering with good return policy',
        'Premium feel and presentation when packaging is intact',
        'Consistent taste and quality from top-rated sellers'
      ],
      insights: [
        'Packaging is the #1 fixable pain point — invest in insulated/moisture-proof packaging',
        'Trust badges and certifications (FSSAI, organic cert) can address authenticity concerns',
        'Same-day/next-day delivery in top 10 cities would be a strong differentiator',
        'Bundle offers and subscription pricing can offset perceived overpricing'
      ]
    }
  }

  try {
    // First, find top products
    const products = await scrapeAmazonProducts([productIdea], 3)

    if (!products || products.length === 0) {
      throw new Error('No products found for review mining')
    }

    // Get ASIN from first product
    const asin = products[0].asin || products[0].url?.match(/\/dp\/([A-Z0-9]{10})/)?.[1]

    if (!asin) {
      throw new Error('Could not extract ASIN from product')
    }

    // Scrape reviews
    const reviews = await scrapeAmazonReviews(asin, 50)

    if (!reviews || reviews.length === 0) {
      throw new Error('No reviews found for analysis')
    }

    // Extract review text (focus on 3-star and below for pain points)
    const negativeReviews = reviews
      .filter((r: any) => r.stars && parseFloat(r.stars) <= 3)
      .slice(0, 20)
      .map((r: any) => r.text || r.reviewText || '')
      .filter(Boolean)

    const allReviews = reviews
      .slice(0, 30)
      .map((r: any) => ({
        rating: r.stars,
        text: r.text || r.reviewText || ''
      }))
      .filter(r => r.text)

    // Use Claude to analyze reviews
    const response = await callOpenRouter([
      {
        role: 'system',
        content: 'You are a product analyst specializing in customer feedback analysis for D2C brands.'
      },
      {
        role: 'user',
        content: `Product: ${productIdea}

Customer Reviews (${allReviews.length} samples):
${allReviews.map(r => `[${r.rating}★] ${r.text}`).join('\n\n')}

Analyze these reviews and identify:
1. Top 5 customer pain points (problems customers face with existing products)
2. Top 3 positive features customers love
3. Key insights for product improvement

Format as JSON:
{
  "painPoints": [
    {
      "category": "Quality/Durability/Fit/Price/etc",
      "description": "Clear description of the issue",
      "frequency": "High/Medium/Low",
      "sentiment": "Negative/Mixed"
    }
  ],
  "positiveFeatures": ["...", "...", "..."],
  "insights": ["actionable insight 1", "actionable insight 2"]
}

Be specific and actionable.`
      }
    ], {
      max_tokens: 2000,
      output_config: { effort: 'high' }
    })

    const content = response.choices[0]?.message.content
    if (!content) throw new Error('No response from Claude')

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Failed to parse review analysis')

    const result = JSON.parse(jsonMatch[0])

    return {
      painPoints: result.painPoints || [],
      positiveFeatures: result.positiveFeatures || [],
      insights: result.insights || []
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'Review mining failed',
      'REVIEW_MINING',
      sessionId
    )
  }
}
