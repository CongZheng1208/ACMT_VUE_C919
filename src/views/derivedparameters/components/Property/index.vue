<template>
  <el-row style="margin-top: 40px">
    <el-col :push="5"
            :span="12">
      <div style="height: 70vh; overflow: auto">
        <el-form ref="ruleForm"
                 :model="parameterForm"
                 size="mini"
                 label-width="200px"
                 :rules="formRules">
          <el-form-item label="Name"
                        prop="parameter_name">
            <el-input v-model="parameterForm.parameter_name"
                      style="width: 300px" />
          </el-form-item>
          <el-form-item label="Calculation Rate"
                        prop="calculation_rate">
            <el-select v-model="parameterForm.calculation_rate">
              <el-option v-for="item in optionsRate.slice(1, 5)"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="Calculation Frame Offset"
                        prop="calculation_frame_offset">
            <el-input-number v-model="parameterForm.calculation_frame_offset"
                             controls-position="right" />
          </el-form-item>
          <el-form-item label="Record Rate"
                        prop="record_rate">
            <el-select v-model="parameterForm.record_rate">
              <el-option v-for="item in optionsRate.slice(0, 5)"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="Recording Data Group"
                        prop="recording_data_group">
            <el-select v-model="parameterForm.recording_data_group">
              <el-option v-for="item in optionsRate.slice(6, 8)"
                         :key="item.value"
                         :label="item.label"
                         :value="item.label" />
            </el-select>
          </el-form-item>
          <el-form-item label="parameterEncoding"
                        prop="encoding">
            <el-select v-model="parameterForm.encoding"
                       @change="pageShowChange()">
              <el-option v-for="item in optionsRate1"
                         :key="item.value"
                         :label="item.label"
                         :value="item.label" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="showType != 'NU'"
                        label="Min"
                        prop="min">
            <el-input-number v-model="parameterForm.min"
                             style="width: 300px"
                             @change="handleDisplayChange" />
          </el-form-item>
          <el-form-item v-if="showType != 'NU'"
                        label="Max"
                        prop="max">
            <el-input-number v-model="parameterForm.max"
                             style="width: 300px"
                             @change="handleDisplayChange" />
          </el-form-item>
          <div v-if="showType == 'DDDNU'">
            <el-form-item label="displayValues"
                          prop="display_values">
              <el-checkbox v-model="parameterForm.display_values">Translate parameter values for display</el-checkbox>
            </el-form-item>
            <div v-if="parameterForm.display_values == true">
              <el-form-item label="translateBefore"
                            prop="translate_before">
                <el-select v-model="parameterForm.translate_before"
                           @change="translateShow">
                  <el-option v-for="item in optionsDisplay"
                             :key="item.value"
                             :label="item.label"
                             :value="item.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="translateAfter"
                            prop="translate_after">
                <el-input v-model="parameterForm.translate_after"
                          style="width: 300px" />
                <el-button @click="translateAfterChange">change</el-button>
              </el-form-item>
            </div>
          </div>
          <el-form-item label="numberofBits"
                        prop="number_of_bits">
            <el-input-number v-model="parameterForm.number_of_bits"
                             controls-position="right" />
          </el-form-item>
          <el-form-item label="Units"
                        prop="Units">
            <el-input v-model="parameterForm.units"
                      style="width: 300px" />
          </el-form-item>
          <el-form-item label="steadyStateFilter"
                        prop="steady_state_filter">
            <el-checkbox v-model="parameterForm.steady_state_filter" />
          </el-form-item>
          <el-form-item label="valueScaling"
                        prop="value_scaling">
            <el-checkbox v-model="parameterForm.value_scaling" />
          </el-form-item>
        </el-form>
      </div>
    </el-col>
  </el-row>
