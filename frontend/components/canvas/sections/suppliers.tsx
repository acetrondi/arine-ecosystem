import type { Supplier } from '@/types/canvas.types'

interface SuppliersProps {
  suppliers: Supplier[]
}

export function Suppliers({ suppliers }: SuppliersProps) {
  return (
    <div className="rounded-lg border border-border bg-background p-6">
      <h3 className="text-lg font-semibold mb-4">Supplier Options</h3>
      <div className="space-y-3">
        {suppliers.map((supplier, index) => (
          <div
            key={index}
            className="p-4 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="font-semibold mb-1">{supplier.name}</div>
                <div className="text-sm text-muted-foreground">{supplier.location}</div>
              </div>
              {supplier.contact && (
                <div className="ml-4 text-xs text-muted-foreground">{supplier.contact}</div>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted-foreground">
                MOQ: <span className="font-medium text-foreground">{supplier.moq} units</span>
              </span>
              <span className="text-muted-foreground">
                Price: <span className="font-medium text-foreground">{supplier.priceRange}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
