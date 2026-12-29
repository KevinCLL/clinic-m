<template>
  <div class="overflow-hidden">

    <SectionHeader :title="page.title" :backgroundImage="page.image">
      <p v-for="(text, i) in page.intro" :key="i" class="text-justify"><InlineText :text="text" /></p>
    </SectionHeader>


    <section class="py-12 md:py-16 bg-white relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute left-0 top-20 w-56 md:w-72 lg:w-96 h-auto opacity-10 pointer-events-none animate-gentle-breeze" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 bottom-20 w-56 md:w-72 lg:w-96 h-auto opacity-10 pointer-events-none animate-gentle-breeze-reverse" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="section-title-primary text-2xl md:text-3xl lg:text-4xl font-bold text-center mb-12">{{ general.servicesTitle }}</h2>

        <div class="max-w-5xl mx-auto">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div
              v-for="(card, index) in general.cards"
              :key="index"
              class="service-card bg-white rounded-xl shadow-soft p-6 hover:shadow-primary-lg transition-all duration-300 transform hover:-translate-y-1"
            >
              <div class="flex items-center mb-4">
                <div class="w-12 h-12 min-w-[50px] bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mr-4">
                  <i :class="`fas ${card.icon} text-icon`"></i>
                </div>
                <h3 class="text-xl md:text-2xl font-semibold text-primary-700 [overflow-wrap:anywhere]">{{ card.title }}</h3>
              </div>
              <p class="text-gray-600 text-base md:text-lg">{{ card.description }}</p>
            </div>


            <div class="service-card bg-white rounded-xl shadow-soft p-6 hover:shadow-secondary-lg transition-all duration-300 transform hover:-translate-y-1 md:col-span-2">
              <div class="flex items-center mb-4">
                <div class="w-12 h-12 min-w-[50px] bg-secondary-100 text-secondary-600 rounded-full flex items-center justify-center mr-4">
                  <i class="fas fa-heart text-icon"></i>
                </div>
                <h3 class="text-xl md:text-2xl font-semibold text-secondary-700">{{ page.activityTitle }}</h3>
              </div>
              <p class="text-gray-600 mb-4 text-base md:text-lg">
                {{ page.activityText }}
              </p>
              <router-link to="/actividades" class="btn-secondary inline-block">
                {{ page.discover }} <i class="fas fa-arrow-right ml-2"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>


    <section id="especialidades" class="py-12 md:py-16 bg-white relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda2" alt="" img-class="absolute left-0 top-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoDerecha2" alt="" img-class="absolute right-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway-reverse" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="section-title-primary text-2xl md:text-3xl lg:text-4xl font-bold text-center mb-12">{{ page.specialtiesTitle }}</h2>

        <div class="max-w-6xl mx-auto">
          <div class="flex flex-wrap justify-center gap-8">
            <div
              v-for="service in services"
              :key="service.id"
              :class="`specialty-card w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.5rem)] bg-white rounded-xl shadow-soft overflow-hidden transition-all duration-300 hover:shadow-specialty-${service.color === 'emdr' ? 'terapia-emdr' : service.color} hover:-translate-y-1 group flex flex-col`"
            >
              <router-link
                :to="`/servicios/${service.id}`"
                class="specialty-card-title text-white py-2 px-4 rounded-lg mb-6 cursor-pointer transition-opacity hover:opacity-90"
                :style="{ backgroundColor: service.theme }"
              >
                <h3 class="text-xl md:text-2xl font-bold text-center">{{ service.cardTitle }}</h3>
              </router-link>
              <div class="p-6 flex-grow flex flex-col">
                <p class="text-gray-600 mb-4 flex-grow text-base md:text-lg">{{ service.description }}</p>
                <router-link
                  :to="`/servicios/${service.id}`"
                  class="specialty-link font-medium inline-flex items-center transition-colors mt-auto"
                  :style="{ color: service.theme }"
                >
                  {{ page.more }} <i class="fas fa-chevron-right ml-1 text-sm"></i>
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>


    <section class="py-12 md:py-16 bg-gradient-to-br from-primary-50 to-white relative overflow-hidden">
      <div class="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-primary-200 to-transparent"></div>
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute left-0 top-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-soft-wind" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-soft-wind-reverse" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="section-title-primary text-2xl md:text-3xl lg:text-4xl font-bold text-center mb-12">{{ page.areasTitle }}</h2>

        <div class="max-w-6xl mx-auto">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">

            <div v-for="area in areas" :key="area.id" class="bg-white p-6 rounded-xl shadow-soft transition-all duration-300 hover:shadow-primary-lg hover:-translate-y-1">
              <router-link :to="area.link" class="block bg-primary-600 text-white py-2 px-4 rounded-lg mb-6 hover:opacity-90">
                <h3 class="text-xl md:text-2xl font-bold text-center">{{ area.title }}</h3>
              </router-link>
              <ul class="text-gray-700 list-disc pl-5 space-y-3">
                <li v-for="(item, index) in area.items" :key="index">
                  <strong>{{ item.title }}{{ item.details?.length ? ':' : '' }}</strong>
                  <ul v-if="item.details?.length > 1" class="list-disc pl-6 mt-1 space-y-1">
                    <li v-for="(detail, i) in item.details" :key="i">{{ detail }}</li>
                  </ul>
                  <template v-else-if="item.details?.length">{{ ' ' + item.details[0] }}</template>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import page from '../../../content/paginas/que-ofrecemos.json';
