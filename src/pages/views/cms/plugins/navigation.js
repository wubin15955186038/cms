import Vue from 'vue';
import storage from '../../../../helpers/storage';
import { qs } from '../../../../helpers/utils';
import config from '../config';

const ROUTER_NAV_HISTORY = 'ROUTER_NAV_HISTORY';

const genKey = () => {
  const t = 'xxxxxxxx';
  return t.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

const bus = new Vue;
const histories = storage.session.get(ROUTER_NAV_HISTORY) || {};
let isLoaded = false;

export default {
  install(Vue) {

    const queries = qs.parse(location.search.substring(1));
   
    if (!queries['NK']) {
      queries['NK'] = genKey();
      history.replaceState('', '', `${location.pathname}?${qs.stringify(queries)}`);
      //history.replaceState('', '', tgtRoute(`/?${qs.stringify(queries)}`));
    }
    
    if (config.env != 'dev' || queries.__ssr) {
      histories[queries['NK']] = {
        timestamp: +new Date,
        path: location.pathname,
        query: qs.parse(location.search.substring(1))
      };
    }

    let event = 'load';
    Vue.navigation = Vue.prototype.$navigation = {
      beforeResolve: function (to, from) {
        const NK = to.query['NK'];
        if (!NK) {
          const query = {...to.query, 'NK': genKey()};
          return {
            next: {
              path: to.path, 
              query
            }
          };
        } else {
          if (!histories[NK]) {
            histories[NK] = {
              timestamp: +new Date,
              path: to.path,
              query: to.query
            };
            storage.session.set(ROUTER_NAV_HISTORY, histories);

            if (event == 'load' && !isLoaded) {
              if (config.env == 'dev' && !queries.__ssr) {
                event = 'forward';
                isLoaded = true;
                return { event: 'load' };
              }
            }
            event = 'forward';
            isLoaded = true;
            return { event };
          } else {
            histories[NK].timestamp = +new Date;
            storage.session.set(ROUTER_NAV_HISTORY, histories);

            if (config.env == 'dev' && !isLoaded) {
              event = 'load';
            } else {
              event = 'back';
            }
            isLoaded = true;
            return { event };
          }
        }
      },
      setScrollTop({ NK = '', scrollTop }) {
        const history = histories[NK];
        if (!history) {
          return;
        }

        history.scrollTop = scrollTop;
      },
      getScrollTop({ NK }) {
        const history = histories[NK];
        if (!history) {
          return;
        }

        return history.scrollTop;
      },
      history() {
        const tmp = [];
        for (let nk in histories) {
          tmp.push(histories[nk]);
        }

        return tmp.sort((prev, next) => {
          return prev.timestamp - next.timestamp;
        });
      },
      includes({ paths }) {
  
        const maps = paths.reduce((maps, path) => {
          maps[path] = true;
          maps[`${path}/`] = true;
          return maps;
        }, {});

        for (const NK in histories) {
          const { path } = histories[NK];
          if (maps[path]) {
            return true;
          }
        }
        return false;
      }
    };
  }
};
