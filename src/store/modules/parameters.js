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
  contentInfo: [],
  // 存储重组过后的参数
  reformedParameter: [],
  // 保存当前页面的选择情况
  derivedParameterPageShow: 0,
  // 记录当前tab种类
  calculationPage: "Standard",
  // 保存只有名称的参数
  parameterOnlyName: [],
  // calculation中index标识
  calculationIndex: -100,
  calculationType: "if",
  // 实现代码块插入
  calculationBlur: "",
  // 带value参数
  parameterWithValue: [],
  // sourceselection中所有预期结果的集合
  sourceNum: [],
  // 所有参数的哈希表
  harshParData: [],
  // 保存节约性能使用检验参数哈希表
  harshValidatePar: [],
  harshValidatePar1: [],

  testHahaha: {
    value: 100,
  },
};

const mutations = {
  // 保存哈希表
  harshValidatePar(state, payload) {
    state.harshValidatePar = payload;
  },
  harshValidatePar1(state, payload) {
    state.harshValidatePar1 = payload;
  },

  // 保存哈希表
  harshParData(state, payload) {
    state.harshParData = payload;
  },

  // 控制衍生参数的显示页面
  derivedParameterPageShow(state, payload) {
    state.derivedParameterPageShow = payload;
  },
  // 保存重组过后的参数信息
  reformedParameter(state, payload) {
    state.reformedParameter = payload;
  },
  // 改变表格当前加载状态
  loading(state, payload) {
    state.loading = payload;
  },
  // 保存参数
  totalParameter(state, payload) {
    state.totalParameter = payload;
  },
  // 保存哈希数组
  checkParHash(state, payload) {
    state.checkParHash = payload;
  },
  // 保存check表中的数据
  checkParameter(state, payload) {
    state.checkParameter = payload;
  },

  contentInfo(state, payload) {
    state.contentInfo = payload;
  },
  // 保存只有名称的参数
  parameterOnlyName(state, payload) {
    state.parameterOnlyName = payload;
  },
  // 页面选择情况
  calculationPage(state, payload) {
    state.calculationPage = payload;
  },
  // 计算数值
  calculationIndex(state, payload) {
    state.calculationIndex = payload;
  },
  calculationType(state, payload) {
    state.calculationType = payload;
  },
  // 代码块逻辑
  calculationBlur(state, payload) {
    state.calculationBlur = payload;
  },
  // 带value参数
  parameterWithValue(state, payload) {
    state.parameterWithValue = payload;
  },

  // sourceselection中所有预期结果的集合
  sourceNum(state, payload) {
    state.sourceNum = payload;
  },
  // 衍生参数只有名称
  derivedParameterValue(state, payload) {
    state.derivedParameterValue = payload;
  },
};

export default {
  namespaced: true,
  state,
  mutations,
};
