<template>
  <!-- 加载容器：包裹表单，控制加载/表单切换 -->
  <div class="form-loading-container">
    <!-- 原有表单（加载完成后显示） -->
    <div class="form-content-container">
      <div class="form-content-inner">
        <el-row :gutter="24"
                class="form-row">
          <!-- 左侧表单区域 -->
          <el-col :span="16">
            <div v-loading="isLoading"
                 element-loading-text="Loading conditions..."
                 element-loading-background="rgba(255, 255, 255, 0.8)"
                 element-loading-spinner="el-icon-loading">
              <el-form ref="standardForm"
                       :rules="rules"
                       :model="standardForm"
                       label-width="80px"
                       class="standard-form">
                <!-- 文本输入框：新增字体大小样式 -->
                <el-form-item prop="condition"
                              label="Condition">
                  <el-input v-model="standardForm.condition"
                            type="textarea"
                            resize="none"
                            :autosize="{ minRows: 10 }"
                            :rows="12"
                            @blur="standardBlur"
                            class="condition-textarea">
                  </el-input>
                </el-form-item>
                <!-- 有效性选择器 -->
                <el-form-item prop="validity"
                              label="Validity">
                  <el-select v-model="standardForm.validity"
                             @change="onStandardChange"
                             placeholder="Please select"
                             class="validity-select">
                    <el-option v-for="item in options"
                               :key="item.value"
                               :label="item.label"
                               :value="item.value" />
                  </el-select>
                </el-form-item>
                <!-- 关联参数展示区 -->
              </el-form>
              <div class="related-sections-container">
                <!-- Related Bus Parameter -->
                <div class="related-section-card">
                  <h4 class="related-section-title">
                    <i class="el-icon-data-line section-icon"></i> Related Bus Parameter
                  </h4>
                  <div class="related-items-scroll">
                    <div class="related-items g-flex g-flex-wrap g-gap-8">
                      <el-tag v-for="(parameter, index) in param_relations"
                              :key="index"
                              class="related-tag"> {{ parameter.parameter_name }} </el-tag>
                      <p v-if="!param_relations || param_relations.length === 0"
                         class="empty-text"> No related parameter </p>
                    </div>
                  </div>
                </div>
                <!-- Related Derived Parameter -->
                <div class="related-section-card">
                  <h4 class="related-section-title">
                    <i class="el-icon-s-data section-icon"></i> Related Derived Parameter
                  </h4>
                  <div class="related-items-scroll">
                    <div class="related-items g-flex g-flex-wrap g-gap-8">
                      <el-tag v-for="(derived, index) in derived_relations"
                              :key="index"
                              class="related-tag"> {{ derived.derived_name }} </el-tag>
                      <p v-if="!derived_relations || derived_relations.length === 0"
                         class="empty-text"> No related derived parameter </p>
                    </div>
                  </div>
                </div>
                <!-- Related Rule -->
                <div class="related-section-card">
                  <h4 class="related-section-title">
                    <i class="el-icon-s-tools section-icon"></i> Related Rule
                  </h4>
                  <div class="related-items-scroll">
                    <div class="related-items g-flex g-flex-wrap g-gap-8">
                      <el-tag v-for="(rule, index) in rule_relations"
                              :key="index"
                              class="related-tag"> {{ rule.rule_name }} </el-tag>
                      <p v-if="!rule_relations || rule_relations.length === 0"
                         class="empty-text"> No related rule </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </el-col>
          <!-- 右侧Blocks组件 -->
          <el-col :span="8">
            <div class="blocks-container g-radius-8">
              <Blocks />
            </div>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>
<style scoped>
/* 核心容器样式 */
.form-loading-container {
  position: relative;
  min-height: 600px;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.05);
}

/* 表单内容容器 - 修改为相对定位，用于承载内部loading */
.form-content-container {
  height: 100%;
  position: relative;
  /* 新增：为内部loading提供定位参考 */
}

/* 新增：表单内容内层容器 */
.form-content-inner {
  height: 100%;
}

.form-row {
  height: 100%;
}

/* 表单样式 */
.standard-form {
  height: 55vh;
  padding: 16px;
  background-color: #fcfbff !important;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(75, 95, 193, 0.03);
}

/* 文本域样式：新增font-size: 18px */
.condition-textarea {
  border-radius: 8px;
  border: 1px solid rgba(139, 136, 255, 0.15);
  transition: all 0.3s ease;
  font-size: 16px !important;
  /* 新增：输入框字体18px */
}

