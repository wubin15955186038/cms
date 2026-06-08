import setTitle from '../../../../helpers/title';

export default {
  install(Vue) {
    Vue.prototype.$title = (title) => {
      setTitle(title);
    };
  }
};
