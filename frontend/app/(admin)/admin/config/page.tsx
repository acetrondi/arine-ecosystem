'use client'

import { useState } from 'react'

interface ConfigItem {
  key: string
  label: string
  value: string
  type: 'text' | 'select' | 'number'
  options?: string[]
  description: string
}

const CONFIGS: ConfigItem[] = [
  {
    key: 'llm_model',
    label: 'LLM Model',
    value: 'anthropic/claude-sonnet-4-5-20250929',
    type: 'select',
    options: [
      'anthropic/claude-sonnet-4-5-20250929',
      'anthropic/claude-haiku-4-5-20251001',
      'openai/gpt-4o',
      'openai/gpt-4o-mini',
      'google/gemini-2.0-flash',
    ],
    description: 'Primary model for research analysis via OpenRouter',
  },
  {
    key: 'scoring_model',
    label: 'Scoring Model',
    value: 'anthropic/claude-sonnet-4-5-20250929',
    type: 'select',
    options: [
      'anthropic/claude-sonnet-4-5-20250929',
      'anthropic/claude-haiku-4-5-20251001',
      'openai/gpt-4o',
    ],
    description: 'Model used for final scoring & verdict',
  },
  {
    key: 'worker_concurrency',
    label: 'Worker Concurrency',
    value: '3',
    type: 'number',
    description: 'Max parallel BullMQ workers on VPS',
  },
  {
    key: 'max_retries',
    label: 'Sub-task Max Retries',
    value: '3',
    type: 'number',
    description: 'Retry count per sub-task before marking FAILED',
  },
  {
    key: 'apify_actor_market',
    label: 'Apify Actor — Market Data',
    value: 'apify/web-scraper',
    type: 'text',
    description: 'Apify actor ID for marketplace scraping',
  },
  {
    key: 'apify_actor_reviews',
    label: 'Apify Actor — Reviews',
    value: 'junglee/amazon-reviews-scraper',
    type: 'text',
    description: 'Apify actor ID for review mining',
  },
  {
    key: 'sse_timeout',
    label: 'SSE Connection Timeout',
    value: '300',
    type: 'number',
    description: 'Seconds before auto-closing SSE connection',
  },
]

export default function AdminConfigPage() {
  const [configs, setConfigs] = useState(CONFIGS)
  const [saved, setSaved] = useState(false)

  const updateConfig = (key: string, newValue: string) => {
    setConfigs((prev) =>
      prev.map((c) => (c.key === key ? { ...c, value: newValue } : c))
    )
    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[26px] font-normal italic mb-1">Config</h1>
          <p className="text-[13px] text-muted-foreground font-mono">AdminConfig table · model IDs, worker settings, API actors</p>
        </div>
        <button
          onClick={handleSave}
          className="px-4 py-2 text-[13px] font-medium rounded-md bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
        >
          {saved ? '✓ Saved' : 'Save Changes'}
        </button>
      </div>

      <div className="rounded-[10px] border border-border bg-card divide-y divide-border">
        {configs.map((config) => (
          <div key={config.key} className="px-5 py-4 flex items-start gap-8">
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-medium mb-0.5">{config.label}</div>
              <div className="text-[11px] text-muted-foreground">{config.description}</div>
              <div className="text-[10px] text-muted-foreground font-mono mt-1">{config.key}</div>
            </div>
            <div className="w-80 flex-shrink-0">
              {config.type === 'select' ? (
                <select
                  value={config.value}
                  onChange={(e) => updateConfig(config.key, e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-[13px] bg-card font-mono focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  {config.options?.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={config.type}
                  value={config.value}
                  onChange={(e) => updateConfig(config.key, e.target.value)}
                  className="w-full border border-border rounded-md px-3 py-2 text-[13px] bg-card font-mono focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* API Keys status */}
      <div>
        <h2 className="text-[16px] font-medium mb-4">API Keys Status</h2>
        <div className="grid grid-cols-2 gap-4">
          <ApiKeyCard name="OpenRouter" envVar="OPENROUTER_API_KEY" status="active" />
          <ApiKeyCard name="Apify" envVar="APIFY_API_TOKEN" status="active" />
          <ApiKeyCard name="DataForSEO" envVar="DATAFORSEO_LOGIN" status="active" />
          <ApiKeyCard name="SerpAPI" envVar="SERPAPI_KEY" status="active" />
          <ApiKeyCard name="IndiaMART" envVar="INDIAMART_API_KEY" status="missing" />
          <ApiKeyCard name="Supabase" envVar="SUPABASE_SERVICE_ROLE_KEY" status="active" />
        </div>
      </div>
    </div>
  )
}

function ApiKeyCard({ name, envVar, status }: { name: string; envVar: string; status: 'active' | 'missing' | 'expired' }) {
  return (
    <div className="rounded-[10px] border border-border bg-card px-5 py-4 flex items-center justify-between">
      <div>
        <div className="text-[13px] font-medium">{name}</div>
        <div className="text-[10px] text-muted-foreground font-mono">{envVar}</div>
      </div>
      <span
        className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded"
        style={{
          background: status === 'active' ? 'color-mix(in oklch, oklch(0.62 0.10 145) 15%, white)' : 'color-mix(in oklch, oklch(0.58 0.16 25) 15%, white)',
          color: status === 'active' ? 'oklch(0.62 0.10 145)' : 'oklch(0.58 0.16 25)',
        }}
      >
        {status}
      </span>
    </div>
  )
}
