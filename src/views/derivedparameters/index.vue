<template>
  <div>
    <el-row style="z-index: 0;">
      <el-col :span="2">
        <el-row>
          <DerivedParameterHeader />
        </el-row>
      </el-col>
      <el-col :span="22">
        <!-- 属性命名组件 -->
        <el-row v-show="$store.state.parameters.derivedParameterPageShow == 0">
          <Property />
        </el-row>
        <!-- 触发编辑组件 -->
        <el-row v-show="$store.state.parameters.derivedParameterPageShow == 1">
          <el-col :span="14">
            <calculation />
          </el-col>
          <el-col :span="10">
            <Blocks />
            <!-- <el-row>
              <el-col :span="24">
                 <ResultTest />
              </el-col>
            </el-row> -->
          </el-col>
        </el-row>
      </el-col>
    </el-row>
    <el-row class="pageTail">
      <div style="margin-left: 2vh;">
        <el-button size="mini"
                   type="primary"
                   plain
                   @click="submitDerivedParameter">Save</el-button>
        <el-button size="mini"
                   type="primary"
                   plain
                   @click="returnToDerivedParameters">Cancel</el-button>
      </div>
    </el-row>
  </div>
</template>
<script>
import { getDerivedParameter, addDerivedParameter, updateDerivedParameter } from '@/api/parameterDerivedInfo.js';
import DerivedParameterHeader from './components/DerivedParameterHeader';
import Property from './components/Property';
import Blocks from './components/Blocks';
import Calculation from './components/Calculation';
import ResultTest from './components/ResultTest';

