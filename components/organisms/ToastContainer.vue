<script setup lang="ts">
/** Organism: Bildirim yığını (sağ üst). Ekran okuyucular için aria-live bölgesi. */
const ui = useUiStore()
const { t } = useLocale()
</script>

<template>
  <section class="toasts" :aria-label="t('a11y.notifications')" aria-live="polite">
    <TransitionGroup name="toast">
      <ToastItem v-for="toast in ui.toasts" :key="toast.id" :toast="toast" @dismiss="ui.dismissToast" />
    </TransitionGroup>
  </section>
</template>

<style scoped>
.toasts {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.toast-enter-active,
.toast-leave-active { transition: opacity 0.25s var(--ease), transform 0.25s var(--ease); }
.toast-enter-from { opacity: 0; transform: translateX(24px); }
.toast-leave-to { opacity: 0; transform: translateX(24px); }

@media (max-width: 600px) {
  .toasts { top: auto; bottom: 16px; left: 16px; right: 16px; align-items: center; }
}
</style>
