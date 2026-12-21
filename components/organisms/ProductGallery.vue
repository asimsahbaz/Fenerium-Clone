<script setup lang="ts">
/**
 * Organism: Ürün görsel galerisi — masaüstünde solda dikey küçük görseller, mobilde kaydırmalı.
 * Ana görsele tıklayınca büyütülmüş görünüm (lightbox) açılır.
 */
import type { ProductImage } from '~/types'

const props = defineProps<{ images: ProductImage[], name: string }>()
const { t } = useLocale()

// Ana ürün görseli (LCP) erken indirilsin
useHead(() => ({
  link: props.images[0] ? [{ rel: 'preload', as: 'image', href: props.images[0].src, fetchpriority: 'high', tagPriority: 'critical' }] : [],
}))

const active = ref(0)
const zoomOpen = ref(false)
const track = ref<HTMLElement | null>(null)

const current = computed(() => props.images[active.value] ?? props.images[0])

function select(i: number) {
  active.value = i
  const el = track.value
  if (el && el.clientWidth) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
}

function onScroll() {
  const el = track.value
  if (!el || !el.clientWidth) return
  active.value = Math.round(el.scrollLeft / el.clientWidth)
}

function step(dir: 1 | -1) {
  active.value = (active.value + dir + props.images.length) % props.images.length
}
</script>

<template>
  <div class="gallery">
    <ul class="gallery__thumbs" role="list">
      <li v-for="(img, i) in images" :key="img.src">
        <button
          type="button"
          class="gallery__thumb"
          :class="{ 'is-active': i === active }"
          :aria-label="img.alt"
          :aria-current="i === active ? 'true' : undefined"
          @click="select(i)"
        >
          <AppImage :src="img.src" alt="" :width="90" :height="120" />
        </button>
      </li>
    </ul>

    <div class="gallery__main">
      <ul ref="track" class="gallery__track no-scrollbar" @scroll.passive="onScroll">
        <li v-for="(img, i) in images" :key="img.src" class="gallery__slide">
          <button type="button" class="gallery__zoom-btn" :aria-label="t('a11y.zoomImage', { alt: img.alt })" @click="active = i; zoomOpen = true">
            <AppImage :src="img.src" :alt="img.alt" :priority="i === 0" />
          </button>
        </li>
      </ul>
      <div class="gallery__dots" aria-hidden="true">
        <span v-for="(img, i) in images" :key="img.src" :class="{ 'is-active': i === active }" />
      </div>
    </div>

    <ClientOnly>
      <ModalShell v-model:open="zoomOpen" size="xl" :title="name">
        <div v-if="current" class="gallery__lightbox">
          <button type="button" class="gallery__nav" :aria-label="t('common.previous')" @click="step(-1)">
            <AppIcon name="chevron-left" :size="32" />
          </button>
          <img :src="current.src" :alt="current.alt" class="gallery__big" width="600" height="800">
          <button type="button" class="gallery__nav" :aria-label="t('common.next')" @click="step(1)">
            <AppIcon name="chevron-right" :size="32" />
          </button>
        </div>
      </ModalShell>
    </ClientOnly>
  </div>
</template>

<style scoped>
.gallery { display: grid; grid-template-columns: 90px minmax(0, 1fr); gap: 20px; align-items: start; }
.gallery__thumbs { display: flex; flex-direction: column; gap: 14px; }

.gallery__thumb {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
}

.gallery__thumb.is-active::after {
  content: '';
  position: absolute;
  right: -20px;
  top: 50%;
  border: 9px solid transparent;
  border-right-color: var(--c-navy);
  transform: translateY(-50%);
}

.gallery__main { position: relative; border-left: 6px solid var(--c-navy); }
.gallery__track { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; }
.gallery__slide { flex: 0 0 100%; scroll-snap-align: start; }
.gallery__zoom-btn { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; }
.gallery__dots { position: absolute; left: 0; right: 0; bottom: 12px; display: none; justify-content: center; gap: 6px; }
.gallery__dots span { width: 22px; height: 3px; border-radius: 2px; background: rgb(29 48 117 / 25%); }
.gallery__dots span.is-active { background: var(--c-navy); }
.gallery__lightbox { display: flex; align-items: center; justify-content: center; gap: 12px; }
.gallery__big { width: auto; max-height: 75vh; background: var(--image-bg); }
.gallery__nav { display: grid; place-items: center; width: 48px; height: 48px; border: 0; border-radius: 50%; background: var(--surface-2); color: var(--brand-text); }

@media (max-width: 767px) {
  .gallery { grid-template-columns: 1fr; }
  .gallery__thumbs { display: none; }
  .gallery__main { border-left: 0; margin-inline: calc(var(--gutter) * -1); }
  .gallery__dots { display: flex; }
}
</style>
