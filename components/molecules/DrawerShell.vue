<script setup lang="ts">
/** Molecule: Yandan açılan çekmece (mini sepet, mobil menü, mobil filtre paneli) */
const open = defineModel<boolean>('open', { required: true })

withDefaults(defineProps<{ title?: string, side?: 'left' | 'right', width?: string, bodyPadding?: boolean }>(), {
  title: undefined,
  side: 'right',
  width: '420px',
  bodyPadding: true,
})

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
    <Transition :name="`drawer-${side}`" appear>
      <div v-if="open" class="drawer" :class="`drawer--${side}`" @mousedown.self="close">
        <aside ref="panel" class="drawer__panel" :style="{ width }" role="dialog" aria-modal="true" :aria-labelledby="titleId">
          <header class="drawer__header">
            <slot name="header">
              <h2 :id="titleId" class="drawer__title">
                {{ title }}
              </h2>
            </slot>
            <button type="button" class="drawer__close" :aria-label="t('common.close')" @click="close">
              <AppIcon name="close" :size="22" />
            </button>
          </header>
          <div class="drawer__body" :class="{ 'drawer__body--padded': bodyPadding }">
            <slot />
          </div>
          <footer v-if="$slots.footer" class="drawer__footer">
            <slot name="footer" />
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer {
  position: fixed;
  inset: 0;
  z-index: var(--z-drawer);
  display: flex;
  background: var(--overlay);
}

.drawer--right { justify-content: flex-end; }

.drawer__panel {
  display: flex;
  flex-direction: column;
  max-width: 100vw;
  height: 100%;
  background: var(--surface);
  box-shadow: var(--shadow-lg);
}

.drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 64px;
  padding: 0 12px 0 20px;
  border-bottom: 1px solid var(--border-soft);
}

.drawer__title { font-size: var(--fs-lg); font-weight: 500; color: var(--brand-text); }
.drawer__close { display: grid; place-items: center; width: 40px; height: 40px; border: 0; background: none; color: var(--brand-text); }
.drawer__body { flex: 1; overflow-y: auto; overscroll-behavior: contain; }
.drawer__body--padded { padding: 4px 20px 20px; }
.drawer__footer { padding: 16px 20px; border-top: 1px solid var(--border-soft); background: var(--surface); }

.drawer-right-enter-active,
.drawer-right-leave-active,
.drawer-left-enter-active,
.drawer-left-leave-active { transition: background-color 0.25s; }
.drawer-right-enter-active .drawer__panel,
.drawer-right-leave-active .drawer__panel,
.drawer-left-enter-active .drawer__panel,
.drawer-left-leave-active .drawer__panel { transition: transform 0.28s var(--ease); }
.drawer-right-enter-from,
.drawer-right-leave-to,
.drawer-left-enter-from,
.drawer-left-leave-to { background-color: transparent; }
.drawer-right-enter-from .drawer__panel,
.drawer-right-leave-to .drawer__panel { transform: translateX(100%); }
.drawer-left-enter-from .drawer__panel,
.drawer-left-leave-to .drawer__panel { transform: translateX(-100%); }
</style>
