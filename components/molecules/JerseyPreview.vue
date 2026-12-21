<script setup lang="ts">
/** Molecule: Kişiselleştirme önizlemesi — formanın sırtında isim ve numara (canlı SVG) */
const props = withDefaults(defineProps<{ name: string, number: string, striped?: boolean, base?: string, trim?: string }>(), {
  striped: true,
  base: '#FFED00',
  trim: '#1D3075',
})

const label = computed(() => (props.name.trim() || t('customizer.previewName')).toLocaleUpperCase('tr-TR').slice(0, 12))
const num = computed(() => props.number.trim() || '00')
const SHAPE = 'M232 148 L162 172 L84 262 L146 318 L176 296 L176 682 L424 682 L424 296 L454 318 L516 262 L438 172 L368 148 Q300 170 232 148 Z'
const clipId = useId()
const stripes = Array.from({ length: 6 }, (_, i) => 188 + i * 48)
const { t } = useLocale()
</script>

<template>
  <svg class="jersey-preview" viewBox="60 110 480 600" role="img" :aria-label="`${label} ${num}`">
    <defs>
      <clipPath :id="clipId">
        <path :d="SHAPE" />
      </clipPath>
    </defs>
    <path :d="SHAPE" :fill="base" stroke="#c9b900" stroke-width="3" />
    <g v-if="striped" :clip-path="`url(#${clipId})`">
      <rect v-for="x in stripes" :key="x" :x="x" y="80" width="24" height="660" :fill="trim" />
    </g>
    <path d="M232 148 Q300 170 368 148" fill="none" :stroke="trim" stroke-width="12" stroke-linecap="round" />
    <path d="M84 262 L146 318 M516 262 L454 318" :stroke="trim" stroke-width="12" stroke-linecap="round" />
    <rect v-if="striped" :x="300 - Math.max(150, label.length * 24 + 40) / 2" y="262" :width="Math.max(150, label.length * 24 + 40)" height="50" rx="8" :fill="trim" />
    <text x="300" y="300" text-anchor="middle" class="jersey-preview__name" :fill="striped ? '#fff' : trim">{{ label }}</text>
    <text x="300" y="540" text-anchor="middle" class="jersey-preview__number" :fill="striped ? '#fff' : trim" :stroke="striped ? trim : 'none'" stroke-width="6">{{ num }}</text>
  </svg>
</template>

<style scoped>
.jersey-preview { width: 100%; height: auto; }
.jersey-preview__name { font-family: var(--font-display); font-size: 42px; letter-spacing: 5px; }
.jersey-preview__number { font-family: var(--font-display); font-size: 230px; }
</style>
