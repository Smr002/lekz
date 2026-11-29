<script setup lang="ts">
useSyncLifecycle()
</script>

<template>
  <div class="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+5rem)]">
    <slot />
    <AppNav />
  </div>
</template>
