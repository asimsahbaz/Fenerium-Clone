<script setup lang="ts" generic="T extends { id?: string, slug?: string }">
/**
 * Organism: Başlıklı genel kart kaydırıcısı (koleksiyonlar, sporcular, markalar).
 * Kart içeriği `item` slot'u ile verilir.
 */
withDefaults(defineProps<{ title: string, items: T[], perView?: number, perViewMobile?: number, tone?: 'plain' | 'soft' }>(), {
  perView: 3,
  perViewMobile: 1.3,
  tone: 'plain',
})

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
  <section class="card-slider" :class="`card-slider--${tone}`">
    <div class="container">
      <SectionHeading :title="title" :ghost="false" :prev-disabled="atStart" :next-disabled="atEnd" @prev="scroll(-1)" @next="scroll(1)" />
      <ul
        ref="track"
        class="card-slider__track no-scrollbar"
        :style="{ '--per-view': perView, '--per-view-mobile': perViewMobile }"
        @scroll.passive="update"
      >
        <li v-for="(item, i) in items" :key="item.id ?? item.slug ?? i" class="card-slider__item">
          <slot name="item" :item="item" :index="i" />
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.card-slider { padding-block: 44px; }

.card-slider__track {
  --gap: 16px;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: calc((100% - (var(--per-view) - 1) * var(--gap)) / var(--per-view));
  gap: var(--gap);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}

.card-slider__item { scroll-snap-align: start; min-width: 0; }

@media (max-width: 767px) {
  .card-slider { padding-block: 28px; }
  .card-slider--soft { background: var(--surface-2); }
  .card-slider__track { grid-auto-columns: calc((100% - (var(--per-view-mobile) - 1) * var(--gap)) / var(--per-view-mobile)); }
}
</style>
