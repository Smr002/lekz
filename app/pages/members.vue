<script setup lang="ts">
import type { HouseholdRole } from '#shared/constants/roles'

const { t, locale } = useI18n()
const membersState = useMembers()
const { members, invitations, canManage, errorMessage, pending } = membersState
const isInviting = ref(false)
const link = ref<string | null>(null)

onMounted(membersState.load)

async function createInvite(role: HouseholdRole): Promise<void> {
  const created = await membersState.invite(role)
  link.value = created ? membersState.linkFor(created.token) : null
}

function closeInvite(): void {
  isInviting.value = false
  link.value = null
}

const expiry = (iso: string) => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short' }).format(new Date(iso))
</script>

<template>
  <IosPage :title="t('nav.members')">
    <template #action>
      <button v-if="canManage" type="button" class="pb-1 text-[17px] font-semibold text-accent" @click="isInviting = true">
        {{ t('members.invite') }}
      </button>
    </template>
    <p v-if="errorMessage" role="alert" class="text-danger">{{ errorMessage }}</p>
    <IosGroup>
      <MemberRow
        v-for="member in members"
        :key="member.userId"
        :member="member"
        :can-manage="canManage"
        @role="(role) => membersState.changeRole(member.userId, role)"
        @remove="membersState.remove(member)"
      />
    </IosGroup>
    <IosGroup v-if="canManage && invitations.length > 0" :title="t('members.pending')">
      <IosRow v-for="invitation in invitations" :key="invitation.id" :title="t(`roles.${invitation.role}`)" :subtitle="t('members.expires', { date: expiry(invitation.expiresAt) })">
        <template #trailing>
          <button type="button" class="text-[15px] text-danger" @click="membersState.revoke(invitation.id)">{{ t('members.revoke') }}</button>
        </template>
      </IosRow>
    </IosGroup>
    <InviteSheet :open="isInviting" :link="link" :pending="pending" @create="createInvite" @close="closeInvite" />
  </IosPage>
</template>
