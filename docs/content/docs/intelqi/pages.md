<script setup>
import SignInDemo from '@/components/intelqi/SignInDemo.vue'
</script>

# Page patterns

The screens every IntelQI product is made of. The
[course editor](/#course-editor) on the home page is all of them together,
built from the library alone.

## The app shell

`UiShell` is the frame: the floating sidebar on the shell's colour, the page
set into it, and the top bar. Sections go in `#nav` as `UiNavGroup`s of
`UiNavRow`s; the foot holds a `UiSidebarCard` (setup progress, a prompt) and
the account row, `UiSidebarUser`. Below 992px the sidebar becomes a full
screen menu behind `UiMobileBar`.

```vue
<UiShell site-name="IntelQI" logo="" v-model:collapsed="collapsed">
  <template #nav>
    <UiNavGroup label="Learn">
      <UiNavRow label="Home" icon="lucide-house" :route="{ name: 'Home' }" />
      <UiNavRow label="Courses" icon="lucide-library" :route="{ name: 'Courses' }" badge="3" />
    </UiNavGroup>
  </template>
  <template #footer>
    <UiSidebarCard title="Setup" meta="3 of 8" detail="Next: Invite people" icon="lucide-circle-dashed" />
  </template>
  <template #user>
    <UiSidebarUser first-name="Asha" :entries="entries" :dark="theme.dark.value" @toggle-theme="theme.toggle()" />
  </template>
  <template #top-actions>
    <UiSearchPill @open="openSearch" />
  </template>
  <RouterView />
</UiShell>
```

Buttons a page puts in its top bar (a `PageHeader`) stand 42px tall, as tall
as the bar's pills.

## The record editor

`RecordEditor` is the frame of every screen that edits one record: the trail
back to the list and the actions in the top bar, the record's title, its
badges and save state, and the tab rail. Its body is `RecordSection`s: soft
tiles with a title, a help tip, and fields tinted against the tile.

```vue
<RecordEditor
  v-model:tab="tab"
  list-label="Courses"
  :list-route="{ name: 'Courses' }"
  :title="course.title"
  :tabs="[{ value: 'details', label: 'Details' }, { value: 'pricing', label: 'Pricing' }]"
  :save-state="saving ? 'saving' : 'saved'"
>
  <template #actions>
    <Button label="Preview" />
    <Button variant="solid" label="Save" @click="save" />
  </template>
  <div class="mx-auto max-w-5xl px-4 sm:px-6">
    <RecordSection id="general" title="General" help="What learners see first.">
      <TextInput v-model="course.title" label="Title" required />
    </RecordSection>
  </div>
</RecordEditor>
```

## Record lists

`RecordListPage` is a list screen: the title, the toolbar (`ListToolbar`:
search, filters as chips, sorting, the switch between rows and cards), and the
rows (`PaneTable`) or cards (`CardGrid`, `CatalogueCard`), with `ListState`
for loading, empty and error. `RowActions` puts a row's menu at its end.

## Sign-in screens

`UiAuthLayout` is the frame of sign-in, sign-up and password screens: the form
straight on the page with a display heading, and the site's side with its
mark over a field of dots. Fields and buttons are a size up (44px), the one
action in the full accent colour. The site's own login page takes the same
look from IntelQI Theme.

<SignInDemo />

## Full-screen pages and the back bar

`FullScreenPage` is a page without the shell (a test, a player), with its own
close. `BackBar` is a page's way back to where it was opened from.
