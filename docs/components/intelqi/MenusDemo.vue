<script setup lang="ts">
import { UiMenuPanel, UiMenuItem, UiMenuDivider, UiAvatar, UiHoverTip, Button } from 'intelqi-ui'
import Stage from './Stage.vue'
</script>

<template>
  <Stage>
    <UiMenuPanel class="w-56">
      <UiMenuItem icon="lucide-user">My profile</UiMenuItem>
      <UiMenuItem icon="lucide-settings">Settings</UiMenuItem>
      <UiMenuItem icon="lucide-moon">Dark mode</UiMenuItem>
      <UiMenuDivider />
      <UiMenuItem icon="lucide-log-out" danger>Sign out</UiMenuItem>
    </UiMenuPanel>
    <div class="flex flex-col items-center gap-4">
      <div class="flex items-center gap-2">
        <UiAvatar label="Asha Rao" />
        <UiAvatar label="Ravi Kumar" />
        <UiAvatar label="Meera Iyer" />
        <UiAvatar label="Dev Patel" shape="square" />
      </div>
      <UiHoverTip>
        <Button label="Point at me" />
        <template #tip>A few lines of detail, in the panel's colour, lit from above.</template>
      </UiHoverTip>
    </div>
  </Stage>
</template>
