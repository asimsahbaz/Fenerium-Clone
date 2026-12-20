<script setup lang="ts">
/** Molecule: E-bülten kayıt formu (simülasyon; e-posta doğrulaması istemcide) */
const emit = defineEmits<{ subscribe: [email: string] }>()
const { t } = useLocale()
const email = ref('')
const error = ref(false)

function submit() {
  error.value = !isEmail(email.value)
  if (error.value) return
  emit('subscribe', email.value.trim())
  email.value = ''
}
</script>

<template>
  <form class="newsletter" novalidate @submit.prevent="submit">
    <p id="newsletter-title" class="newsletter__title">
      {{ t('footer.newsletterTitle') }}
    </p>
    <div class="newsletter__row">
      <AppInput
        v-model="email"
        type="email"
        size="lg"
        :invalid="error"
        :placeholder="t('footer.newsletterPlaceholder')"
        aria-labelledby="newsletter-title"
        autocomplete="email"
        :aria-describedby="error ? 'newsletter-error' : undefined"
      />
      <button type="submit" class="newsletter__btn" :aria-label="t('info.send')">
        <AppIcon name="send" :size="18" />
      </button>
    </div>
    <p v-if="error" id="newsletter-error" class="newsletter__error" role="alert">
      {{ t('validation.email') }}
    </p>
  </form>
</template>

<style scoped>
.newsletter {
  width: 100%;
  max-width: 540px;
  padding: 24px 28px;
  border-radius: var(--radius);
  background: var(--surface-muted);
}

.newsletter__title { margin-bottom: 14px; font-size: 13px; line-height: 1.4; color: var(--brand-text); }
.newsletter__row { display: flex; gap: 10px; }

.newsletter__btn {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  border: 0;
  border-radius: var(--radius);
  background: var(--brand);
  color: #fff;
}

.newsletter__error { margin-top: 6px; font-size: var(--fs-sm); color: var(--danger); }
</style>
