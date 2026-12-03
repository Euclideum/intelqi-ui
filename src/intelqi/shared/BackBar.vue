<script setup lang="ts">
// The top bar of a page reached from many places (a certificate, the contact
// form, a payment result): on wide screens a trail from the page it was
// opened from (`@/app/origin`) to this page, or from `fallback` when it was
// opened directly; on phones a back button. Pages without it left people
// with no way back but the browser's.
import { computed } from 'vue'
import { useRoute, type RouteLocationRaw } from 'vue-router'
import { PageHeader, PageHeaderBackButton, PageHeaderMobile } from '../../components/PageHeader'
import Breadcrumbs from '../UiCrumbs.vue'
import { originOf } from '../lib/origin'
import { useScreenSize } from '../lib/useScreenSize'

const props = defineProps<{
  title: string
  /** Where "back" leads when the page was opened directly. */
  fallback?: { label: string; route: RouteLocationRaw } | null
}>()
const route = useRoute()
const { isSmallScreen } = useScreenSize()

const before = computed(() => originOf(route.path) ?? props.fallback ?? null)
const crumbs = computed(() => (before.value ? [{ label: before.value.label, route: before.value.route }, { label: props.title }] : [{ label: props.title }]))
</script>

<template>
  <PageHeaderMobile v-if="isSmallScreen" :title="title">
    <template v-if="before" #prefix><PageHeaderBackButton :fallback-route="before.route" /></template>
    <template v-if="$slots.default" #suffix><slot /></template>
  </PageHeaderMobile>
  <PageHeader v-else>
    <Breadcrumbs :items="crumbs as never" />
    <div v-if="$slots.default" class="ms-auto flex items-center gap-2"><slot /></div>
  </PageHeader>
</template>
