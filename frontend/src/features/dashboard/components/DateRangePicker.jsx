import { useEffect, useRef, useState } from 'react'

const DAY_MS = 86_400_000
const MAX_RANGE_DISTANCE = 92
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function toISODate(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 10)
}

function dateTimestamp(value) {
  return Date.parse(`${value}T00:00:00Z`)
}

function todayISODate() {
  const today = new Date()
  return toISODate(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()))
}

function monthStart(value) {
  return `${value.slice(0, 7)}-01`
}

function addDays(value, amount) {
  return toISODate(dateTimestamp(value) + amount * DAY_MS)
}

function addMonths(value, amount) {
  const current = new Date(dateTimestamp(value))
  const target = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + amount, 1))
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(current.getUTCDate(), lastDay))
  return toISODate(target.getTime())
}

function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return ''
  return new Date(dateTimestamp(value)).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })
}

function dayDistance(from, to) {
  return Math.floor((dateTimestamp(to) - dateTimestamp(from)) / DAY_MS)
}

function findEnabledDate(start, step, isDisabled, limit = 400) {
  let candidate = start
  for (let index = 0; index < limit; index += 1) {
    if (!isDisabled(candidate)) return candidate
    candidate = addDays(candidate, step)
  }
  return start
}

export default function DateRangePicker({ since, until, onApply }) {
  const [today] = useState(todayISODate)
  const pickerRef = useRef(null)
  const triggerRef = useRef(null)
  const focusedDayButtonRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [draftFrom, setDraftFrom] = useState(since || '')
  const [draftTo, setDraftTo] = useState(until || '')
  const [month, setMonth] = useState(monthStart(until || since || today))
  const [focusedDate, setFocusedDate] = useState(until || since || today)
  const [hoverDate, setHoverDate] = useState('')

  const isDisabled = (value) => value > today
    || Boolean(draftFrom && !draftTo
      && value >= draftFrom
      && dayDistance(draftFrom, value) > MAX_RANGE_DISTANCE)

  useEffect(() => {
    if (!open) return
    focusedDayButtonRef.current?.focus()
  }, [focusedDate, month, open])

  useEffect(() => {
    if (!open) return undefined

    const closeOnOutsidePointer = (event) => {
      if (!pickerRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const openPicker = () => {
    const nextFrom = since || ''
    const nextTo = until || ''
    const nextFocus = nextFrom || nextTo || today
    setDraftFrom(nextFrom)
    setDraftTo(nextTo)
    setMonth(monthStart(nextFocus))
    setFocusedDate(nextFocus)
    setHoverDate('')
    setOpen(true)
  }

  const closePicker = (restoreFocus = false) => {
    setOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }

  const pickDate = (value) => {
    if (!draftFrom || draftTo || value < draftFrom) {
      setDraftFrom(value)
      setDraftTo('')
    } else {
      setDraftTo(value)
    }
    setFocusedDate(value)
  }

  const moveFocus = (value, direction) => {
    let next = value
    if (isDisabled(next)) {
      next = findEnabledDate(next, direction, isDisabled)
      if (isDisabled(next)) next = findEnabledDate(value, -direction, isDisabled)
    }
    setFocusedDate(next)
    setMonth(monthStart(next))
    setHoverDate(next)
  }

  const handleDayKeyDown = (event, value) => {
    const weekday = (new Date(dateTimestamp(value)).getUTCDay() + 6) % 7
    let next
    let direction

    switch (event.key) {
      case 'ArrowLeft':
        next = addDays(value, -1)
        direction = -1
        break
      case 'ArrowRight':
        next = addDays(value, 1)
        direction = 1
        break
      case 'ArrowUp':
        next = addDays(value, -7)
        direction = -1
        break
      case 'ArrowDown':
        next = addDays(value, 7)
        direction = 1
        break
      case 'Home':
        next = addDays(value, -weekday)
        direction = -1
        break
      case 'End':
        next = addDays(value, 6 - weekday)
        direction = 1
        break
      case 'PageUp':
        next = addMonths(value, event.shiftKey ? -12 : -1)
        direction = -1
        break
      case 'PageDown':
        next = addMonths(value, event.shiftKey ? 12 : 1)
        direction = 1
        break
      default:
        return
    }

    event.preventDefault()
    moveFocus(next, direction)
  }

  const firstOfMonth = dateTimestamp(month)
  const leadingDays = (new Date(firstOfMonth).getUTCDay() + 6) % 7
  const days = Array.from(
    { length: 42 },
    (_, index) => toISODate(firstOfMonth + (index - leadingDays) * DAY_MS),
  )
  const previewEnd = !draftTo && draftFrom && hoverDate > draftFrom
    && !isDisabled(hoverDate)
    ? hoverDate
    : ''
  const rangeEnd = draftTo || previewEnd
  const appliedDays = draftFrom && draftTo ? dayDistance(draftFrom, draftTo) : -1
  const canApply = Boolean(draftFrom && draftTo && appliedDays >= 0
    && appliedDays <= MAX_RANGE_DISTANCE && !isDisabled(draftFrom) && !isDisabled(draftTo))
  const rangeText = draftFrom && draftTo
    ? `${formatDate(draftFrom)} – ${formatDate(draftTo)} · ${appliedDays + 1} days`
    : draftFrom
      ? `${formatDate(draftFrom)} · Select an end date`
      : 'Select a start date'
  const triggerText = since && until
    ? `${formatDate(since)} – ${formatDate(until)}`
    : since
      ? `${formatDate(since)} – Select end date`
      : 'Choose dates'
  const title = new Date(firstOfMonth).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <div className={`dash-date-range-field${open ? ' is-open' : ''}`} ref={pickerRef}>
      <span className="dash-filter-label-text">Date range</span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Date range: ${triggerText}`}
        onClick={open ? () => closePicker() : openPicker}
        className="dash-input dash-date-range-trigger"
      >
        <span className="dash-date-range-value">{triggerText}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none">
          <rect x="3.5" y="5" width="13" height="11.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6.5 3.5v3M13.5 3.5v3M3.5 8.5h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <>
          <div
            className="dash-date-overlay"
            aria-hidden="true"
            onPointerDown={() => closePicker()}
          />
          <div
            className="dash-date-popover"
            role="dialog"
            aria-label="Choose date range"
            onPointerLeave={() => setHoverDate('')}
          >
            <header className="dash-date-header">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => {
                  const nextMonth = addMonths(month, -1)
                  setMonth(monthStart(nextMonth))
                  setFocusedDate(nextMonth)
                }}
                className="dash-date-nav"
              >
                ‹
              </button>
              <h2 className="dash-date-month" aria-live="polite">{title}</h2>
              <button
                type="button"
                aria-label="Next month"
                disabled={month >= monthStart(today)}
                onClick={() => {
                  const nextMonth = addMonths(month, 1)
                  setMonth(monthStart(nextMonth))
                  setFocusedDate(nextMonth)
                }}
                className="dash-date-nav"
              >
                ›
              </button>
              <button
                type="button"
                aria-label="Close date picker"
                onClick={() => closePicker(true)}
                className="dash-date-close"
              >
                ×
              </button>
            </header>

            <div className="dash-date-weekdays" aria-hidden="true">
              {WEEKDAYS.map((weekday) => <span key={weekday}>{weekday}</span>)}
            </div>
            <div
              className="dash-date-days"
              role="group"
              aria-label={`${title} dates`}
              onPointerLeave={() => setHoverDate('')}
            >
              {days.map((value, index) => {
                const isStart = value === draftFrom
                const isEnd = Boolean(rangeEnd) && value === rangeEnd
                const isInside = Boolean(draftFrom && rangeEnd
                  && value > draftFrom && value < rangeEnd)
                const isToday = value === today
                const outsideMonth = value.slice(0, 7) !== month.slice(0, 7)
                const disabled = isDisabled(value)

                return (
                  <div className="dash-date-cell" key={value}>
                    {(isInside || (isEnd && !isStart)) && (
                      <span
                        aria-hidden="true"
                        className={`dash-date-band dash-date-band-left${index % 7 === 0 ? ' is-rounded-left' : ''}`}
                      />
                    )}
                    {(isInside || (isStart && rangeEnd && rangeEnd !== draftFrom)) && (
                      <span
                        aria-hidden="true"
                        className={`dash-date-band dash-date-band-right${index % 7 === 6 ? ' is-rounded-right' : ''}`}
                      />
                    )}
                    <button
                      ref={value === focusedDate ? focusedDayButtonRef : null}
                      type="button"
                      disabled={disabled}
                      tabIndex={value === focusedDate ? 0 : -1}
                      aria-label={formatDate(value, {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                      aria-pressed={isStart || isEnd}
                      aria-current={isToday ? 'date' : undefined}
                      onClick={() => pickDate(value)}
                      onPointerEnter={() => setHoverDate(value)}
                      onKeyDown={(event) => handleDayKeyDown(event, value)}
                      className={[
                        'dash-date-day',
                        isStart || isEnd ? 'is-selected' : '',
                        isInside ? 'is-in-range' : '',
                        outsideMonth && !isStart && !isEnd ? 'is-other-month' : '',
                        isToday ? 'is-today' : '',
                      ].filter(Boolean).join(' ')}
                    >
                      {Number(value.slice(8))}
                      {isToday && <span aria-hidden="true" className="dash-date-today-dot" />}
                    </button>
                  </div>
                )
              })}
            </div>

            <footer className="dash-date-footer">
              <div className="dash-date-summary">
                <p aria-live="polite">{rangeText}</p>
                <p className="dash-date-limit">Maximum: 92 days apart</p>
              </div>
              <button
                type="button"
                disabled={!canApply}
                onClick={() => {
                  onApply(draftFrom, draftTo)
                  closePicker(true)
                }}
                className="dash-date-apply"
              >
                Apply
              </button>
            </footer>
          </div>
        </>
      )}
    </div>
  )
}
