<script setup lang="ts">
/** Molecule: Tek bildirim (toast) */
import type { Toast } from '~/types'
import type { IconName } from '~/utils/icons'

const props = defineProps<{ toast: Toast }>()
const emit = defineEmits<{ dismiss: [id: number] }>()
const { t } = useLocale()

const ICONS_BY_TYPE: Record<Toast['type'], IconName> = { success: 'circle-check', error: 'circle-x', info: 'info', warning: 'alert' }

function runAction() {
  props.toast.action?.handler?.()
  emit('dismiss', props.toast.id)
}
</script>

<template>
  <div class="toast" :class="`toast--${toast.type}`" :role="toast.type === 'error' ? 'alert' : 'status'">
    <AppIcon :name="ICONS_BY_TYPE[toast.type]" :size="22" class="toast__icon" />
    <div class="toast__body">
      <p class="toast__title">
        {{ toast.title }}
      </p>
      <p v-if="toast.message" class="toast__msg">
        {{ toast.message }}
      </p>
      <NuxtLink v-if="toast.action?.to" :to="toast.action.to" class="toast__action" @click="emit('dismiss', toast.id)">
        {{ toast.action.label }}
      </NuxtLink>
      <button v-else-if="toast.action?.handler" type="button" class="toast__action" @click="runAction">
        {{ toast.action.label }}
      </button>
    </div>
    <button type="button" class="toast__close" :aria-label="t('common.close')" @click="emit('dismiss', toast.id)">
      <AppIcon name="close" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.toast {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: min(380px, calc(100vw - 32px));
  padding: 14px 14px 14px 16px;
  border-left: 4px solid var(--badge);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
  pointer-events: auto;
}

.toast--success { border-left-color: var(--success); }
.toast--error { border-left-color: var(--danger); }
.toast--warning { border-left-color: var(--warning); }
.toast--success .toast__icon { color: var(--success); }
.toast--error .toast__icon { color: var(--danger); }
.toast--warning .toast__icon { color: var(--warning); }
.toast--info .toast__icon { color: var(--badge); }
.toast__body { flex: 1; min-width: 0; }
.toast__title { font-size: var(--fs-base); font-weight: 500; }
.toast__msg { margin-top: 2px; font-size: var(--fs-sm); color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.toast__action {
  margin-top: 6px;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--fs-sm);
  font-weight: 500;
  color: var(--brand-text);
  text-decoration: underline;
}

.toast__close { padding: 2px; border: 0; background: none; color: var(--text-subtle); }
</style>
