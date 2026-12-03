<script setup lang="ts">
// The frame every record editor uses (courses, and later cohorts, programs,
// quizzes and the rest): a header with the way back to the list, the record
// title, its status, the save state and actions, then a tab bar. Creating a
// record uses the same frame with only its first tab available, so new and
// existing records look and behave alike. Embedded in another surface (the
// settings modal), the page header becomes a compact header in the pane with
// a back link to the list.
import { computed } from 'vue'
import Breadcrumbs from '../../UiCrumbs.vue'
import type { RouteLocationRaw } from 'vue-router'
import { Badge } from '../../../components/Badge'
import { Button } from '../../../components/Button'
import { PageHeader, PageHeaderBackButton, PageHeaderMobile } from '../../../components/PageHeader'
import { TabList, TabTrigger, Tabs } from '../../../components/Tabs'
import UiTabScroller from '../../UiTabScroller.vue'
import UiNumber from '../../UiNumber.vue'
import { __ } from '../../lib/i18n'
import { useScreenSize } from '../../lib/useScreenSize'
import SaveState, { type SaveStateValue } from './SaveState.vue'
import { useRecordEmbedded } from './embedding'

export interface RecordTab {
  value: string
  label: string
  /** How many the tab holds, after its label in the quiet grey: "Questions (5)". */
  count?: number
  disabled?: boolean
  error?: boolean
}
export interface RecordBadge {
  label: string
  /** Drawn before the label, as a tick before "Passed". */
  icon?: string
  theme: 'gray' | 'blue' | 'green' | 'amber' | 'red' | 'violet'
}

const props = defineProps<{
  listLabel: string
  listRoute: RouteLocationRaw
  title: string
  badges?: RecordBadge[]
  saveState?: SaveStateValue
  tabs: RecordTab[]
}>()
const tab = defineModel<string>('tab', { required: true })
const { isSmallScreen } = useScreenSize()
const embedded = useRecordEmbedded()

const crumbs = computed(() => [{ label: props.listLabel, route: props.listRoute }, { label: props.title }])
</script>

<template>
  <div v-if="embedded" class="flex flex-wrap items-center justify-between gap-2 pb-2" data-record-editor-header>
    <Button variant="ghost" icon-left="lucide-arrow-left" :route="listRoute" :aria-label="__('Back to {0}', [listLabel])">{{ listLabel }}</Button>
    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
  <!-- The bar is one line and its actions leave the title little room, so on
       a phone it names the list and the record's full title wraps below. -->
  <PageHeaderMobile v-else-if="isSmallScreen" :title="listLabel">
    <template #prefix>
      <PageHeaderBackButton :fallback-route="listRoute" />
    </template>
    <template #suffix>
      <div class="flex items-center gap-1">
        <slot name="actions" />
      </div>
    </template>
  </PageHeaderMobile>
  <PageHeader v-else>
    <Breadcrumbs :items="crumbs" />
    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </PageHeader>

  <div class="flex min-h-0 flex-1 flex-col" data-record-editor>
    <!-- The record's name, its status and the tabs, on the shell like the
         rest of the dashboard, with room between them. -->
    <div class="pb-[1em]" :class="embedded ? 'pt-3' : 'px-4 pt-[1.25em] sm:px-6'">
      <div class="ui-type mx-auto flex max-w-5xl flex-col gap-[1.5em]">
        <div class="flex flex-wrap items-center gap-[.5em]">
          <!-- Truncated, the title's box clips; its line height is 1, so the
               padding gives g, p and y room below and the margin takes it back. -->
          <h1
            class="ui-title-l me-[.25em] min-w-0 text-dash-800"
            :class="isSmallScreen && !embedded ? 'w-full break-words' : 'truncate py-[.15em] -my-[.15em]'"
          >
            {{ title }}
          </h1>
          <!-- The app's badges, in each one's colour -->
          <Badge v-for="badge in badges ?? []" :key="badge.label" :theme="badge.theme" :label="badge.label" size="lg" data-record-badge>
            <template v-if="badge.icon" #prefix><span :class="badge.icon" class="size-[1em]" aria-hidden="true" /></template>
          </Badge>
          <SaveState :state="saveState ?? null" />
        </div>
        <Tabs v-model="tab">
          <UiTabScroller>
            <TabList class="overflow-x-auto" :aria-label="__('Sections')">
              <TabTrigger v-for="item in tabs" :key="item.value" :value="item.value" :label="item.label" :disabled="item.disabled" :data-tab="item.value">
                <template v-if="item.count !== undefined || item.error" #suffix>
                  <span v-if="item.count !== undefined" class="-ms-0.5 tabular-nums text-dash-500" data-tab-count>(<UiNumber :value="item.count" />)</span>
                  <span v-if="item.error" class="lucide-circle-alert size-3.5 text-ink-red-4" role="img" :aria-label="__('Needs attention')" />
                </template>
              </TabTrigger>
            </TabList>
          </UiTabScroller>
        </Tabs>
      </div>
    </div>
    <div class="dash-scrollbar ui-scroll-fade min-h-0 flex-1 overflow-y-auto pb-[4em] pt-[1.25em]">
      <!-- Notices keep a section's gap from the first section under them;
           a screen-reader-only status line alone takes no room. -->
      <div class="[&:has(>:not(.sr-only))]:pb-[1rem]"><slot name="notice" /></div>
      <slot />
    </div>
  </div>
</template>
