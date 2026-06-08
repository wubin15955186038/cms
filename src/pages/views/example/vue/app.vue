<template>
  <div id='app' @tap="delegate">
    <transition :name='view.slide' >
      <router-view class='__view'>
      </router-view> 
    </transition>
  </div>
</template>

<style lang='postcss'>
  #app {
    position: relative;
    margin: 0 auto;
    max-width: 670px;
    min-height: 100%;
    background-color: #fff;
    overflow: hidden;
  }

  .__view {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    overflow: auto;
    -webkit-overflow-scrolling: touch;
    background-color: #fff;
  }

  /*
  @media screen and (max-width: 320px) {
    #app::-webkit-scrollbar,
    .__view::-webkit-scrollbar {
      display: none;
    }
  }
  */

  .__widget {
    position: fixed;
    width: 100%;
    height: 100%;
    left: 0;
    top: 0;
    z-index: 10000;
    transition: left .5s ease-out;
  }   

  @media screen and (min-width: 670px) {
    .__widget {
      width: 670px;
      margin-left: calc(50% - 335px); /* i have to use calc prop */
    }
  }

  /*
  .__slide-in-enter-active,
  .__slide-in-leave-active,
  .__slide-out-enter-active,
  .__slide-out-leave-active {
    transition: transform .5s ease-out;
  }

  .__slide-in-enter-active,
  .__slide-out-leave-active {
    z-index: 1001;
  }

  .__slide-in-enter,
  .__slide-out-leave-to {
    transform: translate3d(100%, 0, 0);
  }
  */

    /* slide-in */
  .__slide-in-enter-active {
    transition: all .4s ease-out;
    z-index: 1001;
  }

  .__slide-in-enter {
    transform: translate3d(100%, 0, 0);
    opacity: 0.3;
  }

  .__slide-in-leave-active {
    transition: all .4s ease-out;
    opacity: 1;
  }

  .__slide-in-leave-to {
    transform: translate3d(-30%, 0, 0);
    opacity: 0.3;
  }

  /* slide-out */
  .__slide-out-leave-active {
    transition: all .4s ease-out;
    z-index: 1001;
    opacity: 1;
  }

  .__slide-out-leave-to {
    transform: translate3d(100%, 0, 0);
    opacity: 0.3;
  }

  .__slide-out-enter-active {
    transition: all .4s ease-out;
    transform: translate3d(-30%, 0, 0);
    opacity: 0.3;
  }

  .__slide-out-enter-to {
    transform: translate3d(0, 0, 0);
    opacity: 1;
  }
    
</style>

<script>
import { isBrowser, sleep } from './helpers/utils';

export default {
  data() {
    return {
      view: {
        slide: '',
      },
      loading: {
        slide: '',
        visiable: false,
        waiting: false,
        timeout: null
      }
    };
  },
  mounted() {
    this.$store.commit('SET_CLIENT', {
      client: {
        width: $('#app').width(),
        height: $(document).height()
      }
    });
  },
  methods: {
    delegate(ev) {
      const $el = $(ev.srcElement);
      const elementName = (($el) => {
        const iterable = ($el) => {
          if (!$el || !$el.length) {
            return;
          }

          if ($el.attr('id') == 'app') {
            return;
          }

          if ($el.data('beacon')) {
            return $el.data('beacon');
          }

          return iterable($el.parent());
        };

        return iterable($el);
      })($el);

      if (!elementName) {
        return;
      }

      const route = this.$route;
      const { title, dotTitle } = route.meta || {};

      this.$beacon.fv({
        page: route.path,
        pageName: dotTitle || title || 'not found',
        element: Base64.encode(elementName),
        elementName
      });
    },
    slideInView() {
      this.view.slide = '__slide-in';
    },
    slideOutView() {
      this.view.slide = '__slide-out';
    },
    async slideInWidget(owner) {
      const $widget = $(`.__widget[data-owner='${owner}']`);

      $widget.css('left', this.$store.state.client.width * 0.8);
      $widget.css('-webkit-transition', '0.4s');

      // force repaint
      $widget.height();

      await sleep(10);

      $widget.css('left', 0);
    },
    async slideOutWidget(owner) {
      const $widget = $(`.__widget[data-owner='${owner}']`);

      $widget.css('left', 0);
      $widget.css('-webkit-transition', '0.6s');

      // force repaint
      $widget.height();

      await sleep(10);

      $widget.css('left', this.$store.state.client.width);
    }
  }
};
</script>
