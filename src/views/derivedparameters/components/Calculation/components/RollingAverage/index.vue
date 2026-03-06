<template>
  <div class="rolling-average-container g-radius-8">
    <el-form ref="rollingAverageForm"
             :rules="rules"
             :model="rollingAverageForm"
             label-width="200px"
             class="rolling-average-form">
      <!-- IF 条件行 -->
      <el-form-item prop="inputText"
                    label="IF"
                    class="form-item-primary g-mb-16">
        <div class="condition-row g-flex g-items-center g-gap-8">
          <el-autocomplete v-model="rollingAverageForm.inputText"
                           style="width: 450px;"
                           :fetch-suggestions="fetchParameterSuggestions"
                           placeholder="Please select the parameter"
                           @select="handleSelect"
                           :clearable="true"
                           class="condition-autocomplete g-radius-8">
          </el-autocomplete>
          <span class="condition-operator"> = </span>
        </div>
      </el-form-item>
      <!-- 平均值样本数选择行 -->
      <el-form-item prop="selectionNum"
                    label="Samples to Average"
                    class="form-item-samples">
        <div class="samples-row g-flex g-items-center">
          <el-input-number v-model="rollingAverageForm.selectionNum"
                           controls-position="right"
                           size="mini"
                           @change="onSelectionNumChange"
                           class="samples-input g-radius-8"
                           :min="1"
                           placeholder="Number of samples">
          </el-input-number>
          <span class="samples-hint g-ml-8">
            <i class="el-icon-info section-icon"></i> Enter the number of samples to calculate rolling average </span>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
export default {
  data() {
    return {
      rollingAverageForm: {
        inputText: '',
        selectionNum: 1 // 默认值设为1，避免空值
      },
      rules: {
        inputText: [
          { required: true, message: 'Please select a parameter', trigger: 'blur' }
        ],
        selectionNum: [
          { required: true, message: 'Please enter number of samples', trigger: 'change' },
          { type: 'number', min: 1, message: 'Number must be at least 1', trigger: 'change' }
        ]
      }
    }
  },
  methods: {
    // 获取参数建议
    fetchParameterSuggestions(queryString, cb) {
      // 实际业务逻辑：根据queryString获取参数列表
      const results = queryString ? [] : []
      cb(results)
    },

    // 处理参数选择
    handleSelect(item) {
      console.log('Selected parameter:', item)
    },

    // 样本数变更处理
    onSelectionNumChange(value) {
      console.log('Number of samples changed to:', value)
    }
  }
}
</script>
<style scoped>
/* 核心容器样式 */
.rolling-average-container {
  padding: 20px;
  background-color: #fcfbff !important;
  border: 1px solid rgba(139, 136, 255, 0.08);
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.05);
}

/* 表单整体样式 */
.rolling-average-form {
  margin-left: 20vh;
  background-color: #fcfbff !important;
}

/* 表单项目通用样式 */
:deep(.el-form-item) {
  margin-bottom: 0 !important;
}

:deep(.el-form-item__label) {
  color: #333;
  font-weight: 500;
}

/* IF条件行样式 */
.form-item-primary {
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(139, 136, 255, 0.08);
}

.condition-row {
  align-items: center;
  flex-wrap: wrap;
}

.condition-autocomplete {
  border: 1px solid rgba(139, 136, 255, 0.15);
  transition: all 0.3s ease;
}

.condition-autocomplete:focus,
.condition-autocomplete :deep(.el-input__wrapper):focus-within {
  border-color: #8b88ff;
  box-shadow: 0 0 0 2px rgba(139, 136, 255, 0.1);
}

.condition-operator {
  color: #6b7edf;
  font-weight: 500;
  font-size: 15px;
  white-space: nowrap;
}

/* 样本数选择行样式 */
.form-item-samples {
  padding-top: 16px;
}

.samples-row {
  align-items: center;
}

.samples-input {
  width: 120px;
  border: 1px solid rgba(139, 136, 255, 0.15);
  transition: all 0.3s ease;
}

.samples-input:focus,
.samples-input :deep(.el-input__wrapper):focus-within {
  border-color: #8b88ff;
  box-shadow: 0 0 0 2px rgba(139, 136, 255, 0.1);
}

/* 提示文本 */
.samples-hint {
  color: #999;
  font-size: 13px;
  line-height: 1.4;
}

/* 图标样式 */
.section-icon {
  margin-right: 6px;
  font-size: 13px;
  color: #6b7edf;
  vertical-align: middle;
}

/* 工具类 */
.g-radius-8 {
  border-radius: 8px !important;
}

.g-flex {
  display: flex !important;
}

.g-items-center {
  align-items: center !important;
}

.g-gap-8 {
  gap: 8px !important;
}

.g-mb-16 {
  margin-bottom: 16px !important;
}

.g-ml-8 {
  margin-left: 8px !important;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .rolling-average-container {
    padding: 16px;
  }

  :deep(.el-form-item) {
    label-width: 100% !important;
    margin-bottom: 12px !important;
  }

  .condition-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .condition-autocomplete {
    width: 100% !important;
    margin-bottom: 8px;
  }

  .samples-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .samples-input {
    width: 100%;
  }

  .samples-hint {
    width: 100%;
  }
}
</style>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'

export default {
  name: 'MyComponent',
  data() {
    return {
      rules: {
        inputText: [{ required: true, message: 'required', trigger: 'blur' }],
        selectionNum: [{ required: true, message: 'required', trigger: 'blur' }]
      },
      rollingAverageForm: {
        inputText: '',
        inputGuid: '',
        selectionNum: 0,
        // parameterSelect: {},
        derivedParameterValue: NaN
      },
      options: []
    }
  },
  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取
    // console.log("rowDataString:", rowDataString)
    if (rowId == "-1") {
      this.rollingAverageForm = {
        inputText: '',
        inputGuid: '',
        selectionNum: 0,
        // parameterSelect: {},
        derivedParameterValue: ''
      }
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        const rowData = result.data[0]
        if (rowData.calculation_rolling_average !== "{}") {
          this.rollingAverageForm = parseJsonUntilObject(rowData.calculation_rolling_average);
          this.$store.dispatch('derivedParameters/clearParameters');
          this.$store.dispatch('derivedParameters/updateRollingAverageForm', this.rollingAverageForm);
        }
      }
    }
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  methods: {
    async fetchParameterSuggestions(query, callback) {
      if (!query) {
        return callback([]);
      }

      try {
        const res = await getParameter({ parameter_name: query, project_id: this.$store.getters.project_id });
        const suggestions = res.data.map(item => ({
          value: item.parameter_name,
          name: item.parameter_name,
          guid: item.type == 'derived' ? `b${item.global_guid}b` : item.guid,
        }));

        callback(suggestions);
      } catch (error) {
        console.error('Error fetching parameters:', error);
        callback([]);
      }
    },

    onSelectionNumChange(value) {
      this.rollingAverageForm.selectionNum = value;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateRollingAverageForm', this.rollingAverageForm);

    },

    handleSelect(item) {
      console.log("item::", item)

      // this.rollingAverageForm.parameterSelect = item;
      this.rollingAverageForm.inputGuid = item.guid;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateRollingAverageForm', this.rollingAverageForm);
    }
  }
}
</script>
