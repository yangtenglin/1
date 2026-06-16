import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import NProgress from 'nprogress'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/',
    component: () => import('@/components/Layout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '数据看板', icon: 'DataAnalysis' }
      },
      {
        path: 'simulations',
        name: 'Simulations',
        component: () => import('@/views/SimulationList.vue'),
        meta: { title: '模拟经营', icon: 'Management' }
      },
      {
        path: 'simulation/:id',
        name: 'SimulationDetail',
        component: () => import('@/views/SimulationDetail.vue'),
        meta: { title: '模拟详情', icon: 'Management', hidden: true }
      },
      {
        path: 'decision',
        name: 'Decision',
        component: () => import('@/views/DecisionSubmit.vue'),
        meta: { title: '决策提交', icon: 'Edit' }
      },
      {
        path: 'ranking',
        name: 'Ranking',
        component: () => import('@/views/Ranking.vue'),
        meta: { title: '评分排名', icon: 'Trophy' }
      },
      {
        path: 'teacher/classes',
        name: 'TeacherClasses',
        component: () => import('@/views/teacher/ClassManagement.vue'),
        meta: { title: '班级管理', icon: 'School', roles: ['teacher', 'admin'] }
      },
      {
        path: 'teacher/class/:id',
        name: 'TeacherClassDetail',
        component: () => import('@/views/teacher/ClassDetail.vue'),
        meta: { title: '班级详情', icon: 'School', roles: ['teacher', 'admin'], hidden: true }
      },
      {
        path: 'teacher/simulations',
        name: 'TeacherSimulations',
        component: () => import('@/views/teacher/SimulationManagement.vue'),
        meta: { title: '模拟管理', icon: 'Setting', roles: ['teacher', 'admin'] }
      },
      {
        path: 'teacher/scoring',
        name: 'TeacherScoring',
        component: () => import('@/views/teacher/ScoringManagement.vue'),
        meta: { title: '评分管理', icon: 'Medal', roles: ['teacher', 'admin'] }
      },
      {
        path: 'teacher/configs',
        name: 'TeacherConfigs',
        component: () => import('@/views/teacher/ConfigManagement.vue'),
        meta: { title: '参数配置', icon: 'Tools', roles: ['teacher', 'admin'] }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/Profile.vue'),
        meta: { title: '个人中心', icon: 'User', hidden: true }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/404.vue'),
    meta: { title: '页面不存在', requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  document.title = `${to.meta.title || ''} - ${import.meta.env.VITE_APP_TITLE}`

  const userStore = useUserStore()
  const requiresAuth = to.meta.requiresAuth !== false

  if (requiresAuth) {
    if (!userStore.token) {
      next({ path: '/login', query: { redirect: to.fullPath } })
      return
    }

    if (to.meta.roles && to.meta.roles.length > 0) {
      const hasRole = to.meta.roles.includes(userStore.userInfo?.role)
      if (!hasRole) {
        next('/dashboard')
        return
      }
    }
  } else {
    if (userStore.token && to.path === '/login') {
      next('/dashboard')
      return
    }
  }

  next()
})

router.afterEach(() => {
  NProgress.done()
})

export default router
