import Vue from 'vue';
import Vuex from 'vuex';
import actions from './actions';
import mutations from './mutations';
import getters from './getters';
import weather from './weather';

Vue.use(Vuex);

export const createStore = () => {
  return new Vuex.Store({
    state: () => {
      return {
        headers: {},
        client: {}
      }; 
    },
    mutations,
    actions,
    getters,
    modules: {
      weather
    }
  });
};


