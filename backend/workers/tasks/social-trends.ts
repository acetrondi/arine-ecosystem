/**
 * SOCIAL_TRENDS sub-task
 * Scrapes Instagram, YouTube, and Reddit for trending content
 */

import { scrapeInstagram, scrapeYouTube, scrapeReddit } from '../../lib/proxy.js'
import { callOpenRouter } from '../../lib/openrouter.js'
import { SubTaskError } from '../../lib/errors.js'

export interface SocialTrendsResult {
  trends: Array<{
    platform: string
    topic: string
    engagement: string
    hashtags?: string[]
  }>
  contentAngles: string[]
  insights: string[]
}

export async function runSocialTrends(
  sessionId: string,
  productIdea: string,
  category?: string
): Promise<SocialTrendsResult> {
  if (process.env.USE_MOCK_DATA === 'true') {
    await new Promise(r => setTimeout(r, 2800 + Math.random() * 2000))
    const hashtag = productIdea.replace(/\s+/g, '').toLowerCase()
    return {
      trends: [
        { platform: 'Instagram', topic: 'Unboxing and first-impression reels', engagement: 'High', hashtags: [`#${hashtag}`, '#d2cindia', '#madeinindia', '#unboxing'] },
        { platform: 'YouTube', topic: 'Honest review and comparison videos', engagement: 'High', hashtags: [`#${hashtag}review`, '#bestproducts'] },
        { platform: 'Instagram', topic: 'Aesthetic flat-lay product photography', engagement: 'Medium', hashtags: ['#productphotography', '#indianbrands'] },
        { platform: 'Reddit', topic: 'r/india threads discussing value-for-money options', engagement: 'Medium', hashtags: [] },
        { platform: 'YouTube', topic: 'Top 10 lists and budget picks', engagement: 'High', hashtags: ['#top10', '#budgetfinds'] }
      ],
      contentAngles: [
        'Behind-the-scenes sourcing story — Indian consumers love origin stories',
        'Side-by-side comparison with market leader at 2x the price',
        'Micro-influencer unboxing with regional language captions (Hindi/Tamil/Bengali)',
        'User-generated content campaign with branded hashtag challenge',
        'Educational content: "How to tell real vs fake" builds trust'
      ],
      insights: [
        'Short-form video (Reels/Shorts) drives 3x more engagement than static posts',
        'Regional language content has 40% higher engagement in Tier-2/3 cities',
        'Micro-influencers (10K-50K followers) deliver better ROI than macro influencers',
        'Reddit r/india is an underused channel — authentic discussions drive organic trust'
      ]
    }
  }

  try {
    // Run social scraping in parallel
    const [instagramData, youtubeData, redditData] = await Promise.allSettled([
      scrapeInstagram(productIdea.replace(/\s+/g, ''), 20),
      scrapeYouTube(productIdea, 10),
      scrapeReddit('india', productIdea, 20)
    ])

    // Extract data from settled promises
    const instagram = instagramData.status === 'fulfilled' ? instagramData.value : []
    const youtube = youtubeData.status === 'fulfilled' ? youtubeData.value : []
    const reddit = redditData.status === 'fulfilled' ? redditData.value : []

    // Collect content samples
    const socialContent = {
      instagram: instagram.slice(0, 10).map((post: any) => ({
        caption: post.caption || post.text || '',
        likes: post.likesCount || 0,
        hashtags: post.hashtags || []
      })),
      youtube: youtube.slice(0, 8).map((video: any) => ({
        title: video.title || '',
        views: video.views || 0,
        description: video.description?.slice(0, 200) || ''
      })),
      reddit: reddit.slice(0, 10).map((post: any) => ({
        title: post.title || '',
        upvotes: post.score || 0,
        text: post.selftext?.slice(0, 200) || ''
      }))
    }

    // Use Claude to analyze trends
    const response = await callOpenRouter([
      {
        role: 'system',
        content: 'You are a social media trend analyst specializing in Indian D2C markets and viral content strategies.'
      },
      {
        role: 'user',
        content: `Product: ${productIdea}
Category: ${category || 'Not specified'}

Social Media Data:

INSTAGRAM (${socialContent.instagram.length} posts):
${socialContent.instagram.map(p => `${p.likes} likes | ${p.hashtags.join(' ')} | ${p.caption.slice(0, 100)}`).join('\n')}

YOUTUBE (${socialContent.youtube.length} videos):
${socialContent.youtube.map(v => `${v.views} views | ${v.title}`).join('\n')}

REDDIT (${socialContent.reddit.length} posts):
${socialContent.reddit.map(r => `${r.upvotes} upvotes | ${r.title}`).join('\n')}

Analyze these social signals and provide:
1. Top 3-5 trending topics/themes
2. 5 content angles for marketing this product
3. Key insights about audience behavior

Format as JSON:
{
  "trends": [
    {
      "platform": "Instagram/YouTube/Reddit",
      "topic": "Trending theme",
      "engagement": "High/Medium/Low",
      "hashtags": ["#tag1", "#tag2"]
    }
  ],
  "contentAngles": [
    "Content angle 1: Why it works",
    "Content angle 2: Why it works"
  ],
  "insights": ["insight 1", "insight 2"]
}

Focus on actionable marketing insights.`
      }
    ], {
      max_tokens: 2000,
      output_config: { effort: 'high' }
    })

    const content = response.choices[0]?.message.content
    if (!content) throw new Error('No response from Claude')

    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('Failed to parse social trends data')

    const result = JSON.parse(jsonMatch[0])

    return {
      trends: result.trends || [],
      contentAngles: result.contentAngles || [],
      insights: result.insights || []
    }
  } catch (error) {
    throw new SubTaskError(
      error instanceof Error ? error.message : 'Social trends analysis failed',
      'SOCIAL_TRENDS',
      sessionId
    )
  }
}
