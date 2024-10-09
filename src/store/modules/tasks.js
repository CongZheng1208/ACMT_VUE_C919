
const state = {
  // 存储全部的task内容
  totalTask: [],
  ruleTaskLibrary: []
}

const mutations = {
  taskChange(state, payload) {
    state.totalTask = payload
    state.ruleTaskLibrary = payload
  }
}

export default {
  namespaced: true,
  state,
  mutations
}
