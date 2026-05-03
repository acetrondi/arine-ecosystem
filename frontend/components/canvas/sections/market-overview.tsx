interface MarketOverviewProps {
  tam: string
  sam: string
  cagr: string
  indiaMarketSize: string
}

export function MarketOverview({ tam, sam, cagr, indiaMarketSize }: MarketOverviewProps) {
  return (
    <div className="rounded-lg border border-border bg-background p-6">
      <h3 className="text-lg font-semibold mb-4">Market Overview</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-xs text-muted-foreground mb-1">Total Addressable Market</div>
          <div className="text-2xl font-bold">{tam}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Serviceable Addressable Market</div>
          <div className="text-2xl font-bold">{sam}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Growth Rate (CAGR)</div>
          <div className="text-2xl font-bold">{cagr}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">India Market Size</div>
          <div className="text-2xl font-bold">{indiaMarketSize}</div>
        </div>
      </div>
    </div>
  )
}
