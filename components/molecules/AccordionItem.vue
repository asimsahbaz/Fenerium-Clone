<script setup lang="ts">
/** Molecule: Akordeon öğesi (ürün detay bölümleri, SSS) — hedef sitedeki lacivert çerçeveli kutular */
const props = withDefaults(defineProps<{ title: string, id: string, initiallyOpen?: boolean, variant?: 'boxed' | 'flat', level?: 'h2' | 'h3' | 'h4' }>(), {
  initiallyOpen: false,
  variant: 'boxed',
  level: 'h3',
})
const open = ref(props.initiallyOpen)
</script>

<template>
  <section class="accordion" :class="[`accordion--${variant}`, { 'is-open': open }]">
    <component :is="level" class="accordion__heading">
      <button type="button" class="accordion__toggle" :aria-expanded="open" :aria-controls="`${id}-content`" @click="open = !open">
        <span>{{ title }}</span>
        <AppIcon :name="open ? 'minus' : 'plus'" :size="18" />
      </button>
    </component>
    <div v-show="open" :id="`${id}-content`" class="accordion__content" role="region" :aria-label="title">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.accordion--boxed {
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  background: var(--surface);
}

.accordion--flat { border-bottom: 1px solid var(--border); }

.accordion__toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 16px 18px;
  border: 0;
  background: none;
  font-size: var(--fs-base);
  font-weight: 400;
  color: var(--brand-text);
  text-align: left;
}

.accordion--flat .accordion__toggle { padding-inline: 0; font-weight: 500; color: var(--text); }

.accordion__content {
  margin: 0 18px;
  padding: 16px 0 18px;
  border-top: 1px solid var(--border-soft);
  font-size: var(--fs-sm);
  line-height: 1.7;
  color: var(--text-2);
}

.accordion--flat .accordion__content { margin: 0; border-top: 0; padding-top: 0; }
</style>
