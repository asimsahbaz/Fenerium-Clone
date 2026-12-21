<script setup lang="ts">
/** Molecule: "Sporcuya göre alışveriş" kartı — dikey isim + numaralı forma görseli (kurgusal oyuncular) */
import type { Player } from '~/types'

const props = defineProps<{ player: Player }>()
const to = computed(() => `/kisiye-ozel?isim=${encodeURIComponent(props.player.name.split(' ').slice(-1)[0] ?? '')}&numara=${props.player.number}&brans=${props.player.branch}`)
const { t } = useLocale()
</script>

<template>
  <NuxtLink :to="to" class="player-card" :aria-label="`${player.name} · ${player.number}`">
    <AppImage :src="player.image" :alt="t('a11y.playerJersey', { name: player.name })" />
    <span class="player-card__name" aria-hidden="true">{{ player.name }}</span>
    <span class="player-card__meta">{{ player.position }} · #{{ player.number }}</span>
  </NuxtLink>
</template>

<style scoped>
.player-card {
  position: relative;
  display: block;
  border-radius: var(--radius);
  overflow: hidden;
}

.player-card__name {
  position: absolute;
  left: 18px;
  bottom: 18px;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-size: 34px;
  font-weight: 500;
  line-height: 1;
  color: var(--c-navy);
  opacity: 0.7;
}

.player-card__meta {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: var(--c-yellow);
  color: var(--c-navy);
  font-size: var(--fs-xs);
  font-weight: 500;
}

@media (max-width: 767px) {
  .player-card__name { font-size: 24px; }
}
</style>
