<script setup lang="ts">
import { ref } from 'vue'
import { Button, Badge, Switch, TextInput } from 'intelqi-ui'
import { UiCheck, UiRadio, UiSelect, UiSort, UiEyeToggle, UiSaveMark } from 'intelqi-ui'
import Stage from './Stage.vue'

const level = ref('intermediate')
const sort = ref('recent')
const ticked = ref(true)
const chosen = ref('a')
const shown = ref(false)
const on = ref(true)
const name = ref('')
</script>

<template>
  <Stage>
    <div class="grid w-full max-w-xl gap-6">
      <div class="flex flex-wrap items-center gap-2">
        <Button label="Cancel" />
        <Button variant="solid" label="Save" />
        <Button variant="outline" label="Outline" />
        <Button variant="ghost" label="Ghost" />
        <Button variant="solid" theme="red" label="Delete" />
        <Button icon="lucide-plus" aria-label="Add" />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <Badge label="Draft" />
        <Badge theme="green" label="Published" />
        <Badge theme="amber" label="Review" />
        <Badge theme="red" label="Failed" />
        <Badge theme="blue" label="New" />
        <UiSaveMark state="saved" label="All changes saved" />
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <TextInput v-model="name" label="Name" placeholder="Asha Rao" />
        <UiSelect
          v-model="level"
          label="Level"
          :options="[
            { label: 'Beginner', value: 'beginner' },
            { label: 'Intermediate', value: 'intermediate' },
            { label: 'Advanced', value: 'advanced' },
          ]"
        />
      </div>
      <div class="flex flex-wrap items-center gap-6">
        <label class="flex items-center gap-2 text-base"><UiCheck :checked="ticked" @change="ticked = $event" /> A choice of several</label>
        <label class="flex items-center gap-2 text-base"><UiRadio :checked="chosen === 'a'" name="demo" @change="chosen = 'a'" /> One</label>
        <label class="flex items-center gap-2 text-base"><UiRadio :checked="chosen === 'b'" name="demo" @change="chosen = 'b'" /> Other</label>
        <Switch v-model="on" aria-label="On" />
        <UiEyeToggle :shown="shown" @toggle="shown = !shown" />
        <UiSort
          v-model="sort"
          :options="[
            { label: 'Most recent', value: 'recent' },
            { label: 'Name', value: 'name' },
          ]"
        />
      </div>
    </div>
  </Stage>
</template>
