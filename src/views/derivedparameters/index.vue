<template>
  <div class="page-root">
    <div style="z-index: 0;margin-top: 2vh;">
      <Property v-if="$store.state.parameters.derivedParameterPageShow == 0" />
      <!-- 触发编辑组件 -->
      <calculation v-else="$store.state.parameters.derivedParameterPageShow == 1" />
      <!-- <el-col :span="14">
        <calculation />
      </el-col>
      <el-col :span="10">
        <Blocks />
      </el-col> -->
    </div>
    <div class="global-page-tail-right">
      <div class="tail-content-wrapper">
        <div class="tail-left-content">
          <DerivedParameterHeader />
        </div>
        <div class="tail-btn-group">
          <el-button class="global-btn-add"
                     icon="el-icon-circle-check"
                     @click="submitDerivedParameter">Save</el-button>
          <el-button class="global-btn-cancel"
                     icon="el-icon-circle-close"
                     @click="returnToDerivedParameters">Cancel</el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { getDerivedParameter, addDerivedParameter, updateDerivedParameter } from '@/api/parameterDerivedInfo.js';
import DerivedParameterHeader from './components/DerivedParameterHeader';
import Property from './components/Property';
import Blocks from './components/Blocks';
import Calculation from './components/Calculation';

export default {
  components: {
    Property,
    Blocks,
    Calculation,
    DerivedParameterHeader
  },
  data() {
    return {
      allParameterNames: [],
      voidCondition: {
        calculation_conditional: "",
        calculation_conditional_else: "",
        calculation_source_selection: "",
        calculation_source_selection_else: "",
        calculation_standard: ""
      }
    }
  },
  async created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }

    const rowId = this.$route.query.id;
    // 仅在爷爷组件请求一次接口，避免重复覆盖
    if (rowId === "-1") {
      const parameterForm = {
        parameter_name: 'Derived Parameter 1',
        calculation_rate: '1',
        calculation_frame_offset: 0,
        record_rate: 1,
        recording_data_group: 'Default_File_Recorded',
        encoding: '',
        min: '',
        max: '',
        display_values: false,
        steady_state_filter: false,
        value_scaling: false,
        translate_before: '',
        translate_after: '',
        calculation_standard_new: {},
        calculation_conditional_new: {},
        calculation_source_selection: {},
        calculation_reversion: {},
        calculation_rolling_average: {},
        calculation_valid_average: {}
      };
      this.$store.dispatch('derivedParameters/updateParameterForm', parameterForm);
    } else {
      try {
        const result = await getDerivedParameter({
          project_id: this.$store.getters.project_id,
          id: rowId
        });
        if (result && result.data[0]) {
          this.rowData = result.data[0];
          // 这里的updateParameterForm会被Vuex的mutation解析为对象
          this.$store.dispatch('derivedParameters/updateParameterForm', this.rowData);
        }
      } catch (error) {
        console.error('获取参数数据失败:', error);
      }
    }

    this.fetchAllParameterNames();
    console.log("$store.state.parameters.derivedParameterPageShow", this.$store.state.parameters.derivedParameterPageShow);
  },
  beforeRouteLeave(to, from, next) {
    console.log("clean!")
    this.$store.dispatch('derivedParameters/updateParameterForm', {});
    next(); // 继续路由跳转
  },

  methods: {
    returnToDerivedParameters() {
      this.$store.commit('parameters/derivedParameterPageShow', 0);
      this.$router.push({ path: '/parametersbus/derivedparameters' });
    },

    // 修复序列化逻辑：仅处理对象，判断是否为空对象
    isJsonObject(value) {
      // 空对象返回"{}"，非空对象序列化，其他类型返回原值
      if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
        // 判断是否为空对象
        return Object.keys(value).length === 0 ? '{}' : JSON.stringify(value);
      }
      // 字符串直接返回（兼容极端情况）
      if (typeof value === 'string') {
        return value;
      }
      return value;
    },

    fetchAllParameterNames() {
      getDerivedParameter({
        project_id: this.$store.getters.project_id
      }).then(res => {
        this.allParameterNames = res.data.map(item => item.parameter_name);
      }).catch(error => {
        console.error('Error fetching parameter names:', error);
        this.$message.error('Failed to fetch parameter names');
      });
    },

    validateFormData() {
      // 验证逻辑保持不变
      const requiredFields = [
        'parameter_name',
        'calculation_rate',
        'record_rate',
        'recording_data_group',
        'encoding'
      ];

      const emptyFields = requiredFields.filter(field => {
        return this.$store.getters.derivedParameters[field] === '';
      });

      if (emptyFields.length > 0) {
        return {
          isValid: false,
          message: `Required fields cannot be empty: ${emptyFields.map(field => {
            const fieldMap = {
              'parameter_name': 'Parameter Name',
              'calculation_rate': 'Calculation Rate',
              'record_rate': 'Record Rate',
              'recording_data_group': 'Recording Data Group',
              'encoding': 'Encoding'
            };
            return fieldMap[field] || field;
          }).join(', ')}`
        };
      }

      if (this.showType !== 'NU') {
        const { min, max } = this.$store.getters.derivedParameters;
        if (min === '' || max === '') {
          return {
            isValid: false,
            message: 'Min and Max values cannot be empty'
          };
        }
      }

      if (this.showType === 'DDDNU' && this.$store.getters.derivedParameters.display_values) {
        const { translate_before, translate_after } = this.$store.getters.derivedParameters;
        if (translate_before === '' || translate_after === '') {
          return {
            isValid: false,
            message: 'Please select and set value translation'
          };
        }
      }

      return { isValid: true };
    },

    async submitDerivedParameter() {
      try {
        const validationResult = this.validateFormData();
        if (!validationResult.isValid) {
          this.$message.error(validationResult.message);
          console.error('Save failed:', validationResult.message);
          return;
        }

        // 从Vuex获取数据（此时calculation_source_selection是对象）
        let tmp = { ...this.$store.getters.derivedParameters };
        tmp.project = this.$store.getters.project_id;

        console.log("保存前的原始数据:", tmp);

        // 统一序列化对象为字符串
        const calculationFields = [
          'calculation_standard_new',
          'calculation_conditional_new',
          'calculation_reversion',
          'calculation_source_selection',
          'calculation_rolling_average',
          'calculation_valid_average'
        ];
        calculationFields.forEach(field => {
          tmp[field] = this.isJsonObject(tmp[field]);
        });

        tmp.calculation_custom = '{}';
        tmp.display_values = String(tmp.display_values);
        tmp.steady_state_filter = String(tmp.steady_state_filter);
        tmp.value_scaling = String(tmp.value_scaling);

        console.log("保存前序列化后的数据:", tmp);

        this.$store.commit('parameters/derivedParameterPageShow', 0);

        const rowId = this.$route.query.id;
        if (rowId == "-1") {
          await addDerivedParameter(tmp);
        } else {
          tmp.id = rowId; // 确保更新时携带id
          await updateDerivedParameter(tmp);
        }

        this.$router.push({ path: '/parametersbus/derivedparameters' });
        this.$message.success('保存成功');
      } catch (error) {
        console.error("提交参数失败:", error);
        this.$message.error('保存失败，请重试');
      }
    }
  }
};
</script>
<style scoped>
p {
  font-size: 20px;
  font-weight: 500;
  float: left;
}

.el-row {
  margin-top: 10px;
}

.pageTail {
  display: flex;
  position: fixed;
  /* 使用 fixed 而不是 absolute */
  background-color: white;
  bottom: 0;
  /* 使框固定在底部 */
  padding: 1vh;
  /* 可以根据需要调节内边距 */
  width: 100%;
  /* 100% 宽度 */
  height: 7vh;
  /* 固定高度，可以根据需要调整 */
  z-index: 100;
  /* 确保在其他元素之上 */
  border-top: 1px solid #ddd;
  /* 上边框样式 */
  box-sizing: border-box;
  /* 确保 padding 和 border 包含在总高度内 */
}
</style>
