// store/modules/parameter.js
const state = {
  parameters: {
    calculation_standard: "{}",
    calculation_conditional: {},
    calculation_reversion: {},
    calculation_source_selection: {},
    calculation_rolling_average: {},
    calculation_valid_average: {},
  },
};

const mutations = {
  SET_PARAMETER_FORM(state, formData) {
    state.parameters = { ...state.parameters, ...formData }; // 更新参数数据
  },

  SET_STANDARD_FORM(state, formData) {
    state.parameters.calculation_standard = {
      ...state.parameters.calculation_standard,
      ...formData,
    }; // 更新标准表单数据
  },

  SET_CONDITIONAL_FORM(state, formData) {
    state.parameters.calculation_conditional = {
      ...state.parameters.calculation_conditional,
      ...formData,
    }; // 更新条件表单数据
  },

  SET_REVERSION_FORM(state, formData) {
    state.parameters.calculation_reversion = {
      ...state.parameters.calculation_reversion,
      ...formData,
    }; // 更新条件表单数据
  },

  SET_SELECTION_FORM(state, formData) {
    state.parameters.calculation_source_selection = {
      ...state.parameters.calculation_source_selection,
      ...formData,
    }; // 更新选择表单数据
  },

  SET_ROLLING_AVERAGE_FORM(state, formData) {
    state.parameters.calculation_rolling_average = {
      ...state.parameters.calculation_rolling_average,
      ...formData,
    }; // 更新条件表单数据
  },

  SET_VALID_AVERAGE_FORM(state, formData) {
    state.parameters.calculation_valid_average = {
      ...state.parameters.calculation_valid_average,
      ...formData,
    }; // 更新条件表单数据
  },

  CLEAR_PARAMETERS(state) {
    // state.parameters = {};
    state.parameters.calculation_standard = {};
    state.parameters.calculation_conditional = {};
    state.parameters.calculation_source_selection = {};

    state.parameters.calculation_reversion = {};
    state.parameters.calculation_rolling_average = {};
    state.parameters.calculation_valid_average = {};
  },
};

const actions = {
  updateParameterForm({ commit }, formData) {
    commit("SET_PARAMETER_FORM", formData); // 更新整个 parameters
  },

  updateStandardForm({ commit }, formData) {
    console.log("[Vuex] updateStandardForm 被调用", formData);
    commit("SET_STANDARD_FORM", formData); // 更新标准表单
  },

  updateConditionalForm({ commit }, formData) {
    commit("SET_CONDITIONAL_FORM", formData); // 更新条件表单
  },

  updateReversionForm({ commit }, formData) {
    commit("SET_REVERSION_FORM", formData); // 更新选择表单
  },

  updateSelectionForm({ commit }, formData) {
    commit("SET_SELECTION_FORM", formData); // 更新选择表单
  },

  updateRollingAverageForm({ commit }, formData) {
    commit("SET_ROLLING_AVERAGE_FORM", formData); // 更新选择else表单
  },

  updateValidAverageForm({ commit }, formData) {
    commit("SET_VALID_AVERAGE_FORM", formData); // 更新选择else表单
  },

  clearParameters({ commit }) {
    commit("CLEAR_PARAMETERS"); // 清空所有计算参数
  },

  // clearParametersWithoutSource({ commit }) {
  //   commit("CLEAR_PARAMETERS_WITHOUT_SOURCE"); // 清空所有计算参数
  // },

  // clearParametersWithoutSourceElse({ commit }) {
  //   commit("CLEAR_PARAMETERS_WITHOUT_SOURCE_ELSE"); // 清空所有计算参数
  // },

  // clearParametersWithoutCondition({ commit }) {
  //   commit("CLEAR_PARAMETERS_WITHOUT_CONDITION"); // 清空所有计算参数
  // },

  // clearParametersWithoutConditionElse({ commit }) {
  //   commit("CLEAR_PARAMETERS_WITHOUT_CONDITION_ELSE"); // 清空所有计算参数
  // },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
