<template>
  <div class="overflow-hidden">

    <SectionHeader :title="page.title" :backgroundImage="page.image">
      <p v-for="(text, i) in page.intro" :key="i" class="text-justify"><InlineText :text="text" /></p>
    </SectionHeader>


    <section class="py-12 md:py-16 bg-white relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 top-20 w-56 md:w-72 lg:w-96 h-auto opacity-15 pointer-events-none animate-gentle-sway" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute left-0 bottom-20 w-56 md:w-72 lg:w-96 h-auto opacity-15 pointer-events-none animate-gentle-sway-reverse" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <div class="max-w-5xl mx-auto">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            <div
              v-for="activity in activities"
              :key="activity.id"
              class="bg-white card-rounded shadow-soft overflow-hidden transition-all duration-500 ease-in-out hover:shadow-secondary-lg hover:-translate-y-1 group"
            >
              <router-link :to="`/actividades/${activity.id}`" class="h-64 overflow-hidden block">
                <ResponsiveImage use-original :src="activity.image" :alt="activity.title" img-class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </router-link>
              <div class="p-6">
                <h3 class="text-xl md:text-2xl font-semibold text-secondary-700 mb-4">{{ activity.title }}</h3>
                <p class="text-gray-600 text-base md:text-lg mb-4">{{ activity.description }}</p>
                <router-link :to="`/actividades/${activity.id}`" class="text-secondary-600 hover:text-secondary-500 font-medium-weight inline-flex items-center transition-colors">
                  {{ page.more }} <i class="fas fa-chevron-right icon-margin text-sm"></i>
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>


    <section class="py-12 md:py-16 bg-gradient-to-br from-secondary-50 to-white relative overflow-hidden">
      <div class="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-secondary-200 to-transparent"></div>
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 top-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway" loading="lazy" />
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute left-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway-reverse" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-center text-secondary-800 mb-12">{{ page.benefitsTitle }}</h2>

        <div class="max-w-5xl mx-auto">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            <div v-for="(item, index) in page.benefits" :key="index" class="bg-white card-rounded shadow-soft p-6 hover:shadow-secondary-lg transition-all duration-500 ease-in-out transform hover:-translate-y-1">
              <div class="flex items-center benefit-header">
                <div class="icon-container bg-secondary-100 text-secondary-600">
                  <i class="fas icon-size" :class="item.icon"></i>
                </div>
                <h3 class="text-xl md:text-2xl font-semibold text-secondary-700">{{ item.title }}</h3>
              </div>
              <p class="text-gray-600">{{ item.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>


    <InfoComponent
      colorTheme="secondary"
      :message="page.info"
    />
  </div>
</template>

<script setup>
import page from '../../../content/paginas/actividades.json';
import { InlineText } from '@/components/InlineText.js';
import InfoComponent from '@/components/InfoComponent.vue';
import SectionHeader from '@/components/SectionHeader.vue';
import ResponsiveImage from '@/components/ResponsiveImage.vue';
import { plantImages } from '@/assets/plantImages.js';
import { activities } from '@/data/catalog.js';

defineOptions({
  name: 'ActividadesView'
});
</script>

<style scoped>

@import '@/styles/theme.css';







.card-rounded {
  border-radius: var(--border-radius-xl);
}



.hover-transition {
  transition-duration: var(--transition-normal);
}

.font-medium-weight {
  font-weight: var(--font-weight-medium);
}

.icon-margin {
  margin-left: 0.25rem;
}

.icon-container {
  width: 3rem;
  height: 3rem;
  border-radius: var(--border-radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
}

.icon-size {
  font-size: var(--font-size-xl);
}

.benefit-header {
  margin-bottom: 1rem;
}


.text-secondary-500 {
  color: var(--secondary-500);
}
.text-secondary-600 {
  color: var(--secondary-600);
}
.text-secondary-700 {
  color: var(--secondary-700);
}
.text-secondary-800 {
  color: var(--secondary-800);
}
.bg-secondary-50 {
  background-color: var(--secondary-50);
}
.bg-secondary-100 {
  background-color: var(--secondary-100);
}
.bg-secondary-200 {
  background-color: var(--secondary-200);
}
.bg-secondary-500 {
  background-color: var(--secondary-500);
}
.bg-secondary-600 {
  background-color: var(--secondary-600);
}
.bg-secondary-700 {
  background-color: var(--secondary-700);
}
.hover\:bg-secondary-50:hover {
  background-color: var(--secondary-50);
}
.hover\:bg-secondary-500:hover {
  background-color: var(--secondary-500);
}
.border-secondary-100 {
  border-color: var(--secondary-100);
}
.hover\:text-secondary-500:hover {
  color: var(--secondary-500);
}
.from-secondary-50 {
  --tw-gradient-from: var(--secondary-50);
}
.via-secondary-200 {
  --tw-gradient-stops: var(--tw-gradient-from), var(--secondary-200), var(--tw-gradient-to);
}
.shadow-soft {
  box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.03);
}
.hover\:shadow-secondary-lg:hover {
  box-shadow: 0 10px 20px -5px rgba(138, 100, 163, 0.3);
}

</style>
