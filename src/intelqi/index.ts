// IntelQI: the design system SuccessLMS is drawn in, as a library. Every
// component, behaviour and helper here works beside the framework components
// (Button, Dialog, …), which take the same look from the stylesheet
// (intelqi-ui/style.css) with no change to how they are used.

export { installIntelQI, type IntelQIOptions } from './install'

// Components
export { default as GlideList } from './GlideList.vue'
export { default as UiArrow } from './UiArrow.vue'
export { default as UiAuthLayout } from './UiAuthLayout.vue'
export { default as UiAurora } from './UiAurora.vue'
export { default as UiAvatar } from './UiAvatar.vue'
export { default as UiCheck } from './UiCheck.vue'
export { default as UiClock } from './UiClock.vue'
export { default as UiCrumbs } from './UiCrumbs.vue'
export { default as UiCustomCorner } from './UiCustomCorner.vue'
export { default as UiDateTimeField } from './UiDateTimeField.vue'
export { default as UiDots } from './UiDots.vue'
export { default as UiDrawer } from './UiDrawer.vue'
export { default as UiEyeToggle } from './UiEyeToggle.vue'
export { default as UiFormRow } from './UiFormRow.vue'
export { default as UiGlow } from './UiGlow.vue'
export { default as UiHelpIcon } from './UiHelpIcon.vue'
export { default as UiHoverTip } from './UiHoverTip.vue'
export { default as UiInfoTip } from './UiInfoTip.vue'
export { default as UiLoadMore } from './UiLoadMore.vue'
export { default as UiLoading } from './UiLoading.vue'
export { default as UiLoadingIndicator } from './UiLoadingIndicator.vue'
export { default as UiLogo } from './UiLogo.vue'
export { default as UiMark } from './UiMark.vue'
export { default as UiMenuDivider } from './UiMenuDivider.vue'
export { default as UiMenuItem } from './UiMenuItem.vue'
export { default as UiMenuPanel } from './UiMenuPanel.vue'
export { default as UiNotchTail } from './UiNotchTail.vue'
export { default as UiNumber } from './UiNumber.vue'
export { default as UiNumberText } from './UiNumberText.vue'
export { default as UiRadio } from './UiRadio.vue'
export { default as UiRaysText } from './UiRaysText.vue'
export { default as UiSaveMark } from './UiSaveMark.vue'
export { default as UiSearchField } from './UiSearchField.vue'
export { default as UiSearchPill } from './UiSearchPill.vue'
export { default as UiSelect } from './UiSelect.vue'
export { default as UiSort } from './UiSort.vue'
export { default as UiTabScroller } from './UiTabScroller.vue'
export { default as UiTextAnimate } from './UiTextAnimate.vue'
export { default as UiThemeToggle } from './UiThemeToggle.vue'
export { default as UiVoiceGlow } from './UiVoiceGlow.vue'
export { default as UiWordmark } from './UiWordmark.vue'
export { default as UiMobileBar } from './shell/UiMobileBar.vue'
export { default as UiNavGroup } from './shell/UiNavGroup.vue'
export { default as UiNavRow } from './shell/UiNavRow.vue'
export { default as UiNavTick } from './shell/UiNavTick.vue'
export { default as UiShell } from './shell/UiShell.vue'
export { default as UiSidebarCard } from './shell/UiSidebarCard.vue'
export { default as UiSidebarUser } from './shell/UiSidebarUser.vue'

// The product's logo
export { brand, setBrand, isProductName, MARK_PATH, MARK_VIEWBOX, MARK_RADIUS, type Brand } from './brand'

// The site's look (IntelQI Theme Settings) and the person's own (Custom corner)
export { siteLook, setSiteLook, loadSiteLook, applySiteLook, feature, look, preferencePrefix, type SiteLook } from './lib/site'
export { readPreference, writePreference, isPreferenceKey } from './lib/storage'
export { applyCustomCorner, followCustomCorner, reloadCustomCorner, resetCustomCorner, isCustomised, finish, sidePlacement, headings, sideIcons, otherIcons, iconDelay, cardsPerRow, type Finish, type SidePlacement, type Headings, type CardsPerRow, type IconMotion, type IconDelay, type LookChoice } from './customCorner'
export { INTENSITY, WARMTH, greyIntensity, greyWarmth, setGreyIntensity, setGreyWarmth, reloadGreys, applyGreys, installGreys } from './greys'
export { magneticOn, setMagnetic, reloadMagnetic, installMagnetic, vMagnetic } from './magnetic'
export { motionReduced, applyMotion, setMotionReduced, reloadMotion, deviceReducesMotion } from './motion'
export { navCentred, setNavCentred, reloadNavCentred } from './shell/navPlacement'

