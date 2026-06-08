import Vue from 'vue';

export default {
  SET_CLIENT: (state, { client }) => {
    state.client = client;
  },

  SET_DEVICE: (state, { device }) => {
    state.device = device;
  }
};