</template>
<script>
import { optionsArray } from './property.js'
import { checkSpecialChars } from '@/utils/validator.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
export default {
  props: {
    content: {
      type: Object,
      default: () => ({}) // 使用一个工厂函数
    }
  },
  data() {
    const checkSpecialCharsRule = (rule, value, callback) => {
      const errorMessage = checkSpecialChars(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    }
    return {

      parameterForm: {
        // 所有的属性名
        parameter_name: '',
        calculation_rate: '',
        calculation_frame_offset: '',
        record_rate: '',
        recording_data_group: '',
        encoding: '',
        min: '',
        max: '',
        display_values: '',
        number_of_bits: '',
        units: '',
        steady_state_filter: '',
        value_scaling: '',
        translate_before: '',
        translate_after: ''
      },
      // 控制页面显示的参数
      showType: 'DDDNU',
      optionsRate: [
        {
          value: 'Do Not Record',
          label: 'Do Not Record'
        },
        {
          value: '1',
          label: '1Hz'
        },
        {
          value: '2',
          label: '2Hz'
        },
        {
          value: '4',
          label: '4Hz'
        },
        {
          value: '8',
          label: '8Hz'
        },
        {
          value: '16',
          label: '16Hz'
        },
        {
          value: 'Default_File_Recorded',
          label: 'Default_File_Recorded'
        },
        {
          value: 'Non_Recorded_Internal_Parameters',
          label: 'Non_Recorded_Internal_Parameters'
        }
      ],
      formRules: {
        // parameter_name: [
        //   { required: true, message: 'Name cannot be empty', trigger: ['blur', 'change'] },
        //   { validator: checkSpecialCharsRule, trigger: ['blur', 'change'] }
        // ],

        calculation_rate: [{ required: true, message: 'Calculation Rate cannot be empty', trigger: 'change' }],
        calculation_frame_offset: [{ required: true, message: 'Calculation Frame Offset cannot be empty', trigger: 'blur' }],
        record_rate: [{ required: true, message: 'Record Rate cannot be empty', trigger: 'change' }],
        recording_data_group: [{ required: true, message: 'Recording Data Group cannot be empty', trigger: 'change' }],
        encoding: [{ required: true, message: 'parameterEncoding cannot be empty', trigger: 'change' }],
        min: [
          { required: true, message: 'Min cannot be empty', trigger: 'blur' },
          {
            validator: (rule, value, callback) => { // 数值类型额外验证（可选）
              if (value && isNaN(Number(value))) {
                callback(new Error('Please enter a valid number'));
              } else {
                callback();
              }
            }, trigger: 'blur'
          }
        ],
        max: [
          { required: true, message: 'Max cannot be empty', trigger: 'blur' },
          {
            validator: (rule, value, callback) => { // 数值类型额外验证（可选）
              if (value && isNaN(Number(value))) {
                callback(new Error('Please enter a valid number'));
              } else {
                callback();
              }
            }, trigger: 'blur'
          }
        ],
        number_of_bits: [
          { required: true, message: 'numberofBits cannot be empty', trigger: 'blur' },
          { type: 'number', message: 'Please enter a valid number', trigger: 'blur' } // 数字输入框验证
        ],
        units: [{ required: true, message: 'Units cannot be empty', trigger: 'blur' }],
        // 以下为 checkbox 字段（非空验证需根据业务需求决定是否强制勾选）
        // display_values: [{ required: true, message: 'Please select displayValues', trigger: 'change' }], // 如需强制勾选
        // steady_state_filter: [{ required: true, message: 'Please select steadyStateFilter', trigger: 'change' }],
        // value_scaling: [{ required: true, message: 'Please select valueScaling', trigger: 'change' }]
      },
      optionsRate1: optionsArray,
      optionsDisplay: [
        {
          value: 0,
          label: '0',
          displayValue: ''
        }
      ]
    }
  },

  async created() {

    const rowId = this.$route.query.id; // 从查询参数获取
    console.log("rowDataString in property:", rowId)
    if (rowId == "-1") {
      this.parameterForm = {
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

        // calculation_standard: {},
        // calculation_conditional: {},
        // calculation_source_selection: {},

        // calculation_reversion: {},
        // calculation_rolling_average: {},
        // calculation_valid_average: {}
      }
      console.log("this.parameterForm!!>>>>>>", this.parameterForm)
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      this.parameterForm = {
        parameter_name: result.data[0]['parameter_name'],
        calculation_rate: result.data[0]['calculation_rate'],
        calculation_frame_offset: result.data[0]['calculation_frame_offset'],
        record_rate: result.data[0]['record_rate'] || 1,
        recording_data_group: result.data[0]['recording_data_group'] || 'Default_File_Recorded',
        encoding: result.data[0]['encoding'],
        min: result.data[0]['min'],
        max: result.data[0]['max'],
        display_values: (result.data[0]['display_values'] === 'true') ? true : false,
        number_of_bits: result.data[0]['number_of_bits'],
        units: result.data[0]['units'],
        steady_state_filter: (result.data[0]['steady_state_filter'] === 'true') ? true : false,
        value_scaling: (result.data[0]['value_scaling'] === 'true') ? true : false,
        translate_before: result.data[0]['translate_before'],
        translate_after: result.data[0]['translate_after']
      };
    }
  },

  watch: {
    parameterForm: {
      handler(newValue) {
        this.$store.dispatch('derivedParameters/updateParameterForm', newValue);
      },
      deep: true,
      immediate: true
    },
  },

  methods: {
    /**
     * @author:flylongwang
     * @description:不同的parameterEncoding方式前端显示不同
     */
    pageShowChange() {
      for (const each of this.optionsRate1) {
        if (this.parameterForm.encoding === each['value']) {
          console.log(each['type'])
          this.showType = each['type']
          return
        }
      }
    },
    /**
     * @author:flylongwang
     * @description:当最大最小值改变时
     */
    handleDisplayChange() {
      this.optionsDisplay = []
      this.parameterForm.translate_before = ''
      if (
        this.parameterForm.max >= this.parameterForm.min &&
        this.parameterForm.display_values === true
      ) {
        const tmpObj = {
          value: 0,
          label: '',
          displayValue: ''
        }
        for (
          let i = this.parameterForm.min;
          i <= this.parameterForm.max;
          i++
        ) {
          tmpObj.value = i
          tmpObj.label = '' + i
          this.optionsDisplay.push(JSON.parse(JSON.stringify(tmpObj)))
        }
      }
    },
    /**
     * @author:flylongwang
     * @description:根据下拉框显示对应的值
     */
    translateShow(value) {
      this.parameterForm.translate_after = ''
      for (const each of this.optionsDisplay) {
        if (value === each.value) {
          this.parameterForm.translate_after = each.displayValue
        }
      }
    },
    /**
     * @author:flylongwang
     * @description:修改下拉框对应的显示值
     */
    translateAfterChange() {
      for (const each of this.optionsDisplay) {
        if (this.parameterForm.translate_before === each.value) {
          each.displayValue = this.parameterForm.translate_after
        }
      }
      console.log(this.optionsDisplay)
    }
  }
}
</script>
<style></style>
