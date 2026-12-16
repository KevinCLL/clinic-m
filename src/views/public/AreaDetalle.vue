<template>
  <div v-if="area" class="relative overflow-hidden">
    <header class="py-12 md:py-16 px-4 text-white text-center" style="background: var(--primary-700)">
      <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold">{{ area.title }}</h1>
    </header>
    <ResponsiveImage
      :src="plantImages.ramasFondoIzquierda"
      alt=""
      img-class="absolute left-0 top-48 w-64 opacity-10 pointer-events-none"
    />
    <div class="relative max-w-6xl mx-auto px-4 py-12 md:py-16">
      <div class="bg-white rounded-xl shadow-lg p-6 md:p-8">
        <AreaIntervencion :area="area" standalone />
      </div>
      <section v-if="related.length" class="mt-12 mb-8 text-center">
        <h2 class="text-2xl md:text-3xl font-bold mb-6" style="color: var(--primary-700)">
          {{ page.specialtiesTitle }}
        </h2>
        <div class="flex flex-wrap justify-center gap-4">
          <router-link
            v-for="service in related"
            :key="service.id"
            :to="service.link"
            class="rounded-lg shadow-md px-6 py-3 font-semibold text-white hover:shadow-lg transition-transform hover:scale-105"
            :style="{ backgroundColor: service.theme }"
          >
            {{ service.title }}
          </router-link>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { areas, services } from '@/data/catalog.js'
import { plantImages } from '@/assets/plantImages.js'
import AreaIntervencion from '@/components/AreaIntervencion.vue'
import ResponsiveImage from '@/components/ResponsiveImage.vue'
import page from '../../../content/paginas/que-ofrecemos.json'

const route = useRoute()
const area = computed(() => areas.find((entry) => entry.id === route.params.id))
const related = computed(() => services.filter((entry) => entry.area === route.params.id))
</script>
