<template>
  <div class="valid-average-container g-radius-8">
    <el-form ref="validAverageForm"
             :model="validAverageForm"
             label-width="150px"
             class="valid-average-form">
      <!-- 动态ELSE IF条件行 -->
      <el-form-item v-for="(parameter, index) in validAverageForm.parameters"
                    :key="index"
                    :prop="`parameters[${index}].name`"
                    :rules="[{ required: true, message: '请选择参数', trigger: 'change' }]"
                    label="IF"
                    class="form-item-condition g-mb-8">
        <div class="condition-row g-flex g-items-center g-gap-8">
          <!-- 参数选择框 -->
          <el-autocomplete v-model="parameter.name"
                           style="min-width: 300px;"
                           :fetch-suggestions="fetchParameterSuggestions"
                           placeholder="Please select the parameter"
                           @select="(item) => handleSelect(item, index)"
                           :clearable="true"
                           class="condition-autocomplete g-radius-8">
          </el-autocomplete>
          <!-- 等号操作符 -->
          <span class="condition-operator"> = </span>
        </div>
      </el-form-item>
      <!-- 空状态提示 -->
      <div v-if="validAverageForm.parameters.length === 0"
           class="empty-state g-mb-16">
        <i class="el-icon-info section-icon"></i> No conditions added yet. Click "Add ELSE IF" to create a condition.
      </div>
      <!-- 添加/删除按钮行 -->
      <el-form-item class="form-item-actions">
        <el-row class="action-row g-flex">
          <el-button type="info"
                     size="mini"
                     icon="el-icon-plus"
                     class="global-table-btn btn-type-primary"
                     @click="addValidAverageParameter()"> Add ELSE IF </el-button>
          <el-button type="info"
                     size="mini"
                     icon="el-icon-minus"
                     class="global-table-btn btn-type-danger"
                     @click="removeValidAverageParameter()"> Delete ELSE IF </el-button>
        </el-row>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
