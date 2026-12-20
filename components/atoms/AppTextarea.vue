<script setup lang="ts">
/** Atom: Çok satırlı metin girişi */
defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })

withDefaults(defineProps<{
  id?: string
  placeholder?: string
  rows?: number
  maxlength?: number
  invalid?: boolean
}>(), { id: undefined, placeholder: undefined, rows: 4, maxlength: undefined })

const emit = defineEmits<{ blur: [event: FocusEvent] }>()
</script>

<template>
  <div class="textarea" :class="{ 'is-invalid': invalid }">
    <textarea
      :id="id"
      v-model="model"
      class="textarea__control"
      :rows="rows"
      :placeholder="placeholder"
      :maxlength="maxlength"
      :aria-invalid="invalid || undefined"
      v-bind="$attrs"
      @blur="emit('blur', $event)"
    />
    <span v-if="maxlength" class="textarea__count" aria-hidden="true">{{ model.length }}/{{ maxlength }}</span>
  </div>
</template>

<style scoped>
.textarea { position: relative; }

.textarea__control {
  display: block;
  width: 100%;
  padding: 12px 14px 22px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  font-size: var(--fs-base);
  resize: vertical;
  transition: border-color 0.15s;
}

.textarea__control:focus { outline: none; border-color: var(--border-strong); box-shadow: 0 0 0 3px rgb(54 108 224 / 15%); }
.textarea.is-invalid .textarea__control { border-color: var(--danger); }

.textarea__count {
  position: absolute;
  right: 10px;
  bottom: 6px;
  font-size: var(--fs-xs);
  color: var(--text-subtle);
}
</style>
