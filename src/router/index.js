import { createRouter, createWebHistory } from 'vue-router'
import { pages } from '@/data/catalog.js'
import { redirects } from '@/data/model.js'

import MainLayout from '../layouts/MainLayout.vue'

import HomeView from '../views/public/HomeView.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '',
        name: 'home',
        component: HomeView
      },
      {
        path: 'quienes-somos',
        name: 'quienes-somos',
        component: () => import('@/views/public/QuienesSomos.vue')
      },
      {
        path: 'quienes-somos/:slug',
        name: 'profesional-detalle',
        component: () => import('@/views/public/ProfesionalDetalle.vue')
      },
      {
        path: 'que-ofrecemos',
        name: 'que-ofrecemos',
        component: () => import('@/views/public/QueOfrecemos.vue')
      },
      {
        path: 'actividades',
        name: 'actividades',
        component: () => import('@/views/public/Actividades.vue')
      },
      {
        path: 'areas/:id',
        name: 'area-detalle',
        component: () => import('@/views/public/AreaDetalle.vue')
      },
      {
        path: 'servicios/:id',
        name: 'servicio-detalle',
        component: () => import('@/views/public/ServicioDetalle.vue')
      },
      {
        path: 'actividades/:id',
        name: 'actividad-detalle',
        component: () => import('@/views/public/ActividadDetalle.vue')
      },
      {
        path: 'nuestro-espacio',
        name: 'nuestro-espacio',
        component: () => import('@/views/public/NuestroEspacio.vue')
      },
      {
        path: 'contacto',
        name: 'contacto',
        component: () => import('@/views/public/Contacto.vue')
      }
    ]
  },

  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,

  scrollBehavior(to, from, savedPosition) {

    return new Promise((resolve) => {
      setTimeout(() => {
        if (to.hash) {
          resolve({
            el: to.hash,
            behavior: 'smooth',
            top: 80
          })
        } else if (savedPosition) {
          resolve({
            ...savedPosition,
            behavior: 'smooth'
          })
        } else {
          resolve({
            top: 0,
            left: 0,
            behavior: 'smooth'
          })
        }
      }, 350)
    })
  }
})

router.beforeEach(to => {
  const path = to.path.replace(/\/$/, '') || '/'
  if (Object.hasOwn(redirects, path)) return redirects[path]
  if (!Object.hasOwn(pages, path)) return '/'
})

export default router