export default {
  data() {
    return {
      validAverageForm: {
        parameters: [] // 存储动态ELSE IF条件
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
    handleSelect(item, index) {
      console.log('Selected parameter:', item, 'Index:', index)
    },

    // 添加ELSE IF条件
    addValidAverageParameter() {
      this.validAverageForm.parameters.push({
        name: ''
      })
    },

    // 删除ELSE IF条件
    removeValidAverageParameter() {
      if (this.validAverageForm.parameters.length > 0) {
        this.validAverageForm.parameters.pop()
      }
    }
  }
}
</script>
<style scoped>
/* 核心容器样式 */
.valid-average-container {
  padding: 24px;
  background-color: #fcfbff !important;
  border: 1px solid rgba(139, 136, 255, 0.08);
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.05);

}

/* 表单整体样式 */
.valid-average-form {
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
  line-height: 32px;
}

/* 条件行样式 */
.form-item-condition {
  padding: 12px;
  /* background-color: rgba(107, 126, 223, 0.03); */
  border-radius: 8px;
  border: 1px solid rgba(139, 136, 255, 0.05);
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

/* 空状态提示 */
.empty-state {
  padding: 20px;
  text-align: center;
  color: #999;
  font-size: 14px;
  font-style: italic;
  background-color: rgba(107, 126, 223, 0.03);
  border-radius: 8px;
  border: 1px dashed rgba(139, 136, 255, 0.1);
}

/* 按钮行样式 */
.form-item-actions {
  padding-top: 16px;
  margin-top: 8px;
  border-top: 1px solid rgba(139, 136, 255, 0.08);
}

.action-row {
  align-items: center;
}

.action-btn {
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(107, 126, 223, 0.08) !important;
  border-color: rgba(107, 126, 223, 0.15) !important;
  color: #6b7edf !important;
  transition: all 0.3s ease;
}

.action-btn:hover:not(:disabled) {
  background-color: rgba(107, 126, 223, 0.15) !important;
  border-color: rgba(107, 126, 223, 0.2) !important;
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.add-btn :deep(.el-icon-plus) {
  color: #67c23a;
  margin-right: 4px;
}

.remove-btn :deep(.el-icon-minus) {
  color: #f56c6c;
  margin-right: 4px;
}

/* 图标样式 */
.section-icon {
  margin-right: 8px;
  font-size: 14px;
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

.g-justify-between {
  justify-content: space-between !important;
}

.g-gap-8 {
  gap: 8px !important;
}

.g-mb-8 {
  margin-bottom: 8px !important;
}

.g-mb-16 {
  margin-bottom: 16px !important;
}

.w-100 {
  width: 100% !important;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .valid-average-container {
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

  .condition-operator {
    margin-top: 8px;
  }

  .action-row {
    flex-direction: column;
  }

  .action-row :deep(.el-col) {
    width: 100% !important;
    margin-bottom: 8px;
  }
}
</style>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'

export default {
  data() {
    return {
      validAverageForm: {
        parameters: [{
          inputText: "",
          value: "",
          name: "",
          inputGuid: ""
        }]
      }
    }
  },

  async created() {
    const rowId = this.$route.query.id;
    if (rowId === "-1") {
      this.resetForm();
    } else {
      const result = await getDerivedParameter({
        project_id: this.$store.getters.project_id,
        id: this.$route.query.id
      });

      if (result && result.data && result.data.length > 0) {
        const rowData = result.data[0];
        if (rowData.calculation_valid_average && rowData.calculation_valid_average !== "{}") {
          const parsedData = parseJsonUntilObject(rowData.calculation_valid_average);
          // 标准化数据格式
          this.validAverageForm = this.normalizeFormData(parsedData);
        }
      }
    }
  },
  methods: {
    // 重置表单为标准格式
    resetForm() {
      this.validAverageForm = {
        parameters: [{
          inputText: "",
          value: "",
          name: "",
          inputGuid: ""
        }]
      };
    },

    // 标准化表单数据，确保所有字段存在
    normalizeFormData(data) {
      const normalized = { ...data };
      if (!normalized.parameters || !Array.isArray(normalized.parameters)) {
        normalized.parameters = [];
      }

      // 为每个参数项补充缺失的字段
      normalized.parameters = normalized.parameters.map(param => ({
        inputText: param.value || "",
        value: param.value || "",
        name: param.name || "",
        inputGuid: param.inputGuid || "",
      }));

      // 确保至少有一个参数项
      if (normalized.parameters.length === 0) {
        normalized.parameters.push({
          inputText: "",
          value: "",
          name: "",
          inputGuid: ""
        });
      }

      return normalized;
    },

    async fetchParameterSuggestions(query, callback) {
      if (!query) {
        return callback([]);
      }
      try {
        const res = await getParameter({
          parameter_name: query,
          project_id: this.$store.getters.project_id
        });
        const suggestions = res.data.map(item => ({
          inputText: item.parameter_name || "",
          value: item.parameter_name || "",
          name: item.parameter_name || "",
          inputGuid: item.type == 'derived' ? `b${item.global_guid}b` : item.guid,
        }));

        callback(suggestions);
      } catch (error) {
        console.error('Error fetching parameters:', error);
        callback([]);
      }
    },

    handleSelect(item, index) {
      if (index >= 0 && index < this.validAverageForm.parameters.length) {
        // 确保所有字段都被正确赋值
        this.validAverageForm.parameters[index] = {
          ...this.validAverageForm.parameters[index],
          ...{
            inputText: item.inputText || "",
            value: this.validAverageForm.parameters[index].value || item.value || "",
            name: item.name || "",
            inputGuid: item.inputGuid || ""
          }
        };

        this.updateStoreData();
      }
    },

    // 单独的方法用于更新Store，确保数据格式正确
    updateStoreData() {
      // 先标准化数据再更新
      const normalizedData = this.normalizeFormData(this.validAverageForm);
      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateValidAverageForm', normalizedData);
    },

    removeValidAverageParameter() {
      if (this.validAverageForm.parameters.length > 1) {
        this.validAverageForm.parameters.pop();
        this.updateStoreData();
      }
    },

    addValidAverageParameter() {
      this.validAverageForm.parameters.push({
        inputText: "",
        value: "",
        name: "",
        inputGuid: ""
      });
    }
  },
  watch: {
    // 监听value变化，确保及时更新到store
    'validAverageForm.parameters': {
      deep: true,
      handler() {
        this.updateStoreData();
      }
    }
  }
}
</script>
