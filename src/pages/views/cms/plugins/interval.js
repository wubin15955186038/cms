

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        this.$interval = {
          ids: [],
          set(handler, delay = 0, immediate = false) {
            if (immediate) {
              handler();
            }

            const id = setInterval(handler, delay);

            this.ids.push(id);

            return id;
          },
          clear(id) {
            clearInterval(id);
          },
          clearAll() {
            this.ids.forEach(clearInterval);
          }
        };
      },
      destroyed: function () {
        this.$interval.ids.forEach(clearInterval);
      }
    });
  }
};
