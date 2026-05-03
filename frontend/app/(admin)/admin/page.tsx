export default function AdminOverviewPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[26px] font-normal italic mb-1">Dashboard</h1>
        <p className="text-[13px] text-muted-foreground font-mono">Platform overview - last 30 days</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Total Users" value="127" change="+12 this week" />
        <StatCard label="Active Sessions" value="34" change="8 running now" />
        <StatCard label="Research Complete" value="289" change="+47 this month" />
        <StatCard label="API Calls" value="12.4k" change="Rs 2,340 spent" />
      </div>

      <div className="rounded-[10px] border border-border bg-card">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[16px] font-medium">Recent Activity</h2>
          <span className="text-[11px] text-muted-foreground font-mono">LAST 24 HOURS</span>
        </div>
        <div className="divide-y divide-border">
          <ActivityRow user="Aarav K." action="Completed research" target="Dry fruits - Jaipur" time="2 min ago" />
          <ActivityRow user="Priya S." action="Started research" target="Organic skincare competitors" time="15 min ago" />
          <ActivityRow user="Rahul M." action="Signed up" target="" time="1 hour ago" />
          <ActivityRow user="Deepa T." action="Exported PDF" target="Pet products validation" time="2 hours ago" />
          <ActivityRow user="Vikram J." action="Completed research" target="Handmade jewellery margin" time="3 hours ago" />
          <ActivityRow user="Neha R." action="Started research" target="FSSAI requirements - pickles" time="5 hours ago" />
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, change }: { label: string; value: string; change: string }) {
  return (
    <div className="rounded-[10px] border border-border bg-card p-5">
      <div className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider mb-2">{label}</div>
      <div className="font-['Fraunces'] text-[32px] font-medium leading-none mb-2" style={{ letterSpacing: '-0.02em' }}>
        {value}
      </div>
      <div className="text-[12px] text-muted-foreground">{change}</div>
    </div>
  )
}

function ActivityRow({ user, action, target, time }: { user: string; action: string; target: string; time: string }) {
  return (
    <div className="px-5 py-3.5 flex items-center gap-4">
      <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-[11px] font-semibold text-secondary-foreground font-['Fraunces'] italic flex-shrink-0">
        {user[0]}
      </div>
      <div className="flex-1 min-w-0">
        <span className="text-[13px]">
          <b className="font-medium">{user}</b>{' '}
          <span className="text-muted-foreground">{action}</span>
          {target && (
            <>{' '}<span className="text-foreground font-medium">{target}</span></>
          )}
        </span>
      </div>
      <span className="text-[11px] text-muted-foreground font-mono flex-shrink-0">{time}</span>
    </div>
  )
}
