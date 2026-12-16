<template>
  <article v-if="member" class="profile relative overflow-hidden">
    <ResponsiveImage
      :src="plantImages.ramasFondoDerecha"
      alt=""
      img-class="absolute top-0 right-0 w-64 md:w-96 opacity-10 pointer-events-none"
    />
    <div class="relative max-w-5xl mx-auto px-5 pt-8 pb-16 md:pb-24">
      <router-link to="/quienes-somos#equipo" class="inline-flex items-center gap-2 hover:underline font-medium mb-8">
        <i class="fas fa-arrow-left text-sm" aria-hidden="true"></i>{{ labels.back }}
      </router-link>
      <div class="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] items-start gap-8 lg:gap-14">
        <ProfessionalPortrait
          :name="member.name"
          :image="member.image"
          loading="eager"
          class="rounded-2xl shadow-lg w-full max-w-60 md:max-w-none mx-auto"
        />
        <div>
          <header class="text-center md:text-left">
            <h1 class="text-3xl lg:text-5xl font-bold leading-tight">{{ member.name }}</h1>
            <p class="role whitespace-pre-line text-xl md:text-2xl mt-3">{{ member.role }}</p>
            <a v-if="member.linkedin" :href="member.linkedin" target="_blank" rel="noopener noreferrer" class="mt-4 inline-flex items-center gap-2 hover:underline">
              <i class="fab fa-linkedin text-xl" aria-hidden="true"></i>LinkedIn
            </a>
          </header>
          <p v-if="member.profile?.bio" class="mt-8 text-lg leading-relaxed text-gray-700">
            <InlineText :text="member.profile.bio" />
          </p>
          <section v-for="[key, entries] in groups" :key="key" class="mt-9">
            <h2 class="text-2xl font-bold mb-3">{{ labels[key] }}</h2>
            <ul class="divide-y divide-gray-200 border-y border-gray-200">
              <li v-for="entry in entries" :key="entry.link">
                <router-link :to="entry.link" class="topic flex items-center gap-3 py-3 text-lg">
                  <span class="size-2.5 rounded-full shrink-0" :style="{ backgroundColor: entry.theme || (key === 'activities' ? 'var(--secondary-600)' : 'var(--primary-600)') }"></span>
                  {{ key === 'specialties' ? entry.title : entry.badge }}
                  <i class="fas fa-chevron-right text-xs ml-auto mr-2" aria-hidden="true"></i>
                </router-link>
              </li>
            </ul>
          </section>
          <section v-for="[key, items] in background" :key="key" class="mt-9">
            <h2 class="text-2xl font-bold mb-3">{{ labels[key] }}</h2>
            <ul class="list-disc pl-5 text-lg text-gray-700 space-y-2">
              <li v-for="(item, index) in items" :key="index">{{ item }}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { teamMembers } from '@/data/catalog.js'
import { plantImages } from '@/assets/plantImages.js'
import ProfessionalPortrait from '@/components/ProfessionalPortrait.vue'
import ResponsiveImage from '@/components/ResponsiveImage.vue'
import { InlineText } from '@/components/InlineText.js'
import page from '../../../content/paginas/quienes-somos.json'

const labels = page.profileLabels
const route = useRoute()
const member = computed(() => teamMembers.find((item) => item.link === route.path.replace(/\/$/, '')))
const groups = computed(() => Object.entries(member.value.groups).filter(([, entries]) => entries.length))
const background = computed(() =>
  ['training', 'experience']
    .map((key) => [key, (member.value.profile?.[key] || '').split(/\r?\n/).filter((line) => line.trim())])
    .filter(([, items]) => items.length),
)
</script>

<style scoped>
.profile {
  color: var(--primary-800);
  background: linear-gradient(var(--primary-50), white 26rem);
  overflow-wrap: anywhere;
}
.role { color: var(--primary-700); }
.topic:hover { background-color: var(--primary-50); }
</style>
