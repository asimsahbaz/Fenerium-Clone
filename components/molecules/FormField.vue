<script setup lang="ts">
/**
 * Molecule: Form alanı sarmalayıcı — etiket + giriş (slot) + yardım/hata metni.
 * Slot'a erişilebilirlik için `id`, `describedby` ve `invalid` değerleri verilir.
 */
import type { FieldError } from '~/composables/useFormValidation'

const props = withDefaults(defineProps<{
  label: string
  id: string
  error?: FieldError | null
  hint?: string
  required?: boolean
  hideLabel?: boolean
}>(), { error: null, hint: undefined, required: false, hideLabel: false })

const { t } = useLocale()
const errorId = computed(() => `${props.id}-error`)
const hintId = computed(() => `${props.id}-hint`)
const describedby = computed(() => [props.error ? errorId.value : null, props.hint ? hintId.value : null].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div class="form-field" :class="{ 'has-error': error }">
    <label :for="id" class="form-field__label" :class="{ 'sr-only': hideLabel }">
      {{ label }}<span v-if="required" class="form-field__req" aria-hidden="true">*</span>
    </label>
    <slot :id="id" :invalid="Boolean(error)" :describedby="describedby" />
    <p v-if="error" :id="errorId" class="form-field__error" role="alert">
      <AppIcon name="circle-alert" :size="14" />
      {{ t(error.key, error.params) }}
    </p>
    <p v-else-if="hint" :id="hintId" class="form-field__hint">
      <AppIcon name="info" :size="14" />
      {{ hint }}
    </p>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.form-field__label {
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--text-2);
}

.form-field__req { margin-left: 2px; color: var(--danger); }

.form-field__error,
.form-field__hint {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  font-size: var(--fs-sm);
  line-height: 1.4;
}

.form-field__error { color: var(--danger); }
.form-field__hint { color: var(--text-muted); }
.form-field__error :deep(svg),
.form-field__hint :deep(svg) { margin-top: 2px; }
</style>
