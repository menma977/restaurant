import { useId } from "react"
import { Button } from "@/components/ui/button"
import { MinusIcon, PlusIcon } from "lucide-react"
import type { MenuAddOn } from "@/entities/customers/add-ons"
import { formatCurrency } from "@/entities/customers/cart"

interface AddOnSelectorProps {
  options: MenuAddOn[]
  quantities: Record<number, number>
  onQuantityChange: (addOnId: number, quantity: number) => void
  title?: string
}

export function AddOnSelector({ options, quantities, onQuantityChange, title = "Tambahan" }: AddOnSelectorProps) {
  const idPrefix = useId()

  return (
    <>
      <h3 className="col-span-full font-heading text-sm font-medium">{title}</h3>
      {options.map((option) => {
        const quantity = quantities[option.id] ?? 0
        const checkboxId = `${idPrefix}-${option.id}`

        return (
          <div key={option.id} className="flex min-w-0 items-center justify-between gap-3 rounded-lg border p-3">
            <label htmlFor={checkboxId} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
              <input
                id={checkboxId}
                type="checkbox"
                className="size-4 shrink-0 accent-primary"
                checked={quantity > 0}
                onChange={(event) => onQuantityChange(option.id, event.target.checked ? Math.max(quantity, 1) : 0)}
              />
              <span className="min-w-0 truncate">
                <span className="block">{option.name}</span>
                <span className="block text-xs text-muted-foreground">{formatCurrency(option.price)}</span>
              </span>
            </label>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={`Kurangi ${option.name}`}
                disabled={quantity === 0}
                onClick={() => onQuantityChange(option.id, Math.max(quantity - 1, 0))}
              >
                <MinusIcon />
              </Button>
              <span className="min-w-6 text-center tabular-nums" aria-live="polite">
                {quantity}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={`Tambah ${option.name}`}
                onClick={() => onQuantityChange(option.id, quantity + 1)}
              >
                <PlusIcon />
              </Button>
            </div>
          </div>
        )
      })}
    </>
  )
}
