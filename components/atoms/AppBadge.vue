<script setup lang="ts">
/** Atom: Etiket / rozet ("Sepette %40 İndirim", "%42", sayaç baloncuğu...) */
withDefaults(defineProps<{
  variant?: 'blue' | 'navy' | 'yellow' | 'success' | 'danger' | 'gray' | 'outline' | 'count'
  size?: 'sm' | 'md'
}>(), { variant: 'blue', size: 'sm' })
</script>

<template>
  <span class="badge" :class="[`badge--${variant}`, `badge--${size}`]"><slot /></span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border-radius: 1px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
}

.badge--sm { padding: 3px 9px; font-size: var(--fs-xs); }
.badge--md { padding: 5px 12px; font-size: var(--fs-sm); }
.badge--blue { background: var(--badge); color: #fff; }
.badge--navy { background: var(--brand); color: #fff; border-radius: var(--radius); }
.badge--yellow { background: var(--c-yellow); color: var(--c-navy); }
.badge--success { background: color-mix(in srgb, var(--success) 14%, transparent); color: var(--success); border-radius: var(--radius-pill); }
.badge--danger { background: color-mix(in srgb, var(--danger) 12%, transparent); color: var(--danger); border-radius: var(--radius-pill); }
.badge--gray { background: var(--surface-muted); color: var(--text-muted); border-radius: var(--radius-pill); }
.badge--outline { border: 1px solid var(--border-strong); color: var(--brand-text); border-radius: var(--radius-pill); }

.badge--count {
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--radius-pill);
  background: var(--c-yellow);
  color: var(--c-navy);
  font-size: 11px;
  font-weight: 700;
}
</style>
