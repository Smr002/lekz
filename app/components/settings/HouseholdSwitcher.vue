<script setup lang="ts">
import type { HouseholdSummary } from '#shared/types/household'

defineProps<{ households: HouseholdSummary[]; currentId: string | null }>()
const emit = defineEmits<{ select: [householdId: string] }>()
const { t } = useI18n()
</script>

<template>
  <IosGroup :title="t('settings.households')">
    <button v-for="household in households" :key="household.id" type="button" class="row-control" :aria-pressed="household.id === currentId" @click="emit('select', household.id)">
      <IosRow :title="household.name" :subtitle="t(`roles.${household.role}`)">
        <template #trailing><span v-if="household.id === currentId" class="text-accent" aria-hidden="true">✓</span></template>
      </IosRow>
    </button>
  </IosGroup>
</template>
