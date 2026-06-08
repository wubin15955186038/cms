import Vue from 'vue';
import ElementUI from 'element-ui';
import App from './app.vue';
import { createRouter } from './router';
import { createStore } from './store';
import { isBrowser, noop, tgtRoute, isEmptyObject } from './helpers/utils';

import VueKindEditor from './plugins/kindeditor.js';
Vue.use(VueKindEditor);

// middlewares
Vue.use(ElementUI);

// plugins
Vue.use(require('@/pages/views/cms/plugins/mask.js').default);

// components
Vue.component('x-datagrid', require('@/pages/views/cms/components/datagrid/datagrid.vue').default);
Vue.component('x-datagrid-column', ElementUI.TableColumn);
Vue.component('x-form', require('@/pages/views/cms/components/form/form.vue').default);
Vue.component('x-text', require('@/pages/views/cms/components/text/text.vue').default);
Vue.component('x-textarea', require('@/pages/views/cms/components/textarea/textarea.vue').default);
Vue.component('x-datepicker', require('@/pages/views/cms/components/datepicker/datepicker.vue').default);
Vue.component('x-checkbox', require('@/pages/views/cms/components/checkbox/checkbox.vue').default);
Vue.component('x-radio', require('@/pages/views/cms/components/radio/radio.vue').default);
Vue.component('x-select', require('@/pages/views/cms/components/select/select.vue').default);
Vue.component('x-upload', require('@/pages/views/cms/components/upload/upload.vue').default);
Vue.component('x-richtext', require('@/pages/views/cms/components/richtext/richtext.vue').default);


const createApp = async () => {
  const router = createRouter();
  const store = createStore();

  // must use before inited
  if (isBrowser()) {
    // replace vuex state
    window.__STATE__ && store.replaceState(window.__STATE__);
  }

  const app = new Vue({
    router,
    store,
    render: h => h(App)
  }).$mount('#app');

  if (isBrowser()) {

    // before resolve
    {
      const beforeResolve = async (to, from, next = noop) => {
        try {
          const components = router.getMatchedComponents(to);
          if (!components.length) {
            return next(tgtRoute('/404'));
          }

          const {asyncData = noop} = components[0];
          const asyncPromise = Promise.all([
            asyncData({store, route: to})
          ]);

          // then next 
          next();

          await asyncPromise;

        } catch (ex) {
          console.error(ex);

          if (router.currentRoute.fullPath != to.fullPath) {
            return;
          }

          const forward = tgtRoute('/404');

          next(forward);

          return {forward};
        }
      };

      if (!window.__SSR__) {
        await beforeResolve(router.currentRoute);
      }

      router.beforeResolve(beforeResolve);
    }
  }

  return {app, router, store};
};

if (isBrowser()) {
  createApp();
}

export { createApp };




