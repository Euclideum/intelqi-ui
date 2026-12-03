<script setup lang="ts">
// The table inside a record editor tab (TabPane): the same framework List,
// row height and hover surface as the shared list page (RecordListPage),
// without its page header and toolbar. Phones get one full-width column; the
// row slot receives `small` to draw a stacked row.
import { List, ListHeader, ListHeaderCell, ListRows } from '../../../molecules/list'
import { useScreenSize } from '../../lib/useScreenSize'
import { ref } from 'vue'
import { useColumnAlignment } from './columns'

const props = withDefaults(
  defineProps<{
    items: Record<string, unknown>[]
    columns: string[]
    headers: string[]
    keyField?: string
    selectable?: boolean
    busy?: boolean
    /** Zero-based columns centred under their label, for a column holding only a count. */
    centered?: number[]
  }>(),
  { keyField: 'name', selectable: false, busy: false },
)
const selection = defineModel<string[]>('selection', { default: () => [] })
const { isSmallScreen } = useScreenSize()
const listRef = ref<unknown>(null)
const alignment = useColumnAlignment(listRef, () => props.headers, () => props.centered, () => isSmallScreen.value)
</script>

<template>
  <List
    v-model:selection="selection"
    :columns="isSmallScreen ? ['minmax(0,1fr)'] : columns"
    :selectable="selectable"
    ref="listRef"
    v-bind="alignment"
    class="pane-table ui-list -mx-4 list-row-px-4"
    :class="{ 'opacity-60 transition-opacity': busy }"
  >
    <ListHeader v-if="!isSmallScreen">
      <ListHeaderCell v-for="(header, index) in headers" :key="`${index}:${header}`">{{ header }}</ListHeaderCell>
    </ListHeader>
    <ListRows :items="items" :item-key="keyField" v-slot="{ item, value }">
      <slot name="row" :item="item" :value="value" :small="isSmallScreen" />
    </ListRows>
  </List>
</template>

<style scoped>
.pane-table :deep([data-slot='list-row']) {
  min-height: 2.75rem;
}
.pane-table :deep([data-slot='list-row']:hover) {
  background-color: var(--surface-gray-1);
}
.pane-table :deep([data-slot='list-header']) {
  min-height: 2rem;
}
</style>
