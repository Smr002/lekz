<script setup lang="ts">
import { LOCALES, type Locale } from '#shared/constants/locales'

defineProps<{ locale: Locale }>()
const emit = defineEmits<{ choose: [locale: Locale] }>()
const { t } = useI18n()
</script>

<template>
  <IosGroup :title="t('settings.language')">
    <button v-for="code in LOCALES" :key="code" type="button" class="block w-full text-left active:bg-separator" @click="emit('choose', code)">
      <IosRow :title="t(`settings.locales.${code}`)">
        <template #trailing><span v-if="code === locale" class="text-accent">✓</span></template>
      </IosRow>
    </button>
  </IosGroup>
</template>
