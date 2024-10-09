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

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
