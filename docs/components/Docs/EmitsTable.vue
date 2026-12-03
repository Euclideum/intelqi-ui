<script>
// Re-export shim: the canonical EmitsTable lives in the shared docs theme
// (intelqi-ui/vitepress). Colocated component docs under src/**/*.md
// import it via the @/components/Docs/EmitsTable.vue path, so keep this thin
// alias rather than rewriting every source page.
import { EmitsTable } from 'intelqi-ui/vitepress'
export default EmitsTable
</script>
