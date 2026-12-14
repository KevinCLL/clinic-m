<template>
  <div class="flex flex-col lg:flex-row gap-6 shadow-soft rounded-xl overflow-hidden bg-white">

    <div class="lg:w-1/3 flex flex-col">

      <div class="rounded-t-xl overflow-hidden shadow-md">
        <div class="relative overflow-hidden shadow-inner" style="height: 330px;">
          <iframe
            width="100%"
            height="100%"
            frameborder="0"
            scrolling="no"
            marginheight="0"
            marginwidth="0"
            :src="contactInfo.map.embedUrl"
            style="border: none; position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
            class="filter brightness-105 contrast-95">
          </iframe>
        </div>
      </div>


      <div class="bg-primary-50 p-4 text-sm text-primary-800">
        <h4 class="font-bold mb-1 text-primary-800">{{ contactInfo.directions }}</h4>
        <ul class="space-y-1">
          <li class="flex items-start">
            <div class="flex-shrink-0 h-4 w-4 text-primary-600 mr-1 mt-0.5">
              <i class="fas fa-bus"></i>
            </div>
            <span>{{ contactInfo.bus }}</span>
          </li>
          <li class="flex items-start">
            <div class="flex-shrink-0 h-4 w-4 text-primary-600 mr-1 mt-0.5">
              <i class="fas fa-subway"></i>
            </div>
            <span>{{ contactInfo.metro }}</span>
          </li>
          <li class="flex items-start">
            <div class="flex-shrink-0 h-4 w-4 text-primary-600 mr-1 mt-0.5">
              <i class="fas fa-car"></i>
            </div>
            <span>{{ contactInfo.parking }}</span>
          </li>
        </ul>
      </div>


      <div class="bg-primary-600 text-white p-4 lg:p-6 flex-grow rounded-b-xl">
        <h2 class="text-xl font-bold mb-4">{{ contactInfo.contact }}</h2>

        <div class="mb-4 space-y-2 text-sm">
          <div class="flex items-center">
            <i class="fas fa-map-marker-alt mr-3 text-primary-200 w-4"></i>
            <p>{{ contactInfo.address.fullAddress }}</p>
          </div>

          <div class="flex items-center">
            <i class="fas fa-phone mr-3 text-primary-200 w-4"></i>
            <a :href="`tel:${contactInfo.phone}`" class="hover:text-white transition-colors">{{ contactInfo.phone }}</a>
          </div>

          <div class="flex items-center">
            <i class="fas fa-envelope mr-3 text-primary-200 w-4"></i>
            <a :href="`mailto:${contactInfo.email}`" class="hover:text-white transition-colors">{{ contactInfo.email }}</a>
          </div>
        </div>

        <h3 class="text-lg font-bold mb-2">{{ contactInfo.hours }}</h3>
        <div class="mb-6 space-y-1 text-sm">
          <div v-for="row in contactInfo.schedule" :key="row.label" class="flex justify-between">
            <span>{{ row.label }}</span>
            <span>{{ row.opens.replace(/^0/, '') }} - {{ row.closes.replace(/^0/, '') }}</span>
          </div>
        </div>

        <div class="flex space-x-3">
          <a :href="contactInfo.social.instagram" target="_blank" rel="noopener noreferrer" class="bg-white text-primary-600 h-8 w-8 rounded-full flex items-center justify-center hover:bg-primary-100 transition-all duration-300">
            <i class="fab fa-instagram"></i>
          </a>
          <a :href="contactInfo.social.linkedin" target="_blank" rel="noopener noreferrer" class="bg-white text-primary-600 h-8 w-8 rounded-full flex items-center justify-center hover:bg-primary-100 transition-all duration-300">
            <i class="fab fa-linkedin-in"></i>
          </a>
        </div>
      </div>
    </div>


    <div class="bg-white p-6 lg:p-8 lg:w-2/3">
      <h2 class="text-xl font-bold text-primary-800 mb-6">{{ title || contactInfo.form.title }}</h2>

      <form ref="contactForm" action="https://formsubmit.co/info@codasaludmental.es" method="POST" @submit="handleSubmit" class="space-y-4">

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label for="nombre" class="block text-sm text-gray-600 mb-1">{{ contactInfo.form.firstName }}</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              v-model="form.nombre"
              class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-400 transition-all outline-none"
            >
          </div>
          <div>
            <label for="apellidos" class="block text-sm text-gray-600 mb-1">{{ contactInfo.form.lastName }}</label>
            <input
              type="text"
              id="apellidos"
              name="apellidos"
              v-model="form.apellidos"
              class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-400 transition-all outline-none"
            >
          </div>
        </div>


        <div>
          <label for="email" class="block text-sm text-gray-600 mb-1">{{ contactInfo.form.email }}</label>
          <input
            type="email"
            id="email"
            name="email"
            v-model="form.email"
            required
            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-400 transition-all outline-none"
          >
        </div>


        <div>
          <label for="mensaje" class="block text-sm text-gray-600 mb-1">{{ contactInfo.form.message }}</label>
          <textarea
            id="mensaje"
            name="mensaje"
            v-model="form.mensaje"
            :rows="messageRows || 8"
            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-200 focus:border-primary-400 transition-all outline-none"
            style="width: 100%; box-sizing: border-box; resize: vertical;"
          ></textarea>
        </div>

        <!-- FormSubmit hidden fields -->
        <input type="hidden" name="_subject" value="Nuevo mensaje desde la web de CODA">
        <input type="hidden" name="_next" value="https://codasaludmental.es/#gracias">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_template" value="table">

        <button
          type="submit"
          class="w-full py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 cursor-pointer"
        >
          {{ contactInfo.form.send }}
          <i v-if="showIcon" class="fas fa-paper-plane ml-2"></i>
        </button>
      </form>
    </div>

    <!-- Modal de confirmación -->
    <div v-if="showModal" class="fixed inset-0 flex items-center justify-center z-50" style="background-color: #5d6b6573;" @click="closeModal">
      <div class="bg-white rounded-xl p-8 mx-4 max-w-md w-full shadow-2xl" @click.stop>
        <div class="text-center">
          <div class="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
            <i class="fas fa-check text-green-600 text-2xl"></i>
          </div>
          <h3 class="text-xl font-bold text-gray-800 mb-2">{{ contactInfo.form.success }}</h3>
          <p class="text-gray-600">{{ contactInfo.form.thanks }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { contactInfo } from '@/data/catalog.js';


defineProps({
  title: {
    type: String,
    default: ''
  },
  messageRows: {
    type: Number,
    default: 8
  },
  showIcon: {
    type: Boolean,
    default: false
  },
  showPrivacidad: {
    type: Boolean,
    default: true
  }
});


defineEmits(['form-submitted']);

const showModal = ref(false);
const contactForm = ref(null);

const form = ref({
  nombre: '',
  apellidos: '',
  email: '',
  mensaje: '',
  privacidad: false
});

const handleSubmit = (event) => {
  if (['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
    event.preventDefault()
    alert('Vista previa local. No se ha enviado el mensaje.')
    return
  }




  setTimeout(() => {
    showModal.value = true;
    resetForm();
  }, 100);
};

const resetForm = () => {
  form.value = {
    nombre: '',
    apellidos: '',
    email: '',
    mensaje: '',
    privacidad: false
  };
};

const closeModal = () => {
  showModal.value = false;
};

const showModalWithAutoClose = () => {
  showModal.value = true;

  setTimeout(() => {
    showModal.value = false;
  }, 2500);
};


onMounted(() => {
  if (window.location.hash === '#gracias') {
    showModalWithAutoClose();

    window.history.replaceState(null, null, window.location.pathname);
  }
});
</script>

<style scoped>
.text-primary-200 {
  color: var(--primary-200);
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
.bg-primary-500 {
  background-color: var(--primary-500);
}
.bg-primary-600 {
  background-color: var(--primary-600);
}
.hover\:bg-primary-100:hover {
  background-color: var(--primary-100);
}
.hover\:bg-primary-700:hover {
  background-color: var(--primary-700);
}
.focus\:ring-primary-200:focus {
  --tw-ring-color: var(--primary-200);
}
.focus\:ring-primary-500:focus {
  --tw-ring-color: var(--primary-500);
}
.focus\:border-primary-400:focus {
  border-color: var(--primary-400);
}
.shadow-soft {
  box-shadow: var(--shadow-lg);
}
</style>
