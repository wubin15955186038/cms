

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        const self = this;
        this.$sheet = {
          $el: null,
          async show({ 
            owner = '',
            title = '',
            buttons = [],
            resolve = null
          } = {}) {
            this.hide();

            const $ = window.Zepto;
            const $el = this.$el = $(`
              <div class='__widget __sheet' data-owner="${owner || self.$route.query.NK }">
                <div class="mask"
                  style='
                    position: absolute;
                    z-index: 10000;
                    width: 100%;
                    height: 100%;
                    top: 0;
                    left: 0;
                  '
                >
                </div> 
                <div class="ui-actionsheet" style="z-index: 99999; position: absolute;">
                  <div class="buttons ui-actionsheet-cnt am-actionsheet-down" style="position: absolute;">
                  </div>
                </div>  
              </div>  
            `);
            
            buttons.forEach((button, index) => {
              const { text, color = '#0070cc' } = typeof button == 'string' ?
                { text: button } : button;

              const $button = $(`<button class="button" data-index="${index}" style="color:${color}; background-color: #fff;">${text}</button>`);
              
              if (index == 0) {
                $button.css({
                  'border-top-left-radius': '3px',
                  'border-top-right-radius': '3px',
                });
              } 
              
              if (index == buttons.length - 1) {
                $button.css({
                  'border-bottom-left-radius': '3px',
                  'border-bottom-right-radius': '3px',
                });
              }  

              $el.find('.buttons').append($button);
            });

            $el.find('.buttons')
              .append('<div class="ui-actionsheet-split-line"></div>')
              .append('<button class="button" data-index="-1" style="color:#999; background-color: #fff;">取消</button>');

            $el.find('.button').on('tap', (ev) => {
              this.hide();
              this.resolve({index: $(ev.srcElement).data('index') - 0});
            });  

            $('#app').append($el);

            setTimeout(() => {
              $el.find('.ui-actionsheet').addClass('show'); 
            }, 10);

            return new Promise((resolve) => {
              this.resolve = resolve;
            });
          },
          hide() {
            const $el = this.$el;
            if (!$el) {
              return;
            }
            
            $el.find('.button').off('tap');
            $el.remove();
            this.$el = null;
          }
        };
      },
      destroyed: function () {
        setTimeout(() => {
          this.$sheet.hide();
        }, 600);
      }
    });
  }
};
