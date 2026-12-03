---
layout: recipes
title: The IntelQI design system for Vue 3
description:
  IntelQI UI is the IntelQI design system for Vue 3. Components, page patterns,
  design tokens in light and dark, motion and data composables, with full
  screens built from them.
---

<script setup>
import Hero from '@/components/Home/Hero.vue'
import RecipeExample from '@/components/recipes/RecipeExample.vue'
</script>

<Hero class="not-prose" />

<RecipeExample base="course-editor">
<template #desktop>

<<< ../components/recipes/CourseEditorDesktop.vue

</template>
</RecipeExample>

<RecipeExample base="discussions">
<template #desktop>

<<< ../components/recipes/DiscussionsDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/DiscussionsMobile.vue

</template>
</RecipeExample>

<RecipeExample base="compose">
<template #desktop>

<<< ../components/recipes/ComposeDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/ComposeMobile.vue

</template>
</RecipeExample>

<RecipeExample base="deals">
<template #desktop>

<<< ../components/recipes/DealsDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/DealsMobile.vue

</template>
</RecipeExample>

<RecipeExample base="tickets">
<template #desktop>

<<< ../components/recipes/TicketsDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/TicketsMobile.vue

</template>
</RecipeExample>

<RecipeExample base="mail">
<template #desktop>

<<< ../components/recipes/MailDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/MailMobile.vue

</template>
</RecipeExample>

<RecipeExample base="files">
<template #desktop>

<<< ../components/recipes/FilesDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/FilesMobile.vue

</template>
</RecipeExample>

<RecipeExample base="tasks">
<template #desktop>

<<< ../components/recipes/TasksDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/TasksMobile.vue

</template>
</RecipeExample>

<RecipeExample base="accounting" height="820px">
<template #desktop>

<<< ../components/recipes/AccountingDesktop.vue

</template>
<template #mobile>

<<< ../components/recipes/AccountingMobile.vue

</template>
</RecipeExample>