/* 输入框内的文字也设置为18px */
.condition-textarea /deep/ textarea {
  font-size: 16px !important;
}

.condition-textarea:focus {
  border-color: #8b88ff;
  box-shadow: 0 0 0 2px rgba(139, 136, 255, 0.1);
}

/* 选择器样式 */
.validity-select {
  width: 20%;
  border-radius: 8px;
  border: 1px solid rgba(139, 136, 255, 0.15);
}

/* 新增：form-content-container内部的loading样式 */
.content-loading-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
}

.content-loading-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(252, 251, 255, 0.9) !important;
}

.content-loading-spinner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.content-loading-spinner .circular {
  width: 40px;
  height: 40px;
}

.content-loading-spinner .path {
  stroke: #6b7edf !important;
  stroke-linecap: round;
  animation: el-table-loading-path 1.5s ease-in-out infinite;
}

.content-loading-text {
  margin-top: 12px;
  color: #6b7edf !important;
  font-size: 14px;
  line-height: 1.5;
}

.related-sections-container {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 8px;

  width: 100%;
  scrollbar-width: none;
}

.related-section-card {
  flex: 0 0 calc(33.333% - 10.666px);
  height: 150px;
  padding: 12px;
  margin-top: 2vh;
  background-color: rgb(252, 251, 255);
  border-radius: 8px;
  border: 1px solid rgb(240, 237, 255);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
}

.related-section-card:hover {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
  border-color: rgb(224, 217, 255);
}

/* 响应式适配 */
@media (max-width: 992px) {
  .related-section-card {
    flex: 0 0 calc(50% - 8px);
  }
}

@media (max-width: 768px) {
  .related-section-card {
    flex: 0 0 100%;
    height: 180px;
  }

  .condition-container {
    height: 60vh;
  }

  :deep(.btn-circle) {
    width: 18px;
    height: 18px;
  }

  .then-row {
    flex-direction: column;
  }

  .timer-item {
    margin-left: 0 !important;
  }

  .elseif-btn-row {
    flex-direction: column;
    gap: 8px;
  }

  .elseif-btn-row .el-col {
    width: 100%;
  }

  .timer-circle-btn-group {
    gap: 4px;
  }

  .related-section-card:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
    transform: translateY(-1px);
  }

  .item-delete-btn {
    width: 20px;
    height: 20px;
  }

  .item-delete-btn-wrapper {
    top: -8px;
    right: -8px;
  }
}

/* Related内容滚动容器 */
.related-items-scroll {
  flex: 1;
  overflow-y: auto;
}

