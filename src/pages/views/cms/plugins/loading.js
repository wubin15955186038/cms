

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        const self = this;
        this.$loading = {
          $el: null,
          async show({ 
            owner = '',
            bgColor = '#fff'
          } = {}) {
            this.hide();

            const $ = window.Zepto;
            const $el = this.$el = $(`
              <div class="__widget __waiting" data-owner="${owner || self.$route.query.NK }">
                <div 
                  style='
                    left: 0; 
                    top: 0;
                    position: absolute;
                    width: 100%; 
                    height: 100%; 
                    background-color: ${bgColor};
                  '
                >
                  <div v-show='loading' class='ui-loading-block' style='position: absolute;'>
                    <div class='ui-loading-cnt'>
                        <i class='ui-loading-bright'></i>
                        <p>请稍候</p>
                    </div>
                  </div> 
                </div>
              </div>
            `);

            setTimeout(() => {
              $el.find('.ui-loading-block').addClass('show');
            }, 300);

            $('#app').append($el);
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
        setTimeout(() => {
          this.$loading.hide();
        }, 600);
      }
    });
  }
};
