<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'wing',
  },
  tone: {
    type: String,
    default: 'pink',
  },
})

const elRef = ref(null)
const drawn = ref(false)
let observer = null

onMounted(() => {
  if (!elRef.value) return
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        drawn.value = true
        observer.disconnect()
      }
    },
    { threshold: 0.2 }
  )
  observer.observe(elRef.value)
})

onUnmounted(() => observer?.disconnect())
</script>

<template>
  <span
    v-if="props.variant === 'stabilo'"
    ref="elRef"
    class="relative inline-block px-3 py-0.5 mx-0.5 font-display italic font-extrabold"
    :class="[
      { 'is-drawn': drawn },
      props.tone === 'lime' ? 'text-brand-ink' : 'text-white',
    ]"
  >
    <span
      aria-hidden="true"
      class="hw-stabilo-bg absolute inset-0 rounded-xl shadow-sm"
      :class="props.tone === 'lime' ? 'bg-brand-lime' : 'bg-brand-pink'"
    />
    <span class="relative z-10"><slot /></span>
  </span>

  <span
    v-else
    ref="elRef"
    class="relative inline-block font-display italic font-extrabold pb-2.5"
    :class="[
      { 'is-drawn': drawn },
      props.tone === 'lime' ? 'text-brand-lime' : 'text-brand-pink',
    ]"
  >
    <span class="relative z-10"><slot /></span>
    <svg
      aria-hidden="true"
      viewBox="0 0 220 22"
      preserveAspectRatio="none"
      class="absolute left-0 -bottom-0.5 w-full h-3.5 pointer-events-none overflow-visible"
    >
      <path
        d="M4 15 C 62 4, 138 20, 206 7"
        fill="none"
        :stroke="props.tone === 'lime' ? '#A9FE00' : '#FF4DBF'"
        stroke-width="4.5"
        stroke-linecap="round"
        class="hw-wing-path"
      />
      <path
        d="M208 2 L211 6 L215 7 L211 9 L209 13 L207 9 L203 7 L207 6 Z"
        :fill="props.tone === 'lime' ? '#A9FE00' : '#FF4DBF'"
        class="hw-wing-spark"
      />
    </svg>
  </span>
</template>
