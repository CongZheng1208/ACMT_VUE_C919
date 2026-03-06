<template>
  <div class="reversion-form-container g-radius-8">
    <el-form :model="reversionForm"
             label-width="120px"
             class="reversion-form">
      <!-- IF 条件行 -->
      <el-form-item prop="inputText"
                    label="IF"
                    class="form-item-primary">
        <div class="condition-row g-flex g-items-center">
          <el-autocomplete v-model="reversionForm.inputText"
                           style="width: 450px;"
                           :fetch-suggestions="fetchParameterSuggestions"
                           placeholder="Please select the parameter"
                           @select="handleSelect"
                           :clearable="true"
                           class="condition-autocomplete g-radius-8">
          </el-autocomplete>
          <span class="condition-text g-ml-8">is valid</span>
        </div>
      </el-form-item>
      <!-- THEN 结果行 -->
      <el-form-item label="THEN"
                    class="form-item-result">
        <el-row>
          <span class="result-text">
            <i class="el-icon-arrow-right section-icon"></i> Assign its value to New Derived Parameter </span>
        </el-row>
      </el-form-item>
      <!-- ELSE IF 动态行 -->
      <el-form-item v-for="(item, index) in reversionForm.paramInfo"
                    :key="index"
                    class="form-item-elseif">
        <el-row class="elseif-row g-flex g-gap-16">
          <!-- ELSE IF 条件 -->
          <el-col :span="11">
            <el-form-item label="ELSE IF"
                          class="label-item">
              <el-autocomplete v-model="item.inputText"
                               style="width: 100%;"
                               :fetch-suggestions="fetchParameterSuggestions"
                               placeholder="Please select the parameter"
                               @select="(selectedItem) => handleElseSelect(selectedItem, index)"
                               :clearable="true"
                               class="condition-autocomplete g-radius-8">
              </el-autocomplete>
            </el-form-item>
          </el-col>
          <!-- THEN 结果 -->
          <el-col :span="13">
            <el-form-item label="THEN"
                          class="label-item">
              <span class="result-text">
                <i class="el-icon-arrow-right section-icon"></i> Assign its value to New Derived Parameter </span>
            </el-form-item>
          </el-col>
        </el-row>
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
      <!-- ELSE 选择器行 -->
      <el-form-item prop="reversionType"
                    label="ELSE"
                    class="form-item-else">
        <el-select v-model="reversionForm.reversionType"
                   style="width: 50vh;"
                   filterable
                   remote
                   size="mini"
                   reserve-keyword
                   @change="onReversionTypeChange"
                   placeholder="search"
                   class="else-select g-radius-8">
          <el-option v-for="item in options"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-form-item>
    </el-form>
  </div>
</template>
<script>
export default {
  data() {
    return {
      reversionForm: {
        inputText: '',
        reversionType: '',
        paramInfo: [] // 存储ELSE IF的动态行数据
      },
      options: [
        // 根据实际业务需求补充选项
        { label: 'Option 1', value: 'option1' },
        { label: 'Option 2', value: 'option2' },
        { label: 'Option 3', value: 'option3' }
      ]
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
      console.log('Selected:', item)
    },

    // 处理ELSE IF条件选择
    handleElseSelect(selectedItem, index) {
      console.log('ELSE IF Selected:', selectedItem, 'Index:', index)
    },

    // 添加ELSE IF行
    addElsePage() {
      this.reversionForm.paramInfo.push({
        inputText: ''
      })
    },

    // 删除ELSE IF行
    removeElsePage() {
      if (this.reversionForm.paramInfo.length > 0) {
        this.reversionForm.paramInfo.pop()
      }
    },

    // ELSE选择器变更
    onReversionTypeChange(value) {
      console.log('ELSE Type Changed:', value)
    }
  }
}
</script>
<style scoped>
/* 核心容器样式 */
.reversion-form-container {
  padding: 20px;
  background-color: #fcfbff !important;
  border: 1px solid rgba(139, 136, 255, 0.08);
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.05);
  /* margin: 16px 0; */
}

/* 表单整体样式 */
.reversion-form {
  margin-left: 20vh;
  background-color: #fcfbff !important;
}

/* 表单项目通用样式 */
:deep(.el-form-item) {
  margin-bottom: 16px !important;
}

/* IF条件行样式 */
.form-item-primary {
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(139, 136, 255, 0.08);
}

