<script setup lang="ts">
import { HOUSEHOLD_ROLES, type HouseholdRole } from '#shared/constants/roles'
import type { MemberDto } from '#shared/types/member'

const props = defineProps<{ member: MemberDto; canManage: boolean }>()
const emit = defineEmits<{ role: [role: HouseholdRole]; remove: [] }>()

const { t } = useI18n()
const isConfirming = ref(false)
const roleModel = computed({
  get: () => props.member.role,
  set: (role: HouseholdRole) => emit('role', role),
})
</script>

<template>
  <div>
    <IosRow :title="member.name + (member.isYou ? ` (${t('members.you')})` : '')" :subtitle="member.email ?? undefined">
      <template #trailing>
        <select v-if="canManage" v-model="roleModel" class="field min-h-11" :aria-label="t('members.role')">
          <option v-for="role in HOUSEHOLD_ROLES" :key="role" :value="role">{{ t(`roles.${role}`) }}</option>
        </select>
        <span v-else class="text-[15px] text-secondary">{{ t(`roles.${member.role}`) }}</span>
      </template>
    </IosRow>
    <div v-if="canManage || member.isYou" class="px-2 pb-2">
      <button v-if="!isConfirming" type="button" class="action-link text-danger" @click="isConfirming = true">
        {{ member.isYou ? t('members.leave') : t('members.remove') }}
      </button>
      <button v-else type="button" class="action-link text-danger" @click="emit('remove')">{{ t('common.confirm') }}</button>
    </div>
  </div>
</template>
