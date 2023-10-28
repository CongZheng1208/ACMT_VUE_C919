<template>
  <el-form ref="reversionForm" :rules="rules" :model="reversionForm" label-width="80px">
    <el-form-item prop="inputText" label="IF">
      <el-select
        style="width: 450px;"
        v-model="reversionForm.inputText"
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
  import ElsePage from '../Reversion/elseIndex.vue'
  export default{
    components:{
      ElsePage
    },
    data(){
      return{
        rules: {
          inputText: [
            {required: true, message: '请添加参数', trigger: 'change' },
          ]
        },
        reversionForm:{
          inputText:"",
          parameterSelect:[],
          derivedParameterValue:NaN
        },

        elseInfo:[],
        elseIndex:-1,
        options:[],
      }
    },
    methods:{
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
          this.$refs.index_else[this.elseIndex].ifInputIndex = 2 * this.elseIndex
          this.$refs.index_else[this.elseIndex].thenInputIndex = 2 * this.elseIndex + 1
        })
        // this.$refs["index_else"][this.elseIndex][thenInputIndex] = 2*this.elseIndex + 1

        // this.$refs["index_else"][this.elseIndex][ifInputIndex] =2*this.elseIndex
        // this.$refs["index_else"][this.elseIndex][thenInputIndex] =2*this.elseIndex + 1
      },
      removeElsePage(){
        this.elseInfo.pop()
        if(this.elseIndex>-1)
          this.elseIndex--
      }
    }
  }
</script>

<style>
</style>
