<script setup lang="ts">
/**
 * Atom: Kurgusal "Tribün Store" logosu (arma + ayraç + yazı).
 * Hedef sitenin logosu kopyalanmamıştır; yalnızca yerleşim (arma | ayraç | yazı) benzetilmiştir.
 */
withDefaults(defineProps<{ compact?: boolean, light?: boolean }>(), { compact: false, light: false })
</script>

<template>
  <span class="logo" :class="{ 'logo--compact': compact, 'logo--light': light }">
    <svg class="logo__crest" viewBox="-26 -28 52 58" aria-hidden="true">
      <circle cx="0" cy="1" r="25" class="logo__ring" />
      <path d="M0 -17 L15 -11.5 L13.5 4.5 Q10.5 14.5 0 19.5 Q-10.5 14.5 -13.5 4.5 L-15 -11.5 Z" class="logo__shield" />
      <path d="M-15 -4 H15 V3 H-15 Z" class="logo__band" />
      <polygon points="0,-9.5 2.4,-4.3 8,-3.7 3.8,0.1 5,5.6 0,2.8 -5,5.6 -3.8,0.1 -8,-3.7 -2.4,-4.3" class="logo__star" />
    </svg>
    <template v-if="!compact">
      <span class="logo__sep" aria-hidden="true" />
      <span class="logo__word">TRİBÜN<span class="logo__store">STORE</span></span>
    </template>
    <span class="sr-only">Tribün Store</span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 18px;
  color: var(--brand-text);
}

.logo__crest { width: 46px; height: 46px; }
.logo__ring { fill: #fff; stroke: var(--c-yellow); stroke-width: 2.5; }
.logo__shield { fill: var(--c-navy); }
.logo__band { fill: var(--c-yellow); }
.logo__star { fill: #fff; }

.logo__sep {
  width: 2px;
  height: 48px;
  background: var(--c-gray-300);
}

.logo__word {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  font-family: var(--font-display);
  font-size: 40px;
  line-height: 1;
  letter-spacing: 0.08em;
}

.logo__store {
  padding: 2px 6px 0;
  border-radius: 2px;
  background: var(--c-yellow);
  color: var(--c-navy);
  font-size: 18px;
  letter-spacing: 0.12em;
}

.logo--light { color: #fff; }

@media (max-width: 767px) {
  .logo { gap: 10px; }
  .logo__crest { width: 34px; height: 34px; }
  .logo__sep { height: 30px; }
  .logo__word { font-size: 28px; }
  .logo__store { font-size: 13px; }
}
</style>
