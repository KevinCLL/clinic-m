<template>
  <div v-if="service" class="overflow-hidden">

    <section class="relative py-12 md:py-16 overflow-hidden" :style="{ backgroundColor: service.theme }">
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda2" alt="" img-class="absolute left-0 top-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoDerecha2" alt="" img-class="absolute right-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway-delayed" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-white mb-8">{{ service.title }}</h1>
        <p class="text-center text-white/90 max-w-3xl mx-auto text-lg md:text-xl leading-relaxed">
          {{ service.description }}
        </p>
      </div>
    </section>


    <section class="py-16 bg-white relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute left-0 top-20 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 bottom-20 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway-delayed" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <div class="max-w-5xl mx-auto">
          <div class="flex flex-col md:flex-row gap-8">

            <div class="md:w-2/3">
              <div class="bg-white rounded-xl shadow-soft p-8 mb-8">
                <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-primary-700 mb-6">{{ service.subtitle }}</h2>

                <div class="prose prose-lg max-w-none text-gray-700">
                  <template v-for="(text, index) in service.paragraphs" :key="index">
                    <div v-if="text.startsWith('## ')" class="mb-4 text-justify text-base md:text-lg">
                      <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold mb-6 mt-8 text-primary-700">{{ text.slice(3) }}</h2>
                    </div>
                    <p v-else class="mb-4 text-justify text-base md:text-lg"><InlineText :text="text" /></p>
                  </template>
                </div>
              </div>


              <div class="bg-white rounded-xl shadow-soft p-8">
                <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-primary-700 mb-6">{{ page.features }}</h2>

                <ul class="space-y-4">
                  <li v-for="(caracteristica, index) in service.characteristics" :key="index" class="flex items-start">
                    <div class="flex-shrink-0 h-6 w-6 text-primary-500 mr-2">
                      <i class="fas fa-check-circle"></i>
                    </div>
                    <span class="text-gray-700 text-base md:text-lg">{{ caracteristica }}</span>
                  </li>
                </ul>
              </div>
            </div>


            <div class="md:w-1/3">

              <div v-if="service.team.length" class="bg-white rounded-xl shadow-soft p-6 mb-6">
                <h3 class="text-xl md:text-2xl font-bold text-primary-700 mb-4">{{ page.professionals }}</h3>
                <ul class="space-y-3">
                  <li v-for="profesional in service.team" :key="profesional.name" class="flex items-center">
                    <div class="flex-shrink-0 h-5 w-5 text-primary-500 mr-2">
                      <i class="fas fa-user-md"></i>
                    </div>
                    <div class="flex items-center gap-2">
                      <div>
                        <p class="font-medium text-black">{{ profesional.name }}</p>
                        <p class="text-sm md:text-base text-gray-500">{{ profesional.role }}</p>
                      </div>
                      <a v-if="profesional.linkedin" :href="profesional.linkedin" target="_blank" rel="noopener noreferrer" class="text-primary-500 hover:text-primary-700 transition-colors ml-1" aria-label="LinkedIn">
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                      </a>
                    </div>
                  </li>
                </ul>
              </div>


              <div v-if="service.faqs && service.faqs.length > 0" class="bg-white rounded-xl shadow-soft p-6">
                <h3 class="text-xl md:text-2xl font-bold text-primary-700 mb-4">{{ page.faq }}</h3>

                <div class="space-y-4">
                  <div v-for="(pregunta, index) in service.faqs" :key="index">
                    <h4 class="font-medium text-primary-600 mb-1">{{ pregunta.pregunta }}</h4>
                    <p class="text-gray-600 text-sm md:text-base text-justify" ><InlineText :text="pregunta.respuesta" /></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>


    <section v-if="service.intervention" class="-mt-8 pb-12 bg-white relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoAbajo" alt="" img-class="absolute right-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoAbajo2" alt="" img-class="absolute left-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway-delayed" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <div class="max-w-5xl mx-auto">
          <div class="bg-white rounded-xl shadow-soft p-8">
            <AreaIntervencion :area="service.intervention" />
          </div>
        </div>
      </div>
    </section>


    <section class="py-12 md:py-16 pb-24 md:pb-32 bg-gray-50 relative overflow-hidden">

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-800 mb-8">{{ page.others }}</h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          <router-link
            v-for="specialty in services"
            :key="specialty.id"
            :to="service.id === specialty.id ? '' : { name: 'servicio-detalle', params: { id: specialty.id } }"

            class="px-6 py-3 font-semibold rounded-lg shadow-md transition-all duration-300 specialty-button text-center flex items-center justify-center min-h-[4rem]"
            :class="{
              'text-white transform hover:scale-105 hover:shadow-lg cursor-pointer': service.id !== specialty.id,
              'text-gray-500 bg-gray-200 opacity-60 pointer-events-none': service.id === specialty.id
            }"
            :style="service.id !== specialty.id ? { backgroundColor: specialty.theme } : {}"
          >
            {{ specialty.cardTitle }}
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { services } from '@/data/catalog.js'
import page from '../../../content/paginas/que-ofrecemos.json'
import { InlineText } from '@/components/InlineText.js'
import AreaIntervencion from '@/components/AreaIntervencion.vue'
import ResponsiveImage from '@/components/ResponsiveImage.vue'
import { plantImages } from '@/assets/plantImages.js'

const route = useRoute()
const service = computed(() => services.find(item => item.id === route.params.id))
</script>

<style scoped>

.specialty-button {
  line-height: 1.2;
}

.text-primary-500 {
  color: var(--primary-500);
}
.text-primary-600 {
  color: var(--primary-600);
}
.text-primary-700 {
  color: var(--primary-700);
}
.text-primary-800 {
  color: var(--primary-800);
}
.bg-primary-50 {
  background-color: var(--primary-50);
}
.bg-primary-500 {
  background-color: var(--primary-500);
}
.from-primary-50 {
  --tw-gradient-from: var(--primary-50);
}
.shadow-soft {
  box-shadow: var(--shadow-lg);
}

</style>
