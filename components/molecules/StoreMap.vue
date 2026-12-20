<script setup lang="ts">
/** Molecule: Şematik mağaza haritası — şehir başına bir işaret; tıklanınca şehir seçilir (yalnızca props/emit) */
import type { StoreLocation } from '~/types'

const props = defineProps<{ stores: StoreLocation[], selectedCity: string | null, activeId?: string | null, label: string, note: string }>()
const emit = defineEmits<{ select: [city: string | null] }>()

const W = 1000
const H = Math.round(W / TR_MAP_RATIO)
const outline = turkeyOutlinePath(W, H)

const pins = computed(() => {
  const byCity = new Map<string, { city: string, x: number, y: number, count: number, ids: string[] }>()
  for (const s of props.stores) {
    const pin = byCity.get(s.city) ?? { city: s.city, x: 0, y: 0, count: 0, ids: [] }
    pin.x += s.mapX
    pin.y += s.mapY
    pin.count += 1
    pin.ids.push(s.id)
    byCity.set(s.city, pin)
  }
  return [...byCity.values()].map(p => ({ ...p, x: p.x / p.count, y: p.y / p.count }))
})
</script>

<template>
  <figure class="store-map">
    <div class="store-map__canvas">
      <div class="store-map__inner" :style="{ aspectRatio: `${W} / ${H}` }">
        <svg :viewBox="`0 0 ${W} ${H}`" class="store-map__svg" aria-hidden="true" focusable="false">
          <path :d="outline" class="store-map__land" />
        </svg>
        <button
          v-for="pin in pins"
          :key="pin.city"
          type="button"
          class="store-map__pin"
          :class="{ 'is-selected': selectedCity === pin.city, 'is-active': activeId && pin.ids.includes(activeId) }"
          :style="{ left: `${pin.x}%`, top: `${pin.y}%` }"
          :aria-pressed="selectedCity === pin.city"
          :aria-label="`${pin.city} (${pin.count})`"
          @click="emit('select', selectedCity === pin.city ? null : pin.city)"
        >
          <AppIcon name="pin" :size="26" :stroke-width="2.2" />
          <span class="store-map__label">{{ pin.city }}<span v-if="pin.count > 1"> · {{ pin.count }}</span></span>
        </button>
      </div>
    </div>
    <figcaption class="store-map__caption">
      <span class="sr-only">{{ label }}. </span>{{ note }}
    </figcaption>
  </figure>
</template>

<style scoped>
.store-map { margin: 0; }
.store-map__canvas { padding: 28px 20px 16px; border-radius: var(--radius-lg); background: linear-gradient(180deg, #e6ecfb, #f3f5fc); }
:global(html.dark) .store-map__canvas { background: linear-gradient(180deg, #121a3a, #0e1530); }
.store-map__inner { position: relative; width: 100%; }
.store-map__svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.store-map__land { fill: var(--surface); stroke: #9fb0e6; stroke-width: 3; stroke-linejoin: round; }
.store-map__pin {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0;
  border: 0;
  background: none;
  /* İkonun sivri ucu koordinata otursun: ikon 26px, ucu alt-ortada */
  transform: translate(-13px, -24px);
  transform-origin: 13px 24px;
  color: var(--brand);
  transition: transform .15s ease, color .15s ease;
}
.store-map__pin:hover, .store-map__pin:focus-visible, .store-map__pin.is-active { transform: translate(-13px, -24px) scale(1.15); z-index: 1; }
.store-map__pin.is-selected { color: var(--badge); }
.store-map__pin :deep(svg) { fill: var(--accent); filter: drop-shadow(0 2px 2px rgb(0 0 0 / .25)); }
.store-map__label { padding: 1px 6px; border-radius: 99px; background: var(--brand); color: #fff; font-size: 11px; font-weight: 500; white-space: nowrap; }
.store-map__pin.is-selected .store-map__label { background: var(--badge); }
.store-map__caption { margin-top: 8px; font-size: var(--fs-xs); color: var(--text-subtle); }

@media (max-width: 600px) {
  .store-map__label { display: none; }
}
</style>