// Light and dark
export { useTheme, installThemeShortcut, type ThemeChoice } from './lib/theme'

// Behaviours and directives
export { installAppear } from './appear'
export { installGlide } from './glide'
export { installGradients } from './gradient'
export { installLoadingMask } from './loadingMask'
export { installOverflowTips } from './overflowTip'
export { installDots, type DotsOptions } from './dots'
export { vDial } from './dial'
export { vScrollFade } from './scrollFade'
export { createSpring, prefersReducedMotion, type Spring, type SpringOptions } from './spring'
export { revealText, canRevealText, type RaysOptions } from './rays'
export { SHAPES, SAMPLES, shapePath, indicatorSvg, indicatorFrame } from './loadingShapes'

// Shell parts
export { shellKey, type ShellContext } from './shell/context'
export { useSqueeze } from './shell/useSqueeze'
export { useTopBar, type TopState } from './shell/useTopBar'
export { topSearch, searchCompact, aiCompact, labelsCompact, lendTopSearch, type TopSearch } from './topSearch'

// Settings search
export { searchSettings, queryWords, matchParts, stepHit, type SearchableArea, type SearchableOption, type SearchableGroup, type SettingsHit } from './settingsSearch'

// Tokens in code: breakpoints and the shared class sets
export { WIDE, SMALL, MIDDLE, ROOMY } from './breakpoints'
export { PILL, SQUARE, PRIMARY, FILTER, FILTER_ON, STATUS, STATUS_ON, CRUMB_CURRENT, BAR_PILL, BAR_PILL_ON, AUTH_LINK, AUTH_LINK_STRONG } from './classes'

// Helpers
export { __, setTranslations } from './lib/i18n'
export { useScreenSize } from './lib/useScreenSize'
export { pageKey } from './lib/pageKey'

// Component types
export type { UiUserEntry } from './shell/UiSidebarUser.vue'
export type { UiSelectOption } from './UiSelect.vue'

// Page parts: the record editor and its sections, record lists, list
// toolbars and tables, card grids, the back bar, full-screen pages, safe HTML
export { default as BackBar } from './shared/BackBar.vue'
export { default as FullScreenPage } from './shared/FullScreenPage.vue'
export { default as SafeHtml } from './shared/html/SafeHtml.vue'
export { default as CardGrid } from './shared/list/CardGrid.vue'
export { default as CatalogueCard } from './shared/list/CatalogueCard.vue'
export { default as ListState } from './shared/list/ListState.vue'
export { default as ListToolbar } from './shared/list/ListToolbar.vue'
export { default as PaneTable } from './shared/list/PaneTable.vue'
export { default as RowActions } from './shared/list/RowActions.vue'
export { default as ScopeSwitch } from './shared/list/ScopeSwitch.vue'
export { default as EmbeddedPane } from './shared/record/EmbeddedPane.vue'
export { default as RecordEditor } from './shared/record/RecordEditor.vue'
export { default as RecordListPage } from './shared/record/RecordListPage.vue'
export { default as RecordSection } from './shared/record/RecordSection.vue'
export { default as SaveState } from './shared/record/SaveState.vue'
export { default as TabPane } from './shared/record/TabPane.vue'
export { errorText, errorType } from './shared/errors'
export { safeUrl, openExternal, type UrlUse } from './shared/html/safeUrl'
export { FORM_CONTROL_TAGS, sanitizeHtml, type HtmlProfile } from './shared/html/sanitize'
export { COLOURS, colourClass, colourFor, artFor, artClass } from './shared/list/colours'
export { columnAlignment, compactColumns, useColumnAlignment } from './shared/list/columns'
export { toolbarPlacementKey, useToolbarPlacement, type ToolbarPlacement } from './shared/list/placement'
export { type FilterChip, type ListOption, type ListLayout, type RowAction } from './shared/list/types'
export { useListLayout } from './shared/list/useListLayout'
export { outcomeIcon } from './shared/outcome'
export { RECORD_EMBEDDED, useRecordEmbedded } from './shared/record/embedding'
export { language, formatDate, formatMonthYear, dateTile, formatLongDate, formatInZone, utcOffset, formatNumber, formatCount, formatRating, formatProgress, formatCurrency, countLabel, countFigure, ratingFigure, type Figure } from './lib/format'
export { trackOrigins, originOf, type Origin } from './lib/origin'
export { boot, setBoot, type IntelQIBoot } from './lib/boot'
