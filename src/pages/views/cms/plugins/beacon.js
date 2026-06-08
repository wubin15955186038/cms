import beacon from 'beacon';

let channel = '';

export default {
  install(Vue) {
    Vue.navigation = Vue.prototype.$beacon = {
      setChannel(tmp) {
        channel = tmp;
      },
      async pv({ page, pageName }) {
        beacon.pv({
          page, 
          pageName, 
          channel
        });
      },
      async fv({ page, pageName, element, elementName }) {
        beacon.fv({
          page, 
          pageName, 
          element, 
          elementName,
          channel
        });
      }
    };
  }
};
