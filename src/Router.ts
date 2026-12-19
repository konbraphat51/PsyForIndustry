import { createRouter, createWebHashHistory } from 'vue-router';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: () => import('./Views/HomeView.vue') },
    { path: '/stage1', component: () => import('./Views/Stage1View.vue') },
    { path: '/stage2', component: () => import('./Views/Stage2View.vue') },
    { path: '/stage3', component: () => import('./Views/Stage3View.vue') },
    { path: '/summary', component: () => import('./Views/SummaryView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
