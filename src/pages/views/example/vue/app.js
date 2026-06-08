
import Vue from 'vue';
import App from './app.vue';
import { createRouter } from './router';
import { createStore } from './store';
import { isBrowser, noop, tgtRoute, sleep } from './helpers/utils';
import config from './config';

//const keyName = 'VNK'; 
if (isBrowser()) { 
  // corss domain
  if (location.href.indexOf('gf.com.cn') != -1) {
    document.domain = 'gf.com.cn';  
  }
}

// install plugins 
Vue.use(require('@/pages/views/example/vue/plugins/timeout').default);
Vue.use(require('@/pages/views/example/vue/plugins/interval').default);
Vue.use(require('@/pages/views/example/vue/plugins/bus').default);
Vue.use(require('@/pages/views/example/vue/plugins/title').default);
Vue.use(require('@/pages/views/example/vue/plugins/waiting').default);
Vue.use(require('@/pages/views/example/vue/plugins/loading').default);
Vue.use(require('@/pages/views/example/vue/plugins/toast').default);
Vue.use(require('@/pages/views/example/vue/plugins/confirm').default);
Vue.use(require('@/pages/views/example/vue/plugins/sheet').default);
//Vue.use(require('./plugins/beacon').default);
//Vue.use(require('./plugins/navigation').default);

const createApp = async () => {
  const router = createRouter();
  const store = createStore();

  // must use before inited
  if (isBrowser()) {
    
    // replace vuex state
    window.__STATE__ && store.replaceState(window.__STATE__);

    // use navigation
    Vue.use(require('@/pages/views/example/vue/plugins/navigation').default);
  } 

  const app = new Vue({
    router,
    store,
    render: h => h(App)
  }).$mount('#app');

  if (isBrowser()) {

    // before resolve
    {
      const inst = app.$children[0];

      //let event = 'load';

      // if ssr is not enable on production env
      // popup loading mask on first time
      if (!window.__SSR__) {
        inst.$loading.show();
      }
 
      const beforeResolve = async (to, from, next = noop) => {
        try {
          const components = router.getMatchedComponents(to);
          if (!components.length) { 
            return next(tgtRoute(`/${config.project}/404`));
          }

          const { event, next: nextRoute } = Vue.prototype.$navigation.beforeResolve(to, from);
          if (nextRoute) {
            return next(nextRoute);
          }

          const { title } = to.meta || {};
          title && Vue.prototype.$title(title);

          const {asyncData = noop} = components[0];
          const asyncPromise = Promise.all([
            asyncData({store, route: to})
          ]);

          if (from) {
            const fromView = inst.$children[0];
            if (fromView) {
              const { query: { NK } = {} } = from;
              if (NK) {
                Vue.navigation.setScrollTop({
                  NK, 
                  scrollTop: $(fromView.$el).scrollTop() 
                });
              }
            }
          }

          // then next 
          next();

          if (event == 'forward') {
            inst.slideInView();

            //inst.slideInLoading();
          } else if (event == 'back') {
            inst.slideOutView();
          }

          await sleep(10);

          const toView = inst.$children[0];
          const nk = to.query.NK;

          if (event == 'load') {
            toView.$loading.show({ owner: nk });
          } else if (event == 'forward') {
            toView.$loading.show({ owner: nk });

            inst.slideInWidget(nk);
          } else if (event == 'back') {
            const { query: { NK } = {} } = to;
            if (NK) {
              const scrollTop = Vue.navigation.getScrollTop({ NK }) || 0;
              $(toView.$el).scrollTop(scrollTop);
            }

            inst.slideOutView();

            if (from && from.query && from.query.NK) {
              inst.slideOutWidget(from.query.NK);
            } 
          }

          await asyncPromise;

          inst.$loading.hide();

          if (event == 'load' || event == 'forward') {
            toView.$loading.hide();
          }
        } catch (ex) {
          console.error(ex);

          if (router.currentRoute.fullPath != to.fullPath) {
            return;
          }

          const forward = tgtRoute(`/${config.project}/404`);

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



