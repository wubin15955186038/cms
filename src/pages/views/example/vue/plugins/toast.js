

export default {
  install(Vue) {
    Vue.mixin({
      created: function () {
        const self = this;
        this.$toast = {
          $el: null,
          timeoutid: null,
          async show({ 
            owner = '',
            content = '',
            timeout = 3000
          } = {}) {
            const $ = window.Zepto;

            if (this.$el) {
              this.$el.remove();
              this.$el = null;
              clearTimeout(this.timeoutid);
            } 

            const $el = this.$el = $(`
              <div class='__widget __toast' data-owner="${owner || self.$route.query.NK }"
                style='
                  display: flex;
                  position: absolute;
                  z-index: 10000;
                  align-items: center;
                  justify-content: center;
                  left: 50%;
                  top: 70%;
                  width: 200px;
                  margin-left: -100px;
                  height: 0;
                  text-align: center;
                  transition: opacity .3s;
                '
              >
                <p
                  style='
                    max-width: 240px;
                    background-color: rgba(0, 0, 0, 0.6);
                    border-radius: 5px;
                    padding: 8px 15px;
                    color: #fff;
                    word-wrap: break-word;    
                  '
                >
                  ${content}
                </p>
              </div> 
            `);
            $('#app').append($el);

            return new Promise((resolve) => {
              this.timeoutid = setTimeout(() => {
                this.hide();

                resolve();
              }, timeout);
            });
          },
          hide() {
            const $el = this.$el;
            if (!$el) {
              return;
            }

            //$el.css('opacity', 0);
            $el.remove();
            this.$el = null;
          }
        };
      },
      destroyed: function () {
        setTimeout(() => {
          this.$toast.hide();
        }, 600);
      }
    });
  }
};
