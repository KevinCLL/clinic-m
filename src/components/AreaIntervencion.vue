<template>
  <div :class="{ '-mt-4': !standalone }">
    <h3 v-if="!standalone" class="text-2xl font-bold mb-6 text-primary-700">{{ area.title }}</h3>
    <ul class="space-y-3 columns-1 md:columns-2 lg:columns-3 gap-8">
      <li v-for="(item, index) in area.items" :key="index" class="flex items-start break-inside-avoid">
        <div class="flex-shrink-0 h-5 w-5 mr-2 mt-1 text-primary-500">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="text-gray-700 text-left"><strong>{{ item.title }}{{ item.details?.length ? ':' : '' }}</strong>{{ item.details?.length ? ' ' + item.details.join(', ') : '' }}</div>
      </li>
    </ul>
  </div>
</template>

<script setup>
defineProps({ standalone: Boolean, area: { type: Object, required: true } })
</script>

<style scoped>
.text-primary-500 { color: var(--primary-500); }
.text-primary-700 { color: var(--primary-700); }
</style>
