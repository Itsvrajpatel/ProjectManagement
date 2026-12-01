import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'

interface Option<T extends string> {
  value: T
  label: string
}

interface InlineSelectProps<T extends string> {
  /** Accessible name, e.g. "Sort projects" */
  label: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
  className?: string
}

/**
 * A dropdown whose list opens IN the page flow instead of floating over it,
 * so everything below it (filter chips, the table) is pushed down while it is
 * open and slides back up when it closes.
 *
 * Keyboard: Enter / Space / Arrow keys open it; Arrow keys, Home and End move;
 * Enter or Space picks; Esc or Tab closes. Clicking elsewhere closes it too.
 */
export default function InlineSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  className = '',
}: InlineSelectProps<T>) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<(HTMLLIElement | null)[]>([])

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value))
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(selectedIndex) // option that has keyboard focus

  // Close when the user presses anywhere outside the control.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // While open, keep real focus on the active option (so arrow keys work).
  useEffect(() => {
    if (open) optionRefs.current[active]?.focus({ preventScroll: true })
  }, [open, active])

  const openList = () => {
    setActive(selectedIndex)
    setOpen(true)
  }

  const close = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  const choose = (index: number) => {
    onChange(options[index].value)
    close(true)
  }

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      openList()
    }
  }

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((i) => Math.min(i + 1, options.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive((i) => Math.max(i - 1, 0))
        break
      case 'Home':
        e.preventDefault()
        setActive(0)
        break
      case 'End':
        e.preventDefault()
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        choose(active)
        break
      case 'Escape':
        e.preventDefault()
        e.stopPropagation() // don't also close an enclosing dialog
        close(true)
        break
      case 'Tab':
        close(false)
        break
    }
  }

  return (
    <div ref={rootRef} className={className}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${options[selectedIndex].label}`}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onTriggerKeyDown}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-line-input bg-surface px-3 py-2 text-left text-sm"
      >
        <span className="truncate">{options[selectedIndex].label}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-ink-muted transition-transform duration-150 motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* 0fr -> 1fr animates the height, so the content below slides down smoothly.
          `inert` keeps the hidden list out of the Tab order and screen readers. */}
      <div
        className={`grid transition-[grid-template-rows] duration-150 motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
        inert={!open}
      >
        <div className="overflow-hidden">
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            onKeyDown={onListKeyDown}
            className="mt-1 rounded-xl border border-line bg-surface p-1"
          >
            {options.map((o, i) => {
              const selected = o.value === value
              return (
                <li
                  key={o.value}
                  ref={(el) => {
                    optionRefs.current[i] = el
                  }}
                  role="option"
                  aria-selected={selected}
                  tabIndex={-1}
                  onClick={() => choose(i)}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-offset-[-2px] ${
                    selected ? 'bg-brand-600/15 font-semibold' : ''
                  }`}
                >
                  <span className="flex-1 truncate">{o.label}</span>
                  {selected && <Check size={14} aria-hidden="true" className="shrink-0 text-accent" />}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
