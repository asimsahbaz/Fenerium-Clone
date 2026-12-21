<script setup lang="ts">
/** Organism: Sipariş detayı — durum zaman çizelgesi, ürünler, adres, ödeme ve tutarlar */
import type { Order, OrderStatus } from '~/types'

const props = withDefaults(defineProps<{ order: Order, showTimeline?: boolean }>(), { showTimeline: true })
const { t, price, date, size } = useLocale()
// Sipariş satırları kayıt anındaki metni tutar; ekranda seçili dildeki ürün adı/rengi gösterilir
const localized = useLocalizedProducts(() => props.order.items.map(i => i.productId))
const itemName = (item: Order['items'][number]) => (item.giftCard ? t('giftCard.title') : localized.value.get(item.productId)?.name ?? item.name)
const itemLink = (item: Order['items'][number]) => (item.giftCard ? '/hediye-karti' : `/urun/${item.slug}`)
const giftCodes = computed(() => props.order.items.flatMap(i => (i.giftCard ? i.giftCard.codes.map(code => ({ code, amount: i.giftCard!.amount, recipient: i.giftCard!.recipient })) : [])))

const FLOW: OrderStatus[] = ['received', 'preparing', 'shipped', 'delivered']
const reached = computed(() => new Set(props.order.timeline.map(e => e.status)))
const eventDate = (s: OrderStatus) => props.order.timeline.find(e => e.status === s)?.date

const paymentText = computed(() => {
  const p = props.order.payment
  if (p.method === 'card') return `${t('order.card', { brand: (p.cardBrand ?? 'other').toUpperCase() })} · ${p.installments > 1 ? t('order.installments', { n: p.installments }) : t('product.single')}`
  if (p.method === 'gift-card') return t('order.paymentGiftCard')
  return t('order.transfer')
})
const digitalOnly = computed(() => props.order.items.every(i => i.giftCard))
</script>

<template>
  <div class="order-detail">
    <ol v-if="showTimeline && order.status !== 'cancelled'" class="order-detail__timeline" :aria-label="t('order.timeline')">
      <li v-for="s in FLOW" :key="s" :class="{ 'is-done': reached.has(s), 'is-current': order.status === s }">
        <span class="order-detail__dot" aria-hidden="true"><AppIcon v-if="reached.has(s)" name="check" :size="14" :stroke-width="3" /></span>
        <span class="order-detail__step">{{ t(`order.statuses.${s}`) }}</span>
        <time v-if="eventDate(s)" class="order-detail__date" :datetime="eventDate(s)">{{ date(eventDate(s) ?? '') }}</time>
      </li>
    </ol>

    <section class="order-detail__section">
      <h3>{{ t('order.items') }}</h3>
      <ul class="order-detail__items">
        <li v-for="item in order.items" :key="`${item.productId}-${item.size}-${item.customization?.number ?? ''}`" class="order-detail__item">
          <NuxtLink :to="itemLink(item)" class="order-detail__thumb">
            <AppImage :src="item.image" :alt="itemName(item)" :width="60" :height="80" />
          </NuxtLink>
          <div class="order-detail__item-body">
            <NuxtLink :to="itemLink(item)" class="order-detail__name">
              {{ itemName(item) }}
            </NuxtLink>
            <p class="order-detail__meta">
              <span v-if="item.size">{{ t('cart.sizeLabel', { size: size(item.size) }) }} · </span>{{ t('common.piece', { n: item.quantity }) }}
              <span v-if="item.customization"> · {{ t('cart.customizationLabel', { name: item.customization.name, number: item.customization.number }) }}</span>
              <span v-if="item.giftCard"> · {{ t('cart.giftCardLine', { recipient: item.giftCard.recipient, sender: item.giftCard.sender }) }}</span>
            </p>
          </div>
          <AppPrice :value="item.lineTotal" />
        </li>
      </ul>
    </section>

    <section v-if="giftCodes.length" class="order-detail__section order-detail__gift">
      <h3>{{ t('order.giftCardCodes') }}</h3>
      <ul>
        <li v-for="g in giftCodes" :key="g.code">
          <code>{{ g.code }}</code><span>{{ price(g.amount) }} · {{ g.recipient }}</span>
        </li>
      </ul>
      <p class="order-detail__text">
        {{ t('order.giftCardCodesHint') }}
      </p>
    </section>

    <div class="order-detail__grid">
      <section class="order-detail__section">
        <h3>{{ t('order.address') }}</h3>
        <address class="order-detail__address">
          <strong>{{ order.shippingAddress.title }}</strong> — {{ order.shippingAddress.firstName }} {{ order.shippingAddress.lastName }}<br>
          {{ order.shippingAddress.neighborhood }} {{ order.shippingAddress.line }}<br>
          {{ order.shippingAddress.district }} / {{ order.shippingAddress.city }}<br>
          {{ formatPhone(order.shippingAddress.phone) }}
        </address>
      </section>
      <section class="order-detail__section">
        <h3>{{ t('order.payment') }} & {{ t('order.shippingMethod') }}</h3>
        <p class="order-detail__text">
          {{ paymentText }}
        </p>
        <p class="order-detail__text">
          {{ digitalOnly ? t('checkout.digitalDelivery') : t(`order.shippingNames.${order.shippingMethod}`) }}
        </p>
        <p v-if="order.trackingNo" class="order-detail__text">
          {{ t('order.trackingNo') }}: <NuxtLink :to="`/kargo-takip?no=${order.trackingNo}`" class="order-detail__track">{{ order.trackingNo }}</NuxtLink>
        </p>
      </section>
      <section class="order-detail__section">
        <h3>{{ t('cart.summary') }}</h3>
        <dl class="order-detail__totals">
          <div><dt>{{ t('cart.subtotal') }}</dt><dd>{{ price(order.totals.subtotal) }}</dd></div>
          <div v-if="order.totals.campaignDiscount"><dt>{{ t('cart.campaignDiscount') }}</dt><dd>-{{ price(order.totals.campaignDiscount) }}</dd></div>
          <div v-if="order.totals.couponDiscount"><dt>{{ t('cart.couponDiscount') }} ({{ order.couponCode }})</dt><dd>-{{ price(order.totals.couponDiscount) }}</dd></div>
          <div v-if="order.totals.customizationTotal"><dt>{{ t('cart.customization') }}</dt><dd>{{ price(order.totals.customizationTotal) }}</dd></div>
          <div><dt>{{ t('cart.shipping') }}</dt><dd>{{ order.totals.shipping ? price(order.totals.shipping) : t('common.free') }}</dd></div>
          <div v-if="order.totals.giftCardPayment"><dt>{{ t('order.giftCardPayment', { code: order.giftCardCode ?? '' }) }}</dt><dd>-{{ price(order.totals.giftCardPayment) }}</dd></div>
          <div class="is-total"><dt>{{ t('cart.total') }}</dt><dd>{{ price(order.totals.total) }}</dd></div>
        </dl>
      </section>
    </div>
  </div>
