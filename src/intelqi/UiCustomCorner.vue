<script setup lang="ts">
// The Custom corner: how the app looks and moves for this person, on this
// device (ui/customCorner.ts). Nothing goes to the server; every change
// shows at once and is kept in the browser. The standard look is the
// default, and one button brings it back.
import { computed } from 'vue'
import { Button } from '../components/Button'
import { Switch } from '../components/Switch'
import UiSelect from './UiSelect.vue'
import { __ } from './lib/i18n'
import FormRow from './UiFormRow.vue'
import InfoTip from './UiInfoTip.vue'
import { magneticOn, setMagnetic } from './magnetic'
import { deviceReducesMotion, motionReduced, setMotionReduced } from './motion'
import { navCentred, setNavCentred } from './shell/navPlacement'
import { greyIntensity, greyWarmth, INTENSITY, setGreyIntensity, setGreyWarmth, WARMTH } from './greys'
import { cardsPerRow, finish, headings, isCustomised, iconDelay, otherIcons, resetCustomCorner, sideIcons, sidePlacement, type CardsPerRow, type Finish, type Headings } from './customCorner'

defineProps<{ title: string; description: string }>()

// The device's own setting cannot be undone here; the switch shows it on.
const deviceStill = deviceReducesMotion()
const stillMotion = computed(() => deviceStill || motionReduced.value)
const customised = computed(() => isCustomised())
const finishNow = computed(() => finish.current.value)
const headingsNow = computed(() => headings.current.value)
const cardsNow = computed(() => cardsPerRow.current.value)
const floating = computed(() => sidePlacement.current.value === 'floating')
const chooseFloating = (on: boolean) => sidePlacement.set(on ? 'floating' : 'docked')
const sideIconsMoving = computed(() => sideIcons.current.value === 'moving')
const otherIconsMoving = computed(() => otherIcons.current.value === 'moving')
const chooseSideIcons = (on: boolean) => sideIcons.set(on ? 'moving' : 'still')
const chooseOtherIcons = (on: boolean) => otherIcons.set(on ? 'moving' : 'still')
const delayed = computed(() => iconDelay.current.value === 'on')
const chooseDelay = (on: boolean) => iconDelay.set(on ? 'on' : 'off')
const chooseFinish = (value: unknown) => finish.set(value as Finish)
const chooseHeadings = (value: unknown) => headings.set(value as Headings)
const chooseCards = (value: unknown) => cardsPerRow.set(value as CardsPerRow)

const warmthText = computed(() =>
  greyWarmth.value === 0 ? __('Neutral') : greyWarmth.value > 0 ? __('Warm {0}', [greyWarmth.value]) : __('Cool {0}', [-greyWarmth.value]),
)
const previewRows = [__('Courses'), __('Cohorts')]
const slide = (event: Event) => Number((event.target as HTMLInputElement).value)
const SLIDER = 'h-[.375em] w-44 cursor-pointer accent-dash-accent'

