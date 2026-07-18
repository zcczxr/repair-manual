import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'Home', component: () => import('../pages/index/index.vue') },
  { path: '/profile', name: 'Profile', component: () => import('../pages/profile/profile.vue') },
  { path: '/register', name: 'Register', component: () => import('../pages/register/register.vue') },
  { path: '/manual-list', name: 'ManualList', component: () => import('../pages/manual-list/manual-list.vue') },
  { path: '/project-list', name: 'ProjectList', component: () => import('../pages/project-list/project-list.vue') },
  { path: '/repair-guide', name: 'RepairGuideList', component: () => import('../pages/repair-guide/list.vue') },
  { path: '/repair-guide/detail', name: 'RepairGuideDetail', component: () => import('../pages/repair-guide/detail/detail.vue') },
  { path: '/dtc-query', name: 'DtcSearch', component: () => import('../pages/dtc-query/search.vue') },
  { path: '/dtc-query/result', name: 'DtcResult', component: () => import('../pages/dtc-query/result/result.vue') },
  { path: '/favorites', name: 'Favorites', component: () => import('../pages/favorites/favorites.vue') },
  { path: '/admin', name: 'AdminDashboard', component: () => import('../pages/admin/dashboard/dashboard.vue') },
  { path: '/admin/projects', name: 'AdminProjects', component: () => import('../pages/admin/projects/projects.vue') },
  { path: '/admin/procedures', name: 'AdminProcedures', component: () => import('../pages/admin/repair-procedures/procedures.vue') },
  { path: '/admin/dtc', name: 'AdminDtc', component: () => import('../pages/admin/dtc-manage/dtc-manage.vue') },
  { path: '/admin/manuals', name: 'AdminManuals', component: () => import('../pages/admin/manual-manage/manual-manage.vue') },
  { path: '/admin/users', name: 'AdminUsers', component: () => import('../pages/admin/user-manage/user-manage.vue') },
  { path: '/admin/upload', name: 'AdminUpload', component: () => import('../pages/admin/file-upload/file-upload.vue') },
]

export default createRouter({ history: createWebHistory(), routes })
