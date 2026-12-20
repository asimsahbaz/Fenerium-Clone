<script setup lang="ts">
/** Molecule: Arama kutusu (header). Gönderim ve odak olaylarını üst bileşene bildirir. */
const model = defineModel<string>({ default: '' })

withDefaults(defineProps<{ placeholder: string, buttonLabel: string, autofocus?: boolean, size?: 'md' | 'lg' }>(), {
  autofocus: false,
  size: 'md',
})

const emit = defineEmits<{ submit: [query: string], focus: [] }>()
</script>

<template>
  <form class="search-bar" :class="`search-bar--${size}`" role="search" @submit.prevent="emit('submit', model.trim())">
    <AppInput
      v-model="model"
      type="search"
      variant="soft"
      :size="size"
      :placeholder="placeholder"
      :aria-label="placeholder"
      :data-autofocus="autofocus || undefined"
      enterkeyhint="search"
      autocomplete="off"
      @focus="emit('focus')"
    >
      <template #suffix>
        <button type="submit" class="search-bar__btn" :aria-label="buttonLabel">
          <AppIcon name="search" :size="20" :stroke-width="2.25" />
        </button>
      </template>
    </AppInput>
  </form>
</template>

<style scoped>
.search-bar { width: 100%; }
.search-bar :deep(.field-input) { padding-inline: 24px 8px; }
.search-bar :deep(.field-input__control) { font-size: var(--fs-md); }

.search-bar__btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  background: none;
  color: var(--c-gray-700);
}

:global(html.dark) .search-bar__btn { color: var(--text); }
</style>
