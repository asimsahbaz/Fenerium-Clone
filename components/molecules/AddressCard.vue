<script setup lang="ts">
/** Molecule: Adres kartı (seçilebilir veya düzenlenebilir) */
import type { Address } from '~/types'

withDefaults(defineProps<{ address: Address, selectable?: boolean, selected?: boolean, actions?: boolean }>(), {
  selectable: false,
  selected: false,
  actions: true,
})
const emit = defineEmits<{ select: [id: string], edit: [address: Address], delete: [id: string], 'make-default': [id: string] }>()
const { t } = useLocale()
</script>

<template>
  <article
    class="address-card"
    :class="{ 'is-selected': selected, 'is-selectable': selectable }"
    @click="selectable && emit('select', address.id)"
  >
    <header class="address-card__head">
      <span v-if="selectable" class="address-card__radio" :class="{ 'is-on': selected }" aria-hidden="true" />
      <h3 class="address-card__title">
        <AppIcon name="pin" :size="16" />{{ address.title }}
      </h3>
      <AppBadge v-if="address.isDefault" variant="outline">
        {{ t('account.addresses.default') }}
      </AppBadge>
    </header>
    <address class="address-card__body">
      <strong>{{ address.firstName }} {{ address.lastName }}</strong><br>
      {{ address.neighborhood }} {{ address.line }}<br>
      {{ address.district }} / {{ address.city }} {{ address.postalCode }}<br>
      {{ formatPhone(address.phone) }}
    </address>
    <footer v-if="actions" class="address-card__actions" @click.stop>
      <AppButton variant="ghost" size="sm" @click="emit('edit', address)">
        <AppIcon name="pencil" :size="14" />{{ t('common.edit') }}
      </AppButton>
      <AppButton v-if="!address.isDefault" variant="ghost" size="sm" @click="emit('make-default', address.id)">
        {{ t('account.addresses.makeDefault') }}
      </AppButton>
      <AppButton variant="ghost" size="sm" class="address-card__delete" @click="emit('delete', address.id)">
        <AppIcon name="trash" :size="14" />{{ t('common.delete') }}
      </AppButton>
    </footer>
  </article>
</template>

<style scoped>
.address-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}

.address-card.is-selectable { cursor: pointer; }
.address-card.is-selectable:hover { border-color: var(--brand-text); }
.address-card.is-selected { border-color: var(--border-strong); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--border-strong); }
.address-card__head { display: flex; align-items: center; gap: 10px; }
.address-card__title { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-md); font-weight: 500; color: var(--brand-text); }
.address-card__radio { width: 18px; height: 18px; border: 1px solid var(--border); border-radius: 50%; }
.address-card__radio.is-on { border: 5px solid var(--brand); }
.address-card .badge { margin-left: auto; }
.address-card__body { font-style: normal; font-size: var(--fs-base); line-height: 1.6; color: var(--text-2); }
.address-card__actions { display: flex; flex-wrap: wrap; gap: 4px; margin-top: auto; padding-top: 8px; border-top: 1px solid var(--border-soft); }
.address-card__delete { color: var(--danger); margin-left: auto; }
</style>
