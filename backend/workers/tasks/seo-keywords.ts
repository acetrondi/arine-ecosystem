/**
 * SEO_KEYWORDS sub-task
 * Uses Apify Google Search scraper to find related keywords
 */

import { scrapeKeywords, scrapeGoogleSearch } from '../../lib/proxy.js'
import { callOpenRouter } from '../../lib/openrouter.js'
import { SubTaskError } from '../../lib/errors.js'

export interface SEOKeywordResult {
  keywords: Array<{
    keyword: string
    volume: string // Estimated search volume
    difficulty: string // SEO difficulty (Easy/Medium/Hard)
    intent: string // Search intent (Informational/Commercial/Transactional)
  }>
  insights: string[]
}

export async function runSEOKeywords(
  sessionId: string,
  productIdea: string,
  category?: string
): Promise<SEOKeywordResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 2500 + Math.random() * 1500))
    const base = productIdea.toLowerCase()
    return {
      keywords: [
        { keyword: `buy ${base} online india`, volume: 'High (10K+)', difficulty: 'Hard', intent: 'Transactional' },
        { keyword: `best ${base} india`, volume: 'High (10K+)', difficulty: 'Medium', intent: 'Commercial' },
        { keyword: `${base} price`, volume: 'Medium (1K-10K)', difficulty: 'Medium', intent: 'Commercial' },
        { keyword: `organic ${base} online`, volume: 'Medium (1K-10K)', difficulty: 'Easy', intent: 'Transactional' },
        { keyword: `${base} benefits`, volume: 'High (10K+)', difficulty: 'Easy', intent: 'Informational' },
        { keyword: `${base} vs competitors`, volume: 'Low (<1K)', difficulty: 'Easy', intent: 'Commercial' },
        { keyword: `premium ${base} d2c`, volume: 'Low (<1K)', difficulty: 'Easy', intent: 'Transactional' },
        { keyword: `${base} review india`, volume: 'Medium (1K-10K)', difficulty: 'Medium', intent: 'Informational' },
        { keyword: `${base} subscription box`, volume: 'Low (<1K)', difficulty: 'Easy', intent: 'Transactional' },
        { keyword: `${base} wholesale india`, volume: 'Medium (1K-10K)', difficulty: 'Hard', intent: 'Commercial' }
      ],
      insights: [
        '10 high-value keywords identified',
        '3 keywords have high search volume (>10K/month)',
        '4 keywords show strong buying intent',
        'Long-tail keywords like "organic" and "subscription" have low competition',
        'Focus on long-tail keywords for easier ranking'
      ]
    }
  }

  try {
    // Get Google autocomplete suggestions and related searches
    const [keywordData, relatedSearches] = await Promise.all([
      scrapeKeywords(productIdea).catch(() => []),
      scrapeGoogleSearch(`${productIdea} buy online India`, 5).catch(() => [])
    ])

    // Extract related search terms
    const relatedTerms = new Set<string>()

    // Add base term
    relatedTerms.add(productIdea.toLowerCase())

    // Extract from search results
    relatedSearches.forEach((result: any) => {
      if (result.title) {
        const words = result.title.toLowerCase().split(/\s+/)
        words.forEach((word: string) => {
          if (word.length > 3 && !['with', 'from', 'best', 'buy'].includes(word)) {
            relatedTerms.add(word)
          }
        })
      }
    })

    const terms = Array.from(relatedTerms).slice(0, 20)

    // Use Claude to analyze and score keywords
    const response = await callOpenRouter([
      {
        role: 'system',
        content: 'You are an SEO specialist for Indian ecommerce. Analyze keywords for search intent and difficulty.'
      },
      {
        role: 'user',
        content: `Product: ${productIdea}
Category: ${category || 'Not specified'}

Related search terms found:
${terms.join(', ')}

Select the top 10 most valuable keywords for this product and provide:
1. Estimated monthly search volume in India (High/Medium/Low)
2. SEO difficulty (Easy/Medium/Hard)
3. Search intent (Informational/Commercial/Transactional)

Format as JSON array:
[
  {
    "keyword": "...",
    "volume": "High (10K+) / Medium (1K-10K) / Low (<1K)",
    "difficulty": "Easy/Medium/Hard",
    "intent": "Informational/Commercial/Transactional"
  }
]

Focus on commercial and transactional keywords with realistic volume.`
      }
    ], {
      max_tokens: 2000,
      output_config: { effort: 'high' }
    })

    const content = response.choices[0]?.message.content
    if (!content) throw new Error('No response from Claude')

    // Extract JSON array from response
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('Failed to parse keyword data')

    const keywords = JSON.parse(jsonMatch[0])

    // Generate insights
    const highVolumeCount = keywords.filter((k: any) => k.volume.includes('High')).length
    const transactionalCount = keywords.filter((k: any) => k.intent === 'Transactional').length

    const insights = [
      `${keywords.length} high-value keywords identified`,
      highVolumeCount > 0 ? `${highVolumeCount} keywords have high search volume (>10K/month)` : null,
      transactionalCount > 0 ? `${transactionalCount} keywords show strong buying intent` : null,
      'Focus on long-tail keywords for easier ranking'
    ].filter(Boolean) as string[]

    return {
      keywords: keywords.slice(0, 10),
      insights
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'SEO keyword analysis failed',
      'SEO_KEYWORDS',
      sessionId
    )
  }
}
