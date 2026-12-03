<script setup lang="ts">
// The strip at the foot of every page: who makes IntelQI UI and what it is
// part of, linked to their sites.
const year = new Date().getFullYear()
</script>

<template>
  <footer class="not-prose border-t border-outline-gray-1 px-4 py-8 text-center sm:px-5" data-glide-own>
    <p class="inline-flex flex-wrap items-center justify-center gap-x-1.5 text-base text-ink-gray-8">
      Made with lots of
      <span class="lucide-coffee size-4 text-ink-gray-6" role="img" aria-label="coffee" />
      by
      <a href="https://euclideum.com" class="font-medium text-ink-gray-9 underline decoration-outline-gray-3 underline-offset-4 hover:decoration-ink-gray-9">Euclideum</a>
    </p>
    <p class="mx-auto mt-2 max-w-xl text-p-sm text-ink-gray-5">
      IntelQI UI is the design system of
      <a href="https://intelqi.com" class="text-ink-gray-7 underline decoration-outline-gray-3 underline-offset-4 hover:text-ink-gray-9">IntelQI</a>,
      the AI-native ERP for colleges and universities.
    </p>
    <p class="mt-4 text-xs text-ink-gray-4">© {{ year }} Euclideum Solutions Private Limited</p>
  </footer>
</template>
