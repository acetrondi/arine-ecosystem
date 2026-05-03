import type { CanvasData } from '@/types/canvas.types'

export const mockCanvasData: CanvasData = {
  demandScore: {
    label: 'Demand Score',
    score: 78,
    trend: [40, 55, 48, 62, 70, 68, 78],
    descriptor: 'High Demand',
  },
  competitionScore: {
    label: 'Competition',
    score: 65,
    trend: [70, 65, 68, 60, 64, 62, 65],
    descriptor: 'Moderate to High',
  },
  gapOpportunity: {
    label: 'Gap Opportunity',
    score: 72,
    trend: [50, 55, 60, 65, 68, 70, 72],
    descriptor: 'High Opportunity',
  },
  executionScore: {
    label: 'Execution',
    score: 45,
    trend: [35, 40, 42, 50, 48, 46, 45],
    descriptor: 'Moderate',
  },
  finalVerdict: {
    verdict: 'GO',
    reasoning: 'Strong potential with the right positioning.',
    keyTakeaways: [
      'Demand <b>+38% YoY</b> in saffron · gift-led peaks Oct–Nov',
      'Top 3 brands all priced ₹499–899 / 1g',
      'Gap: <b>single-origin Pampore</b> with lab cert',
      'Social buzz around clean & natural skincare crossover',
      'Premium D2C buyer · IG-driven · Tier-1 cities',
    ],
  },
  marketOverview: {
    tam: '$2.1B',
    sam: '$420M',
    cagr: '12.3%',
    indiaMarketSize: '₹1,800 Cr',
  },
  competitors: [
    {
      name: 'Kashmir Box',
      platform: 'Amazon',
      price: 2499,
      rating: 4.3,
      reviews: 1247,
      url: 'https://amazon.in/kashmir-box',
    },
    {
      name: 'Saffron Cottage',
      platform: 'Own Site',
      price: 3299,
      rating: 4.6,
      reviews: 892,
    },
    {
      name: 'Pure Zaffran',
      platform: 'Flipkart',
      price: 1899,
      rating: 4.1,
      reviews: 2103,
    },
    {
      name: 'Royal Spice Co.',
      platform: 'Amazon',
      price: 2799,
      rating: 4.4,
      reviews: 1567,
    },
  ],
  keywords: [
    {
      keyword: 'saffron gift box',
      volume: 8900,
      cpc: 24.5,
      difficulty: 42,
    },
    {
      keyword: 'premium saffron online',
      volume: 12400,
      cpc: 31.2,
      difficulty: 58,
    },
    {
      keyword: 'kashmiri saffron gift',
      volume: 6700,
      cpc: 28.7,
      difficulty: 38,
    },
    {
      keyword: 'corporate saffron gifts',
      volume: 3200,
      cpc: 42.3,
      difficulty: 29,
    },
  ],
  complaints: [
    {
      text: 'Packaging looks cheap for the price point, not suitable for gifting',
      source: 'Amazon Reviews',
      frequency: 47,
    },
    {
      text: 'Authenticity concerns - no lab certificate or quality guarantee',
      source: 'Reddit',
      frequency: 32,
    },
    {
      text: 'Takes too long to deliver, not reliable for festival gifting',
      source: 'Google Reviews',
      frequency: 28,
    },
  ],
  suppliers: [
    {
      name: 'Kashmir Valley Exports',
      location: 'Srinagar, J&K',
      moq: 50,
      priceRange: '₹800-1200/gram',
      contact: '+91-9419-XXX-XXX',
    },
    {
      name: 'Pampore Saffron Trading',
      location: 'Pampore, J&K',
      moq: 100,
      priceRange: '₹750-1000/gram',
    },
    {
      name: 'Himalayan Spice Co.',
      location: 'Delhi (sourced from Kashmir)',
      moq: 25,
      priceRange: '₹900-1400/gram',
      contact: 'info@himalayanspice.in',
    },
  ],
  productIdeas: [
    {
      title: 'Premium Luxury Box (5g)',
      description: 'Handcrafted wooden box with lab certificate, recipe booklet, and silver spoon',
      estimatedPrice: 3499,
      differentiator: 'Luxury packaging + authenticity guarantee',
    },
    {
      title: 'Corporate Gift Set (10g)',
      description: 'Elegant black box with custom branding option, includes 2 saffron packets',
      estimatedPrice: 5999,
      differentiator: 'Corporate customization + bulk discounts',
    },
  ],
}
