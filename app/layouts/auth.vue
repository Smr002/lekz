<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div class="grid min-h-dvh place-items-center pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] py-[max(1.5rem,env(safe-area-inset-top),env(safe-area-inset-bottom))]">
    <div class="glass w-full max-w-md rounded-[2rem] p-5 sm:p-8">
      <div class="flex items-center gap-3">
        <img src="/icon-192.png" width="44" height="44" alt="" class="brand-mark">
        <span class="text-lg font-bold tracking-tight">{{ t('app.name') }}</span>
      </div>
      <slot />
    </div>
  </div>
</template>