</template>

<style scoped>
.order-detail__gift ul { display: flex; flex-direction: column; gap: 8px; margin-bottom: 8px; }
.order-detail__gift li { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.order-detail__gift code { padding: 6px 10px; border-radius: 6px; background: var(--surface-2); font-family: ui-monospace, monospace; font-size: var(--fs-base); letter-spacing: 1px; color: var(--brand-text); user-select: all; }
.order-detail { display: flex; flex-direction: column; gap: 24px; }
.order-detail__timeline { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 20px; border-radius: var(--radius); background: var(--surface-2); }
.order-detail__timeline li { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--text-subtle); }
.order-detail__timeline li:not(:last-child)::after { content: ''; position: absolute; top: 13px; left: calc(50% + 18px); right: calc(-50% + 18px); height: 2px; background: var(--border); }
.order-detail__timeline li.is-done:not(:last-child)::after { background: var(--success); }
.order-detail__dot { display: grid; place-items: center; width: 28px; height: 28px; border: 2px solid var(--border); border-radius: 50%; background: var(--surface); }
.is-done .order-detail__dot { border-color: var(--success); background: var(--success); color: #fff; }
.is-done { color: var(--text) !important; }
.is-current .order-detail__step { font-weight: 500; color: var(--brand-text); }
.order-detail__step { font-size: var(--fs-sm); }
.order-detail__date { font-size: var(--fs-xs); color: var(--text-muted); }
.order-detail__section h3 { margin-bottom: 12px; font-size: var(--fs-md); font-weight: 500; color: var(--brand-text); }
.order-detail__items { border-top: 1px solid var(--border-soft); }
.order-detail__item { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--border-soft); }
.order-detail__thumb { width: 54px; flex-shrink: 0; }
.order-detail__item-body { flex: 1; min-width: 0; }
.order-detail__name { font-size: var(--fs-base); }
.order-detail__meta { font-size: var(--fs-sm); color: var(--text-muted); }
.order-detail__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.order-detail__address, .order-detail__text { font-style: normal; font-size: var(--fs-base); line-height: 1.6; color: var(--text-2); }
.order-detail__track { color: var(--badge); text-decoration: underline; }
.order-detail__totals { margin: 0; display: flex; flex-direction: column; gap: 6px; font-size: var(--fs-base); }
.order-detail__totals div { display: flex; justify-content: space-between; gap: 8px; }
.order-detail__totals dd { margin: 0; font-weight: 500; }
.order-detail__totals .is-total { padding-top: 8px; border-top: 1px solid var(--border-soft); color: var(--brand-text); font-size: var(--fs-md); }

@media (max-width: 900px) {
  .order-detail__grid { grid-template-columns: 1fr; }
  .order-detail__timeline { grid-template-columns: repeat(2, 1fr); row-gap: 16px; }
  .order-detail__timeline li::after { display: none; }
}
</style>
