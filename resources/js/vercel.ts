import '../css/app.css';
import { createApp } from 'vue';
import { initializeTheme } from './composables/useAppearance';
import Welcome from './pages/Welcome.vue';

initializeTheme();
createApp(Welcome).mount('#app');
