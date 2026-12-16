<template>
  <img
    :src="src ? currentSrc : placeholder"
    :srcset="src ? srcset : undefined"
    :sizes="src ? sizes : undefined"
    :alt="alt"
    :loading="loading"
    :class="imgClass"
    :data-full-frame="imageVariants.fullFrame || undefined"
  />
</template>

<script setup>
import { computed } from 'vue';
import placeholder from '@/assets/image-placeholder.svg';
import { getImageWithVariants } from '@/utils/imageUtils.js';

const props = defineProps({
  src: {
    type: String,
    default: ''
  },
  useOriginal: Boolean,
  alt: {
    type: String,
    default: ''
  },
  loading: {
    type: String,
    default: 'lazy'
  },
  imgClass: {
    type: String,
    default: ''
  }
});

const imageVariants = computed(() => getImageWithVariants(props.src));
const currentSrc = computed(() => imageVariants.value.desktop);

const srcset = computed(() => {
  const { desktop, mobile, desktopWidth, mobileWidth, fullFrame } = imageVariants.value;
  if (fullFrame && mobileWidth < desktopWidth) {
    return `${mobile} ${mobileWidth}w, ${desktop} ${desktopWidth}w`;
  }
  if (!props.useOriginal && mobile && mobile !== desktop) {
    return `${mobile} 768w, ${desktop} 1920w`;
  }
  return desktop;
});

const sizes = computed(() => {
  if (imageVariants.value.fullFrame) return '100vw';
  const { desktop, mobile } = imageVariants.value;
  if (!props.useOriginal && mobile && mobile !== desktop) {
    return '(max-width: 768px) 768px, 1920px';
  }
  return '100vw';
});
</script>

<style scoped>
img[data-full-frame] {
  object-fit: contain !important;
  transform: none !important;
  scale: none !important;
}

/* Keep the corners of a square inside the circular life-stage frame. */
.stage-photo[data-full-frame] {
  padding: 16%;
  -webkit-mask-image: none !important;
  mask-image: none !important;
}
</style>
