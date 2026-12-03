<script setup lang="ts">
import { ref } from 'vue'
import { Button, TextInput, UiAuthLayout } from 'intelqi-ui'

const email = ref('')
const password = ref('')
</script>

<template>
  <div class="not-prose my-5 h-[44rem] overflow-hidden rounded-7 border border-outline-gray-1 [&_main]:min-h-full [&_main]:h-full">
    <UiAuthLayout heading="Sign in" intro="Welcome back. Sign in to pick up where you left off." tagline="Learn, teach and grow in one place." site-name="IntelQI">
      <div class="space-y-[1.25em]">
        <TextInput v-model="email" type="email" label="Email address" placeholder="you@example.com" required />
        <TextInput v-model="password" type="password" label="Password" placeholder="Your password" required />
        <Button variant="solid" class="w-full" label="Sign in" />
        <Button class="w-full" icon-left="lucide-mail" label="Email a sign-in link" />
      </div>
    </UiAuthLayout>
  </div>
</template>
