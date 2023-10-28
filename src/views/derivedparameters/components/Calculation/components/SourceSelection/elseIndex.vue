<!-- sourceSelection elsePage : 1.各个计数框中的数字不能相同,2.需要实现与result的联动 -->
<template>
  <el-row>
    <el-form ref="selectionElseForm" :rules="rules" :model="selectionElseForm" label-width="80px">
      <el-form-item prop="selectionNum">
        <el-input-number controls-position="right" v-model="selectionElseForm.selectionNum" size="mini"></el-input-number>
        <span>Then Use</span>
        <el-select
          style="width: 250px;"
          v-model="selectionElseForm.inputText"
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
      </el-form-item>
    </el-form>
  </el-row>
</template>

<script>
  export default{
    computed:{
      numChange:function(){
        return this.selectionElseForm["selectionNum"]
      },
      inputChange:function(){
        return this.selectionElseForm["inputText"]
      },
    },
    watch:{
      numChange:function(newVal,oldVal){
        this.$bus.$emit("sourceNum")
      },
      inputChange:function(newVal,oldVal){
        this.$bus.$emit("resultShow")
        console.log("haha")
      },
    },
    data() {
      let repeatCheck = (rule, value, callback) => {
        let tmpArray = this.$store.state.parameters.sourceNum
        let tmpTrigger = 0
        for(let i=0; i<tmpArray.length; i++)
          if(value == tmpArray[i])
            tmpTrigger ++
        if(tmpTrigger >= 2)
          callback(new Error("Selection values must be unique"));
        else
          callback();
      };

      return{
        rules: {
          selectionNum: [
            // {required: true, message: '请添加参数', trigger: 'click' },
            {required: true, validator: repeatCheck, trigger: 'change'}
          ]
        },
        selectionElseForm:{
          selectionNum:0,
          inputText:''
        },
        options:[],
        ifInputIndex:-1,
        thenInputIndex:-1,
      }
    },
    methods:{
      resultShow(){
        this.$bus.$emit("resultShow")
        console.log("74")
      },
      numRepeatCheck(){
        this.$refs["selectionElseForm"].validateField("selectionNum")
      },
      remoteMethod(query) {
        if (query !== '') {
          setTimeout(() => {
            this.options = this.$store.state.parameters.parameterOnlyName.filter(item => {
              return item.label.toLowerCase()
                .indexOf(query.toLowerCase()) > -1;
            });
          }, 200);
        } else {
          this.options = [];
        }
      },

    }
  }
</script>

<style>
</style>
