import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'lucide:settings',
      order: 1000,
      title: $t('system.title'),
    },
    name: 'System',
    path: '/system',
    children: [
      {
        name: 'SystemMenu',
        path: '/system/menu',
        component: () => import('#/views/system/menu/list.vue'),
        meta: {
          icon: 'lucide:menu',
          title: $t('system.menu.title'),
        },
      },
      {
        name: 'SystemApi',
        path: '/system/api',
        component: () => import('#/views/system/api/list.vue'),
        meta: {
          icon: 'lucide:code',
          title: $t('system.api.title'),
        },
      },
      {
        name: 'SystemRole',
        path: '/system/role',
        component: () => import('#/views/system/role/list.vue'),
        meta: {
          icon: 'lucide:users',
          title: $t('system.role.title'),
        },
      },
    ],
  },
];

export default routes;
