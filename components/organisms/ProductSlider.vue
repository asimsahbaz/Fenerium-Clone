<script setup lang="ts">
/**
 * Organism: Başlıklı yatay ürün kaydırıcısı ("Çok Satan Ürünler" vb.).
 * Kaydırma CSS scroll-snap ile yapılır; oklar konteyneri bir sayfa kaydırır.
 */
import type { ProductSummary } from '~/types'

withDefaults(defineProps<{ title: string, products: ProductSummary[], priorityFirst?: boolean }>(), { priorityFirst: false })

const ui = useUiStore()
const { toggle } = useFavorites()
const favorites = useFavoritesStore()

const track = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)

function update() {
  const el = track.value
  if (!el) return
  atStart.value = el.scrollLeft <= 4
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
}

function scroll(direction: 1 | -1) {
  track.value?.scrollBy({ left: direction * (track.value.clientWidth - 40), behavior: 'smooth' })
}

onMounted(update)
</script>

<template>
  <section class="product-slider">
    <div class="container">
      <SectionHeading :title="title" :prev-disabled="atStart" :next-disabled="atEnd" @prev="scroll(-1)" @next="scroll(1)" />
    </div>
    <div class="container product-slider__viewport">
      <ul ref="track" class="product-slider__track no-scrollbar" @scroll.passive="update">
        <li v-for="(p, i) in products" :key="p.id" class="product-slider__item">
          <ProductCard
            :product="p"
            :priority="priorityFirst && i < 2"
            :favorite="favorites.has(p.id)"
            @quick-view="ui.openQuickView"
            @toggle-favorite="toggle"
          />
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.product-slider { padding-block: 44px; }
.product-slider__viewport { overflow: hidden; }

.product-slider__track {
  --per-view: 4;
  --gap: 16px;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: calc((100% - (var(--per-view) - 1) * var(--gap)) / var(--per-view));
  gap: var(--gap);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  /* İç boşluk kadar snap payı: ilk yüklemede tarayıcı kendiliğinden kaydırma (re-snap) yapmasın (LCP ölçümü bozulur) */
  scroll-padding-inline: 8px;
  margin: -8px;
  padding: 8px;
}

.product-slider__item { scroll-snap-align: start; min-width: 0; }

@media (min-width: 1280px) {
  .product-slider__track { --per-view: 5; }
}

@media (max-width: 1023px) {
  .product-slider__track { --per-view: 3; }
}

@media (max-width: 767px) {
  .product-slider { padding-block: 28px; }
  .product-slider__track { --per-view: 1.35; --gap: 12px; }
  .product-slider__item :deep(.product-card) { border: 1px solid var(--border-soft); }
}
</style>
