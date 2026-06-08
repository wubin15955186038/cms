import {abssrc, abstmp, absdest, writefile, radom, noop} from '../helpers/utils';
import webpack from '../loaders/webpack';
import routes from '../routes';
import config from '../../config';

// pre-load ssr entry
if (config.env === 'production') {
  for (const route in routes) {
    const { entry } = routes[route];
    if (entry && entry.ssr && entry.path) {
      require(absdest(entry.path));
    }
  }
}

export default {
  async vue({entry, route, headers}) {
    return new Promise(async (resolve, reject) => {
      try {
        const filepath = await (async () => {
          if (config.env === 'production') {
            return absdest(entry);
          } 

          const {content} = await webpack({
            filepath: abssrc(entry), 
            //referer: srcUrl(url.parse(route).pathname),
            target: 'node', 
            extract: {ext: 'css'}});
          const tmppath = `${abstmp(entry)}.${radom()}.js`;

          writefile(tmppath, content);

          return tmppath;
        })();
        
        const {createApp, checkAuth = noop} = require(filepath);
        const {app, router, store} = await createApp();

        store.commit('SET_HEADERS', {headers});

        router.push(route);

        router.onReady(async () => {
          const {redirect} = await checkAuth({
            to: router.currentRoute,
            store
          }) || {};

          if (redirect) {
            return resolve({
              redirect,
              headers: store.state.headers
            });
          }

          const components = router.getMatchedComponents();
          if (!components.length) {
            return reject('not found');
          }

          const {asyncData = noop} = components[0];
          Promise.all([
            asyncData({store, route: router.currentRoute})
          ]).then(async (rsts = []) => {
            const { title, share } = rsts[0] || {};
            const renderer = require('vue-server-renderer').createRenderer();
            const html = await renderer.renderToString(app);

            resolve({
              enable: true,
              title,
              share,
              html,
              state: store.state,
              headers: store.state.headers
            });
            
          }).catch(reject);

          /*
          Promise.all(components.map(({asyncData = noop}) => {
            return asyncData && asyncData({store, route: router.currentRoute});
          })).then(async () => {
            const renderer = require('vue-server-renderer').createRenderer();
            const html = await renderer.renderToString(app);

            resolve({
              enable: true,
              html,
              state: store.state,
              headers: store.state.headers
            });

          }).catch(reject);
          */
        }, reject);
      } catch (ex) {
        reject(ex);
      }
    });
  }
};
