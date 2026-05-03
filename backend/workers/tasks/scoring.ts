/**
 * SCORING sub-task
 * Final synthesis and scoring using all collected data
 * This runs AFTER all other sub-tasks complete
 */

import { callOpenRouter } from '../../lib/openrouter.js'
import { SubTaskError } from '../../lib/errors.js'

export interface ScoringResult {
  scores: {
    marketOpportunity: {
      score: number // 0-100
      reasoning: string
    }
    competition: {
      score: number
      reasoning: string
    }
    profitability: {
      score: number
      reasoning: string
    }
    feasibility: {
      score: number
      reasoning: string
    }
  }
  overallScore: number // 0-100
  verdict: 'Strong Opportunity' | 'Moderate Potential' | 'High Risk' | 'Not Recommended'
  keyTakeaways: string[]
  actionItems: string[]
  risks: string[]
}

export async function runScoring(
  sessionId: string,
  productIdea: string,
  collectedData: {
    marketSize?: any
    competitors?: any
    seoKeywords?: any
    reviews?: any
    socialTrends?: any
    suppliers?: any
    cacEstimate?: any
  }
): Promise<ScoringResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 3000 + Math.random() * 2000))
    const hasAllData = Object.values(collectedData).filter(Boolean).length
    return {
      scores: {
        marketOpportunity: {
          score: 78,
          reasoning: `The ${productIdea} market in India shows strong growth (18% CAGR) with a large SAM of ₹1,200 Cr. Online penetration is still low at 12%, indicating significant room for new entrants.`
        },
        competition: {
          score: 65,
          reasoning: 'Moderate competition with 5 established players on Amazon India. The premium segment (₹1,500+) is underserved. Average ratings of 4.1/5 suggest room for quality differentiation.'
        },
        profitability: {
          score: 72,
          reasoning: 'Healthy margins possible with direct manufacturer sourcing (₹280-450/kg vs ₹899-1,799 retail). Blended CAC of ₹150-200 is sustainable at ₹1,000+ AOV.'
        },
        feasibility: {
          score: 45,
          reasoning: 'Multiple suppliers available with low MOQs (25kg+). Main challenges: packaging quality in transit, building trust for a new brand, and achieving fast delivery in Tier-2/3 cities.'
        }
      },
      overallScore: 67,
      verdict: 'Moderate Potential',
      keyTakeaways: [
        `${productIdea} market is growing at 18% CAGR — timing is favorable`,
        'Premium segment is underserved — position above ₹1,200 price point',
        'Packaging and delivery are the top customer complaints — solving these is your moat',
        'Influencer marketing + Meta Ads is the optimal launch channel mix',
        'Direct sourcing from Gujarat/Rajasthan manufacturers offers best margins',
        `${hasAllData}/7 research signals analyzed — high confidence in assessment`
      ],
      actionItems: [
        'Order samples from 3 shortlisted suppliers (PureSource, Krishna Agro, Balaji)',
        'Design insulated packaging that survives Indian summer transit',
        'Set up Shopify/custom site with COD + UPI payment options',
        'Partner with 5 micro-influencers (10K-50K followers) for launch campaign',
        'Target ₹50K initial inventory investment for MVP validation'
      ],
      risks: [
        'Price war with established Amazon sellers — mitigate by positioning as premium/organic',
        'Supply chain inconsistency across batches — mitigate with quality testing per batch',
        'Customer trust deficit for new brand — mitigate with certifications, reviews, and influencer social proof',
        'Seasonal demand fluctuation (35% in Oct-Dec) — mitigate with subscription model',
        'Rising CAC on Meta/Google — mitigate by building organic and retention loops early'
      ]
    }
  }

  try {
    // Prepare data summary for Claude
    const dataSummary = `
PRODUCT: ${productIdea}

=== MARKET SIZE ===
${collectedData.marketSize ? JSON.stringify(collectedData.marketSize, null, 2) : 'Data not available'}

=== COMPETITORS ===
${collectedData.competitors ? JSON.stringify(collectedData.competitors, null, 2) : 'Data not available'}

=== SEO KEYWORDS ===
${collectedData.seoKeywords ? JSON.stringify(collectedData.seoKeywords, null, 2) : 'Data not available'}

=== CUSTOMER REVIEWS (Pain Points) ===
${collectedData.reviews ? JSON.stringify(collectedData.reviews, null, 2) : 'Data not available'}

=== SOCIAL TRENDS ===
${collectedData.socialTrends ? JSON.stringify(collectedData.socialTrends, null, 2) : 'Data not available'}

=== SUPPLIERS ===
${collectedData.suppliers ? JSON.stringify(collectedData.suppliers, null, 2) : 'Data not available'}

=== CAC ESTIMATE ===
${collectedData.cacEstimate ? JSON.stringify(collectedData.cacEstimate, null, 2) : 'Data not available'}
`

    // Use Claude Opus 4.7 with xhigh effort for comprehensive analysis
    const response = await callOpenRouter([
      {
        role: 'system',
        content: `You are a senior product strategy consultant specializing in Indian D2C and ecommerce markets.

Your task is to analyze market research data and provide a comprehensive assessment with scores and recommendations.

Scoring criteria (0-100 for each):
1. Market Opportunity: TAM/SAM size, growth rate, demand signals
2. Competition: Market saturation, competitor strength, differentiation potential
3. Profitability: Pricing power, margins, CAC vs LTV potential
4. Feasibility: Supplier availability, barriers to entry, regulatory constraints

Overall verdict:
- 80-100: "Strong Opportunity" - High confidence, move forward
- 60-79: "Moderate Potential" - Promising but requires validation
- 40-59: "High Risk" - Significant challenges, proceed with caution
- 0-39: "Not Recommended" - Fundamental issues, explore alternatives`
      },
      {
        role: 'user',
        content: `${dataSummary}

Analyze this research data comprehensively and provide:

1. Score each dimension (0-100) with clear reasoning
2. Calculate overall score (weighted average: Market 30%, Competition 25%, Profitability 25%, Feasibility 20%)
3. Provide verdict based on overall score
4. List 5-7 key takeaways (most important insights)
5. List 3-5 immediate action items (what to do next)
6. List 3-5 key risks (what could go wrong)

Format as JSON:
{
  "scores": {
    "marketOpportunity": {
      "score": 0-100,
      "reasoning": "2-3 sentences explaining the score"
    },
    "competition": {
      "score": 0-100,
      "reasoning": "2-3 sentences"
    },
    "profitability": {
      "score": 0-100,
      "reasoning": "2-3 sentences"
    },
    "feasibility": {
      "score": 0-100,
      "reasoning": "2-3 sentences"
    }
  },
  "overallScore": 0-100,
  "verdict": "Strong Opportunity|Moderate Potential|High Risk|Not Recommended",
  "keyTakeaways": [
    "Most important insight 1",
    "Most important insight 2",
    "..."
  ],
  "actionItems": [
    "Specific action 1: Why it matters",
    "Specific action 2: Why it matters",
    "..."
  ],
  "risks": [
    "Risk 1: Mitigation strategy",
    "Risk 2: Mitigation strategy",
    "..."
  ]
}

Be honest and data-driven. If the opportunity is weak, say so clearly.`
      }
    ], {
      max_tokens: 4096,
      thinking: { type: 'adaptive', display: 'summarized' },
      output_config: { effort: 'xhigh' }
    })

    const content = response.choices[0]?.message.content
    if (!content) throw new Error('No response from Claude')

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Failed to parse scoring data')

    const result = JSON.parse(jsonMatch[0])

    return {
      scores: result.scores || {
        marketOpportunity: { score: 0, reasoning: 'Data incomplete' },
        competition: { score: 0, reasoning: 'Data incomplete' },
        profitability: { score: 0, reasoning: 'Data incomplete' },
        feasibility: { score: 0, reasoning: 'Data incomplete' }
      },
      overallScore: result.overallScore || 0,
      verdict: result.verdict || 'High Risk',
      keyTakeaways: result.keyTakeaways || [],
      actionItems: result.actionItems || [],
      risks: result.risks || []
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'Scoring analysis failed',
      'SCORING',
      sessionId
    )
  }
}
