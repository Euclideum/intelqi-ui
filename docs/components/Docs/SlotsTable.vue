<script>
// Re-export shim: the canonical SlotsTable lives in the shared docs theme
// (intelqi-ui/vitepress). Colocated component docs under src/**/*.md
// import it via the @/components/Docs/SlotsTable.vue path, so keep this thin
// alias rather than rewriting every source page.
import { SlotsTable } from 'intelqi-ui/vitepress'
export default SlotsTable
</script>
