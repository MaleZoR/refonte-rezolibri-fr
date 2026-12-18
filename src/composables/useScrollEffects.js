import { ref, onMounted, onUnmounted } from 'vue'

export function useRevealOnScroll(rootRef) {
  let observer = null
  onMounted(() => {
    const root = rootRef?.value || document
    const els = root.querySelectorAll('.slash-reveal')
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute('data-delay') || '0'
            entry.target.style.transitionDelay = `${delay}ms`
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach((el) => observer.observe(el))
  })
  onUnmounted(() => observer?.disconnect())
}

export function useCountUp(rootRef) {
  let observer = null
  onMounted(() => {
    const root = rootRef?.value || document
    const counters = root.querySelectorAll('.slash-counter')
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target
          const target = Number(el.getAttribute('data-target') || 0)
          const duration = 1400
          const start = performance.now()
          const step = (now) => {
            const t = Math.min((now - start) / duration, 1)
            const eased = 1 - Math.pow(1 - t, 3)
            el.textContent = Math.round(target * eased).toLocaleString('fr-FR')
            if (t < 1) requestAnimationFrame(step)
          }
          requestAnimationFrame(step)
          observer.unobserve(el)
        })
      },
      { threshold: 0.3 }
    )
    counters.forEach((c) => observer.observe(c))
  })
  onUnmounted(() => observer?.disconnect())
}

export function useKaraokeScroll(containerRef) {
  const progress = ref(0)
  let raf = 0
  const update = () => {
    const el = containerRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const vh = window.innerHeight || 800
    const raw = (vh * 0.85 - rect.top) / Math.max(180, rect.height + vh * 0.35)
    progress.value = Math.max(0, Math.min(1, raw)) * 100
  }
  const onScroll = () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(update)
  }
  onMounted(() => {
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
  })
  onUnmounted(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  })
  return progress
}

export function useScrollSticker() {
  const offset = ref(0)
  let raf = 0
  const onScroll = () => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      offset.value = window.scrollY || 0
    })
  }
  onMounted(() => {
    offset.value = window.scrollY || 0
    window.addEventListener('scroll', onScroll, { passive: true })
  })
  onUnmounted(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('scroll', onScroll)
  })
  return offset
}
