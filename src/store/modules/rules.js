const state = {
  // 保存全部的rule
  totalRule: [],
  // 保存每一条rule中的详细信息
  saveRuleProperty: {},
  saveRuleConditions: [], // 保存规则的条件数组 [{condition, memory, timer, parameters}]
  saveRuleSpan: [],
  ruleRelations: {
    // 新增：保存规则的关联数据
    param_relations: [],
    derived_relations: [],
    rule_relations: [],
  },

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

  // ========== 新增：适配条件编辑的状态管理 ==========
  // 输入框失焦状态（用于Blocks插入）
  calculationBlur: null,
  // 计算索引（当前编辑的条件项索引）
  calculationIndex: -100,
  // 计算类型（condition/memory/timer）
  calculationType: "",
  // 折叠面板状态
  collapseNames: [],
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

  // 优化：支持完整的条件数组保存
  saveRuleConditions(state, payload) {
    // 确保payload是数组格式，兼容你的数据结构
    state.saveRuleConditions = Array.isArray(payload)
      ? payload
      : payload.conditions || [];
  },

  saveRuleSpan(state, payload) {
    state.saveRuleSpan = payload;
  },

  // 新增：保存规则的关联关系数据
  updateRuleRelations(state, payload) {
    state.ruleRelations = {
      ...state.ruleRelations,
      ...payload,
    };
  },

  // 新增：清空规则条件
  clearRuleConditions(state) {
    state.saveRuleConditions = [];
    state.calculationBlur = null;
    state.calculationIndex = -100;
    state.calculationType = "";
  },

  // 控制Rule的子页面的跳转
  rulePageShow(state, payload) {
    state.rulePageShow = payload;
  },

  // 初始化Rule页面
  ruleChange1(state, payload) {
    state.totalRule = payload;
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

  // ========== 新增：条件编辑相关的mutation ==========
  // 更新折叠面板状态
  updateCollapseNames(state, payload) {
    state.collapseNames = payload;
  },

  // 保存输入框失焦状态
  calculationBlur(state, payload) {
    state.calculationBlur = payload;
  },

  // 保存计算索引（当前编辑的条件项索引）
  calculationIndex(state, payload) {
    state.calculationIndex = payload;
  },

  // 保存计算类型
  calculationType(state, payload) {
    state.calculationType = payload;
  },
};

// ========== 新增：actions 用于处理异步操作 ==========
const actions = {
  // 更新规则条件（兼容页面调用）
  updateRuleConditions({ commit }, payload) {
    commit("saveRuleConditions", payload);
  },

  // 更新规则关联关系
  updateRuleRelations({ commit }, payload) {
    commit("updateRuleRelations", payload);
  },

  // 清空规则条件
  clearRuleConditions({ commit }) {
    commit("clearRuleConditions");
  },

  // 初始化规则编辑状态
  initRuleEditState({ commit }, collapseNames = []) {
    commit("updateCollapseNames", collapseNames);
    commit("calculationIndex", -100);
    commit("calculationType", "");
    commit("calculationBlur", null);
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions, // 新增actions导出
};
