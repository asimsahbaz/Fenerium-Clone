<script setup lang="ts">
/**
 * Organism: Ana sayfa hero slider'ı. Görseller yerine CSS + SVG kompozisyonu kullanılır (hızlı LCP).
 * Erişilebilirlik: aria-roledescription="carousel", otomatik geçiş hover/odakta ve "azaltılmış hareket"te durur.
 */
import type { Banner } from '~/types'

const props = defineProps<{ banners: Banner[] }>()
const { t, price } = useLocale()

// LCP görseli (ilk slaytın görseli) HTML ayrıştırılırken hemen istensin
const lcpImage = computed(() => props.banners[0]?.image ?? null)
useHead(() => ({
  link: lcpImage.value ? [{ rel: 'preload', as: 'image', href: lcpImage.value, fetchpriority: 'high', tagPriority: 'critical' }] : [],
}))

const active = ref(0)
const paused = ref(false)
const count = computed(() => props.banners.length)
let timer: ReturnType<typeof setInterval> | undefined

function go(index: number) {
  active.value = (index + count.value) % count.value
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    if (!paused.value && count.value > 1) go(active.value + 1)
  }, 6000)
})
onBeforeUnmount(() => clearInterval(timer))

let touchX = 0
function onTouchStart(e: TouchEvent) {
  touchX = e.touches[0]?.clientX ?? 0
}
function onTouchEnd(e: TouchEvent) {
  const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX
  if (Math.abs(dx) > 40) go(active.value + (dx < 0 ? 1 : -1))
}
</script>

<template>
  <section
    class="hero"
    aria-roledescription="carousel"
    :aria-label="t('home.seoTitle')"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <div class="hero__track">
      <article
        v-for="(banner, i) in banners"
        :key="banner.id"
        class="hero__slide"
        :class="[`hero__slide--${banner.theme}`, { 'is-active': i === active }]"
        aria-roledescription="slide"
        :aria-label="`${i + 1} / ${count}`"
        :aria-hidden="i !== active"
        :inert="i !== active || undefined"
      >
        <div class="hero__rays" aria-hidden="true" />
        <div class="hero__content">
          <p class="hero__eyebrow">
            {{ banner.eyebrow }}
          </p>
          <component :is="i === 0 ? 'h1' : 'h2'" class="hero__title">
            <span class="hero__title-main">{{ banner.title }}</span>
            <span class="hero__highlight">{{ banner.highlight }}</span>
          </component>
          <p v-if="banner.subtitle" class="hero__subtitle">
            {{ banner.subtitle }}
          </p>
          <NuxtLink :to="banner.ctaLink" class="hero__cta" :tabindex="i === active ? undefined : -1">
            {{ banner.ctaLabel }}
          </NuxtLink>
        </div>
        <div class="hero__visual">
          <img
            v-if="banner.image"
            :src="banner.image"
            alt=""
            width="520"
            height="720"
            class="hero__image"
            loading="eager"
            :fetchpriority="i === 0 ? 'high' : 'low'"
          >
          <ul v-if="banner.prices.length" class="hero__prices">
            <li v-for="p in banner.prices" :key="p.sublabel">
              <span class="hero__price-label">{{ p.label }}</span>
              <span class="hero__price-sub">{{ p.sublabel }}</span>
              <span class="hero__price-value">{{ price(p.price).replace(',00', '') }}</span>
            </li>
          </ul>
        </div>
      </article>
    </div>

    <button type="button" class="hero__arrow hero__arrow--prev" :aria-label="t('common.previous')" @click="go(active - 1)">
      <AppIcon name="chevron-left" :size="40" :stroke-width="1.5" />
    </button>
    <button type="button" class="hero__arrow hero__arrow--next" :aria-label="t('common.next')" @click="go(active + 1)">
      <AppIcon name="chevron-right" :size="40" :stroke-width="1.5" />
    </button>
    <div class="hero__dots">
      <button
        v-for="(banner, i) in banners"
        :key="banner.id"
        type="button"
        class="hero__dot"
        :class="{ 'is-active': i === active }"
        :aria-label="t('common.slide', { n: i + 1 })"
        :aria-current="i === active ? 'true' : undefined"
        @click="go(i)"
      />
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; overflow: hidden; background: var(--c-navy-900); }
.hero__track { position: relative; aspect-ratio: 1320 / 470; min-height: 360px; }

