<template>
  <el-form ref="conditionalElseForm" :rules="rules" :model="conditionalElseForm" label-width="60px">
    <el-form-item prop="inputText" label="IF">
      <el-input @click.native="ifInput" @blur="standardBlur" style="width: 500px;" type="textarea" resize="none" :rows="3"  v-model="conditionalElseForm.inputText">
      </el-input>
    </el-form-item>
    <el-form-item prop="thenInputText" label="THEN">
      <el-input @click.native="thenInput" @blur="standardBlur" style="width: 500px;" type="textarea" resize="none" :rows="3"  v-model="conditionalElseForm.thenInputText">
      </el-input>
    </el-form-item>
    <el-form-item prop="validity" label="Validity:">
      <el-select v-model="conditionalElseForm.validity" placeholder="请选择">
         <el-option
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value">
        </el-option>
      </el-select>
    </el-form-item>
  </el-form>
</template>

<script>
  import {checkCompute, checkBracket} from "@/utils/validator.js"
  export default{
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
      return{
        conditionalElseForm:{
          inputText:"",
          parameterSelect:[],
          derivedParameterValue:NaN,
          thenInputText:""
        },
        options:[
          {
            value:"Automatic",
            label:"Automatic"
          },
          {
            value:"Invalid",
            label:"Invalid"
          },
          {
            value:"Valid",
            label:"Valid"
          }],
        judgeChange:false,
        parameterCheck:[],
        rules: {
          inputText: [
            {required: true, validator: checkBracketRule, trigger: 'change' },
            {required: true, validator: checkComputeRule, trigger: 'change' }
          ],
          thenInputText: [
            {required: true, validator: checkBracketRule, trigger: 'change' },
            {required: true, validator: checkComputeRule, trigger: 'change' }
          ],
        },
        ifInputIndex:-1,
        thenInputIndex:-1,
      }
    },
    methods:{
      ifInput(){
        this.$store.commit("parameters/calculationIndex", this.ifInputIndex)
      },
      thenInput(){
        this.$store.commit("parameters/calculationIndex", this.thenInputIndex)
      },
      standardBlur(e){
        this.$store.commit("parameters/calculationBlur", e.srcElement)
      },
    }
  }
</script>

<style>
</style>
