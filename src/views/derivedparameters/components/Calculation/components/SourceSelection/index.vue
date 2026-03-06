<template>
  <div class="selection-form-container g-radius-8">
    <el-form :model="selectionForm"
             label-width="120px"
             class="selection-form">
      <!-- IF 条件行 -->
      <el-form-item prop="inputText"
                    label="IF"
                    class="form-item-primary">
        <div class="condition-row g-flex g-items-center g-gap-8">
          <el-autocomplete v-model="selectionForm.inputText"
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
      <!-- Else Info 动态行 -->
      <el-form-item label="Else Info"
                    class="form-item-else-info">
        <div class="else-info-container">
          <el-row v-for="(item, index) in selectionForm.elseInfo"
                  :key="index"
                  class="else-info-row g-flex g-items-center g-gap-8 g-mb-8">
            <!-- 数值输入框 -->
            <el-input-number v-model="item.value"
                             controls-position="right"
                             size="mini"
                             class="value-input g-radius-8"
                             placeholder="Value">
            </el-input-number>
            <!-- 文本提示 -->
            <span class="condition-text">Then Use<i class="el-icon-arrow-right section-icon"></i></span>
            <!-- 参数选择框 -->
            <el-autocomplete v-model="item.inputText"
                             style="min-width: 450px;"
                             :fetch-suggestions="fetchParameterSuggestions"
                             placeholder="Please select the parameter"
                             @select="(selectedItem) => handleElseSelect(selectedItem, index)"
                             :clearable="true"
                             class="condition-autocomplete g-radius-8">
            </el-autocomplete>
          </el-row>
          <!-- 空状态提示 -->
          <div v-if="selectionForm.elseInfo.length === 0"
               class="empty-state">
            <i class="el-icon-info section-icon"></i> No ELSE conditions added yet
          </div>
        </div>
      </el-form-item>
      <!-- 添加/删除按钮行 -->
      <el-form-item class="form-item-actions">
        <el-row class="action-row g-flex">
          <el-button type="info"
                     size="mini"
                     icon="el-icon-plus"
                     class="global-table-btn btn-type-primary"
                     @click="addElsePage"> Add ELSE IF </el-button>
          <el-button type="info"
                     size="mini"
                     icon="el-icon-minus"
                     class="global-table-btn btn-type-danger"
                     @click="removeElsePage"> Delete ELSE IF </el-button>
        </el-row>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
