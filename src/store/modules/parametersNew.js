// store.js
import Vue from "vue";
import Vuex from "vuex";

Vue.use(Vuex);

const state = {
  parameters: [],
  parametersR: {},
};

const mutations = {
  GET_PARAM: (state, log) => {
    state.parameters = log;
  },
};

const actions = {
  getParameters({ commit }, log) {
    commit("GET_PARAM", log);
  },
};

export default new Vuex.Store({
  state,
  mutations,
  actions,
});
