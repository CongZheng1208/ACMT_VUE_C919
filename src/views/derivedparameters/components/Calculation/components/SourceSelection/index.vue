<!-- 此模块todo：1.完成增加按钮的逻辑，2.可以实现测试逻辑，3.减少组件化 -->
<template>
  <el-form ref="selectionForm" :rules="rules" :model="selectionForm" label-width="80px">
    <el-form-item prop="inputText" label="IF">
      <el-select
        style="width: 450px;"
        v-model="selectionForm.inputText"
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
      <span> = </span>
    </el-form-item>
    <ElsePage
      v-for="(item,index) in elseInfo"
      :key="index"
      ref="index_else">
    </ElsePage>
    <el-form-item>
      <el-row>
        <el-col :span="12">
          <el-button type="info" size="mini" icon="el-icon-circle-plus" @click="addElsePage">ELSE IF</el-button>
        </el-col>
        <el-col :span="12">
          <el-button type="info" size="mini" icon="el-icon-remove" @click="removeElsePage">ELSE IF</el-button>
        </el-col>
      </el-row>
    </el-form-item>
  </el-form>
</template>

<script>
  import ElsePage from '../SourceSelection/elseIndex.vue'
  export default{
    computed:{
      inputChange:function(){
        return this.selectionForm["inputText"]
      },
    },
    watch:{
      inputChange:function(newVal,oldVal){
        this.$bus.$emit("resultShow")
        console.log("haha")
      },
    },
    components:{
      ElsePage
    },
    data(){
      let repeatCheck = (rule, value, callback) => {
        let tmpArray = []
        for(let i=0; i<this.elseInfo.length; i++)
          tmpArray.push(this.$refs.index_else[i].selectionElseForm.selectionNum)
        if(Array.from(new Set(tmpArray)).length < tmpArray.length)
          callback(new Error("Selection values must be unique"));
        else
          callback();
      };

      return{
        rules: {
          inputText: [{required: true, trigger: 'change'}]
        },
        selectionForm:{
          inputText:"",
          parameterSelect:[],
          derivedParameterValue:NaN
        },

        elseInfo:[{}],
        elseIndex:-1,
        options:[],
      }
    },
    methods:{
      /**
       * @description: 实现在result表中显示衍生参数的计算结果
       * @param {index} 当前行索引值
       * @return void
       */
      resultShow(){
        let tmpArray = []
        if(this.selectionForm.inputText)
        {
          let tmpTrigger = 0
          for(let j=0; j<tmpArray.length; j++)
          {
            if(this.selectionForm.inputText == tmpArray[j].parameter)
              tmpTrigger = 1
          }
          if(tmpTrigger == 0)
          {
            tmpArray.push({
              index:this.selectionForm.selectionNum,
              parameter:this.selectionForm.inputText,
              value:"0"
            })
          }

        }
        for(let i=0; i<this.elseInfo.length; i++){
          let tmpTrigger = 0
          if(this.$refs.index_else[i].selectionElseForm.inputText)
          {
            for(let j=0; j<tmpArray.length; j++)
            {
              if(this.$refs.index_else[i].selectionElseForm.inputText == tmpArray[j].parameter)
                tmpTrigger = 1
            }
            if(tmpTrigger == 0)
            {
              tmpArray.push({
                index:this.$refs.index_else[i].selectionElseForm.selectionNum,
                parameter:this.$refs.index_else[i].selectionElseForm.inputText,
                value:"0"
              })
            }
          }
        }

        this.$store.commit("parameters/parameterWithValue", tmpArray)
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
      addElsePage(){
        this.elseInfo.push({})
        this.elseIndex++
        this.$nextTick(()=>{
          this.$bus.$emit("sourceNum")
        })
      },
      removeElsePage(){
        if(this.elseInfo.length>1)
        {
          this.elseInfo.pop()
        }
        if(this.elseIndex>-1)
          this.elseIndex--
        this.$nextTick(()=>{
          this.$bus.$emit("resultShow")
        })
      }
    },
    mounted() {
      this.$bus.$on("sourceNum", (data)=>{
        let tmpArray = []
        for(let i=0; i<this.elseInfo.length; i++)
          tmpArray.push(this.$refs.index_else[i].selectionElseForm.selectionNum)
        this.$store.commit("parameters/sourceNum", tmpArray)
        for(let i=0; i<this.elseInfo.length; i++)
          this.$refs.index_else[i].numRepeatCheck()
      }),
      this.$bus.$on("resultShow", (data)=>{
        this.resultShow()
      }),
      this.$bus.$on("sourceDerivedParameter", (data)=>{

      })
    }
  }
</script>

<style>

</style>
