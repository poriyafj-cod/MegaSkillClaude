import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/* ------------------------------- مسیر ------------------------------- */

function parseHash() {
  const raw = (window.location.hash || '').replace(/^#/, '')
  if (!raw || raw === '/') return { name: 'home' }
  const parts = raw.split('/').filter(Boolean)
  if (parts[0] === 'shop') return { name: 'shop' }
  if (parts[0] === 'hall' || parts[0] === 'salon') return { name: 'hall' }
  if (parts[0] === 'piece' && parts[1]) return { name: 'piece', id: parts[1] }
  if (parts[0] === 'about') return { name: 'about' }
  if (parts[0] === 'contact') return { name: 'contact' }
  return { name: 'home' }
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash())
  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}

export const go = (hash) => {
  if (window.location.hash === hash) return
  window.location.hash = hash
}

/* -------------------------------- سبد -------------------------------- */

const CART_KEY = 'dihan-cart-v1'

export function useCart() {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_KEY)
      const parsed = raw ? JSON.parse(raw) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items))
    } catch {}
  }, [items])

  const add = useCallback((id) => {
    setItems((prev) => (prev.some((i) => i.id === id) ? prev : [...prev, { id }]))
  }, [])
  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])
  const has = useCallback((id) => items.some((i) => i.id === id), [items])
  return { items, add, remove, clear, has, count: items.length }
}

/* ------------------------------ دیده‌شدن ------------------------------ */

export function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const targets = el.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      targets.forEach((t) => t.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )
    targets.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [])
  return ref
}

/* ----------------------------- کیفیت دستگاه ----------------------------- */

export function useDeviceProfile() {
  return useMemo(() => {
    if (typeof window === 'undefined') return { quality: 'low', motion: false, webgl: false }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.matchMedia('(max-width: 860px)').matches
    const cores = navigator.hardwareConcurrency || 4
    let webgl = false
    try {
      const c = document.createElement('canvas')
      webgl = Boolean(c.getContext('webgl2') || c.getContext('webgl'))
    } catch {
      webgl = false
    }
    const quality = !reduced && !small && cores >= 6 ? 'high' : 'low'
    return { quality, motion: !reduced, webgl, small }
  }, [])
}

export function useStuck(offset = 24) {
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > offset)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [offset])
  return stuck
}
