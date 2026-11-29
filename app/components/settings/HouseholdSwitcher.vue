<script setup lang="ts">
import type { HouseholdSummary } from '#shared/types/household'

defineProps<{ households: HouseholdSummary[]; currentId: string | null }>()
const emit = defineEmits<{ select: [householdId: string] }>()
const { t } = useI18n()
</script>

<template>
  <IosGroup :title="t('settings.households')">
    <button v-for="household in households" :key="household.id" type="button" class="block w-full text-left active:bg-separator" @click="emit('select', household.id)">
      <IosRow :title="household.name" :subtitle="t(`roles.${household.role}`)">
        <template #trailing><span v-if="household.id === currentId" class="text-accent">✓</span></template>
      </IosRow>
    </button>
  </IosGroup>
</template>
