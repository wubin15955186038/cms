import Vue from 'vue';
import Vuex from 'vuex';
import actions from './actions';
import mutations from './mutations';
import getters from './getters';

Vue.use(Vuex);

export default {
  namespaced: true,
  state: () => {
    return {
      weathers: {}
    };
  },
  getters,
  mutations,
  actions,
};
