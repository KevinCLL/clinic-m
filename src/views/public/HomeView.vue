<template>
  <div class="overflow-hidden">

    <SectionHeader :title="page.title" :backgroundImage="page.image">
      <p v-for="(text, i) in page.intro" :key="i" class="text-justify"><InlineText :text="text" /></p>
    </SectionHeader>

    <!-- Sección "Sobre nuestro nombre" -->
    <section class="py-12 md:py-16 bg-gradient-to-br from-primary-50 via-white to-primary-50 relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoIzquierda2" alt="" img-class="absolute left-0 top-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway" />
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-gentle-sway-delayed" />

      <div class="container mx-auto px-4 relative z-10">
        <div class="max-w-7xl mx-auto">
          <div class="bg-white rounded-xl shadow-soft overflow-hidden p-6">
            <h3 class="text-xl md:text-2xl font-bold text-center text-primary-600 uppercase mb-6" style="font-family: 'Montserrat', sans-serif;">{{ page.aboutTitle }}</h3>
            <p v-for="(text, i) in page.about" :key="i" class="text-gray-700 text-justify text-base md:text-lg" :class="{ 'mb-4': i < page.about.length - 1 }"><InlineText :text="text" /></p>
          </div>
        </div>
      </div>
    </section>

    <section class="py-12 md:py-16 bg-white relative overflow-hidden">
      <div class="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-primary-200 to-transparent"></div>

      <ResponsiveImage :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute left-0 top-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none" />
      <ResponsiveImage :src="plantImages.ramasFondoDerecha2" alt="" img-class="absolute right-0 bottom-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none" />

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="section-title-primary text-2xl md:text-3xl lg:text-4xl font-bold text-center mb-8">{{ page.featuredTitle }}</h2>
        <p class="text-center text-gray-600 max-w-2xl mx-auto mb-12 text-base md:text-lg">{{ page.featuredSubtitle }}</p>

        <div class="flex flex-wrap justify-center gap-8 lg:gap-10">

          <div v-for="(item, index) in featured" :key="index" class="bg-white rounded-xl shadow-soft overflow-hidden transition-all duration-300 hover:shadow-primary-lg hover:-translate-y-1 group w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.5rem)] max-w-sm flex flex-col">
            <div class="h-60 overflow-hidden">
              <router-link :to="'/servicios/' + item.service">
                <ResponsiveImage :src="item.image" :alt="item.title" img-class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </router-link>
            </div>
            <div class="p-6 border-t border-primary-50 flex flex-col flex-grow">
              <router-link :to="'/servicios/' + item.service">
                <h3 class="text-xl md:text-2xl font-semibold text-primary-700 hover:text-primary-600 transition-colors mb-4">{{ item.title }}</h3>
              </router-link>
              <p class="text-base md:text-lg text-gray-700 mb-4 flex-grow">{{ item.description }}</p>
              <Button :to="'/servicios/' + item.service" :text="page.more" variant="outline-teal" class="transform transition-all duration-300 hover:scale-105 mt-auto" />
            </div>
          </div>
        </div>
      </div>

      <div class="text-center mt-12">
        <Button :to="{ name: 'que-ofrecemos' }" :text="page.all" variant="teal" class="shadow-primary transform transition-all duration-300 hover:scale-105" />
      </div>
    </section>


    <section class="py-12 md:py-16 bg-gradient-to-br from-primary-50 via-white to-primary-50 relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 top-10 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none" />

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="section-title-primary text-2xl md:text-3xl lg:text-4xl font-bold text-center mb-6">{{ page.stagesTitle }}</h2>
        <p class="text-center text-gray-600 max-w-2xl mx-auto mb-12 text-base md:text-lg">{{ page.stagesSubtitle }}</p>

        <!-- Versión móvil (hasta sm) -->
        <div class="flex flex-wrap justify-center gap-3 sm:hidden">
          <div v-for="(stage, index) in lifeStages" :key="`mobile-${index}`" class="flex flex-col items-center w-[calc(50%-0.375rem)]">
            <router-link :to="'/areas/' + stage.area" class="block group flex flex-col items-center w-full">
              <div class="w-full aspect-square rounded-full overflow-hidden mb-3 relative transition-transform duration-700 group-hover:scale-110">
                <ResponsiveImage :src="stage.image" :alt="stage.image && stage.alt || stage.title" img-class="w-full h-full object-cover stage-photo" style="-webkit-mask-image: radial-gradient(black 65%, transparent 70%); mask-image: radial-gradient(black 65%, transparent 70%);" />
              </div>
              <h3 class="text-base font-semibold text-primary-700 group-hover:text-primary-600 transition-colors text-center">{{ stage.title }}</h3>
            </router-link>
          </div>
        </div>

        <!-- Versión tablet/desktop (sm y superior) -->
        <div class="hidden sm:flex sm:flex-wrap sm:justify-center gap-4 lg:gap-6 max-w-7xl mx-auto">
          <div v-for="(stage, index) in lifeStages" :key="`desktop-${index}`" class="flex flex-col items-center w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-1.2rem)] max-w-[280px]">
            <router-link :to="'/areas/' + stage.area" class="block group flex flex-col items-center w-full">
              <div class="w-full aspect-square rounded-full overflow-hidden mb-3 relative transition-transform duration-700 group-hover:scale-110">
                <ResponsiveImage :src="stage.image" :alt="stage.image && stage.alt || stage.title" img-class="w-full h-full object-cover stage-photo" style="-webkit-mask-image: radial-gradient(black 65%, transparent 70%); mask-image: radial-gradient(black 65%, transparent 70%);" />
              </div>
              <h3 class="text-lg font-semibold text-primary-700 group-hover:text-primary-600 transition-colors text-center">{{ stage.title }}</h3>
            </router-link>
          </div>
        </div>

        <div class="text-center mt-12">
          <Button :to="{ name: 'que-ofrecemos' }" :text="page.all" variant="teal" class="shadow-primary transform transition-all duration-300 hover:scale-105" />
        </div>
      </div>
    </section>

    <ContactSection
      :title="page.contactTitle"
      :subtitle="page.contactSubtitle"
      :form-title="contactInfo.form.title"
    />
  </div>
