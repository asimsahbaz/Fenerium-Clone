<script setup lang="ts">
/**
 * Molecule: Modal pencere iskeleti — karartma katmanı, panel, başlık, kapatma düğmesi.
 * Erişilebilirlik: role="dialog", aria-modal, odak tuzağı, Esc ile kapanma (useOverlay).
 */
const open = defineModel<boolean>('open', { required: true })

withDefaults(defineProps<{
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  headerTone?: 'plain' | 'soft'
  labelledby?: string
}>(), { title: undefined, size: 'md', headerTone: 'plain', labelledby: undefined })

const emit = defineEmits<{ close: [] }>()
const { t } = useLocale()
const panel = ref<HTMLElement | null>(null)
const titleId = useId()

function close() {
  open.value = false
  emit('close')
}

useOverlay(open, panel, close)
</script>

<template>
  <Teleport to="body">
    <Transition name="modal" appear>
      <div v-if="open" class="modal" @mousedown.self="close">
        <div
          ref="panel"
          class="modal__panel"
          :class="`modal__panel--${size}`"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="labelledby ?? (title ? titleId : undefined)"
        >
          <header class="modal__header" :class="`modal__header--${headerTone}`">
            <slot name="header">
              <h2 :id="titleId" class="modal__title">
                {{ title }}
              </h2>
            </slot>
            <button type="button" class="modal__close" :aria-label="t('common.close')" @click="close">
              <AppIcon name="close" :size="20" :stroke-width="2.5" />
            </button>
          </header>
          <div class="modal__body">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="modal__footer">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: center;
  padding: 16px;
  background: var(--overlay);
  overflow-y: auto;
}

.modal__panel {
  position: relative;
  width: 100%;
  max-height: calc(100dvh - 32px);
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.modal__panel--sm { max-width: 420px; }
.modal__panel--md { max-width: 640px; }
.modal__panel--lg { max-width: 820px; }
.modal__panel--xl { max-width: 980px; }

.modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
}

.modal__header--soft { background: var(--surface-2); padding: 24px 40px; }
.modal__title { font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }

.modal__close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: var(--surface);
  color: var(--brand-text);
  box-shadow: var(--shadow-sm);
}

.modal__body { padding: 0 24px 24px; overflow-y: auto; }
.modal__header--soft + .modal__body { padding: 28px 40px; }
.modal__footer { padding: 16px 24px; border-top: 1px solid var(--border-soft); }

.modal-enter-active,
.modal-leave-active { transition: opacity 0.2s var(--ease); }
.modal-enter-active .modal__panel,
.modal-leave-active .modal__panel { transition: transform 0.25s var(--ease); }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
.modal-enter-from .modal__panel,
.modal-leave-to .modal__panel { transform: translateY(16px) scale(0.98); }

@media (max-width: 600px) {
  .modal { padding: 0; place-items: end center; }
  .modal__panel { max-height: 92dvh; border-radius: var(--radius-lg) var(--radius-lg) 0 0; }
  .modal__header--soft { padding: 20px; }
  .modal__header--soft + .modal__body { padding: 20px; }
}
</style>
