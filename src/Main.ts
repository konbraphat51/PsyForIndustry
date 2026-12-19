// Application entry point.

import { createApp } from 'vue';
import App from './App.vue';
import { router } from './Router';
import './Styles/Base.css';

createApp(App).use(router).mount('#app');
