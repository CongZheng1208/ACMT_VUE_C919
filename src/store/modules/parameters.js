
const state = {
  projectName: [],
  // 表格加载页面
  loading: false,
  // 保存所有的parameter参数
  totalParameter: [],
  // check表中用于哈希比较的数组
  checkParHash: [],
  // 保存check表的参数
  checkParameter: [],

  contentInfo:[]

}

const mutations = {
  // 改变表格当前加载状态
  loading(state, payload) {
    state.loading = payload
  },
  // 保存参数
  totalParameter(state, payload) {
    state.totalParameter = payload
  },
  // 保存哈希数组
  checkParHash(state, payload) {
    state.checkParHash = payload
  },
  // 保存check表中的数据
  checkParameter(state, payload) {
    state.checkParameter = payload
  },

  contentInfo(state, payload){
    state.contentInfo = payload
  },
}

export default {
  namespaced: true,
  state,
  mutations
}
