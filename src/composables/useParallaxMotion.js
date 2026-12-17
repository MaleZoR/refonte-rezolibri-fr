import { ref, computed, onMounted, onUnmounted } from 'vue'

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

export function useHeroParallax(heroRef) {
  const mx = ref(0)
  const my = ref(0)
  const sy = ref(0)
  let raf = 0

  const scheduleUpdate = (nextMx, nextMy, nextSy) => {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      if (nextMx !== null) mx.value = nextMx
      if (nextMy !== null) my.value = nextMy
      if (nextSy !== null) sy.value = nextSy
    })
  }

  const onMouseMove = (e) => {
    const el = heroRef?.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    scheduleUpdate(
      ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2,
      ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2,
      null
    )
  }

  const onMouseLeave = () => scheduleUpdate(0, 0, null)
  const onScroll = () => scheduleUpdate(null, null, Math.min(window.scrollY || 0, 500))

  onMounted(() => {
    if (reducedMotion()) return
    window.addEventListener('scroll', onScroll, { passive: true })
    if (finePointer() && heroRef?.value) {
      heroRef.value.addEventListener('mousemove', onMouseMove, { passive: true })
      heroRef.value.addEventListener('mouseleave', onMouseLeave)
    }
  })

  onUnmounted(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('scroll', onScroll)
    heroRef?.value?.removeEventListener('mousemove', onMouseMove)
    heroRef?.value?.removeEventListener('mouseleave', onMouseLeave)
  })

  const layer = (px, py, sf) =>
    computed(() => ({
      transform: `translate3d(${(mx.value * px).toFixed(1)}px, ${(my.value * py + sy.value * sf).toFixed(1)}px, 0)`,
    }))

  return {
    orbPinkStyle: layer(-18, -14, 0.06),
    orbLimeStyle: layer(22, 16, -0.05),
    mediaFloatStyle: layer(8, 6, -0.03),
    badgeFloatStyle: layer(-12, -10, -0.04),
  }
}

export function useTilt3D(rootRef, selector = '[data-tilt]') {
  let root = null
  let activeCard = null

  const onMove = (e) => {
    const card = e.target?.closest?.(selector)
    if (!card) {
      if (activeCard) activeCard.style.transform = ''
      activeCard = null
      return
    }
    if (activeCard && activeCard !== card) activeCard.style.transform = ''
    activeCard = card
    const rect = card.getBoundingClientRect()
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1)
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1)
    card.style.setProperty('--tilt-x', `${(px * 100).toFixed(1)}%`)
    card.style.setProperty('--tilt-y', `${(py * 100).toFixed(1)}%`)
    card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 9).toFixed(2)}deg) rotateY(${((px - 0.5) * 9).toFixed(2)}deg) translateZ(0)`
  }

  const onLeave = () => {
    if (activeCard) activeCard.style.transform = ''
    activeCard = null
  }

  onMounted(() => {
    if (reducedMotion() || !finePointer()) return
    root = rootRef?.value || document
    root.addEventListener('mousemove', onMove, { passive: true })
    root.addEventListener('mouseleave', onLeave)
  })

  onUnmounted(() => {
    root?.removeEventListener('mousemove', onMove)
    root?.removeEventListener('mouseleave', onLeave)
  })
}

export function useScrollVelocity() {
  const shift = ref(0)
  let lastY = 0
  let velocity = 0
  let raf = 0

  const tick = () => {
    velocity *= 0.88
    shift.value = Math.max(-45, Math.min(45, velocity))
    if (Math.abs(velocity) > 0.2) raf = requestAnimationFrame(tick)
    else {
      velocity = 0
      shift.value = 0
      raf = 0
    }
  }

  const onScroll = () => {
    const y = window.scrollY || 0
    velocity = Math.max(-45, Math.min(45, velocity + (y - lastY) * 0.35))
    lastY = y
    if (!raf) raf = requestAnimationFrame(tick)
  }

  onMounted(() => {
    if (reducedMotion()) return
    lastY = window.scrollY || 0
    window.addEventListener('scroll', onScroll, { passive: true })
  })

  onUnmounted(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('scroll', onScroll)
  })

  return shift
}
