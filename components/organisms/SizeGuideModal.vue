<script setup lang="ts">
/** Organism: Beden tablosu ("Bedenimi Bul") */
const ui = useUiStore()
const { t } = useLocale()

const open = computed({
  get: () => ui.activeModal === 'sizeGuide',
  set: (value: boolean) => {
    if (!value) ui.closeModal()
  },
})

const ROWS = [
  ['XS', '84-88', '70-74', '160-165'],
  ['S', '88-94', '74-80', '165-172'],
  ['M', '94-100', '80-86', '172-178'],
  ['L', '100-106', '86-92', '178-184'],
  ['XL', '106-112', '92-98', '184-190'],
  ['2XL', '112-118', '98-104', '188-194'],
  ['3XL', '118-124', '104-110', '190-196'],
]
</script>

<template>
  <ModalShell v-model:open="open" size="md" :title="t('sizeGuide.title')">
    <p class="size-guide__intro">
      {{ t('sizeGuide.intro') }}
    </p>
    <div class="size-guide__scroll">
      <table class="size-guide">
        <thead>
          <tr>
            <th scope="col">
              {{ t('product.size') }}
            </th>
            <th scope="col">
              {{ t('sizeGuide.chest') }}
            </th>
            <th scope="col">
              {{ t('sizeGuide.waist') }}
            </th>
            <th scope="col">
              {{ t('sizeGuide.height') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in ROWS" :key="row[0]">
            <th scope="row">
              {{ row[0] }}
            </th>
            <td v-for="cell in row.slice(1)" :key="cell">
              {{ cell }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </ModalShell>
</template>

<style scoped>
.size-guide__intro { margin-bottom: 16px; font-size: var(--fs-base); color: var(--text-muted); }
.size-guide__scroll { overflow-x: auto; }
.size-guide { width: 100%; border-collapse: collapse; font-size: var(--fs-base); text-align: center; }
.size-guide th, .size-guide td { padding: 10px; border-bottom: 1px solid var(--border-soft); }
.size-guide thead th { background: var(--surface-2); color: var(--brand-text); font-weight: 500; }
.size-guide tbody th { font-weight: 500; color: var(--brand-text); }
</style>