</template>

<script setup>
import page from '../../../content/paginas/inicio.json';
import { InlineText } from '@/components/InlineText.js';
import { featured, lifeStages, contactInfo } from '@/data/catalog.js';
import Button from '@/components/Button.vue';
import ContactSection from '@/components/ContactSection.vue';
import SectionHeader from '@/components/SectionHeader.vue';
import ResponsiveImage from '@/components/ResponsiveImage.vue';
import { plantImages } from '@/assets/plantImages.js';
</script>

<style scoped>

.section-padding {
  padding: var(--spacing-3xl) 0;
}

@media (max-width: 768px) {
  .section-padding {
    padding: var(--spacing-2xl) 0;
  }
}

.section-padding-hero {
  padding: var(--spacing-3xl) 0;
}

@media (min-width: 768px) {
  .section-padding-hero {
    padding: calc(var(--spacing-3xl) * 1.5) 0;
  }
}

.hero-padding {
  padding: calc(var(--spacing-xl) * 2.5);
}

@media (min-width: 768px) {
  .hero-padding {
    padding: var(--spacing-3xl);
  }
}

.card-padding {
  padding: var(--spacing-xl);
}

.button-spacing {
  margin-top: var(--spacing-3xl);
}

.button-padding {
  padding-left: var(--spacing-lg);
  padding-right: var(--spacing-lg);
}





.section-subtitle {
  margin-bottom: var(--spacing-3xl);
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
.bg-primary-100 {
  background-color: var(--primary-100);
}
.bg-primary-200 {
  background-color: var(--primary-200);
}
.bg-primary-300 {
  background-color: var(--primary-300);
}
.bg-primary-500 {
  background-color: var(--primary-500);
}
.bg-primary-600 {
  background-color: var(--primary-600);
}
.bg-primary-700 {
  background-color: var(--primary-700);
}
.hover\:bg-primary-700:hover {
  background-color: var(--primary-700);
}
.hover\:text-primary-600:hover {
  color: var(--primary-600);
}
.border-primary-50 {
  border-color: var(--primary-50);
}
.border-primary-100 {
  border-color: var(--primary-100);
}
.focus\:ring-primary-200:focus {
  --tw-ring-color: var(--primary-200);
}
.focus\:border-primary-400:focus {
  border-color: var(--primary-400);
}


.shadow-soft {
  box-shadow: var(--shadow-lg);
}
.shadow-soft-lg {
  box-shadow: var(--shadow-xl);
}
.shadow-primary {
  box-shadow: 0 4px 14px -2px rgba(0, 121, 113, 0.35);
}
.shadow-primary-sm {
  box-shadow: 0 4px 8px -1px rgba(0, 121, 113, 0.25);
}
.shadow-primary-lg {
  box-shadow: 0 10px 20px -5px rgba(0, 121, 113, 0.3);
}
.hover\:shadow-primary-lg:hover {
  box-shadow: 0 10px 20px -5px rgba(0, 121, 113, 0.3);
}
.hover\:shadow-primary-sm:hover {
  box-shadow: 0 4px 8px -1px rgba(0, 121, 113, 0.25);
}


.life-stage-image {
  position: relative;
  box-shadow:
    0 0 0 3px rgba(255, 255, 255, 0.9),
    0 0 0 6px rgba(255, 255, 255, 0.7),
    0 0 0 9px rgba(255, 255, 255, 0.5),
    0 0 0 12px rgba(255, 255, 255, 0.3),
    0 0 0 15px rgba(255, 255, 255, 0.1);
}

.life-stage-image img {
  border-radius: 50%;
  display: block;
}
</style>
