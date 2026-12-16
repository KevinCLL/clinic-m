<template>
  <div class="overflow-hidden">

    <SectionHeader :title="page.title" :backgroundImage="page.image">
      <p v-for="(text, i) in page.intro" :key="i" class="text-justify"><InlineText :text="text" /></p>
    </SectionHeader>


    <section class="facilities-section bg-white relative overflow-hidden">
      <ResponsiveImage :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute right-0 top-40 w-48 md:w-64 lg:w-80 h-auto opacity-10 pointer-events-none animate-pulse-slow z-0" loading="lazy" />

      <div class="container mx-auto px-4 relative z-10">
        <h2 class="section-title-primary text-2xl md:text-3xl font-bold text-center mb-12">{{ page.roomsTitle }}</h2>


        <template v-for="(room, i) in page.rooms" :key="i">
          <ResponsiveImage v-if="i === 1" :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute -left-10 top-[300px] w-48 md:w-64 lg:w-80 h-auto opacity-7 pointer-events-none animate-sway-subtle z-0" loading="lazy" />
          <ResponsiveImage v-if="i === 3" :src="plantImages.ramasFondoDerecha" alt="" img-class="absolute -right-10 top-[700px] w-48 md:w-64 lg:w-80 h-auto opacity-7 pointer-events-none animate-sway-subtle-reverse z-0" loading="lazy" />
          <ResponsiveImage v-if="i === 4" :src="plantImages.ramasFondoIzquierda" alt="" img-class="absolute -left-10 bottom-[200px] w-48 md:w-64 lg:w-80 h-auto opacity-7 pointer-events-none animate-float-subtle z-0" loading="lazy" />
          <div class="max-w-6xl mx-auto facility-item relative z-20">
            <div class="flex flex-col items-center" :class="i % 2 ? 'md:flex-row-reverse relative' : 'md:flex-row'">
              <div class="facility-image-wrapper group" :class="{ 'md:pl-8': i % 2 }">
                <div class="facility-image-container shadow-soft group-hover:shadow-teal-lg">
                  <ResponsiveImage :src="room.image" :alt="room.image ? room.alt || room.title : ''" img-class="facility-image" loading="lazy" />
                </div>
              </div>
              <div class="facility-content" :class="{ 'md:pr-8': i % 2 }" :data-aos="i % 2 ? 'fade-right' : 'fade-left'">
                <h3 class="facility-title text-primary">{{ room.title }}</h3>
                <p class="text-gray-700 facility-description text-justify">
                  {{ room.description }}
                </p>
              </div>
            </div>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<script setup>
import page from '../../../content/paginas/nuestro-espacio.json';
import { InlineText } from '@/components/InlineText.js';
import SectionHeader from '@/components/SectionHeader.vue';
import ResponsiveImage from '@/components/ResponsiveImage.vue';
import { plantImages } from '@/assets/plantImages.js';
</script>

<style scoped>

@import '@/styles/theme.css';


.container-padding {
  padding-left: 1rem;
  padding-right: 1rem;
}


.hero-section {
  padding: 2rem 0;
  background: linear-gradient(to bottom right, var(--primary-50), white);
}

@media (min-width: 768px) {
  .hero-section {
    padding: 2.5rem 0;
  }
}



.content-section {
  padding: 4rem 0;
}

@media (min-width: 768px) {
  .content-section {
    padding: 5rem 0;
  }
}





.facilities-section {
  padding: 3rem 0;
}

@media (min-width: 768px) {
  .facilities-section {
    padding: 4rem 0;
  }
}

.section-subtitle {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  margin-bottom: 3rem;
  font-family: 'Montserrat', sans-serif;
}

.facility-item {
  margin-bottom: 4rem;
}

.facility-item:last-child {
  margin-bottom: 0;
}

.facility-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
  margin-bottom: 1rem;
}

.facility-description {
  line-height: var(--line-height-relaxed);
}


.facility-image-wrapper {
  width: 100%;
  margin-bottom: var(--spacing-xl);
  transform: translateY(0);
  transition: transform var(--transition-slow);
}

@media (min-width: 768px) {
  .facility-image-wrapper {
    width: 50%;
    margin-bottom: 0;
    padding-right: var(--spacing-xl);
  }

  .facility-image-wrapper.md\:pl-8 {
    padding-right: 0;
    padding-left: var(--spacing-xl);
  }
}

@media (min-width: 769px) {
  .facility-image-wrapper:hover {
    transform: translateY(-0.5rem);
  }
}

.facility-image-container {
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  transition: box-shadow var(--transition-normal);
}

.facility-image {
  width: 100%;
  height: 16rem;
  object-fit: cover;
  transition: transform var(--transition-slow);
}

@media (min-width: 768px) {
  .facility-image {
    height: 20rem;
  }
}

@media (min-width: 769px) {
  .group:hover .facility-image {
    transform: scale(1.05);
  }
}

.facility-content {
  width: 100%;
  opacity: 0.9;
  transition: opacity var(--transition-slow);
}

@media (min-width: 768px) {
  .facility-content {
    width: 50%;
    padding-left: var(--spacing-xl);
  }

  .facility-content.md\:pr-8 {
    padding-left: 0;
    padding-right: var(--spacing-xl);
  }
}

@media (min-width: 769px) {
  .facility-content:hover {
    opacity: 1;
  }
}


.bg-primary {
  background-color: var(--primary-500);
}

.bg-primary-light {
  background-color: var(--primary-50);
}

.text-primary {
  color: var(--primary-700);
}

.text-primary-dark {
  color: var(--primary-800);
}


.shadow-soft {
  box-shadow: var(--shadow-lg);
}

.shadow-teal-lg {
  box-shadow: 0 10px 20px -5px rgba(0, 121, 113, 0.3);
}

</style>
