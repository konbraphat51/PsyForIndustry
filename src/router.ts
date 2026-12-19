import { createRouter, createWebHashHistory } from 'vue-router';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: () => import('./views/HomeView.vue') },
    { path: '/stage1', component: () => import('./views/Stage1View.vue') },
    { path: '/stage2', component: () => import('./views/Stage2View.vue') },
    { path: '/stage3', component: () => import('./views/Stage3View.vue') },
    { path: '/summary', component: () => import('./views/SummaryView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
