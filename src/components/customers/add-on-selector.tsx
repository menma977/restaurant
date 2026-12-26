import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { MinusIcon, PlusIcon } from "lucide-react"

export interface AddOnOption {
  id: number
  name: string
}

interface AddOnSelectorProps {
  options?: AddOnOption[]
  title?: string
}

const defaultOptions: AddOnOption[] = [
  { id: 1, name: "Nasi" },
  { id: 2, name: "Lontong" },
  { id: 3, name: "Kerupuk" },
  { id: 4, name: "Sambal" },
  { id: 5, name: "Tempe" },
  { id: 6, name: "Tahu" },
  { id: 7, name: "Es teh" },
  { id: 8, name: "teh Hangat" },
]

export function AddOnSelector({ options = defaultOptions, title = "Tambahan" }: AddOnSelectorProps) {
  const idPrefix = useId()
  const [quantities, setQuantities] = useState<Record<number, number>>({})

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
                onChange={(event) => setQuantities((current) => ({ ...current, [option.id]: event.target.checked ? Math.max(current[option.id] ?? 0, 1) : 0 }))}
              />
              <span className="truncate">{option.name}</span>
            </label>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={`Kurangi ${option.name}`}
                disabled={quantity === 0}
                onClick={() => setQuantities((current) => ({ ...current, [option.id]: Math.max((current[option.id] ?? 0) - 1, 0) }))}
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
                onClick={() => setQuantities((current) => ({ ...current, [option.id]: (current[option.id] ?? 0) + 1 }))}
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
