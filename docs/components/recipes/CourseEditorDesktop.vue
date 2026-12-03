<script setup lang="ts">
// The IntelQI record editor, as SuccessLMS draws a course: the shell with its
// floating sidebar, the page bar with the trail and the actions, the record's
// title and tab rail, and its sections of fields on soft tiles.
import { ref } from 'vue'
import {
  Button,
  Combobox,
  DatePicker,
  Switch,
  Textarea,
  TextInput,
  RecordEditor,
  RecordSection,
  UiFormRow,
  UiNavGroup,
  UiNavRow,
  UiSearchPill,
  UiSelect,
  UiShell,
  UiSidebarCard,
  UiSidebarUser,
  useTheme,
} from 'intelqi-ui'

const theme = useTheme()
const tab = ref('details')
const tabs = [
  { value: 'details', label: 'Details' },
  { value: 'content', label: 'Content', count: 12 },
  { value: 'media', label: 'Media' },
  { value: 'instructors', label: 'Instructors' },
  { value: 'access', label: 'Access' },
  { value: 'pricing', label: 'Pricing' },
  { value: 'related', label: 'Related' },
  { value: 'seo', label: 'SEO' },
]
const form = ref({
  title: 'Design systems in practice',
  summary: 'Build, document and roll out a design system your whole team uses.',
  category: 'Design',
  level: 'intermediate',
  published: true,
  featured: false,
  starts: '2027-01-12',
})
const levels = [
  { label: 'Beginner', value: 'beginner' },
  { label: 'Intermediate', value: 'intermediate' },
  { label: 'Advanced', value: 'advanced' },
]
const categories = ['Design', 'Engineering', 'Product', 'Leadership']
const entries = [
  { key: 'profile', label: 'My profile', icon: 'lucide-user' },
  { key: 'desk', label: 'Desk', icon: 'lucide-layout-grid' },
  { key: 'signout', label: 'Sign out', icon: 'lucide-log-out', danger: true },
]
</script>

<template>
  <UiShell site-name="IntelQI" logo="" ready>
    <template #nav>
      <UiNavGroup label="Learn">
        <UiNavRow label="Home" icon="lucide-house" :active="false" />
        <UiNavRow label="Courses" icon="lucide-library" active />
        <UiNavRow label="Cohorts" icon="lucide-users" :active="false" />
        <UiNavRow label="Tracks" icon="lucide-route" :active="false" badge="New" />
      </UiNavGroup>
      <UiNavGroup label="Teach">
        <UiNavRow label="Quizzes" icon="lucide-list-checks" :active="false" />
        <UiNavRow label="Assignments" icon="lucide-file-pen" :active="false" />
        <UiNavRow label="Grading" icon="lucide-clipboard-check" :active="false" />
        <UiNavRow label="Learners" icon="lucide-graduation-cap" :active="false" />
      </UiNavGroup>
      <UiNavGroup label="Community">
        <UiNavRow label="Careers" icon="lucide-briefcase" :active="false" />
        <UiNavRow label="Certificates" icon="lucide-award" :active="false" />
        <UiNavRow label="Insights" icon="lucide-chart-column" :active="false" />
      </UiNavGroup>
    </template>
    <template #footer>
      <UiSidebarCard title="Setup" meta="3 of 8" detail="Next: Invite people" icon="lucide-circle-dashed" />
    </template>
    <template #user>
      <UiSidebarUser first-name="Asha" last-name="Rao" :entries="entries" :dark="theme.dark.value" @toggle-theme="theme.toggle()" />
    </template>
    <template #top-actions>
      <UiSearchPill />
    </template>

    <RecordEditor v-model:tab="tab" list-label="Courses" list-route="/" :title="form.title" :tabs="tabs" :badges="[{ label: 'Published', theme: 'green' }]" save-state="saved">
      <template #actions>
        <Button label="Preview" />
        <Button variant="solid" label="Save" />
      </template>

      <div class="mx-auto max-w-5xl px-4 sm:px-6">
        <RecordSection id="general" title="General" help="What learners see first: the title and the one-line summary under it.">
          <TextInput v-model="form.title" label="Title" required />
          <Textarea v-model="form.summary" label="Summary" required :rows="3" />
        </RecordSection>

        <RecordSection id="classification" title="Classification" help="Where the course is listed in the catalogue.">
          <div class="grid gap-4 sm:grid-cols-2">
            <Combobox v-model="form.category" label="Category" :options="categories" placeholder="Choose" />
            <UiSelect v-model="form.level" label="Level" :options="levels" />
          </div>
          <DatePicker v-model="form.starts" label="Starts on" />
        </RecordSection>

        <RecordSection id="visibility" title="Visibility">
          <div class="-my-3">
            <UiFormRow label="Published" help="Off: only staff see the course.">
              <Switch v-model="form.published" aria-label="Published" />
            </UiFormRow>
            <UiFormRow label="Featured" help="Shown first on the catalogue's home.">
              <Switch v-model="form.featured" aria-label="Featured" />
            </UiFormRow>
          </div>
        </RecordSection>
      </div>
    </RecordEditor>
  </UiShell>
</template>
