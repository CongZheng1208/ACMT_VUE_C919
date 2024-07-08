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
  rulePageShow: 0,
  ruleInfoEach: {},
  ruleTaskLibrary: [],
  ruleTaskRelated: [],
  ruleJudge: 0,
  // 计算的逻辑语句
  computeStr: "",
  // 流程图中判断删除的是否为根元素
  judgeRoot: 0,
};

const mutations = {
  judgeRoot(state, payload) {
    state.judgeRoot = payload;
  },

  ruleChange2(state, payload) {
    state.totalRule.push(payload);
  },
  saveRuleProperty(state, payload) {
    state.saveRuleProperty = payload;
  },
  saveRuleConditions(state, payload) {
    state.saveRuleConditions = payload;
  },
  saveRuleSpan(state, payload) {
    state.saveRuleSpan = payload;
  },

  // 控制Rule的子页面的跳转
  rulePageShow(state, payload) {
    state.rulePageShow = payload;
  },
  // 初始化Rule页面
  ruleChange1(state, payload) {
    state.totalRule = payload;
  },
  ruletotask(state, payload) {
    state.ruletotask = payload;
  },
  ruleJudge(state, payload) {
    state.ruleJudge = payload;
  },
  // 计算值
  computeStr(state, payload) {
    state.computeStr = payload;
  },

  // 实现Rule页面的信息传递
  ruleInfoEach(state, payload) {
    state.ruleInfoEach = payload;
  },

  libraryToRelated1(state, payload) {
    state.ruleTaskLibrary = payload;
  },
  libraryToRelated2(state, payload) {
    state.ruleTaskRelated.push(payload);
  },

  relatedTolibrary1(state, payload) {
    state.ruleTaskRelated = payload;
  },
  relatedTolibrary2(state, payload) {
    state.ruleTaskLibrary.push(payload);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
};
