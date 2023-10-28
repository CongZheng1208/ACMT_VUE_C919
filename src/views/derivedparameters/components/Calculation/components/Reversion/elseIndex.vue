<template>
  <el-form ref="reversionElseForm" :rules="rules" :model="reversionElseForm" label-width="80px">
    <el-form-item prop="inputText" label="ELSE IF">
      <el-select
        style="width: 450px;"
        v-model="reversionElseForm.parameterSelect"
        filterable
        remote
        size="mini"
        reserve-keyword
        placeholder="search"
        :remote-method="remoteMethod">
        <el-option
          v-for="item in options.slice(0,50)"
          :key="item.value"
          :label="item.label"
          :value="item.value">
        </el-option>
      </el-select>
      <span> is valid</span>
    </el-form-item>
    <el-form-item label="THEN">
      <span> Assign its value to New Derived Parameter </span>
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
        reversionElseForm:{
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
      remoteMethod(query) {
        if (query !== '') {
          setTimeout(() => {
            this.options = this.$store.state.parameterOnlyName.filter(item => {
              return item.label.toLowerCase()
                .indexOf(query.toLowerCase()) > -1;
            });
          }, 200);
        } else {
          this.options = [];
        }
      },
      ifInput(){
        this.$store.commit("calculationIndex", this.ifInputIndex)
      },
      thenInput(){
        this.$store.commit("calculationIndex", this.thenInputIndex)
      },
      standardBlur(e){
        this.$store.commit("calculationBlur", e.srcElement)
      },
    }
  }
</script>

<style>
</style>
