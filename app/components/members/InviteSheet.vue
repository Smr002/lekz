<script setup lang="ts">
import { HOUSEHOLD_ROLES, type HouseholdRole } from '#shared/constants/roles'

defineProps<{ open: boolean; link: string | null; pending: boolean }>()
const emit = defineEmits<{ create: [role: HouseholdRole]; close: [] }>()

const { t } = useI18n()
const role = ref<HouseholdRole>('member')
const copied = ref(false)
const roleOptions = HOUSEHOLD_ROLES.map((value) => ({ value, label: t(`roles.${value}`) }))

async function share(link: string): Promise<void> {
  if (navigator.share) await navigator.share({ url: link })
  else {
    await navigator.clipboard.writeText(link)
    copied.value = true
  }
}
</script>

<template>
  <IosSheet :open="open" :title="t('members.invite')" @close="emit('close')">
    <div class="space-y-3">
      <UiSelect v-model="role" :label="t('members.role')" :options="roleOptions" />
      <UiButton :loading="pending" @click="emit('create', role)">{{ t('members.createLink') }}</UiButton>
      <template v-if="link">
        <p class="break-all rounded-xl bg-surface p-3 text-[13px]">{{ link }}</p>
        <UiButton variant="plain" @click="share(link)">{{ copied ? t('members.copied') : t('members.share') }}</UiButton>
        <p class="px-1 text-[13px] text-secondary">{{ t('members.linkHint') }}</p>
      </template>
    </div>
  </IosSheet>
</template>