export default {
  components: {
    Property,
    Blocks,
    Calculation,
    ResultTest,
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

    const rowId = this.$route.query.id; // 从查询参数获取
    console.log("rowId is fuck:", rowId)
    if (rowId == "-1") {

      let parameterForm = {
        parameter_name: 'Derived Parameter 1',
        calculation_rate: '1',
        calculation_frame_offset: 0,
        record_rate: 1,
        recording_data_group: 'Default_File_Recorded',
        encoding: '',
        min: '',
        max: '',
        display_values: false,
        number_of_bits: '',
        units: '',
        steady_state_filter: false,
        value_scaling: false,
        translate_before: '',
        translate_after: '',

        calculation_standard: {},
        calculation_conditional: {},
        calculation_source_selection: {},

        calculation_reversion: {},
        calculation_rolling_average: {},
        calculation_valid_average: {}
      }
      this.$store.dispatch('derivedParameters/updateParameterForm', parameterForm);
      console.log("this is a new param", parameterForm)


    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      // const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result) {
        this.rowData = result.data[0]
        this.$store.dispatch('derivedParameters/updateParameterForm', this.rowData);
      }
    }

    this.fetchAllParameterNames();

    const storedProjectId = localStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },

  beforeRouteLeave(to, from, next) {
    console.log("clean!")
    this.$store.dispatch('derivedParameters/updateParameterForm', {});
    next(); // 继续路由跳转
  },
  methods: {
    returnToDerivedParameters() {
      this.$store.commit('parameters/derivedParameterPageShow', 0)
      this.$router.push({ path: '/parametersbus/derivedparameters' });
    },

    async handleClone(scope) {
      this.$confirm('Confirm to clone the project?', 'Warning', {
        confirmButtonText: 'Confirm',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }).then(async () => {
        await addProject(scope.row)
        this.projectsList.push(scope.row)

        this.getProjects({
          page: this.currentPage,
          limit: this.pageSize
        })

        this.$message({
          type: 'success',
          message: 'Clone successd!'
        })
      }).catch(err => { console.error(err) })
    },

    isJsonObject(value) {
      // 判断对象是否为有效的 JSON 对象且不为 null

      if (typeof value === 'string') {
        // 如果已经是字符串，直接返回
        return value;
      }

      // 判断是否为对象
      if (typeof value === 'object' && !Array.isArray(value) && value !== null) {
        return JSON.stringify(value);
      }

      // 对于其他情况，直接返回原值
      return value;
    },

    // 获取所有参数名称的方法
    fetchAllParameterNames() {
      getDerivedParameter({
        project_id: this.$store.getters.project_id
      }).then(res => {
        // 提取所有参数名称并存储
        this.allParameterNames = res.data.map(item => item.parameter_name);
      }).catch(error => {
        console.error('Error fetching parameter names:', error);
        this.$message.error('Failed to fetch parameter names');
      });
    },

    // 验证函数（修改为同步版本）
    validateFormData() {
      const invalidChars = ['%', '\\', '/', ':', '*', '?', '"', '<', '>', '|'];
      // 现有验证逻辑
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

      // Validate min and max values (when applicable)
      if (this.showType !== 'NU') {
        const { min, max } = this.$store.getters.derivedParameters;
        if (min === '' || max === '') {
          return {
            isValid: false,
            message: 'Min and Max values cannot be empty'
          };
        }
      }

      // Validate display value translation fields
      if (this.showType === 'DDDNU' && this.$store.getters.derivedParameters.display_values) {
        const { translate_before, translate_after } = this.$store.getters.derivedParameters;
        if (translate_before === '' || translate_after === '') {
          return {
            isValid: false,
            message: 'Please select and set value translation'
          };
        }
      }


      // // 新增：验证参数名称唯一性（同步检查）
      // const newParameterName = this.$store.getters.derivedParameters.parameter_name;
      // // 检查参数名称是否已存在
      // if (this.$store.getters.derivedParameters.id == -1 && this.allParameterNames.includes(newParameterName)) {
      //   return {
      //     isValid: false,
      //     message: 'Parameter Name already exists. Please choose a different name.'
      //   };
      // }

      // // 检查是否包含任何不允许的字符
      // const hasInvalidChar = invalidChars.some(char => newParameterName.includes(char));

      // if (hasInvalidChar) {
      //   return {
      //     isValid: false,
      //     message: 'Name cannot contain special characters: % \\ / : * ? " < > |'
      //   }
      // }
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

        let tmp = this.$store.getters.derivedParameters;

        tmp['project'] = this.$store.getters.project_id

        tmp['calculation_standard'] = tmp['calculation_standard'] !== '{}' ? this.isJsonObject(tmp['calculation_standard']) : '{}';
        tmp['calculation_conditional'] = tmp['calculation_conditional'] !== '{}' ? this.isJsonObject(tmp['calculation_conditional']) : '{}';
        tmp['calculation_reversion'] = tmp['calculation_reversion'] !== '{}' ? this.isJsonObject(tmp['calculation_reversion']) : '{}';
        tmp['calculation_source_selection'] = tmp['calculation_source_selection'] !== '{}' ? this.isJsonObject(tmp['calculation_source_selection']) : '{}';
        tmp['calculation_rolling_average'] = tmp['calculation_rolling_average'] !== '{}' ? this.isJsonObject(tmp['calculation_rolling_average']) : '{}';
        tmp['calculation_valid_average'] = tmp['calculation_valid_average'] !== '{}' ? this.isJsonObject(tmp['calculation_valid_average']) : '{}';

        tmp['calculation_custom'] = '{}';
        // tmp['format_type_key'] = '200001';
        tmp['display_values'] = String(tmp['display_values']);
        tmp['steady_state_filter'] = String(tmp['steady_state_filter']);
        tmp['value_scaling'] = String(tmp['value_scaling']);

        // console.log("After the tmp is:", tmp)

        this.$store.commit('parameters/derivedParameterPageShow', 0)


        const rowId = this.$route.query.id;
        if (rowId == "-1") {
          addDerivedParameter(tmp).then((result) => {
            this.$router.push({ path: '/parametersbus/derivedparameters' });
          })
        } else {
          this.voidCondition.id = rowId
          updateDerivedParameter(tmp).then((result) => {
            this.$router.push({ path: '/parametersbus/derivedparameters' });
          })
        }
      }
      catch (error) {
        console.error("Error while submitting parameters111:", error);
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