.hero__slide {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  align-items: center;
  padding: 0 7%;
  overflow: hidden;
  color: #fff;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.6s var(--ease), visibility 0.6s;
}

.hero__slide.is-active { opacity: 1; visibility: visible; }
.hero__slide--royal { background: radial-gradient(120% 120% at 75% 20%, #2f56c8 0%, #1a3192 45%, #0b1650 100%); }
.hero__slide--navy { background: linear-gradient(110deg, #101d52 0%, #1d3075 55%, #24326d 100%); }
.hero__slide--stripes { background: repeating-linear-gradient(90deg, #1d3075 0 46px, #26398a 46px 92px); }
.hero__slide--yellow { background: linear-gradient(110deg, #ffed00 0%, #ffe100 100%); color: var(--c-navy); }
.hero__slide--dark { background: #0e1533; }

.hero__rays {
  position: absolute;
  inset: -40% -10% auto auto;
  width: 70%;
  height: 160%;
  background: conic-gradient(from 200deg at 70% 30%, transparent 0deg, rgb(255 255 255 / 10%) 12deg, transparent 24deg, rgb(255 255 255 / 7%) 40deg, transparent 52deg);
  pointer-events: none;
}

.hero__content { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; }
.hero__eyebrow { font-family: var(--font-display); font-size: 22px; letter-spacing: 0.12em; color: var(--c-yellow); }
.hero__slide--yellow .hero__eyebrow { color: var(--c-navy); }
.hero__title { display: flex; flex-direction: column; font-family: var(--font-display); font-weight: 400; line-height: 0.95; }
.hero__title-main { font-size: clamp(26px, 3.2vw, 44px); letter-spacing: 0.04em; }

.hero__highlight {
  font-size: clamp(48px, 6.6vw, 96px);
  color: var(--c-yellow);
  letter-spacing: 0.02em;
  text-shadow: 0 0 22px rgb(255 237 0 / 45%);
}

.hero__slide--yellow .hero__highlight { color: var(--c-navy); text-shadow: none; }
.hero__subtitle { max-width: 440px; font-size: var(--fs-sm); opacity: 0.9; }

.hero__cta {
  margin-top: 8px;
  padding: 8px 18px;
  border-radius: 2px;
  background: var(--c-yellow);
  color: var(--c-navy);
  font-family: var(--font-display);
  font-size: 20px;
  letter-spacing: 0.06em;
  transition: transform 0.15s;
}

.hero__slide--yellow .hero__cta { background: var(--c-navy); color: var(--c-yellow); }
.hero__cta:hover { transform: translateY(-2px); }
.hero__visual { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; }
.hero__image { width: auto; height: 78%; max-height: 380px; filter: drop-shadow(0 18px 30px rgb(0 0 0 / 35%)); }
.hero__prices { display: flex; gap: 18px; margin-top: -8px; }
.hero__prices li { display: flex; flex-direction: column; align-items: center; font-family: var(--font-display); line-height: 1; white-space: nowrap; }
.hero__price-label { font-size: 28px; color: #fff; }
.hero__price-sub { font-size: 14px; letter-spacing: 0.04em; color: #fff; }
.hero__price-value { margin-top: 4px; font-size: 30px; color: var(--c-yellow); }

.hero__arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border: 0;
  background: none;
  color: #fff;
  transform: translateY(-50%);
  opacity: 0.85;
}

.hero__arrow:hover { opacity: 1; }
.hero__arrow--prev { left: 8px; }
.hero__arrow--next { right: 8px; }
.hero__dots { position: absolute; left: 0; right: 0; bottom: 14px; z-index: 2; display: flex; justify-content: center; gap: 8px; }
.hero__dot { width: 28px; height: 4px; padding: 0; border: 0; border-radius: 2px; background: rgb(255 255 255 / 45%); }
.hero__dot.is-active { background: var(--c-yellow); }

@media (max-width: 767px) {
  .hero__track { aspect-ratio: 3 / 4; min-height: 0; }
  .hero__slide { grid-template-columns: 1fr; grid-template-rows: auto 1fr; align-content: start; padding: 24px 22px 44px; text-align: left; }
  .hero__subtitle { display: none; }
  .hero__visual { justify-content: flex-end; min-height: 0; }
  .hero__image { height: auto; max-height: 190px; }
  .hero__prices { gap: 10px; }
  .hero__price-label { font-size: 20px; }
  .hero__price-value { font-size: 22px; }
  .hero__arrow { display: none; }
}
</style>
