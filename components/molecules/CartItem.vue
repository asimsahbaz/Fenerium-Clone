<script setup lang="ts">
/**
 * Molecule: Sepet satırı. Adet seçici dışarıdan `quantity` slot'u ile verilir
 * (molecule başka molecule içe aktarmaz — bkz. AGENTS.md).
 */
import type { CartItem } from '~/types'

const props = withDefaults(defineProps<{ item: CartItem, compact?: boolean }>(), { compact: false })
const emit = defineEmits<{ remove: [id: string] }>()

const { t, size } = useLocale()
const lineTotal = computed(() => props.item.price * props.item.quantity)
// Hediye kartı satırı ürün sayfasına değil hediye kartı sayfasına gider; adı seçili dilde gösterilir
const link = computed(() => (props.item.giftCard ? '/hediye-karti' : `/urun/${props.item.slug}`))
const displayName = computed(() => (props.item.giftCard ? t('giftCard.title') : props.item.name))
</script>

<template>
  <article class="cart-item" :class="{ 'cart-item--compact': compact }">
    <NuxtLink :to="link" class="cart-item__image">
      <AppImage :src="item.image" :alt="displayName" rounded />
    </NuxtLink>
    <div class="cart-item__body">
      <p class="cart-item__brand">
        {{ item.brandName }}
      </p>
      <NuxtLink :to="link" class="cart-item__name">
        {{ displayName }}
      </NuxtLink>
      <ul class="cart-item__meta">
        <li v-if="item.size">
          {{ t('cart.sizeLabel', { size: size(item.size) }) }}
        </li>
        <li v-if="item.giftCard">
          {{ t('cart.giftCardLine', { recipient: item.giftCard.recipient, sender: item.giftCard.sender }) }}
        </li>
        <li v-else>
          {{ t('cart.colorLabel', { color: item.colorName }) }}
        </li>
        <li v-if="item.customization" class="cart-item__custom">
          <AppIcon name="shirt" :size="14" />
          {{ t('cart.customizationLabel', { name: item.customization.name, number: item.customization.number }) }}
        </li>
      </ul>
      <AppBadge v-if="item.cartDiscountRate > 0" variant="blue">
        {{ t('cart.lineDiscount', { rate: Math.round(item.cartDiscountRate * 100) }) }}
      </AppBadge>
      <div class="cart-item__footer">
        <slot name="quantity" />
        <div class="cart-item__prices">
          <AppPrice v-if="item.oldPrice" :value="item.oldPrice * item.quantity" variant="old" />
          <AppPrice :value="lineTotal" variant="strong" />
        </div>
      </div>
    </div>
    <button type="button" class="cart-item__remove" :aria-label="`${t('cart.remove')}: ${displayName}`" @click="emit('remove', item.id)">
      <AppIcon name="trash" :size="18" />
    </button>
  </article>
</template>

<style scoped>
.cart-item {
  position: relative;
  display: grid;
  grid-template-columns: 110px 1fr;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--border-soft);
}

.cart-item--compact { grid-template-columns: 76px 1fr; gap: 12px; }
.cart-item__image { display: block; }
.cart-item__body { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding-right: 32px; }
.cart-item__brand { font-size: var(--fs-xs); color: var(--text-subtle); text-transform: uppercase; letter-spacing: 0.04em; }
.cart-item__name { font-size: var(--fs-base); line-height: 1.35; color: var(--text); }
.cart-item__name:hover { color: var(--brand-text); }
.cart-item__meta { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: var(--fs-sm); color: var(--text-muted); }
.cart-item__custom { display: inline-flex; align-items: center; gap: 4px; color: var(--brand-text); }
.cart-item .badge { align-self: flex-start; }

.cart-item__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
  padding-top: 6px;
}

.cart-item__prices { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }

.cart-item__remove {
  position: absolute;
  top: 14px;
  right: 0;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--text-subtle);
}

.cart-item__remove:hover { color: var(--danger); background: var(--surface-muted); }
</style>
