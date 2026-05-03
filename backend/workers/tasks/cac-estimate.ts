/**
 * CAC_ESTIMATE sub-task
 * Estimates Customer Acquisition Cost for different channels
 */

import { scrapeGoogleSearch } from '../../lib/proxy.js'
import { callOpenRouter } from '../../lib/openrouter.js'
import { SubTaskError } from '../../lib/errors.js'

export interface CACEstimateResult {
  channels: Array<{
    name: string
    cacRange: string
    conversionRate: string
    timeToConvert: string
    pros: string[]
    cons: string[]
  }>
  recommendedMix: string
  insights: string[]
}

export async function runCACEstimate(
  sessionId: string,
  productIdea: string,
  budget?: number,
  channels?: string[]
): Promise<CACEstimateResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 2600 + Math.random() * 1500))
    return {
      channels: [
        {
          name: 'Google Ads (Search + Shopping)',
          cacRange: '₹180 - ₹350',
          conversionRate: '2.5% - 4.0%',
          timeToConvert: '1-3 days',
          pros: ['High purchase intent traffic', 'Precise keyword targeting', 'Measurable ROI from day 1'],
          cons: ['Competitive CPCs in popular categories', 'Requires ongoing optimization', 'Ad fatigue on generic terms']
        },
        {
          name: 'Meta Ads (Facebook + Instagram)',
          cacRange: '₹120 - ₹280',
          conversionRate: '1.8% - 3.2%',
          timeToConvert: '3-7 days',
          pros: ['Excellent visual targeting for D2C', 'Lookalike audiences scale well', 'Lower CPC than Google for awareness'],
          cons: ['iOS privacy changes reduce targeting', 'Creative fatigue every 2-3 weeks', 'Attribution increasingly unreliable']
        },
        {
          name: 'Influencer Marketing',
          cacRange: '₹80 - ₹200',
          conversionRate: '3.0% - 6.0%',
          timeToConvert: '1-2 weeks',
          pros: ['Highest trust signal for new brands', 'Content can be repurposed as ads', 'Strong in Tier-2/3 cities'],
          cons: ['Results vary wildly by creator', 'Harder to scale predictably', 'Requires relationship management']
        },
        {
          name: 'Organic (SEO + Content)',
          cacRange: '₹30 - ₹80',
          conversionRate: '4.0% - 8.0%',
          timeToConvert: '3-6 months',
          pros: ['Lowest long-term CAC', 'Compounds over time', 'Builds brand authority'],
          cons: ['Slow to show results', 'Requires consistent content investment', 'Algorithm changes can reset progress']
        }
      ],
      recommendedMix: 'Month 1-3: 50% Meta Ads + 30% Influencer + 20% Google Ads. Month 4-6: Shift 20% budget to SEO/Content as organic grows. Target blended CAC of ₹150-200.',
      insights: [
        `With ${budget ? `₹${budget.toLocaleString('en-IN')}` : 'a moderate'} budget, expect 200-400 customers in first 3 months`,
        'Influencer marketing delivers best ROI for new D2C brands in India',
        'Blended CAC should target ₹150-200 for sustainable unit economics',
        'Retargeting existing visitors reduces CAC by 40-60% vs cold audiences'
      ]
    }
  }

  try {
    // Search for CAC benchmarks in India
    const queries = [
      `customer acquisition cost ecommerce India 2024`,
      `google ads CPC ${productIdea} India`,
      `facebook ads CPM India D2C`,
      `instagram influencer marketing cost India`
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

    // Use Claude to estimate CAC
    const response = await callOpenRouter([
      {
        role: 'system',
        content: 'You are a digital marketing strategist specializing in D2C brands in India. Provide realistic CAC estimates.'
      },
      {
        role: 'user',
        content: `Product: ${productIdea}
Budget: ${budget ? `₹${budget.toLocaleString('en-IN')}` : 'Not specified'}
Preferred Channels: ${channels?.join(', ') || 'All channels'}

Market Data:
${snippets.join('\n\n')}

Estimate Customer Acquisition Cost (CAC) for:
1. Google Ads (Search + Shopping)
2. Meta Ads (Facebook + Instagram)
3. Influencer Marketing (Instagram/YouTube)
4. Organic (SEO + Content)

For each channel provide:
- CAC range in INR
- Expected conversion rate
- Time to first conversion
- 2-3 pros
- 2-3 cons

Also recommend an optimal marketing mix.

Format as JSON:
{
  "channels": [
    {
      "name": "Google Ads",
      "cacRange": "₹X - ₹Y",
      "conversionRate": "X% - Y%",
      "timeToConvert": "X days/weeks",
      "pros": ["...", "..."],
      "cons": ["...", "..."]
    }
  ],
  "recommendedMix": "Detailed recommendation with % split",
  "insights": ["insight 1", "insight 2"]
}

Be realistic based on Indian D2C benchmarks.`
      }
    ], {
      max_tokens: 2500,
      output_config: { effort: 'high' }
    })

    const content = response.choices[0]?.message.content
    if (!content) throw new Error('No response from Claude')

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Failed to parse CAC estimate data')

    const result = JSON.parse(jsonMatch[0])

    return {
      channels: result.channels || [],
      recommendedMix: result.recommendedMix || '',
      insights: result.insights || []
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'CAC estimation failed',
      'CAC_ESTIMATE',
      sessionId
    )
  }
}
