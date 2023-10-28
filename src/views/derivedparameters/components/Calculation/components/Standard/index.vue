<template>
  <el-form ref="standardForm" :rules="rules" :model="standardForm" label-width="0px">
    <el-form-item prop="inputText">
      <el-input @blur="standardBlur" style="" type="textarea" resize="none" :rows="5"  v-model="standardForm.inputText"></el-input>
    </el-form-item>
    <!-- <el-form-item prop="derivedParameterValue" label="derivedParameterValue:">
      <span>{{standardForm["derivedParameterValue"]}}</span>
    </el-form-item> -->
  </el-form>
</template>
<script>
  import {checkCompute, checkBracket} from "@/utils/validator.js"
  export default{
    computed:{
      trigger:function(){
        return this.standardForm["inputText"]
      }
    },
    watch:{
      trigger:function(newVal,oldVal){
        this.submitForm("standardForm")
      }
    },
    data() {
      let checkComputeRule = (rule,value,callback) => {
        if (checkCompute(value))
          callback();
        else
          callback(new Error("illegal_compute"));
      };

      let checkBracketRule = (rule,value,callback) => {
        if (checkBracket(value))
          callback();
        else
          callback(new Error("illegal_bracket"));
      };
      return {
        standardForm:{
          inputText:"",
          parameterSelect:[],
          derivedParameterValue:NaN
        },
        judgeChange:false,
        parameterCheck:[],
        rules: {
          inputText: [
            {required: true, validator: checkComputeRule, trigger: 'change' },
            {required: true, validator: checkBracketRule, trigger: 'change' }
          ],
        }
      }
    },
    methods:{
      standardBlur(e){
        this.$store.commit("parameters/calculationBlur", e.srcElement)
      },
      submitForm(formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            this.parameterCheck=[]
            let tmpSet=new Set(this.standardForm["parameterSelect"])
            this.standardForm["parameterSelect"]=Array.from(tmpSet)
            for(let p of this.standardForm["parameterSelect"])
            {
              if(this.standardForm["inputText"].indexOf(p)!=-1)
              {
                this.parameterCheck.push({
                  parameter:p,
                  value:"0"
                })
              }
            }
            this.parameterCheck.sort((a,b) => b["parameter"].length - a["parameter"].length)
            this.$store.commit("parameters/parameterWithValue", this.parameterCheck)
            this.computeStandard()
          } else {
            this.$store.commit("parameters/parameterWithValue", [])
            this.standardForm["derivedParameterValue"] = "NULL"
          }
        });
      },
      computeStandard(){
        let inputStandard = this.standardForm["inputText"]
        for(let p of this.$store.state.parameters.parameterWithValue)
          inputStandard = inputStandard.replaceAll(p["parameter"], p["value"])
        this.standardForm["derivedParameterValue"] = eval(inputStandard)
        this.$store.commit("parameters/derivedParameterValue", this.standardForm["derivedParameterValue"])
      },
      isNumber(val){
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
    },
    mounted() {
      this.$bus.$on("standard",(data)=>{
        this.standardForm["parameterSelect"].push(data)
        let index = this.$store.state.parameters.calculationBlur.selectionStart
        this.standardForm["inputText"] = this.standardForm["inputText"].slice(0,index) + data + this.standardForm["inputText"].slice(index)
      })
      this.$bus.$on("derivedParameter",(data)=>{
        this.computeStandard()
      })
    }
  }
</script>

<style>
</style>
