import '../css/app.css';
import { createApp, defineComponent, h } from 'vue';
import { initializeTheme } from './composables/useAppearance';
import Thesis from './pages/Thesis.vue';
import Welcome from './pages/Welcome.vue';
import { currentPath } from './vercel-inertia-shim';

initializeTheme();

const AppRoot = defineComponent({
    name: 'AppRoot',
    setup() {
        return () => (currentPath.value.startsWith('/research') ? h(Thesis) : h(Welcome));
    },
});

createApp(AppRoot).mount('#app');
