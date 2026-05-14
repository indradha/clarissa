'use client'

import { useRef, useEffect, useCallback } from 'react'

const THRESHOLD = 72   // px to pull before triggering
const MAX_PULL  = 100  // px max visual stretch

export function usePullToRefresh(
  onRefresh: () => Promise<void> | void,
  scrollRef: React.RefObject<HTMLElement | null>
) {
  const indicatorRef = useRef<HTMLDivElement | null>(null)
  const startY     = useRef(0)
  const pulling    = useRef(false)
  const refreshing = useRef(false)

  const setIndicator = useCallback((progress: number, spinning = false) => {
    const el = indicatorRef.current
    if (!el) return
    const clamped = Math.min(progress, 1)
    el.style.transform = `translateY(${clamped * 48 - 24}px) scale(${0.4 + clamped * 0.6})`
    el.style.opacity   = String(clamped)
    const svg = el.querySelector('svg')
    if (svg) svg.style.animation = spinning ? 'ptr-spin 0.7s linear infinite' : 'none'
  }, [])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const onTouchStart = (e: TouchEvent) => {
      if (el.scrollTop > 0) return
      startY.current = e.touches[0].clientY
      pulling.current = true
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!pulling.current || refreshing.current) return
      const dy = e.touches[0].clientY - startY.current
      if (dy <= 0) { pulling.current = false; return }
      e.preventDefault()
      setIndicator(Math.min(dy, MAX_PULL) / THRESHOLD)
    }

    const onTouchEnd = async () => {
      if (!pulling.current || refreshing.current) return
      pulling.current = false
      const dy = (indicatorRef.current?.style.opacity ?? '0')
      if (parseFloat(dy) >= 1) {
        refreshing.current = true
        setIndicator(1, true)
        await onRefresh()
        refreshing.current = false
      }
      setIndicator(0)
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove',  onTouchMove,  { passive: false })
    el.addEventListener('touchend',   onTouchEnd,   { passive: true })
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove',  onTouchMove)
      el.removeEventListener('touchend',   onTouchEnd)
    }
  }, [onRefresh, scrollRef, setIndicator])

  return indicatorRef
}
