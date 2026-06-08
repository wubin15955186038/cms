import Vue from 'vue';

const bus = new Vue;

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        this.__events = [];

        const self = this;
        this.$bus = {
          on(event, callback) {
            self.__events.push({event, callback});
            bus.$on(event, callback);
          },
          once(event, callback) {
            self.__events.push({event, callback});
            bus.$once(event, callback);
          },
          emit(...args) {
            bus.$emit.apply(bus, args);
          },
          off(event, callback) {
            bus.$off(event, callback);
          }
        };
      },
      destroyed: function () {
        this.__events.forEach(({event, callback}) => {
          bus.$off(event, callback);
        });
      }
    });
  }
};
