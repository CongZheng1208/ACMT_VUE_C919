// store/modules/parameter.js
const state = {
  parameters: {
    calculation_standard_new: {},
    calculation_conditional_new: {},
    calculation_reversion: {},
    calculation_source_selection: {},
    calculation_rolling_average: {},
    calculation_valid_average: {},

    param_relations: [],
    derived_relations: [],
    rule_relations: [],
    // 补充接口返回的其他字段（如parameter_name、id等）
    parameter_name: "",
    id: "",
    calculation_rate: "",
    record_rate: "",
    recording_data_group: "",
    encoding: "",
    min: "",
    max: "",
    display_values: false,
    steady_state_filter: false,
    value_scaling: false,
    translate_before: "",
    translate_after: "",
  },
};

const mutations = {
  SET_PARAMETER_FORM(state, formData) {
    // 关键修复：解析字符串为对象，确保calculation_*字段始终是对象
    const parsedForm = { ...formData };
    // 遍历所有calculation_*字段，统一解析为对象
    const calculationFields = [
      "calculation_standard_new",
      "calculation_conditional_new",
      "calculation_reversion",
      "calculation_source_selection",
      "calculation_rolling_average",
      "calculation_valid_average",
    ];
    calculationFields.forEach((field) => {
      if (parsedForm[field] !== undefined) {
        try {
          // 若接口返回字符串（如"{}"），解析为对象；若已是对象，直接使用
          parsedForm[field] =
            typeof parsedForm[field] === "string"
              ? parsedForm[field] === "{}"
                ? {}
                : JSON.parse(parsedForm[field])
              : parsedForm[field];
        } catch (e) {
          parsedForm[field] = {}; // 解析失败则置为空对象
        }
      }
    });
    state.parameters = { ...state.parameters, ...parsedForm };
  },

  SET_SELECTION_FORM(state, formData) {
    // 确保合并的是对象，而非字符串
    if (typeof formData === "object" && formData !== null) {
      state.parameters.calculation_source_selection = {
        ...state.parameters.calculation_source_selection,
        ...formData,
      };
    }
  },

  SET_STANDARD_FORM(state, formData) {
    state.parameters.calculation_standard_new = {
      ...state.parameters.calculation_standard_new,
      ...formData,
    }; // 更新标准表单数据
  },

  SET_CONDITIONAL_FORM(state, formData) {
    state.parameters.calculation_conditional_new = {
      ...state.parameters.calculation_conditional_new,
      ...formData,
    }; // 更新条件表单数据
  },

  SET_RELATIONS(state, formData) {
    // 1. 处理 param_relations：若传入则更新，否则保留原数组
    if (formData.param_relations !== undefined) {
      state.parameters.param_relations = Array.isArray(formData.param_relations)
        ? formData.param_relations
        : [];
    }

    // 2. 处理 derived_relations：同 param_relations 逻辑
    if (formData.derived_relations !== undefined) {
      state.parameters.derived_relations = Array.isArray(
        formData.derived_relations
      )
        ? formData.derived_relations
        : [];
    }

    // 3. 处理 rule_relations：同 param_relations 逻辑
    if (formData.rule_relations !== undefined) {
      state.parameters.rule_relations = Array.isArray(formData.rule_relations)
        ? formData.rule_relations
        : [];
    }
  },

  SET_REVERSION_FORM(state, formData) {
    state.parameters.calculation_reversion = {
      ...state.parameters.calculation_reversion,
      ...formData,
    }; // 更新条件表单数据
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
    state.parameters.calculation_standard_new = {};
    state.parameters.calculation_conditional_new = {};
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

  updateRelations({ commit }, formData) {
    commit("SET_RELATIONS", formData); // 更新条件表单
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
