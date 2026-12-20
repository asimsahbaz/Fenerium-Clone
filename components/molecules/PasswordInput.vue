<script setup lang="ts">
/** Molecule: Şifre girişi + göster/gizle düğmesi */
defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ id: string, placeholder?: string, invalid?: boolean, autocomplete?: 'current-password' | 'new-password' }>(), {
  placeholder: undefined,
  invalid: false,
  autocomplete: 'current-password',
})
const emit = defineEmits<{ blur: [] }>()
const visible = ref(false)
const { t } = useLocale()
</script>

<template>
  <AppInput
    :id="id"
    v-model="model"
    :type="visible ? 'text' : 'password'"
    :placeholder="placeholder"
    :invalid="invalid"
    :autocomplete="autocomplete"
    v-bind="$attrs"
    @blur="emit('blur')"
  >
    <template #suffix>
      <button
        type="button"
        class="password-toggle"
        :aria-label="visible ? t('a11y.hidePassword') : t('a11y.showPassword')"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        <AppIcon :name="visible ? 'eye-off' : 'eye'" :size="18" />
      </button>
    </template>
  </AppInput>
</template>

<style scoped>
.password-toggle { display: grid; place-items: center; padding: 4px; border: 0; background: none; color: var(--text-subtle); }
.password-toggle:hover { color: var(--brand-text); }
</style>
