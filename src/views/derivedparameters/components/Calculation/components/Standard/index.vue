<template>
  <el-form ref="standardForm"
           :rules="rules"
           :model="standardForm"
           label-width="80px">
    <el-form-item prop="condition"
                  label="Text:">
      <el-input v-model="standardForm.condition"
                type="textarea"
                resize="none"
                :rows="10"
                @blur="standardBlur" />
    </el-form-item>
    <el-form-item prop="validity"
                  label="Validity:">
      <el-select v-model="standardForm.validity"
                 @change="onStandardChange"
                 placeholder="Please select">
        <el-option v-for="item in options"
                   :key="item.value"
                   :label="item.label"
                   :value="item.value" />
      </el-select>
    </el-form-item>
  </el-form>
</template>
<script>
import { checkCompute, checkBracket, checkNoChinese } from '@/utils/validator.js'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';
import { parseJsonUntilObject } from '@/utils/json-parser.js'
export default {
  data() {
    const checkComputeRule = (rule, value, callback) => {
      const errorMessage = checkCompute(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    }
    const checkBracketRule = (rule, value, callback) => {
      const errorMessage = checkBracket(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    }
    const checkNoChineseRule = (rule, value, callback) => {
      const errorMessage = checkNoChinese(value);
      if (errorMessage) {
        callback(new Error(errorMessage));
      } else {
        callback();
      }
    }
    return {
      standardForm: {
        validity: 'Automatic',
        condition: '',
        parameterSelect: [],
        derivedParameterValue: NaN
      },
      judgeChange: false,
      parameterCheck: [],
      rules: {
        condition: [
          { required: true, validator: checkComputeRule, trigger: 'change' },
          { required: true, validator: checkBracketRule, trigger: 'change' },
          { required: true, validator: checkNoChineseRule, trigger: 'change' }
        ]
      },
      options: [
        {
          value: 'Automatic',
          label: 'Automatic'
        },
        {
          value: 'Invalid',
          label: 'Invalid'
        },
        {
          value: 'Valid',
          label: 'Valid'
        }
      ],
    }
  },
  computed: {
    trigger: function () {
      return this.standardForm['condition']
    }
  },
  watch: {
    trigger: function (newVal, oldVal) {
      this.submitForm('standardForm')
    },
    // 监控 standardForm 的 validity
    'standardForm.validity': function (newValidity, oldValidity) {
      this.submitForm('standardForm');
    }
  },
  mounted() {
    this.$bus.$on('standard', (data) => {
      // this.standardForm['parameterSelect'].push(data)
      const index = this.$store.state.parameters.calculationBlur.selectionStart
      // 去掉开头和结尾的引号
      const condition = this.standardForm['condition'].replace(/^['"]|['"]$/g, '');
      // 更新 standardForm 的 condition 字段
      this.standardForm['condition'] = condition.slice(0, index) + data + condition.slice(index);
    })
  },

  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取

    if (rowId == "-1") {
      this.standardForm = {
        validity: 'Automatic',
        condition: '',
        parameterSelect: [],
        derivedParameterValue: NaN
      }
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      console.log("0.rowData11111:", result)
      if (result) {
        const rowData = result.data[0]
        console.log("1.rowData111111:", rowData)
        if (rowData.calculation_standard !== "{}") {

          this.standardForm = parseJsonUntilObject(rowData.calculation_standard);
          console.log("finally the standardForm is:", this.standardForm)
          this.$store.dispatch('derivedParameters/clearParameters');
          this.$store.dispatch('derivedParameters/updateStandardForm', this.standardForm);
        }
      }
    }
  },

  methods: {
    standardBlur(e) {
      this.$store.commit('parameters/calculationBlur', e.srcElement)
    },
    submitForm(formName) {
      console.log("is changed", this.standardForm.condition)
      this.$store.dispatch('derivedParameters/clearParameters');
      // this.$store.dispatch('derivedParameters/updateStandardForm', standardForStore);
      this.$store.dispatch('derivedParameters/updateStandardForm', this.standardForm);

      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.parameterCheck = []
          // const tmpSet = new Set(this.standardForm['parameterSelect'])
          // this.standardForm['parameterSelect'] = Array.from(tmpSet)
          // for (const p of this.standardForm['parameterSelect']) {
          //   if (this.standardForm['condition'].indexOf(p) !== -1) {
          //     this.parameterCheck.push({
          //       parameter: p,
          //       value: '0'
          //     })
          //   }
          // }
          this.parameterCheck.sort((a, b) => b['parameter'].length - a['parameter'].length)
          this.$store.commit('parameters/parameterWithValue', this.parameterCheck)
          //this.computeStandard()
        } else {
          this.$store.commit('parameters/parameterWithValue', [])
          this.standardForm['derivedParameterValue'] = 'NULL'
        }

        let standardForStore = { condition: JSON.stringify(this.standardForm['condition']), validity: this.standardForm['validity'] }

        this.$store.dispatch('derivedParameters/clearParameters');
        // this.$store.dispatch('derivedParameters/updateStandardForm', standardForStore);
        this.$store.dispatch('derivedParameters/updateStandardForm', this.standardForm);

      })
    },
    onStandardChange(value) {
      this.standardForm.validity = value;

      this.$store.dispatch('derivedParameters/clearParameters');
      this.$store.dispatch('derivedParameters/updateStandardForm', this.standardForm);

    },
    // computeStandard() {
    // console.log("this.standardForm!!!!!!!", this.standardForm)
    // let inputStandard = this.standardForm['condition']
    // for (const p of this.$store.state.parameters.parameterWithValue) {
    //   inputStandard = inputStandard.replaceAll(p['parameter'], p['value'])
    // }
    // this.standardForm['derivedParameterValue'] = eval(inputStandard)
    // this.$store.commit('parameters/derivedParameterValue', this.standardForm['derivedParameterValue'])
    // console.log("is?")
    //  },
    isNumber(val) {
      const regPos = /^\d+(\.\d+)?$/
      const regNeg = /^(-(([0-9]+\.[0-9]*[1-9][0-9]*)|([0-9]*[1-9][0-9]*\.[0-9]+)|([0-9]*[1-9][0-9]*)))$/
      if (regPos.test(val) || regNeg.test(val)) {
        return true
      } else {
        return false
      }
    },
    sumResutl(arr) {
      // 如果数组元素中有乘除加减运算符
      const i1 = arr.indexOf('*')
      const i2 = arr.indexOf('/')
      const i3 = arr.indexOf('-')
      const i4 = arr.indexOf('+')
      if (i1 !== -1) {
        // 拿到乘号运算符前面数字的索引
        const index = i1 - 1
        // 计算出结果
        const result = arr[index] * arr[i1 + 1]
        // 修改数组元素
        arr.splice(index, 3, result)
        // 如果剩下的元素不只一位,则继续调用函数自身
        if (arr.length > 1) this.sumResutl(arr)
      } else if (i2 !== -1) {
        // 拿到乘号运算符前面数字的索引
        const index = i2 - 1
        // 计算出结果
        const result = arr[index] / arr[i2 + 1]
        // 修改数组元素
        arr.splice(index, 3, result)
        // 如果剩下的元素不只一位,则继续调用函数自身
        if (arr.length > 1) this.sumResutl(arr)
      } else if (i3 !== -1) {
        // 拿到乘号运算符前面数字的索引
        const index = i3 - 1
        // 计算出结果
        const result = arr[index] - arr[i3 + 1]
        // 修改数组元素
        arr.splice(index, 3, result)
        // 如果剩下的元素不只一位,则继续调用函数自身
        if (arr.length > 1) this.sumResutl(arr)
      } else if (i4 !== -1) {
        // 拿到乘号运算符前面数字的索引
        const index = i4 - 1
        // 计算出结果
        const result = arr[index] + arr[i4 + 1]
        // 修改数组元素
        arr.splice(index, 3, result)
        // 如果剩下的元素不只一位,则继续调用函数自身
        if (arr.length > 1) this.sumResutl(arr)
      }
    }
  }
}
</script>
<style></style>
