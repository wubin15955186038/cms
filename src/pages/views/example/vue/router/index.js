import Vue from 'vue';
import VueRouter from 'vue-router';
import { tgtRoute, isArray } from '../helpers/utils';
import config from '../config';

Vue.use(VueRouter);

const routes = [
  { 
    title: 'example',
    path: tgtRoute(`/${config.project}/`), 
    component: require('../../../../../loaders/defer!../views/index/index.vue'), 
  },
  { 
    title: 'widget',
    path: tgtRoute(`/${config.project}/widget`), 
    component: require('../../../../../loaders/defer!../views/widget/widget.vue'), 
  },
  { 
    title: 'datagrid',
    path: tgtRoute(`/${config.project}/datagrid`), 
    component: require('../../../../../loaders/defer!../views/datagrid/datagrid.vue'), 
  },
  { 
    title: 'tap',
    path: tgtRoute(`/${config.project}/tap`), 
    component: require('../../../../../loaders/defer!../views/tap/tap.vue'), 
  },
  { 
    title: 'ssr',
    path: tgtRoute(`/${config.project}/ssr`), 
    component: require('../../../../../loaders/defer!../views/ssr/ssr.vue'), 
  }
];

export const createRouter = () => {
  const router = new VueRouter({
    mode: 'history',
    routes: routes.reduce((routes, { title, dotTitle, path, component, meta, requires, children }) => {
      (isArray(path) ? path : [path]).forEach((path) => {
        routes.push({
          path,
          component,
          meta: {
            title,
            dotTitle,
            requires,
            ...meta
          },
          props: true,
          children
        });
      });
      return routes;
    }, [])
  });

  return router;
};

