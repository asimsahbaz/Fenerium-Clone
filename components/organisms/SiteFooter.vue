<script setup lang="ts">
/** Organism: Site alt bilgisi — bağlantı sütunları, e-bülten, iletişim şeridi, ödeme logoları */
const { t } = useLocale()
const toast = useToast()
const year = new Date().getFullYear()

const SOCIAL = [
  { icon: 'linkedin', label: 'LinkedIn' },
  { icon: 'instagram', label: 'Instagram' },
  { icon: 'x-logo', label: 'X' },
  { icon: 'facebook', label: 'Facebook' },
  { icon: 'youtube', label: 'YouTube' },
] as const

function onSubscribe() {
  toast.success(t('footer.newsletterSuccess'))
}
</script>

<template>
  <footer class="footer">
    <div class="footer__watermark" aria-hidden="true" />
    <div class="container footer__inner">
      <div class="footer__crest">
        <AppLogo compact />
      </div>

      <div class="footer__columns">
        <section v-for="col in FOOTER_COLUMNS" :key="col.titleKey" class="footer__col">
          <h2 class="footer__heading">
            {{ t(col.titleKey) }}
          </h2>
          <ul class="footer__links">
            <li v-for="link in col.links" :key="link.to">
              <NuxtLink :to="link.to">
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </section>
      </div>

      <div class="footer__newsletter">
        <NewsletterForm @subscribe="onSubscribe" />
      </div>

      <div class="footer__contact">
        <ul class="footer__social" :aria-label="t('footer.social')">
          <li v-for="s in SOCIAL" :key="s.label">
            <a href="#" :aria-label="`${s.label} (demo)`" @click.prevent>
              <AppIcon :name="s.icon" :size="22" :stroke-width="2" />
            </a>
          </li>
        </ul>
        <NuxtLink to="/magazalar" class="footer__contact-cell">
          <AppIcon name="pin" :size="24" :stroke-width="2.2" />{{ t('footer.nearestStore') }}
        </NuxtLink>
        <p class="footer__contact-cell footer__contact-cell--muted">
          {{ t('footer.hours') }}
        </p>
        <a href="tel:08500000000" class="footer__contact-cell footer__phone">
          <AppIcon name="phone" :size="24" :stroke-width="2.2" />{{ t('footer.phone') }}
        </a>
      </div>
    </div>

    <div class="footer__bottom">
      <div class="container footer__bottom-inner">
        <p class="footer__copy">
          {{ t('footer.rights', { year }) }}
        </p>
        <ul class="footer__payments" aria-label="Ödeme yöntemleri">
          <li class="pay pay--visa">
            VISA
          </li>
          <li class="pay pay--mc">
            <span /><span />
          </li>
          <li class="pay pay--troy">
            troy
          </li>
        </ul>
      </div>
      <p class="container footer__disclaimer">
        {{ t('footer.disclaimer') }}
      </p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  margin-top: 40px;
  background: var(--surface-3);
  overflow: hidden;
}

.footer__watermark {
  position: absolute;
  left: -120px;
  bottom: 60px;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  background: radial-gradient(circle, var(--surface-muted) 0 55%, transparent 56%);
  opacity: 0.7;
}

.footer__inner { position: relative; padding-block: 32px 40px; }
.footer__crest { display: flex; justify-content: center; margin-bottom: 40px; }
.footer__columns { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; }
.footer__heading { margin-bottom: 18px; font-size: 15px; font-weight: 500; color: var(--text-subtle); }
.footer__links { display: flex; flex-direction: column; gap: 14px; }
.footer__links a { font-size: 13px; color: var(--text); }
.footer__links a:hover { color: var(--brand-text); text-decoration: underline; }
.footer__newsletter { display: flex; justify-content: center; margin-top: 40px; }

.footer__contact {
  display: grid;
  grid-template-columns: auto 1fr 1.2fr auto;
  align-items: stretch;
  margin-top: 56px;
  border: 1px solid var(--border-soft);
  border-radius: var(--radius);
  background: var(--surface);
}

.footer__social { display: flex; align-items: center; gap: 18px; padding: 24px 28px; color: var(--c-navy); }
:global(html.dark) .footer__social { color: var(--brand-text); }
.footer__social a:hover { opacity: 0.7; }

.footer__contact-cell {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 28px;
  border-left: 1px solid var(--border-soft);
  font-size: var(--fs-md);
  color: var(--brand-text);
}

.footer__contact-cell--muted { font-size: var(--fs-base); color: var(--text-2); }
.footer__phone { font-size: var(--fs-lg); font-weight: 500; }

.footer__bottom { position: relative; padding-block: 18px 22px; background: var(--surface-muted); }
.footer__bottom-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.footer__copy { font-size: var(--fs-sm); font-weight: 500; color: var(--c-gray-600); }
:global(html.dark) .footer__copy { color: var(--text-muted); }
.footer__payments { display: flex; align-items: center; gap: 10px; }

.pay { display: grid; place-items: center; height: 24px; font-weight: 900; font-style: italic; font-size: 15px; }
.pay--visa { color: #1a1f71; letter-spacing: 0.02em; }
:global(html.dark) .pay--visa { color: #e6e9ff; }
.pay--troy { color: #146672; font-style: normal; font-family: var(--font); font-weight: 700; }
.pay--mc { display: flex; }
.pay--mc span { width: 18px; height: 18px; border-radius: 50%; background: #eb001b; }
.pay--mc span + span { margin-left: -7px; background: #f79e1b; opacity: 0.9; }

.footer__disclaimer { margin-top: 10px; font-size: var(--fs-xs); color: var(--text-muted); }

@media (max-width: 1023px) {
  .footer__columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .footer__contact { grid-template-columns: 1fr 1fr; }
  .footer__contact-cell:nth-child(3) { border-left: 0; border-top: 1px solid var(--border-soft); }
  .footer__contact-cell:nth-child(4) { border-top: 1px solid var(--border-soft); }
}

@media (max-width: 600px) {
  .footer__columns { gap: 28px 16px; }
  .footer__contact { grid-template-columns: 1fr; }
  .footer__contact-cell { border-left: 0; border-top: 1px solid var(--border-soft); }
  .footer__social { justify-content: center; }
  .footer__bottom-inner { flex-direction: column; }
}
</style>
