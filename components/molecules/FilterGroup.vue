<script setup lang="ts">
/** Molecule: Açılır-kapanır filtre bölümü başlığı (KATEGORİ, BEDEN, RENK...) — içerik slot ile gelir. */
const props = withDefaults(defineProps<{ title: string, id: string, initiallyOpen?: boolean, count?: number }>(), {
  initiallyOpen: false,
  count: 0,
})
const open = ref(props.initiallyOpen)
</script>

<template>
  <section class="filter-group">
    <h3 class="filter-group__heading">
      <button
        type="button"
        class="filter-group__toggle"
        :aria-expanded="open"
        :aria-controls="`${id}-panel`"
        @click="open = !open"
      >
        <span>{{ title }}<span v-if="count" class="filter-group__count">({{ count }})</span></span>
        <AppIcon :name="open ? 'minus' : 'plus'" :size="18" />
      </button>
    </h3>
    <div v-show="open" :id="`${id}-panel`" class="filter-group__panel">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.filter-group { border-bottom: 1px solid var(--border); }

.filter-group__toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 12px 0;
  border: 0;
  background: none;
  font-size: 15px;
  font-weight: 500;
  color: var(--c-gray-500);
  text-align: left;
}

:global(html.dark) .filter-group__toggle { color: var(--text-muted); }
.filter-group__count { margin-left: 6px; color: var(--brand-text); }
.filter-group__panel { padding: 4px 0 16px; }
</style>