const finishOptions = [
  { label: __('White'), value: 'white' },
  { label: __('Soft grey'), value: 'soft' },
  { label: __('Tiles'), value: 'tiles' },
]
const headingOptions = [
  { label: __('Bold'), value: 'bold' },
  { label: __('Light'), value: 'light' },
]
const cardOptions = [
  { label: __('Up to three'), value: '3' },
  { label: __('Up to four'), value: '4' },
]
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col" aria-labelledby="area-custom-corner-title" data-settings-area="custom-corner">
    <header class="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-outline-gray-1 px-6 py-3">
      <div class="flex min-w-0 items-center gap-1.5">
        <h2 id="area-custom-corner-title" class="truncate text-lg-semibold text-ink-gray-9">{{ title }}</h2>
        <InfoTip v-if="description" :text="description" :label="title" />
      </div>
      <Button v-if="customised" icon-left="lucide-rotate-ccw" :label="__('Standard look')" data-corner-reset @click="resetCustomCorner()" />
    </header>

    <div class="ui-scroll-fade min-h-0 flex-1 overflow-y-auto px-6 pb-12">
      <div class="max-w-2xl pt-1">
        <h3 class="pb-1 pt-4 text-sm font-semibold text-ink-gray-5" data-option-section>{{ __('Motion') }}</h3>
        <FormRow
          :label="__('Reduce motion')"
          :help="__('Hovers, menus, page changes and icons change at once instead of moving, and buttons do not lean. Loading indicators still turn.')"
          :note="deviceStill ? __('On because your device asks for less motion') : null"
          data-option-row="reduce-motion"
        >
          <Switch
            :model-value="stillMotion"
            :disabled="deviceStill"
            :aria-label="__('Reduce motion')"
            data-option="reduce-motion"
            @update:model-value="(on: boolean) => setMotionReduced(on)"
          />
        </FormRow>
        <FormRow
          :label="__('Magnetic buttons')"
          :help="__('Buttons and menu rows lean a little towards the pointer.')"
          :note="stillMotion ? __('Off while motion is reduced') : null"
          class="border-t border-outline-gray-1"
          data-option-row="magnetic"
        >
          <Switch :model-value="magneticOn" :aria-label="__('Magnetic buttons')" data-option="magnetic" @update:model-value="(on: boolean) => setMagnetic(on)" />
        </FormRow>
        <FormRow
          :label="__('Animated sidebar icons')"
          :help="__('Icons in the sidebar move a little when pointed at.')"
          :note="stillMotion ? __('Off while motion is reduced') : null"
          class="border-t border-outline-gray-1"
          data-option-row="side-icons"
        >
          <Switch :model-value="sideIconsMoving" :aria-label="__('Animated sidebar icons')" data-option="side-icons" @update:model-value="chooseSideIcons" />
        </FormRow>
        <FormRow
          :label="__('Animated icons')"
          :help="__('Icons on buttons and in menus elsewhere move a little when pointed at.')"
          :note="stillMotion ? __('Off while motion is reduced') : null"
          class="border-t border-outline-gray-1"
          data-option-row="icons"
        >
          <Switch :model-value="otherIconsMoving" :aria-label="__('Animated icons')" data-option="icons" @update:model-value="chooseOtherIcons" />
        </FormRow>
        <FormRow
          :label="__('Delay icon animations')"
          :help="__('Icons move only once the pointer has rested on them for a while, as a hint to go ahead, not as it passes over.')"
          :note="!sideIconsMoving && !otherIconsMoving ? __('Turn on animated icons to use it') : null"
          class="border-t border-outline-gray-1"
          data-option-row="icon-delay"
        >
          <Switch
            :model-value="delayed"
            :disabled="!sideIconsMoving && !otherIconsMoving"
            :aria-label="__('Delay icon animations')"
            data-option="icon-delay"
            @update:model-value="chooseDelay"
          />
        </FormRow>

        <h3 class="mt-4 border-t border-outline-gray-1 pb-1 pt-5 text-sm font-semibold text-ink-gray-5" data-option-section>{{ __('Layout') }}</h3>
        <FormRow
          :label="__('Centre sidebar')"
          :help="__('Rows in the sidebar stand in its middle instead of under the logo. Wide screens only; phones list them from the top.')"
          data-option-row="nav-centred"
        >
          <Switch :model-value="navCentred" :aria-label="__('Centre sidebar')" data-option="nav-centred" @update:model-value="(on: boolean) => setNavCentred(on)" />
        </FormRow>
        <FormRow
          :label="__('Floating sidebar')"
          :help="__('The sidebar stands clear of the edge of the window as a rounded panel in a faint grey. Wide screens only.')"
          class="border-t border-outline-gray-1"
          data-option-row="floating"
        >
          <Switch :model-value="floating" :aria-label="__('Floating sidebar')" data-option="floating" @update:model-value="chooseFloating" />
        </FormRow>
        <FormRow
          :label="__('Cards to a row')"
          :help="__('How many course and cohort cards a row holds on wide screens.')"
          class="border-t border-outline-gray-1"
          data-option-row="cards"
        >
          <UiSelect
            class="w-56"
            :model-value="cardsNow"
            :options="cardOptions"
            :aria-label="__('Cards to a row')"
            data-option="cards"
            @update:model-value="chooseCards"
          />
        </FormRow>

        <h3 class="mt-4 border-t border-outline-gray-1 pb-1 pt-5 text-sm font-semibold text-ink-gray-5" data-option-section>{{ __('Look') }}</h3>
        <FormRow
          :label="__('Appearance')"
          :help="__('White throughout; quiet greys with cards set into them; or tiles: flat soft tiles with round corners and a faint grey sidebar.')"
          data-option-row="finish"
        >
          <UiSelect
            class="w-56"
            :model-value="finishNow"
            :options="finishOptions"
            :aria-label="__('Appearance')"
            data-option="finish"
            @update:model-value="chooseFinish"
          />
        </FormRow>
        <FormRow
          :label="__('Headings')"
          :help="__('Page titles, panel headings and figures firmly bold, or lighter.')"
          class="border-t border-outline-gray-1"
          data-option-row="headings"
        >
          <UiSelect
            class="w-56"
            :model-value="headingsNow"
            :options="headingOptions"
            :aria-label="__('Headings')"
            data-option="headings"
            @update:model-value="chooseHeadings"
          />
        </FormRow>
        <!-- A small live picture of the greys: the sidebar's surface with its
             open row, a panel with its title and text, and chips quiet and
             on. Drawn with the app's own colours, so it follows the sliders,
             the appearance and the theme as they change. -->
        <div class="mt-4 flex gap-[.5em] rounded-[1em] bg-dash-shell p-[.375em] text-[.75rem] text-dash-800" aria-hidden="true" data-grey-preview>
          <div class="flex w-[7.5em] shrink-0 flex-col gap-[.25em] rounded-[.75em] bg-dash-side p-[.5em]">
            <span class="mb-[.25em] h-[.5em] w-[3em] rounded-full bg-dash-tint/[.18]" />
            <span class="flex items-center gap-[.375em] rounded-[.5em] bg-dash-tint/[.08] px-[.375em] py-[.3em] text-dash-accent">
              <span class="size-[.75em] rounded-[.2em] bg-dash-accent" />{{ __('Home') }}
            </span>
            <span v-for="label in previewRows" :key="label" class="flex items-center gap-[.375em] px-[.375em] py-[.3em]">
              <span class="size-[.75em] rounded-[.2em] bg-dash-tint/[.3]" />{{ label }}
            </span>
          </div>
          <div class="flex min-w-0 flex-1 flex-col gap-[.5em]">
            <div data-squeeze class="dash-squeeze ui-frame rounded-[.875em] bg-dash-200 p-[.375em] ![--dash-card-r:.875em]">
              <div class="space-y-[.375em] rounded-[.5em] bg-dash-300 p-[.625em] dark:bg-dash-100">
                <p class="ui-heading text-[.875rem]">{{ __('Overview') }}</p>
                <span class="block h-[.375em] w-4/5 rounded-full bg-dash-tint/[.12]" />
                <span class="block h-[.375em] w-3/5 rounded-full bg-dash-tint/[.12]" />
              </div>
            </div>
            <div class="flex flex-wrap gap-[.375em]">
              <span class="rounded-[.25em] bg-dash-tint/[.055] px-[.625em] py-[.25em] text-dash-500">{{ __('Upcoming') }}</span>
              <span class="ui-primary rounded-[.875em] px-[.625em] py-[.25em]">{{ __('Running') }}</span>
            </div>
          </div>
        </div>
        <FormRow
          :label="__('Grey intensity')"
          :help="__('How deep the greys are: panels, tiles, the sidebar and the tint behind chips. The page itself stays white, or black in dark mode.')"
          class="border-t border-outline-gray-1"
          data-option-row="grey-intensity"
        >
          <div class="flex items-center gap-3">
            <input
              type="range"
              :class="SLIDER"
              :min="INTENSITY.min"
              :max="INTENSITY.max"
              step="5"
              :value="greyIntensity"
              :aria-label="__('Grey intensity')"
              :aria-valuetext="__('{0}%', [greyIntensity])"
              data-option="grey-intensity"
              @input="setGreyIntensity(slide($event))"
              @dblclick="setGreyIntensity(INTENSITY.standard)"
            />
            <span class="w-12 text-end text-p-sm tabular-nums text-ink-gray-6">{{ __('{0}%', [greyIntensity]) }}</span>
          </div>
        </FormRow>
        <FormRow
          :label="__('Grey warmth')"
          :help="__('Leans the greys towards blue or amber. Double-click a slider to bring it back to the middle.')"
          class="border-t border-outline-gray-1"
          data-option-row="grey-warmth"
        >
          <div class="flex items-center gap-3">
            <input
              type="range"
              :class="SLIDER"
              :min="WARMTH.min"
              :max="WARMTH.max"
              step="5"
              :value="greyWarmth"
              :aria-label="__('Grey warmth')"
              :aria-valuetext="warmthText"
              data-option="grey-warmth"
              @input="setGreyWarmth(slide($event))"
              @dblclick="setGreyWarmth(WARMTH.standard)"
            />
            <span class="w-12 text-end text-p-sm tabular-nums text-ink-gray-6">{{ warmthText }}</span>
          </div>
        </FormRow>
      </div>
    </div>
  </section>
</template>
