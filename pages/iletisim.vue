<script setup lang="ts">
/** İletişim — SSG. İletişim bilgileri kurgusaldır; form istemcide doğrulanır ve gönderim simüle edilir. */
import type { SelectOption } from '~/types'

definePageMeta({ layout: 'info' })

const { t } = useLocale()
const toast = useToast()
const auth = useAuthStore()
const sent = ref(false)

const SUBJECTS = ['order', 'return', 'product', 'other'] as const
const subjectOptions = computed<SelectOption<string>[]>(() => SUBJECTS.map(s => ({ value: s, label: t(`info.subjects.${s}`) })))

const { values, errors, submitting, validate, touch, reset } = useFormValidation({
  fullName: '',
  email: '',
  subject: null as string | null,
  orderNo: '',
  message: '',
  consent: false,
}, {
  fullName: [rules.required(), rules.minLength(3), rules.maxLength(60)],
  email: [rules.required(), rules.email()],
  subject: [rules.required()],
  message: [rules.required(), rules.minLength(20), rules.maxLength(1000)],
  consent: [rules.accepted()],
})

// Giriş yapmış kullanıcı için ad ve e-postayı önceden doldur (yalnızca istemcide)
onMounted(() => {
  if (auth.user && !values.email) {
    values.email = auth.user.email
    values.fullName = auth.user.displayName
  }
})

async function submit() {
  if (!validate()) return
  submitting.value = true
  await new Promise(resolve => setTimeout(resolve, 700))
  submitting.value = false
  sent.value = true
  toast.success(t('info.sent'))
  reset()
}

usePageSeo({
  title: () => t('info.contactTitle'),
  description: () => t('info.contactLead'),
})
</script>

<template>
  <article class="contact">
    <h1 class="contact__title">
      <strong>{{ t('info.contactTitle') }}</strong>
    </h1>
    <p class="contact__lead">
      {{ t('info.contactLead') }}
    </p>

    <ul class="contact__channels">
      <li>
        <AppIcon name="phone" :size="22" />
        <div>
          <strong>{{ t('info.callCenter') }}</strong>
          <a href="tel:08500000000">0850 000 00 00</a>
          <span>{{ t('info.callHours') }}</span>
        </div>
      </li>
      <li>
        <AppIcon name="mail" :size="22" />
        <div>
          <strong>{{ t('info.emailLabel') }}</strong>
          <a href="mailto:destek@tribunstore.example">destek@tribunstore.example</a>
        </div>
      </li>
      <li>
        <AppIcon name="pin" :size="22" />
        <div>
          <strong>{{ t('info.hq') }}</strong>
          <span>Örnek Cad. No: 12, Kadıköy / İstanbul</span>
        </div>
      </li>
    </ul>

    <section class="contact__form-wrap" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" class="contact__subtitle">
        {{ t('info.contactForm') }}
      </h2>
      <p v-if="sent" class="contact__sent" role="status">
        <AppIcon name="circle-check" :size="18" />{{ t('info.sent') }}
      </p>
      <form class="contact__form" novalidate @submit.prevent="submit">
        <FormField v-slot="{ id, invalid, describedby }" id="ct-name" :label="t('info.fullName')" :error="errors.fullName" required>
          <AppInput :id="id" v-model="values.fullName" autocomplete="name" :invalid="invalid" :aria-describedby="describedby" @blur="touch('fullName')" />
        </FormField>
        <FormField v-slot="{ id, invalid, describedby }" id="ct-email" :label="t('auth.email')" :error="errors.email" required>
          <AppInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedby" @blur="touch('email')" />
        </FormField>
        <FormField v-slot="{ id, invalid, describedby }" id="ct-subject" :label="t('info.subject')" :error="errors.subject" required>
          <AppSelect :id="id" v-model="values.subject" :options="subjectOptions" :placeholder="t('common.select')" :invalid="invalid" :aria-describedby="describedby" @blur="touch('subject')" />
        </FormField>
        <FormField v-slot="{ id }" id="ct-order" :label="`${t('info.orderNo')} (${t('common.optional')})`">
          <AppInput :id="id" v-model="values.orderNo" placeholder="TS..." />
        </FormField>
        <FormField v-slot="{ id, invalid, describedby }" id="ct-message" :label="t('info.message')" :error="errors.message" :hint="t('info.messageHint')" required class="contact__full">
          <AppTextarea :id="id" v-model="values.message" :rows="6" :maxlength="1000" :invalid="invalid" :aria-describedby="describedby" @blur="touch('message')" />
        </FormField>
        <div class="contact__full">
          <AppCheckbox v-model="values.consent" :invalid="Boolean(errors.consent)">
            <NuxtLink to="/bilgi/kvkk-aydinlatma-metni" target="_blank" class="contact__link">{{ t('info.kvkkLink') }}</NuxtLink> {{ t('info.consent') }}
          </AppCheckbox>
          <p v-if="errors.consent" class="contact__error" role="alert">
            {{ t(errors.consent.key, errors.consent.params) }}
          </p>
        </div>
        <div class="contact__full contact__actions">
          <AppButton type="submit" variant="primary" size="lg" :loading="submitting">
            {{ t('info.send') }}
          </AppButton>
        </div>
      </form>
    </section>
  </article>
</template>

<style scoped>
.contact__title { margin-bottom: 12px; font-size: 40px; font-weight: 400; line-height: 1.15; }
.contact__title strong { font-weight: 700; }
.contact__lead { margin-bottom: 24px; font-size: var(--fs-md); color: var(--text-2); }
.contact__channels { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 36px; }
.contact__channels li { display: flex; gap: 12px; padding: 18px; border-radius: var(--radius); background: var(--surface-2); color: var(--brand-text); }
.contact__channels div { display: flex; flex-direction: column; gap: 2px; font-size: var(--fs-sm); color: var(--text-2); }
.contact__channels strong { color: var(--brand-text); font-weight: 500; }
.contact__channels a { color: var(--text); word-break: break-all; }
.contact__subtitle { margin-bottom: 16px; font-size: var(--fs-xl); font-weight: 500; color: var(--brand-text); }
.contact__sent { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; padding: 12px 14px; border-radius: var(--radius); background: var(--success-soft, #e8f7ee); color: var(--success); font-size: var(--fs-sm); }
.contact__form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
.contact__full { grid-column: 1 / -1; }
.contact__link { color: var(--badge); text-decoration: underline; }
.contact__error { margin-top: 4px; font-size: var(--fs-xs); color: var(--danger); }
.contact__actions { display: flex; justify-content: flex-end; }

@media (max-width: 767px) {
  .contact__title { font-size: 30px; }
  .contact__channels, .contact__form { grid-template-columns: 1fr; }
}
</style>
