import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'three',
      'three/examples/jsm/loaders/GLTFLoader.js',
      'three/examples/jsm/misc/GPUComputationRenderer.js',
      '@react-three/fiber',
      '@react-three/postprocessing',
      'postprocessing',
      'gsap',
      'gsap/ScrollTrigger',
      'lenis',
      'framer-motion',
      'howler',
      'zustand',
      'leva',
    ],
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (norm.includes('/node_modules/three/')) return 'three-core';
          if (
            norm.includes('/node_modules/@react-three/') ||
            norm.includes('/node_modules/postprocessing/') ||
            norm.includes('/node_modules/three-stdlib/')
          ) {
            return 'r3f-stack';
          }
          if (
            norm.includes('/node_modules/gsap/') ||
            norm.includes('/node_modules/lenis/') ||
            norm.includes('/node_modules/framer-motion/')
          ) {
            return 'motion-stack';
          }
          if (norm.includes('/node_modules/howler/')) return 'audio';
          return undefined;
        },
      },
    },
  },
});
