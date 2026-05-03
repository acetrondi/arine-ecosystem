export interface MetricCard {
  label: string
  score: number
  trend?: number[]
  descriptor?: string
}

export interface Competitor {
  name: string
  platform: string
  price: number
  rating: number
  reviews: number
  url?: string
}

export interface Keyword {
  keyword: string
  volume: number
  cpc: number
  difficulty: number
}

export interface Complaint {
  text: string
  source: string
  frequency: number
}

export interface Supplier {
  name: string
  location: string
  moq: number
  priceRange: string
  contact?: string
}

export interface ProductIdea {
  title: string
  description: string
  estimatedPrice: number
  differentiator: string
}

export interface CanvasData {
  demandScore: MetricCard
  competitionScore: MetricCard
  gapOpportunity: MetricCard
  executionScore: MetricCard
  finalVerdict: {
    verdict: 'GO' | 'WAIT' | 'NO'
    reasoning: string
    keyTakeaways: string[]
  }
  marketOverview?: {
    tam: string
    sam: string
    cagr: string
    indiaMarketSize: string
  }
  searchInterest?: number[]
  competitors?: Competitor[]
  keywords?: Keyword[]
  complaints?: Complaint[]
  suppliers?: Supplier[]
  productIdeas?: ProductIdea[]
}

export enum SubTaskType {
  MARKET_SIZE = 'MARKET_SIZE',
  COMPETITOR_SCRAPE = 'COMPETITOR_SCRAPE',
  SEO_KEYWORDS = 'SEO_KEYWORDS',
  REVIEW_MINING = 'REVIEW_MINING',
  SOCIAL_TRENDS = 'SOCIAL_TRENDS',
  SUPPLIER_SEARCH = 'SUPPLIER_SEARCH',
  CAC_ESTIMATE = 'CAC_ESTIMATE',
  SCORING = 'SCORING'
}

export enum SubTaskStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface SubTaskResult {
  taskType: SubTaskType
  status: SubTaskStatus
  result?: unknown
  error?: string
}
