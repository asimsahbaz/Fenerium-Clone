<script setup lang="ts">
/** Molecule: Sipariş özeti satırı (Siparişlerim listesi) */
import type { Order, OrderStatus } from '~/types'

const props = defineProps<{ order: Order }>()
const { t, date } = useLocale()

const STATUS_VARIANT: Record<OrderStatus, 'success' | 'gray' | 'blue' | 'danger' | 'outline'> = {
  received: 'outline',
  preparing: 'outline',
  shipped: 'blue',
  delivered: 'success',
  cancelled: 'danger',
}

const thumbs = computed(() => props.order.items.slice(0, 4))
const extra = computed(() => Math.max(0, props.order.items.length - 4))
</script>

<template>
  <article class="order-card">
    <header class="order-card__head">
      <div>
        <p class="order-card__label">
          {{ t('order.number') }}
        </p>
        <p class="order-card__value">
          {{ order.orderNumber }}
        </p>
      </div>
      <div>
        <p class="order-card__label">
          {{ t('order.date') }}
        </p>
        <p class="order-card__value">
          {{ date(order.createdAt) }}
        </p>
      </div>
      <div>
        <p class="order-card__label">
          {{ t('cart.total') }}
        </p>
        <p class="order-card__value">
          <AppPrice :value="order.totals.total" />
        </p>
      </div>
      <AppBadge :variant="STATUS_VARIANT[order.status]" size="md" class="order-card__status">
        {{ t(`order.statuses.${order.status}`) }}
      </AppBadge>
    </header>
    <div class="order-card__body">
      <ul class="order-card__thumbs">
        <li v-for="item in thumbs" :key="`${item.productId}-${item.size}`">
          <AppImage :src="item.image" :alt="item.name" :width="60" :height="80" />
        </li>
        <li v-if="extra" class="order-card__extra">
          +{{ extra }}
        </li>
      </ul>
      <p class="order-card__count">
        {{ t('account.orders.itemsCount', { n: order.totals.itemCount }) }}
      </p>
      <AppButton :to="`/hesabim/siparislerim/${order.id}`" variant="outline" size="sm">
        {{ t('account.orders.view') }}
      </AppButton>
    </div>
  </article>
</template>

<style scoped>
.order-card { border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); }

.order-card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 32px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--border-soft);
  background: var(--surface-3);
}

.order-card__label { font-size: var(--fs-xs); color: var(--text-subtle); }
.order-card__value { font-size: var(--fs-base); font-weight: 500; }
.order-card__status { margin-left: auto; }
.order-card__body { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding: 16px 18px; }
.order-card__thumbs { display: flex; gap: 8px; }
.order-card__thumbs li { width: 48px; }

.order-card__extra {
  display: grid;
  place-items: center;
  height: 64px;
  border-radius: 2px;
  background: var(--surface-muted);
  font-size: var(--fs-sm);
  color: var(--text-muted);
}

.order-card__count { flex: 1; font-size: var(--fs-sm); color: var(--text-muted); }
</style>
