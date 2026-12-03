<script setup lang="ts">
import { Button, toast } from 'intelqi-ui'
</script>

<template>
  <Button label="Show toast" @click="toast.success('Workspace created')" />
</template>
