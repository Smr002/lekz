<script setup lang="ts">
useSyncLifecycle()
</script>

<template>
  <div class="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+5.5rem)] lg:pb-6 lg:pl-56">
    <AppNav />
    <slot />
  </div>
</template>
