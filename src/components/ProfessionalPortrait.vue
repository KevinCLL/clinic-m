<template>
  <div class="relative aspect-square overflow-hidden bg-gray-100">
    <ResponsiveImage
      v-if="image"
      :src="image"
      :alt="name"
      :loading="loading"
      img-class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
    <div v-else aria-hidden="true" class="initials h-full flex items-center justify-center text-6xl font-semibold">
      {{ name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase() }}
    </div>
  </div>
</template>

<script setup>
import ResponsiveImage from './ResponsiveImage.vue'

defineProps({
  name: { type: String, required: true },
  image: { type: String, default: null },
  loading: { type: String, default: 'lazy' },
})
</script>

<style scoped>
.initials {
  color: var(--primary-800);
  background: radial-gradient(circle, white 32%, transparent 32.5%),
    linear-gradient(135deg, var(--primary-50), var(--primary-100));
}
</style>
