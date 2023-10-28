
const state = {
  // 保存关联内容
  ruletotask: [],
  // 保存全部的rule
  totalRule: [],
  // 保存每一条rule中的详细信息
  saveRuleProperty: {},
  saveRuleConditions: [],
  saveRuleSpan: [],

  // 将控制rule页面的显示逻辑放在vuex中
  rulePageShow:0,

  ruleJudge:0,


}

const mutations = {
  saveRuleProperty(state,payload){
    state.saveRuleProperty=payload;
  },
  saveRuleConditions(state,payload){
    state.saveRuleConditions=payload;
  },
  saveRuleSpan(state,payload){
    state.saveRuleSpan=payload;
  },

  // 控制Rule的子页面的跳转
  rulePageShow(state,payload){
    state.rulePageShow=payload;
  },
  // 初始化Rule页面
  ruleChange1(state,payload){
    state.totalRule=payload;
  },
  ruletotask(state,payload){
    state.ruletotask=payload;
  },
  ruleJudge(state,payload){
    state.ruleJudge=payload;
  },
  
}

export default {
  namespaced: true,
  state,
  mutations
}
