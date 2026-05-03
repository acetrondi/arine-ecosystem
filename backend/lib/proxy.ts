/**
 * Proxy functions for external APIs
 * All using Apify as requested by user
 */

const APIFY_API_TOKEN = process.env.APIFY_API_TOKEN!

export interface ApifyRunInput {
  [key: string]: any
}

export interface ApifyDatasetItem {
  [key: string]: any
}

/**
 * Run an Apify actor and get results
 */
export async function runApifyActor<T = ApifyDatasetItem>(
  actorId: string,
  input: ApifyRunInput,
  timeoutSecs = 90
): Promise<T[]> {
  // Start actor run
  const runResponse = await fetch(
    `https://api.apify.com/v2/acts/${actorId}/runs?token=${APIFY_API_TOKEN}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    }
  )

  if (!runResponse.ok) {
    throw new Error(`Apify actor start failed: ${runResponse.statusText}`)
  }

  const runData = await runResponse.json()
  const runId = runData.data.id

  // Poll for completion
  const startTime = Date.now()
  while (true) {
    const statusResponse = await fetch(
      `https://api.apify.com/v2/actor-runs/${runId}?token=${APIFY_API_TOKEN}`
    )
    const statusData = await statusResponse.json()
    const status = statusData.data.status

    if (status === 'SUCCEEDED') {
      // Get dataset
      const datasetId = statusData.data.defaultDatasetId
      const datasetResponse = await fetch(
        `https://api.apify.com/v2/datasets/${datasetId}/items?token=${APIFY_API_TOKEN}`
      )
      return datasetResponse.json()
    }

    if (status === 'FAILED' || status === 'ABORTED' || status === 'TIMED-OUT') {
      throw new Error(`Apify actor run ${status.toLowerCase()}`)
    }

    // Check timeout
    if (Date.now() - startTime > timeoutSecs * 1000) {
      throw new Error(`Apify actor run timed out after ${timeoutSecs}s`)
    }

    // Wait 2 seconds before next poll
    await new Promise(resolve => setTimeout(resolve, 2000))
  }
}

/**
 * Amazon product scraper via Apify
 * Actor: junglee/amazon-crawler
 */
export async function scrapeAmazonProducts(keywords: string[], maxItems = 10) {
  return runApifyActor('junglee/amazon-crawler', {
    search: keywords.join(' '),
    maxItems,
    country: 'IN' // India marketplace
  })
}

/**
 * Amazon review scraper via Apify
 * Actor: junglee/amazon-reviews
 */
export async function scrapeAmazonReviews(asin: string, maxReviews = 50) {
  return runApifyActor('junglee/amazon-reviews', {
    asin,
    maxReviews,
    country: 'IN'
  })
}

/**
 * Instagram scraper via Apify
 * Actor: apify/instagram-scraper
 */
export async function scrapeInstagram(hashtag: string, maxPosts = 20) {
  return runApifyActor('apify/instagram-scraper', {
    hashtags: [hashtag],
    resultsLimit: maxPosts
  })
}

/**
 * YouTube scraper via Apify
 * Actor: apify/youtube-scraper
 */
export async function scrapeYouTube(searchQuery: string, maxVideos = 10) {
  return runApifyActor('bernardo/youtube-scraper', {
    searchKeywords: searchQuery,
    maxResults: maxVideos
  })
}

/**
 * Reddit scraper via Apify
 * Actor: apify/reddit-scraper
 */
export async function scrapeReddit(subreddit: string, query: string, maxPosts = 20) {
  return runApifyActor('trudax/reddit-scraper', {
    searchComments: false,
    searchPosts: true,
    searches: [`${subreddit} ${query}`],
    maxItems: maxPosts
  })
}

/**
 * Google Search via Apify (for market size research)
 * Actor: apify/google-search-scraper
 */
export async function scrapeGoogleSearch(query: string, maxResults = 10) {
  return runApifyActor('apify/google-search-scraper', {
    queries: [query],
    maxPagesPerQuery: 1,
    resultsPerPage: maxResults,
    countryCode: 'in',
    languageCode: 'en'
  })
}

/**
 * SEO keyword research via Apify
 * Actor: apify/google-search-scraper with autocomplete
 */
export async function scrapeKeywords(baseTerm: string) {
  return runApifyActor('apify/google-search-scraper', {
    queries: [baseTerm],
    includeUnfilteredResults: true,
    maxPagesPerQuery: 1,
    countryCode: 'in'
  })
}

/**
 * Supplier search (India-specific via Google)
 * We'll use Google scraper to find supplier directories
 */
export async function scrapeSuppliers(productKeyword: string) {
  const query = `${productKeyword} suppliers manufacturers india wholesale`
  return scrapeGoogleSearch(query, 15)
}