.condition-row {
  align-items: center;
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

.condition-text {
  color: #606266;
  font-size: 14px;
}

/* THEN结果行样式 */
.form-item-result {
  padding-left: 24px;
}

.result-text {
  color: #333;
  font-size: 14px;
  display: flex;
  align-items: center;
}

/* ELSE IF行样式 */
.form-item-elseif {
  padding: 12px 0;
  border-bottom: 1px solid rgba(139, 136, 255, 0.08);
}

.elseif-row {
  align-items: flex-start;
}

.label-item :deep(.el-form-item__label) {
  padding: 0 8px 0 0 !important;
  line-height: 32px;
}

/* 按钮行样式 */
.form-item-actions {
  padding: 8px 0;
}

.action-row {
  padding: 8px 0;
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

.action-btn:hover {
  background-color: rgba(107, 126, 223, 0.15) !important;
  border-color: rgba(107, 126, 223, 0.2) !important;
}

.add-btn :deep(.el-icon-plus) {
  color: #67c23a;
  margin-right: 4px;
}

.remove-btn :deep(.el-icon-minus) {
  color: #f56c6c;
  margin-right: 4px;
}

/* ELSE选择器样式 */
.form-item-else {
  padding-top: 8px;
}

.else-select {
  border: 1px solid rgba(139, 136, 255, 0.15);
}

.else-select:focus,
.else-select :deep(.el-input__wrapper):focus-within {
  border-color: #8b88ff;
  box-shadow: 0 0 0 2px rgba(139, 136, 255, 0.1);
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

.g-gap-16 {
  gap: 16px !important;
}

.g-ml-8 {
  margin-left: 8px !important;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .reversion-form-container {
    padding: 12px;
  }

  .condition-row {
    flex-wrap: wrap;
  }

  .condition-autocomplete {
    width: 100% !important;
    margin-bottom: 8px;
  }

  .elseif-row {
    flex-direction: column;
    gap: 8px !important;
  }

  .elseif-row :deep(.el-col) {
    width: 100% !important;
  }

  .action-row {
    flex-direction: column;
    gap: 8px;
  }

  .action-row :deep(.el-col) {
    width: 100% !important;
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
      reversionForm: {
        reversionType: "",
        inputText: '',
        inputGuid: '',
        paramInfo: [
          // {
          //   inputText: "",
          //   inputGuid: ""
          // }
        ],
        derivedParameterValue: NaN
      },
      options: [
        {
          label: 'Set parameter to zero and invalid',
          value: 'set_to_zero_and_invalid'
        },
        {
          label: 'Set parameter to last parameter(inherits validity)',
          value: 'set_to_nth'
        },
        {
          label: 'Set parameter to its previous value(retain)',
          value: 'set_to_previous'
        }],
    }
  },

  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取
    // console.log("rowDataString:", rowDataString)
    if (rowId == "-1") {
      this.reversionForm = {
        inputText: '',
        inputGuid: '',
        reversionType: "",
        paramInfo: [],
        derivedParameterValue: NaN
      }
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        const rowData = result.data[0]
        if (rowData.calculation_reversion !== "{}") {
          this.reversionForm = parseJsonUntilObject(rowData.calculation_reversion);

          console.log("finally the reversionForm is:", this.reversionForm)
          this.$store.dispatch('derivedParameters/clearParameters');
          this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);
        }
      }
    }
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },
  methods: {
    addElsePage() {
      this.reversionForm.paramInfo.push({
        inputText: "",
        inputGuid: ""
      });
    },
    removeElsePage() {
      if (this.reversionForm.paramInfo.length >= 1) {
        this.reversionForm.paramInfo.pop()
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
          guid: item.type == 'derived' ? `b${item.global_guid}b` : item.guid,
        }));

        callback(suggestions);
      } catch (error) {
        console.error('Error fetching parameters:', error);
        callback([]);
      }
    },

    onReversionTypeChange(value) {
      this.reversionForm.reversionType = value;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);

    },

    handleSelect(item) {
      console.log("item is", item)
      this.reversionForm.inputText = item.name; // Set the display value
      this.reversionForm.inputGuid = item.guid; // Store the guid

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);
    },

    handleElseSelect(item, index) {
      console.log("item is", item)
      // 确保您使用的是传入的索引，而不是最后一项
      this.reversionForm.paramInfo[index].inputText = item.name;
      this.reversionForm.paramInfo[index].inputGuid = item.guid;

      // 清空参数和更新选择表单
      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateReversionForm', this.reversionForm);
    }
  }
};
</script>
