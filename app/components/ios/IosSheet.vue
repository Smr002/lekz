<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const titleId = useId()

watchEffect(() => {
  const sheet = dialog.value
  if (props.open && sheet && !sheet.open) sheet.showModal()
  if (!props.open && sheet?.open) sheet.close()
}, { flush: 'post' })

function close(): void {
  dialog.value?.close()
  emit('close')
}

function closeOnBackdrop(event: MouseEvent): void {
  const bounds = dialog.value?.getBoundingClientRect()
  if (event.target !== dialog.value || !bounds) return
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
}

onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      :aria-labelledby="titleId"
      class="glass fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[min(92dvh,48rem)] h-fit w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-[1.75rem] px-4 pt-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] text-label sm:inset-y-0 sm:my-auto sm:w-[calc(100%-2rem)] sm:rounded-[1.75rem] sm:p-6"
      @cancel.prevent="close"
      @click="closeOnBackdrop"
    >
      <header class="mb-4 flex items-center justify-between gap-4">
        <h2 :id="titleId" class="text-xl font-bold tracking-tight">{{ title }}</h2>
        <button type="button" class="action-link -mr-2 shrink-0" @click="close">{{ t('common.close') }}</button>
      </header>
      <slot v-if="open" />
    </dialog>
  </Teleport>
</template>
