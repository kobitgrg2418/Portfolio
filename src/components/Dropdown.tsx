'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import styles from './Dropdown.module.css'

export default function Dropdown({ options, value, onChange, label, id, name, compact = false }: {
  options: { value: string; label: string }[]; value: string; onChange: (value: string) => void
  label: string; id?: string; name?: string; compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menuId = useId()
  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])
  return <div ref={root} className={styles.root} data-compact={compact} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false)
  }} onKeyDown={event => {
    if (event.key === 'Escape') { setOpen(false); trigger.current?.focus() }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) { setOpen(true); return }
      const buttons = Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement)
      buttons[(current + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus()
    }
  }}>
    {name && <input type="hidden" name={name} value={value} />}
    <button ref={trigger} id={id} type="button" className={styles.trigger} aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
      <span>{options.find(option => option.value === value)?.label ?? label}</span><ChevronDown size={15} aria-hidden="true" />
    </button>
    {open && <div id={menuId} role="menu" aria-label={label} className={styles.menu}>
      {options.map(option => <button type="button" role="menuitemradio" aria-checked={value === option.value} key={option.value} className={styles.option} onClick={() => {
        onChange(option.value); setOpen(false); trigger.current?.focus()
      }}><span>{option.label}</span>{value === option.value && <Check size={15} aria-hidden="true" />}</button>)}
    </div>}
  </div>
}
