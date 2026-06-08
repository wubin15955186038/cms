import $ from 'jQuery';

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        this.$mask = {
          $el: null,
          async show({ 
          } = {}) {
            this.hide();

            const $el = this.$el = $(`
              <div class="__mask" 
                style="
                  position: absolute; 
                  z-index: 9;
                  left: 0; 
                  top: 0; 
                  width: 100%; 
                  height: 100%; 
                  background-color: rgba(0, 0, 0, 0.3);
                ">
              </div>
            `);

            $('.content-wrapper').append($el);
          },
          hide() {
            const $el = this.$el;
            if (!$el) {
              return;
            }
            $el.remove();
            this.$el = null;
          }
        };
      },
      destroyed: function () {
        this.$mask.hide();
      }
    });
  }
};
