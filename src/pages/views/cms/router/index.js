import Vue from 'vue';
import VueRouter from 'vue-router';
import { tgtRoute, isArray } from '../../../../helpers/utils';

Vue.use(VueRouter);

export const routes = [
  {
    name: '系统管理',
    children: [
      {
        name: '表单管理',
        path: '/form', 
        query: {
          form: 'system_forms'
        },
        component: require('../../../../loaders/defer!../views/form/form.vue'),
        children: [
          {
            name: '表单字段管理',
            path: '/form/field', 
            component: require('../../../../loaders/defer!../views/form/field/field.vue'),
          }
        ]
      }
    ]
  },
];

export const createRouter = () => {
  const router = new VueRouter({
    mode: 'history',
    routes: ((oriRoutes) => {
      const tgtRoutes = [];
      const iterator = (routes) => {
        for ({ name, path, component, meta, children } of routes) {
          if (path) {
            (isArray(path) ? path : [path]).forEach((path) => {
              tgtRoutes.push({
                path,
                component,
                meta: {
                  name,
                  ...meta
                },
                props: true
              });
            });
          }

          if (children && children.length) {
            iterator(children);
          }
        }
      };

      iterator(oriRoutes);

      return tgtRoutes;
    })(routes)
  });

  return router;
};
