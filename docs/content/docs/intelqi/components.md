<script setup>
import ControlsDemo from '@/components/intelqi/ControlsDemo.vue'
import MenusDemo from '@/components/intelqi/MenusDemo.vue'
import MotionDemo from '@/components/intelqi/MotionDemo.vue'
</script>

# Components

The framework components (Button, Badge, TextInput, Switch, Dialog and the
rest of the Components section) are already drawn in the design system. These
are the ones IntelQI adds. Import them from `intelqi-ui` like any other.

## Controls

<ControlsDemo />

| Component | What it is |
| --- | --- |
| `UiSelect` | A choice of one: a quiet filled field, the list as a menu panel with a gliding highlight and a tick on the chosen row. `variant="pill"` for a top bar. |
| `UiSort` | A short list behind its current choice, for sorting and switching views. |
| `UiCheck` | A checkbox whose edge is one line that runs into the tick. |
| `UiRadio` | Its partner for a choice of one: the circle fills and a dot springs up. |
| `UiEyeToggle` | The show-password button at a password field's end. |
| `UiSaveMark` | Saved, saving or failed, as one small mark. |
| `UiDateTimeField` | A day and a time as one field, in the framework's pickers. |
| `UiSearchField`, `UiSearchPill` | The top bar's search. |
| `UiFormRow`, `UiInfoTip` | A settings row: the label with its help tip, the control at the end. |

```vue
<UiSelect
  v-model="level"
  label="Level"
  :options="[
    { label: 'Beginner', value: 'beginner' },
    { label: 'Advanced', value: 'advanced' },
  ]"
/>
```

## Menus, people and tips

<MenusDemo />

| Component | What it is |
| --- | --- |
| `UiMenuPanel`, `UiMenuItem`, `UiMenuDivider` | One look for every menu: a raised panel lit from above, rows the same height, one highlight gliding behind them. |
| `GlideList` | Any list of rows with the gliding highlight. |
| `UiAvatar` | A picture, or initials on the person's own soft colour (the same person, the same colour, everywhere). |
| `UiHoverTip` | A few lines of detail under a trigger, on hover or focus. |
| `UiCrumbs` | A page's trail as quiet text. |
| `UiTabScroller` | A tab bar with more tabs than fit: round chevrons instead of a scrollbar. |
| `UiLoadMore` | The end of a list that asks for the next page a screen ahead. |

## Numbers, text and light

<MotionDemo />

| Component | What it is |
| --- | --- |
| `UiNumber`, `UiNumberText` | A number in the reader's language whose digits roll to a new value. |
| `UiClock` | Time left, rolling. |
| `UiTextAnimate` | Text that comes in a word at a time out of a soft blur. |
| `UiRaysText` | A headline that arrives with a sweep of light, once per visit. |
| `UiLoadingIndicator`, `UiLoading` | The loading shape: a filled form turning as it changes. |
| `UiAurora` | A burst of coloured light once around a box's edge. |
| `UiGlow` | Light inside a control's edge when it is pointed at, focused or open. |
| `UiVoiceGlow` | Light rising from a box's foot, always moving: listening. |
| `UiDots` | A field of dots behind a hero, lighting up near the pointer. |

## The logo

`UiMark`, `UiWordmark` and `UiLogo` draw the product's mark and name in the
text colour. The design system's own mark is the IntelQI mark; a product sets
its own once, before the app mounts:

```ts
import { setBrand } from 'intelqi-ui'

setBrand({
  productName: 'SuccessLMS',
  wordmarkPath: '…',
  wordmarkViewBox: '0 0 5406 718',
})
```
