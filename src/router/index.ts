import { createRouter, createWebHistory } from 'vue-router'


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: ()=>import('@/views/index.vue'),
      redirect: '/user',
      children: [
        {
          path: 'user',
          name: 'User',
          component: () => import('@/views/user.vue'),
        },
        {
          path: 'seat',
          name: 'Seat',
          component: () => import('@/views/seat.vue'),
        },
        {
          path: 'usage',
          name: 'Usage',
          component: () => import('@/views/usage.vue'),
        },
        {
          path: 'record',
          name: 'Record',
          component: () => import('@/views/record.vue'),
        },
        {
          path: 'profile',
          name: 'Profile',
          component: () => import('@/views/user.vue'), // 暂时使用用户页面作为个人中心
        },
        {
          path: '/income',
          name: 'Income',
          component: () => import('@/views/income.vue'),
        },
      ]
    },
    {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login.vue'),
  },
  ],
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  
  // 如果是登录页面，直接放行
  if (to.name === 'Login') {
    next();
    return;
  }
  
  // 如果没有token，重定向到登录页
  if (!token) {
    next({ name: 'Login' });
    return;
  }
  
  // 如果有token，继续导航
  next();
});

export default router
