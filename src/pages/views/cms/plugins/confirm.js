

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        const self = this;
        this.$confirm = {
          $el: null,
          async show({ 
            owner = '',
            title = '',
            content = '',
            text='',
            buttons = ['确定'],
            resolve = null
          } = {}) {
            this.hide();

            const $ = window.Zepto;
            const $el = this.$el = $(`
              <div class='__widget __confirm' data-owner="${owner || self.$route.query.NK }">
                <div class="mask"
                  style='
                    position: absolute;
                    z-index: 10000;
                    width: 100%;
                    height: 100%;
                    top: 0;
                    left: 0;
                    background: rgba(0,0,0,.4);
                  '
                >
                </div>  
                <div class="ui-dialog-cnt dialog" 
                  style='
                    position: absolute;
                    z-index: 10001;
                    width: 75%;
                    top: 50%;
                    left: 50%;
                    -webkit-transform: translate(-50%,-50%);
                    transform: translate(-50%,-50%);
                    background-color: #FAFAFC;
                    text-align: center;
                    border-radius: 3px;
                    padding: 0;
                    padding-top: 12px;
                  '  
                >
                  
                  <div class="ui-dialog-bd"
                    style='
                      font-size: 16px;
                      color: #999;
                      min-height: 44px;
                    '
                  >
                    <div style='
                      margin-bottom: 16px;
                      font-size: 18px;
                      color: #333;
                    '>
                      ${content}
                    </div>
                    <div style='
                      text-align: left;
                    '>
                      ${text}
                    </div>
                  </div>
                  <div class="buttons ui-dialog-ft"
                    style='
                      height: 50px;
                      line-height: 50px;
                    '
                  >
                    <!--
                    <button class="button" v-for="(button, index) in buttons" :key="button" :data-index="index" type="button" data-role="button" @tap='onSelect(index)'>
                      {{button}}
                    </button>
                    -->
                  </div>
                </div>        
              </div>  
            `);

            if (title) {
              $el.find('.ui-dialog-cnt').prepend(`
                <header class="ui-dialog-hd">
                  <h3 
                    style='
                      font-size: 18px;
                      color: #000;
                    '
                  >${title}</h3>
                </header>
              `);
            }

            buttons.forEach((button, index) => {
              $el.find('.buttons').append(`
                <button class="button" data-index="${index}" type="button" data-role="button";">
                  ${button}
                </button>
              `);
            });

            $el.find('.button').on('tap', (ev) => {
              this.hide();
              this.resolve({index: $(ev.srcElement).data('index') - 0});
            });

            $('#app').append($el);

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
          this.$waiting.hide();
        }, 600);
      }
    });
  }
};
