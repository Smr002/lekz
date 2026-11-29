<script setup lang="ts">
import { CURRENCIES, type Currency } from '#shared/constants/currencies'

defineProps<{ currency: Currency }>()
const emit = defineEmits<{ choose: [currency: Currency] }>()
const { t } = useI18n()
</script>

<template>
  <IosGroup :title="t('settings.baseCurrency')">
    <button v-for="code in CURRENCIES" :key="code" type="button" class="block w-full text-left active:bg-separator" @click="emit('choose', code)">
      <IosRow :title="code">
        <template #trailing><span v-if="code === currency" class="text-accent">✓</span></template>
      </IosRow>
    </button>
  </IosGroup>
</template>
