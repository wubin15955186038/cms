

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        this.$timeout = {
          ids: [],
          set(handler, delay = 0) {

            const id = setTimeout(handler, delay);

            this.ids.push(id);

            return id;
          },
          clear(id) {
            clearTimeout(id);
          },
          clearAll() {
            this.ids.forEach(clearTimeout);
          }
        };
      },
      destroyed: function () {
        this.$timeout.ids.forEach(clearInterval);
      }
    });
  }
};