import general from '../../../content/paginas/servicios-generales.json';
import { InlineText } from '@/components/InlineText.js';
import SectionHeader from '@/components/SectionHeader.vue';
import ResponsiveImage from '@/components/ResponsiveImage.vue';
import { plantImages } from '@/assets/plantImages.js';
import { services, areas } from '@/data/catalog.js';



defineOptions({
  name: 'QueOfrecemosView'
});
</script>

<style scoped>

@import '@/styles/theme.css';






.text-icon {
  font-size: var(--font-size-xl);
}


.specialty-link:hover {
  opacity: 0.8;
}


.hover\:shadow-specialty-psiquiatria:hover {
  box-shadow: 0 10px 20px -5px rgba(49, 112, 90, 0.4);
}

.hover\:shadow-specialty-psicologia-clinica:hover {
  box-shadow: 0 10px 20px -5px rgba(139, 191, 172, 0.4);
}

.hover\:shadow-specialty-infancia-adolescencia:hover {
  box-shadow: 0 10px 20px -5px rgba(97, 152, 133, 0.4);
}

.hover\:shadow-specialty-terapia-emdr:hover {
  box-shadow: 0 10px 20px -5px rgba(0, 130, 122, 0.4);
}

.hover\:shadow-specialty-mindfulness:hover {
  box-shadow: 0 10px 20px -5px rgba(155, 196, 194, 0.4);
}

.hover\:shadow-specialty-perinatal:hover {
  box-shadow: 0 10px 20px -5px rgba(78, 168, 163, 0.4);
}



.p-spacing-sm {
  padding: var(--spacing-sm);
}

.p-4 {
  padding: var(--spacing-md);
}

.p-6 {
  padding: var(--spacing-lg);
}

.px-4 {
  padding-left: var(--spacing-md);
  padding-right: var(--spacing-md);
}

.py-2 {
  padding-top: var(--spacing-sm);
  padding-bottom: var(--spacing-sm);
}

.pl-5 {
  padding-left: calc(var(--spacing-md) * 1.25);
}

.mb-4 {
  margin-bottom: var(--spacing-md);
}

.mb-6 {
  margin-bottom: var(--spacing-lg);
}

.mb-spacing-2xl {
  margin-bottom: var(--spacing-2xl);
}

.mr-4 {
  margin-right: var(--spacing-md);
}

.ml-2 {
  margin-left: var(--spacing-sm);
}

.space-y-2 > * + * {
  margin-top: var(--spacing-sm);
}


.bg-primary-50 {
  background-color: var(--primary-50);
}

.bg-primary-100 {
  background-color: var(--primary-100);
}

.bg-primary-200 {
  background-color: var(--primary-200);
}

.bg-primary-500 {
  background-color: var(--primary-500);
}

.bg-primary-600 {
  background-color: var(--primary-600);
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

.hover\:text-primary-500:hover {
  color: var(--primary-500);
}

.hover\:bg-primary-500:hover {
  background-color: var(--primary-500);
}

.border-primary-100 {
  border-color: var(--primary-100);
}

.from-primary-50 {
  --tw-gradient-from: var(--primary-50);
}

.from-primary-600 {
  --tw-gradient-from: var(--primary-600);
}

.to-primary-500 {
  --tw-gradient-to: var(--primary-500);
}

.via-primary-200 {
  --tw-gradient-stops: var(--tw-gradient-from), var(--primary-200), var(--tw-gradient-to);
}


.shadow-soft {
  box-shadow: var(--shadow-md);
}

.shadow-primary-lg:hover,
.hover\:shadow-primary-lg:hover {
  box-shadow: 0 10px 20px -5px rgba(0, 173, 160, 0.3);
}


.btn-primary {
  padding: var(--spacing-sm) var(--spacing-lg);
  background-color: var(--primary-600);
  color: white;
  border-radius: var(--border-radius-md);
  transition: background-color var(--transition-normal);
  box-shadow: var(--shadow-md);
  margin-top: var(--spacing-sm);
}

.btn-primary:hover {
  background-color: var(--primary-500);
}

.btn-secondary {
  padding: var(--spacing-sm) var(--spacing-lg);
  background-color: var(--secondary-600);
  color: white;
  border-radius: var(--border-radius-md);
  transition: background-color var(--transition-normal);
  box-shadow: var(--shadow-md);
  margin-top: var(--spacing-sm);
}

.btn-secondary:hover {
  background-color: var(--secondary-500);
}

.bg-secondary-100 {
  background-color: var(--secondary-100);
}

.text-secondary-600 {
  color: var(--secondary-600);
}

.text-secondary-700 {
  color: var(--secondary-700);
}

.shadow-secondary-lg:hover,
.hover\:shadow-secondary-lg:hover {
  box-shadow: 0 10px 20px -5px rgba(244, 114, 182, 0.3);
}


.service-card,
.specialty-card {
  transition: all var(--transition-normal);
}

.specialty-header {
  transition: all var(--transition-normal);
}

</style>