.related-items {
  min-height: 58px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

/* 标题图标样式 */
.section-icon {
  margin-right: 8px;
  font-size: 14px;
  color: #6b7edf;
  vertical-align: middle;
}

/* 关联项容器 */
.related-items {
  min-height: 40px;
  align-items: center;
  padding: 4px 0;
}

/* 关联标签样式 */
.related-tag {
  background-color: rgba(75, 95, 193, 0.08);
  color: #6b7edf;
  border: 1px solid rgba(75, 95, 193, 0.1);
  border-radius: 4px;
}

/* 空状态文本 */
.empty-text {
  margin: 0;
  color: #999;
  font-size: 13px;
  font-style: italic;
}

/* Blocks组件容器 */
.blocks-container {
  height: 100%;
  padding: 16px;
  background-color: #fcfbff !important;
  border: 1px solid rgba(139, 136, 255, 0.08);
  box-shadow: 0 1px 4px rgba(75, 95, 193, 0.03);
}

/* 加载动画关键帧 */
@keyframes el-table-loading-path {
  0% {
    stroke-dasharray: 1, 200;
    stroke-dashoffset: 0;
  }

  50% {
    stroke-dasharray: 100, 200;
    stroke-dashoffset: -15;
  }

  100% {
    stroke-dasharray: 100, 200;
    stroke-dashoffset: -115;
  }
}

/* 工具类 */
.g-radius-8 {
  border-radius: 8px !important;
}

.g-flex {
  display: flex !important;
}

.g-flex-wrap {
  flex-wrap: wrap !important;
}

.g-gap-8 {
  padding: 8px !important;
}

/* 响应式适配 */
@media (max-width: 1200px) {
  .form-loading-container {
    min-height: 500px;
  }
}

@media (max-width: 768px) {
  .form-loading-container {
    min-height: 400px;
    padding: 8px;
  }

  .related-section {
    padding: 12px;
  }
}
</style>
<script>
import { checkCompute, checkBracket, checkNoChinese } from '@/utils/validator.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { getParameter } from '@/api/parameterDistinctInfo.js';
import { getRules } from '@/api/rule.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'
import { getSpecialReportHex } from '@/api/acarsInfo.js'

import { getConfig, addConfig, updateConfig } from '@/api/config.js';
import Blocks from '../../../Blocks';

export default {
  components: {
    Blocks,
  },

  data() {
    // 表单验证规则（内部定义，避免外部变量污染）
    const checkComputeRule = (rule, value, callback) => {
      const errorMessage = checkCompute(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    };
    const checkBracketRule = (rule, value, callback) => {
      const errorMessage = checkBracket(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    };
    const checkNoChineseRule = (rule, value, callback) => {
      const errorMessage = checkNoChinese(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    };

    return {
      // 表单核心数据
      standardForm: {
        validity: 'Automatic',
        condition: '',
        parameterSelect: [],
        derivedParameterValue: NaN
      },
      // 三张关联表
      param_relations: [],
      derived_relations: [],
      rule_relations: [],
      // 辅助变量
      judgeChange: false,
      parameterCheck: [],

      // 新增：参数/规则详情缓存（数组格式，避免字典查找问题）
      paramDetails: [], // 存储普通+衍生参数详情（含type/isDerived字段）
      ruleDetails: [],  // 存储规则详情（含name/id字段）
      // 新增：占位符映射表（维护名称→占位符的对应关系，确保复用）
      nameToPlaceholder: {
        param: {},    // 普通参数：{ "参数名": "param_1", ... }
        derived: {},  // 衍生参数：{ "参数名": "derived_1", ... }
        rule: {}      // 规则：{ "规则名": "rule_1", ... }
      },
      isLoading: true, // 修改：初始化为true，确保页面加载时显示loading

      // 表单验证规则
      rules: {
        condition: [
          { required: true, validator: checkComputeRule, trigger: 'change' },
          { required: true, validator: checkBracketRule, trigger: 'change' },
          { required: true, validator: checkNoChineseRule, trigger: 'change' }
        ]
      },
      // 有效性选择项
      options: [
        { value: 'Automatic', label: 'Automatic' },
        { value: 'Invalid', label: 'Invalid' },
        { value: 'Valid', label: 'Valid' }
      ]
    };
  },

  computed: {
    // 监听条件变化的触发源（简化watch逻辑）
    trigger() {
      return this.standardForm.condition;
    }
  },

  watch: {
    // 1. 监听条件变化：触发关系表维护+表单提交
    trigger(newVal, oldVal) {
      this.submitForm('standardForm');
      this.maintainRelationsByCondition();
    },
    // 2. 监听有效性变化：仅同步Store，不影响关系表
    'standardForm.validity'(newValidity, oldValidity) {
      this.submitForm('standardForm');
    }
  },

  async created() {
    try {
      // 1. 初始化项目ID + 预加载参数/规则详情（优化性能，避免重复请求）
      const storedProjectId = sessionStorage.getItem('project_id');
      if (storedProjectId) {
        this.$store.dispatch('user/setProject', storedProjectId);
        // 并行加载参数和规则详情，提升初始化速度
        await Promise.all([
          this.fetchParameterDetails(),
          this.fetchRuleDetails()
        ]);
      }

      // 2. 区分「新建」和「编辑」场景
      const rowId = this.$route.query.id;
      if (rowId == "-1") {
        // 新建场景：初始化空表单和映射表
        this.standardForm = {
          validity: 'Automatic',
          condition: '',
          parameterSelect: [],
          derivedParameterValue: NaN
        };
        this.initPlaceholderMaps(); // 清空占位符映射表

        // 逆向转换后同步到Vuex
        const formWithPlaceholder = this.reverseConvertToPlaceholder(this.standardForm);
        this.$store.dispatch('derivedParameters/clearParameters');
        this.$store.dispatch('derivedParameters/updateStandardForm', formWithPlaceholder);

        // 同步关系表（新建场景为空）
        const relationsData = {
          param_relations: [],
          derived_relations: [],
          rule_relations: []
        };
        this.$store.dispatch('derivedParameters/updateRelations', relationsData);
      } else {
        // 编辑场景：加载已有数据并替换占位符
        const result = await getDerivedParameter({
          project_id: this.$store.getters.project_id,
          id: this.$route.query.id
        });
        if (result && result.data.length > 0) {
          const rowData = result.data[0];

          // 判断是否为"CMA Configuration"特殊场景
          if (rowData.parameter_name === "CMA Configuration") {
            // 调用getConfig接口获取配置数据
            const configResult = await getConfig({
              project_id: this.$store.getters.project_id
            });

            // 初始化标准表单，使用swPartNumber_1替代condition
            this.standardForm = {
              validity: 'Automatic',
              // 优先使用配置中的swPartNumber_1，若无则留空
              condition: configResult?.data?.[0]?.swPartNumber_1 || '',
              parameterSelect: [],
              derivedParameterValue: NaN
            };

            // 清空关联表（特殊场景可能不需要原有关联）
            this.param_relations = [];
            this.derived_relations = [];
            this.rule_relations = [];
            this.initPlaceholderMaps(); // 初始化空映射表

          } else if (rowData.parameter_name === "Ultra ACARS Configuration") {
            // 调用getConfig接口获取配置数据
            const configResult = await getConfig({
              project_id: this.$store.getters.project_id
            });

            // 初始化标准表单，使用swPartNumber_1替代condition
            this.standardForm = {
              validity: 'Automatic',
              // 优先使用配置中的swPartNumber_2，若无则留空
              condition: configResult?.data?.[0]?.swPartNumber_2 || '',
              parameterSelect: [],
              derivedParameterValue: NaN
            };

            // 清空关联表（特殊场景可能不需要原有关联）
            this.param_relations = [];
            this.derived_relations = [];
            this.rule_relations = [];
            this.initPlaceholderMaps(); // 初始化空映射表

          } else if (rowData.parameter_name === "ACMF Report Status") {
            // 调用getConfig接口获取配置数据
            const configResult = await getSpecialReportHex({
              project_id: this.$store.getters.project_id
            });

            // 初始化标准表单，使用swPartNumber_1替代condition
            this.standardForm = {
              validity: 'Automatic',
              // 优先使用配置中的swPartNumber_2，若无则留空
              condition: configResult?.data?.hex || '',
              parameterSelect: [],
              derivedParameterValue: NaN
            };

            // 清空关联表（特殊场景可能不需要原有关联）
            this.param_relations = [];
            this.derived_relations = [];
            this.rule_relations = [];
            this.initPlaceholderMaps(); // 初始化空映射表

          } else if (rowData.calculation_standard_new !== "{}") {
            // 普通场景：解析原始条件数据（含占位符）
            this.standardForm = parseJsonUntilObject(rowData.calculation_standard_new);
            // 同步已有关联表
            this.param_relations = rowData.param_relations || [];
            this.derived_relations = rowData.derived_relations || [];
            this.rule_relations = rowData.rule_relations || [];
            // 从关联表初始化占位符映射（确保编辑时复用原有占位符）
            this.initPlaceholderMapsFromRelations();
            // 替换占位符为参数名/规则名（前端显示用）
            this.replacePlaceholdersInCondition();
          }

          // 逆向转换为占位符后同步到Vuex
          this.$store.dispatch('derivedParameters/clearParameters');
          const formWithPlaceholder = this.reverseConvertToPlaceholder(this.standardForm);

          this.$store.dispatch('derivedParameters/updateStandardForm', formWithPlaceholder);

          // 同步关系表
          const relationsData = {
            param_relations: this.param_relations,
            derived_relations: this.derived_relations,
            rule_relations: this.rule_relations
          };
          this.$store.dispatch('derivedParameters/updateRelations', relationsData);
        }
      }
    } catch (error) {
      console.error('页面初始化失败:', error);
      this.$message.error('数据加载失败，请刷新页面');
    } finally {
      // 修改：数据加载完成后关闭loading
      this.isLoading = false;
    }
  },

  mounted() {
    // 监听Blocks组件传入的内容：插入到光标位置后维护关系表
    this.$bus.$on('standard', (data) => {
      // 1. 获取当前光标位置（从Store中读取）
      const oldIndex = this.$store.state.parameters.calculationBlur.selectionStart;
      // 2. 清除条件前后的引号（避免格式异常）
      const cleanCondition = this.standardForm.condition.replace(/^['"]|['"]$/g, '');
      // 3. 计算插入后新的光标位置（原位置 + 插入内容长度）
      const newIndex = oldIndex + data.length;
      // 4. 插入内容到光标位置
      this.standardForm.condition = cleanCondition.slice(0, oldIndex) + data + cleanCondition.slice(oldIndex);

      // 5. 更新光标位置到Vuex（确保其他组件能获取最新位置）
      this.$store.commit('parameters/calculationBlur', {
        ...this.$store.state.parameters.calculationBlur,
        selectionStart: newIndex,
        selectionEnd: newIndex // 光标开始和结束位置保持一致
      });

      // 6. 确保DOM更新后再维护关系表（避免数据不一致）
      this.$nextTick(() => {
        this.maintainRelationsByCondition();
      });
    });
  },

  methods: {
    /*********************************************************************
     * 新增：核心工具函数——将 standardForm 中的参数名逆向转换为占位符
     * @param {Object} form - 原始展示用表单（含参数名）
     * @return {Object} 转换后表单（含占位符，用于同步到Vuex/后端）
     ********************************************************************/
    reverseConvertToPlaceholder(form) {
      // 1. 深拷贝原始表单（避免修改前端展示用数据）
      const formCopy = JSON.parse(JSON.stringify(form));
      // 2. 构建「名称→占位符」映射表（整合普通参数/衍生参数/规则）
      const nameToPlaceholder = {
        ...this.nameToPlaceholder.param,    // 普通参数：{参数名: param_1}
        ...this.nameToPlaceholder.derived,  // 衍生参数：{参数名: derived_1}
        ...this.nameToPlaceholder.rule      // 规则：{规则名: rule_1}
      };

      // 3. 单个条件字符串的逆向转换（匹配函数调用格式：func(名称)）
      const convertSingleCondition = (condition) => {
        if (!condition) return '';
        // 清除前后引号（避免格式异常）
        const cleanCondition = condition.replace(/^['"]|['"]$/g, '');
        // 匹配函数调用：如 param_value_scaled(APU)、event_current_state(Rule1)
        return cleanCondition.replace(
          /(\w+)\(([^)]+)\)/g,
          (match, functionType, name) => {
            const cleanName = name.trim();
            // 优先用映射表替换，未找到则保留原名称（避免无效占位符）
            const placeholder = nameToPlaceholder[cleanName] || cleanName;
            return `${functionType}(${placeholder})`;
          }
        );
      };

      // 4. 只转换 condition 字段（Standard 类型只有一个核心条件字段）
      formCopy.condition = convertSingleCondition(formCopy.condition);

      console.log("formCopy is?????", formCopy)
      // 5. 保留其他字段（validity/parameterSelect等）不变
      return formCopy;
    },
    /*********************************************************************
     * 1. 数据加载相关：预加载参数/规则详情（缓存到数组）
     ********************************************************************/
    // 预加载参数详情（普通+衍生，通过type字段区分）
    async fetchParameterDetails() {
      try {
        const res = await getParameter({ project_id: this.$store.getters.project_id });
        this.paramDetails = res.data.map(param => ({
          id: param.id,                     // 参数ID（后端字段）
          parameter_name: param.parameter_name, // 参数名称（前端显示+匹配用）
          type: param.type,                 // 后端区分参数类型的字段（如'normal'/'derived'）
          isDerived: param.type == 'derived', // 标记是否为衍生参数（简化判断）
          global_guid: param.global_guid || '' // 可选：后端需要的GUID字段
        }));
      } catch (err) {
        console.error('获取参数详情失败：', err);
        this.$message.error('获取参数信息失败，请刷新页面');
      }
    },

    // 预加载规则详情（用于匹配event_开头的函数）
    async fetchRuleDetails() {
      try {
        const res = await getRules({ project_id: this.$store.getters.project_id });
        this.ruleDetails = res.data.map(rule => ({
          id: rule.id,       // 规则ID（后端字段）
          name: rule.name,   // 规则名称（前端显示+匹配用）
          guid: rule.guid || '' // 可选：后端需要的GUID字段
        }));
      } catch (err) {
        console.error('获取规则详情失败：', err);
        this.$message.error('获取规则信息失败，请刷新页面');
      }
    },

    /*********************************************************************
     * 2. 占位符映射相关：初始化+复用+替换
     ********************************************************************/
    // 从已有关联表初始化占位符映射（编辑场景用）
    initPlaceholderMapsFromRelations() {
      // 普通参数：parameter_name → sort_order
      this.param_relations.forEach(item => {
        this.nameToPlaceholder.param[item.parameter_name] = item.sort_order;
      });
      // 衍生参数：parameter_name → sort_order
      this.derived_relations.forEach(item => {
        this.nameToPlaceholder.derived[item.derived_name] = item.sort_order;
      });
      // 规则：name → sort_order
      this.rule_relations.forEach(item => {
        this.nameToPlaceholder.rule[item.rule_name] = item.sort_order;
      });

      console.log("this.nameToPlaceholder is?", this.nameToPlaceholder)
    },

    // 新建场景初始化占位符映射（清空）
    initPlaceholderMaps() {
      this.nameToPlaceholder = {
        param: {},
        derived: {},
        rule: {}
      };
    },

    // 编辑场景：将条件中的占位符替换为参数名/规则名（前端显示用）
    replacePlaceholdersInCondition() {
      if (!this.standardForm.condition) return;

      // 构建「占位符→名称」映射表（从已有关联表生成）
      const placeholderMap = {
        // 普通参数：param_1 → parameter_name
        ...this.param_relations.reduce((map, item) => {
          map[item.sort_order] = item.parameter_name;
          return map;
        }, {}),
        // 衍生参数：derived_1 → parameter_name
        ...this.derived_relations.reduce((map, item) => {
          map[item.sort_order] = item.derived_name;
          return map;
        }, {}),
        // 规则：rule_1 → name
        ...this.rule_relations.reduce((map, item) => {
          map[item.sort_order] = item.rule_name;
          return map;
        }, {})
      };

      // 替换param_*/derived_*/rule_*格式的占位符
      this.standardForm.condition = this.standardForm.condition.replace(
        /(param|derived|rule)_\d+/g,
        (match) => placeholderMap[match] || match // 未找到则保留原占位符
      );
    },

    /*********************************************************************
     * 3. 核心逻辑：提取使用项+维护关联表+清理冗余
     ********************************************************************/
    // 从条件中提取使用的参数/规则（去重，避免重复处理）
    extractUsedItemsFromCondition(condition) {
      const usedItems = [];
      if (!condition) return usedItems;

      // 正则匹配函数调用：如param_value_scaled(APU)、event_current_state(Rule1)
      const funcReg = /(\w+)\(([^)]+)\)/g;
      let match;

      // 循环提取所有函数调用
      while ((match = funcReg.exec(condition)) !== null) {
        const [, functionType, name] = match;
        const cleanName = name.trim(); // 清除名称前后空格（避免匹配失败）
        if (cleanName) {
          usedItems.push({
            functionType: functionType, // 函数类型（如param_value_scaled/event_current_state）
            name: cleanName,            // 参数/规则名称
            source: 'standard_condition'// 来源标记（便于调试）
          });
        }
      }

      // 去重：同一「函数类型+名称」组合只保留一个（避免重复添加关联项）
      return Array.from(
        new Map(usedItems.map(item => [`${item.name}`, item])).values()
      );
    },

    // 核心：维护三张关联表（新增/复用占位符，确保数据正确分类）
    async maintainRelationsByCondition() {
      // 1. 提取当前条件中使用的所有参数/规则
      const usedItems = this.extractUsedItemsFromCondition(this.standardForm.condition);

      // 2. 无使用项时清空关联表
      if (usedItems.length == 0) {
        this.param_relations = [];
        this.derived_relations = [];
        this.rule_relations = [];
        return;
      }

      // 3. 遍历使用项，更新对应关联表
      for (const item of usedItems) {
        const { functionType, name } = item;
        let relationType = ''; // 关联表类型：param/derived/rule
        let detail = null;     // 匹配到的参数/规则详情

        console.log({ functionType, name })
        console.log("this.paramDetails", this.paramDetails)
        console.log("this.ruleDetails", this.ruleDetails)

        // 3.1 区分普通参数/衍生参数（函数类型以param_开头）
        if (functionType.startsWith('param_')) {
          // 从参数数组中精确匹配名称
          detail = this.paramDetails.find(param => param.parameter_name == name);
          if (!detail) {
            this.$message.warning(`未找到参数「${name}」，请检查名称是否正确`);
            continue;
          }
          // 根据isDerived判断关联表类型
          relationType = detail.isDerived ? 'derived' : 'param';
        }
        // 3.2 区分规则（函数类型以event_开头）
        else if (functionType.startsWith('event_')) {
          // 从规则数组中精确匹配名称
          detail = this.ruleDetails.find(rule => rule.name == name);
          if (!detail) {
            this.$message.warning(`未找到规则「${name}」，请检查名称是否正确`);
            continue;
          }
          relationType = 'rule';
        }
        // 3.3 未知函数类型：跳过
        else {
          console.warn(`未知函数类型「${functionType}」，跳过该项目`);
          continue;
        }

        // 3.4 生成/复用占位符（sort_order）
        let sortOrder = this.nameToPlaceholder[relationType][name];
        if (!sortOrder) {
          // 新数据：生成连续占位符（取当前最大序号+1）
          const maxOrder = this.getMaxPlaceholderOrder(relationType);
          sortOrder = `${relationType}_${maxOrder + 1}`;
          // 更新映射表，下次复用
          this.nameToPlaceholder[relationType][name] = sortOrder;
        }

        // 3.5 新增/更新关联表项
        this.updateSingleRelation(relationType, functionType, name, sortOrder, detail);
      }

      // 4. 清理关联表中未使用的项（避免冗余数据）
      this.cleanUnusedRelations(usedItems);
    },

    // 获取某类型关联表的最大占位符序号（用于生成新占位符）
    getMaxPlaceholderOrder(relationType) {
      const relationArray = this[`${relationType}_relations`] || [];
      let maxOrder = 0;

      // 遍历关联表，提取最大序号
      relationArray.forEach(item => {
        // 匹配param_1/derived_2/rule_3格式的占位符
        const match = item.sort_order.match(new RegExp(`^${relationType}_(\\d+)$`));
        if (match) {
          maxOrder = Math.max(maxOrder, Number(match[1]));
        }
      });

      return maxOrder;
    },

    // 更新单个关联表项（新增/覆盖，确保字段与后端对齐）
    updateSingleRelation(relationType, functionType, name, sortOrder, detail) {
      // 1. 动态获取目标关联表（避免硬编码）
      const relationArray = this[`${relationType}_relations`] || [];

      // 2. 字段映射（根据后端实际字段调整，确保提交格式正确）
      const fieldMap = {
        param: {
          idKey: 'parameter_id',    // 普通参数ID字段
          nameKey: 'parameter_name'// 普通参数名称字段
        },
        derived: {
          idKey: 'related_derived_id', // 衍生参数ID字段（后端可能的字段名）
          nameKey: 'derived_name'      // 衍生参数名称字段（后端可能的字段名）
        },
        rule: {
          idKey: 'rule_id',        // 规则ID字段
          nameKey: 'rule_name'          // 规则名称字段
        }
      }[relationType];

      if (!fieldMap) return; // 未知类型，跳过

      // 3. 检查是否已存在「同一ID+同一函数类型」的项（避免重复）
      const existingIndex = relationArray.findIndex(
        item => item[fieldMap.idKey] == detail.id
      );

      // 4. 构建关联表项（字段与后端对齐）
      const relationItem = {
        id: null,                     // 后端生成，前端暂存null
        function_type: functionType,  // 函数类型（后端用于识别处理逻辑）
        sort_order: sortOrder,        // 占位符（如param_1/derived_2）
        [fieldMap.idKey]: detail.id,  // 参数/规则ID（关联后端数据）
        [fieldMap.nameKey]: name,     // 参数/规则名称（前端显示+后端存储）
        // 可选：添加后端需要的额外字段（如GUID）
        global_guid: detail.global_guid || detail.guid || ''
      };

      // 5. 新增或更新关联表项
      if (existingIndex > -1) {
        // 已存在：覆盖更新（避免重复项）
        relationArray.splice(existingIndex, 1, relationItem);
      } else {
        // 不存在：新增
        relationArray.push(relationItem);
      }

      // 6. 响应式更新（确保Vue能检测到数组变化，更新UI）
      this[`${relationType}_relations`] = [...relationArray];
    },

    // 清理关联表中未使用的项（只保留当前条件用到的项）
    cleanUnusedRelations(usedItems) {
      // 1. 构建「已使用项的唯一标识」集合（避免误删）
      const usedKeys = new Set();

      usedItems.forEach(item => {
        const { functionType, name } = item;
        let detail = null;
        let relationType = '';

        // 匹配参数/规则，获取详情和关联表类型
        if (functionType.startsWith('param_')) {
          detail = this.paramDetails.find(param => param.parameter_name === name);
          if (detail) relationType = detail.isDerived ? 'derived' : 'param';
        } else if (functionType.startsWith('event_')) {
          detail = this.ruleDetails.find(rule => rule.name === name);
          if (detail) relationType = 'rule';
        }

        // 构建唯一标识：类型_ID_函数类型（确保同一参数不同函数类型不被误删）
        if (detail && relationType) {
          const idKey = {
            param: 'parameter_id',
            derived: 'related_derived_id',
            rule: 'rule_id'
          }[relationType];
          usedKeys.add(`${relationType}_${detail.id}`);
        }
      });

      // 2. 过滤三张关联表，只保留已使用的项
      ['param', 'derived', 'rule'].forEach(relationType => {
        const relationArray = this[`${relationType}_relations`] || [];
        const idKey = {
          param: 'parameter_id',
          derived: 'related_derived_id',
          rule: 'rule_id'
        }[relationType];

        // 过滤逻辑：保留在usedKeys中的项
        const filtered = relationArray.filter(item => {
          const key = `${relationType}_${item[idKey]}`;
          return usedKeys.has(key);
        });

        // 响应式更新过滤后的关联表
        this[`${relationType}_relations`] = filtered;
      });
    },

    /*********************************************************************
     * 4. 原有方法：保持不变（表单提交、光标位置记录等）
     ********************************************************************/
    // 记录光标位置（供Blocks组件插入内容用）
    standardBlur(e) {
      this.$store.commit('parameters/calculationBlur', e.srcElement);
    },

    // 表单提交：验证+同步Store
    submitForm(formName) {
      console.log("条件已更新：", this.standardForm.condition);

      // 表单验证
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.parameterCheck = [];
          // 排序（原有逻辑，保持不变）
          this.parameterCheck.sort((a, b) => b.parameter?.length - a.parameter?.length);
          this.$store.commit('parameters/parameterWithValue', this.parameterCheck);
        } else {
          this.$store.commit('parameters/parameterWithValue', []);
          this.standardForm.derivedParameterValue = 'NULL';
        }

        // 同步Store（原有逻辑，保持不变）
        const standardForStore = {
          condition: JSON.stringify(this.standardForm.condition),
          validity: this.standardForm.validity
        };
        this.$store.dispatch('derivedParameters/clearParameters');

        const formWithPlaceholder = this.reverseConvertToPlaceholder(this.standardForm);
        this.$store.dispatch('derivedParameters/updateStandardForm', formWithPlaceholder);
        const relationsData = {
          param_relations: this.param_relations,
          derived_relations: this.derived_relations,
          rule_relations: this.rule_relations
        };
        this.$store.dispatch('derivedParameters/updateRelations', relationsData);
      });
    },

    // 有效性变更：同步Store
    onStandardChange(value) {
      this.standardForm.validity = value;
      this.$store.dispatch('derivedParameters/clearParameters');
      const formWithPlaceholder = this.reverseConvertToPlaceholder(this.standardForm);
      this.$store.dispatch('derivedParameters/updateStandardForm', formWithPlaceholder);
      const relationsData = {
        param_relations: this.param_relations,
        derived_relations: this.derived_relations,
        rule_relations: this.rule_relations
      };
      this.$store.dispatch('derivedParameters/updateRelations', relationsData);
    },

    // 数字判断（原有逻辑，保持不变）
    isNumber(val) {
      const regPos = /^\d+(\.\d+)?$/;
      const regNeg = /^(-(([0-9]+\.[0-9]*[1-9][0-9]*)|([0-9]*[1-9][0-9]*\.[0-9]+)|([0-9]*[1-9][0-9]*)))$/;
      return regPos.test(val) || regNeg.test(val);
    },

    // 计算逻辑（原有逻辑，保持不变）
    sumResutl(arr) {
      const i1 = arr.indexOf('*');
      const i2 = arr.indexOf('/');
      const i3 = arr.indexOf('-');
      const i4 = arr.indexOf('+');

      if (i1 !== -1) {
        const index = i1 - 1;
        const result = arr[index] * arr[i1 + 1];
        arr.splice(index, 3, result);
        if (arr.length > 1) this.sumResutl(arr);
      } else if (i2 !== -1) {
        const index = i2 - 1;
        const result = arr[index] / arr[i2 + 1];
        arr.splice(index, 3, result);
        if (arr.length > 1) this.sumResutl(arr);
      } else if (i3 !== -1) {
        const index = i3 - 1;
        const result = arr[index] - arr[i3 + 1];
        arr.splice(index, 3, result);
        if (arr.length > 1) this.sumResutl(arr);
      } else if (i4 !== -1) {
        const index = i4 - 1;
        const result = arr[index] + arr[i4 + 1];
        arr.splice(index, 3, result);
        if (arr.length > 1) this.sumResutl(arr);
      }
    }
  }
};
</script>
