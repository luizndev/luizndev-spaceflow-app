'use client'

import { Search, X } from 'lucide-react'
import {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { cn } from '@/lib/utils'

const ICON_BUTTON =
  'absolute inset-y-0 flex w-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50'

const keepFieldFocused = (event: MouseEvent) => event.preventDefault()

interface ExpandableSearchProps {
  label: string
  placeholder?: string
  value: string
  onChange: (value: string) => void
  className?: string
}

export function ExpandableSearch({
  label,
  placeholder,
  value,
  onChange,
  className,
}: ExpandableSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [hasFocus, setHasFocus] = useState(false)
  const isExpanded = hasFocus || value !== ''

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k')
        return
      event.preventDefault()
      inputRef.current?.focus()
    }

    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [])

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    onChange('')
    inputRef.current?.blur()
  }

  return (
    <div
      role="search"
      className={cn(
        'relative h-11 max-w-full overflow-hidden rounded-full border transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none',
        isExpanded
          ? 'w-80 border-input bg-background focus-within:border-ring'
          : 'w-11 bg-muted hover:bg-accent',
        className,
      )}
    >
      <input
        ref={inputRef}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        tabIndex={isExpanded ? 0 : -1}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setHasFocus(true)}
        onBlur={() => setHasFocus(false)}
        onKeyDown={handleKeyDown}
        className={cn(
          'size-full bg-transparent pl-11 text-sm outline-none transition-opacity placeholder:text-muted-foreground',
          value ? 'pr-11' : 'pr-18',
          !isExpanded && 'opacity-0',
        )}
      />
      <button
        type="button"
        aria-label="Abrir busca"
        tabIndex={isExpanded ? -1 : 0}
        onMouseDown={keepFieldFocused}
        onClick={() => inputRef.current?.focus()}
        className={cn(ICON_BUTTON, 'left-0')}
      >
        <Search className="size-4" />
      </button>
      {value && (
        <button
          type="button"
          aria-label="Limpar busca"
          onMouseDown={keepFieldFocused}
          onClick={() => onChange('')}
          className={cn(ICON_BUTTON, 'right-0')}
        >
          <X className="size-4" />
        </button>
      )}
      {isExpanded && !value && (
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md bg-muted px-1.5 py-0.5 font-sans text-[0.6875rem] font-medium text-muted-foreground">
          Ctrl K
        </kbd>
      )}
    </div>
  )
}
