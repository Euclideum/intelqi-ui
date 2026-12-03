// A pass or a fail, wherever one is shown, goes with a tick or a cross before
// its word, so the outcome does not rest on the badge's colour alone. Takes
// a result as the server words it ("Passed", "Not passed", "not_passed",
// "Failed") or an activity result with a status and, for a percentage, whether
// it passed. Anything else (awaiting grading, reopened) has no icon.
type Outcome = string | { status?: string | null; passed?: boolean | null } | null | undefined

export function outcomeIcon(value: Outcome): string | null {
  const status = typeof value === 'string' ? value : value?.status
  const key = String(status ?? '')
    .toLowerCase()
    .replace(/[\s_]+/g, ' ')
    .trim()
  if (key === 'passed') return 'lucide-check'
  if (key === 'failed' || key === 'not passed') return 'lucide-x'
  if (key === 'percentage' && typeof value === 'object' && typeof value?.passed === 'boolean') return value.passed ? 'lucide-check' : 'lucide-x'
  return null
}
