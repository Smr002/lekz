<script setup lang="ts">
defineProps<{ pending: boolean; nameError: string | null; formError: string | null }>()
const emit = defineEmits<{ submit: [name: string] }>()
const { t } = useI18n()
const name = ref('')
</script>

<template>
  <form class="space-y-3" novalidate @submit.prevent="emit('submit', name)">
    <UiTextField v-model="name" :label="t('settings.newHousehold')" :error="nameError ?? undefined" />
    <p v-if="formError" role="alert" class="text-[13px] text-danger">{{ formError }}</p>
    <UiButton type="submit" :loading="pending">{{ t('settings.createHousehold') }}</UiButton>
  </form>
</template>
