<script setup lang="ts">
/**
 * Molecule: Bölüm başlığı — hedef sitedeki "başlık + soluk tekrar eden yazı + ← | → okları" deseni.
 */
withDefaults(defineProps<{
  title: string
  ghost?: boolean
  arrows?: boolean
  prevDisabled?: boolean
  nextDisabled?: boolean
  level?: 'h1' | 'h2'
}>(), { ghost: true, arrows: true, prevDisabled: false, nextDisabled: false, level: 'h2' })

const emit = defineEmits<{ prev: [], next: [] }>()
const { t } = useLocale()
</script>

<template>
  <div class="section-heading">
    <component :is="level" class="section-heading__title">
      {{ title }}
    </component>
    <div v-if="ghost" class="section-heading__ghost" aria-hidden="true">
      <span v-for="n in 6" :key="n" :data-text="title" />
    </div>
    <slot name="actions" />
    <div v-if="arrows" class="section-heading__arrows">
      <button type="button" :disabled="prevDisabled" :aria-label="t('common.previous')" @click="emit('prev')">
        <AppIcon name="arrow-left" :size="22" :stroke-width="1.5" />
      </button>
      <span class="section-heading__sep" aria-hidden="true" />
      <button type="button" :disabled="nextDisabled" :aria-label="t('common.next')" @click="emit('next')">
        <AppIcon name="arrow-right" :size="22" :stroke-width="1.5" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.section-heading {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
  margin-bottom: 24px;
}

.section-heading__title {
  flex-shrink: 0;
  font-size: var(--fs-xl);
  font-weight: 500;
  line-height: 1.2;
  color: var(--brand-text);
}

.section-heading__ghost {
  flex: 1;
  display: flex;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  font-size: 18px;
  font-weight: 500;
  color: var(--border);
  -webkit-mask-image: linear-gradient(90deg, #000 40%, transparent);
  mask-image: linear-gradient(90deg, #000 40%, transparent);
}

/* Dekoratif tekrar metni sözde-öğe ile çizilir: içerik değil, görsel süs */
.section-heading__ghost span::before { content: attr(data-text); }

.section-heading__arrows { display: flex; align-items: center; gap: 4px; margin-left: auto; flex-shrink: 0; }

.section-heading__arrows button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  background: none;
  color: var(--brand-text);
}

.section-heading__arrows button:disabled { color: var(--text-subtle); cursor: default; }
.section-heading__sep { width: 1px; height: 22px; background: var(--border); }

@media (max-width: 767px) {
  .section-heading__title { font-size: 20px; }
  .section-heading__arrows { display: none; }
}
</style>