export default {
  data() {
    return {
      selectionForm: {
        inputText: '',
        elseInfo: [] // 存储Else Info的动态行数据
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

    // 处理主条件选择
    handleSelect(item) {
      console.log('Selected parameter:', item)
    },

    // 处理Else Info条件选择
    handleElseSelect(selectedItem, index) {
      console.log('Else Info Selected:', selectedItem, 'Index:', index)
    },

    // 添加Else IF行
    addElsePage() {
      this.selectionForm.elseInfo.push({
        value: '',
        inputText: ''
      })
    },

    // 删除Else IF行
    removeElsePage() {
      if (this.selectionForm.elseInfo.length > 0) {
        this.selectionForm.elseInfo.pop()
      }
    }
  }
}
</script>
<style scoped>
/* 核心容器样式 */
.selection-form-container {
  padding: 20px;
  background-color: #fcfbff !important;
  border: 1px solid rgba(139, 136, 255, 0.08);
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.05);
}

/* 表单整体样式 */
.selection-form {
  margin-left: 20vh;
  background-color: #fcfbff !important;
}

/* 表单项目通用样式 */
:deep(.el-form-item) {
  margin-bottom: 20px !important;
}

/* IF条件行样式 */
.form-item-primary {
  padding-bottom: 12px;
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

/* Else Info区域样式 */
.form-item-else-info {
  padding: 12px 0;
}

.else-info-container {
  padding: 8px 0;
}

.else-info-row {
  align-items: center;
  padding: 8px 12px;
  /* background-color: rgba(107, 126, 223, 0.03); */
  border-radius: 8px;
  border: 1px solid rgba(139, 136, 255, 0.05);
}

.value-input {
  width: 120px;
  border: 1px solid rgba(139, 136, 255, 0.15);
}

.value-input:focus,
.value-input :deep(.el-input__wrapper):focus-within {
  border-color: #8b88ff;
  box-shadow: 0 0 0 2px rgba(139, 136, 255, 0.1);
}

.condition-text {
  color: #606266;
  font-size: 14px;
  font-weight: 600;
  margin: 0 8px 0 8px;
  white-space: nowrap;
}

/* 空状态提示 */
.empty-state {
  padding: 16px;
  text-align: center;
  color: #999;
  font-size: 14px;
  font-style: italic;
}

/* 按钮行样式 */
.form-item-actions {
  padding-top: 8px;
  border-top: 1px solid rgba(139, 136, 255, 0.08);
}

.action-row {
  align-items: center;
}

.action-btn {
  width: 100%;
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

.w-100 {
  width: 100% !important;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .selection-form-container {
    padding: 12px;
  }

  .condition-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .condition-autocomplete {
    width: 100% !important;
    margin-bottom: 8px;
  }

  .else-info-row {
    flex-wrap: wrap;
  }

  .value-input {
    width: 100%;
    margin-bottom: 8px;
  }

  .condition-text {
    width: 100%;
    margin-bottom: 8px;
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
import { parseJsonUntilObject } from '@/utils/json-parser.js'

export default {
  data() {
    return {
      selectionForm: {
        inputText: '',
        inputGuid: '',
        elseInfo: [
          {
            inputText: "",
            inputGuid: "",
            value: ""
          }
        ],
        derivedParameterValue: "" // 初始化为空字符串，而非NaN
      }
    };
  },
  async created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }

    const rowId = this.$route.query.id;
    if (rowId === "-1") {
      this.resetSelectionForm();
    } else {
      const derivedParams = this.$store.getters.derivedParameters;
      if (derivedParams && derivedParams.calculation_source_selection) {
        const parsedData = derivedParams.calculation_source_selection;
        console.log("从Vuex获取的source数据:", parsedData);

        // 关键修改：替换NaN为合法值（空字符串/0）
        const safeDerivedValue = isNaN(parsedData.derivedParameterValue)
          ? ""  // 或0，根据后端要求选择
          : parsedData.derivedParameterValue;

        // 赋值时使用处理后的合法值
        this.selectionForm.inputText = parsedData.inputText || '';
        this.selectionForm.inputGuid = parsedData.inputGuid || '';
        this.selectionForm.derivedParameterValue = safeDerivedValue;
        this.selectionForm.elseInfo = parsedData.elseInfo?.map(item => ({
          inputText: item.inputText || '',
          inputGuid: item.inputGuid || '',
          value: item.value || ''
        })) || [{ inputText: "", inputGuid: "", value: "" }];

        this.$nextTick(async () => {
          await this.syncSelectionFormToVuex();
        });
      }
    }
  },
  methods: {
    async syncSelectionFormToVuex() {
      await this.$store.dispatch('derivedParameters/clearParameters');
      await this.$store.dispatch('derivedParameters/updateSelectionForm', this.selectionForm);
      console.log("初始化同步到Vuex的selectionForm:", this.selectionForm);
    },

    resetSelectionForm() {
      this.selectionForm.inputText = '';
      this.selectionForm.inputGuid = '';
      this.selectionForm.elseInfo = [{ inputText: "", inputGuid: "", value: "" }];
      this.selectionForm.derivedParameterValue = ""; // 重置为合法值
    },

    addElsePage() {
      this.selectionForm.elseInfo.push({
        inputText: "",
        inputGuid: "",
        value: ""
      });
      this.syncSelectionFormToVuex();
    },

    removeElsePage() {
      if (this.selectionForm.elseInfo.length > 1) {
        this.selectionForm.elseInfo.pop();
        this.syncSelectionFormToVuex();
      }
    },

    async fetchParameterSuggestions(query, callback) {
      if (!query) {
        return callback([]);
      }

      try {
        const res = await getParameter({ parameter_name: query, project_id: this.$store.getters.project_id });
        const suggestions = res.data.map(item => ({
          value: item.parameter_name,
          name: item.parameter_name,
          guid: item.guid,
        }));

        callback(suggestions);
      } catch (error) {
        console.error('Error fetching parameters:', error);
        callback([]);
      }
    },

    handleSelect(item) {
      this.selectionForm.inputText = item.name;
      this.selectionForm.inputGuid = item.guid;
      this.syncSelectionFormToVuex();
    },

    handleElseSelect(item, index) {
      this.selectionForm.elseInfo[index].inputText = item.name;
      this.selectionForm.elseInfo[index].inputGuid = item.guid;
      this.syncSelectionFormToVuex();
    }
  }
};
</script>
