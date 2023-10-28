<template>
  <el-row style="margin-left: -10px;margin-left: -20px;">
    <el-row>
      <el-table
        :data="$store.state.parameters.parameterWithValue"
        height="calc(100vh - 450px)">
        <el-table-column
          prop="parameter"
          label="Parameter"
          header-align="center"
          align="center"
          width="120px"
          >
        </el-table-column>
        <el-table-column
          prop="value"
          label="Value"
          header-align="center"
          align="center"
         >
         <template slot-scope="scope">
           <!-- 编辑状态下显示 -->
           <el-input
             v-if="isshow[scope.$index]"
             type="text"
             size="mini"
             clearable
             v-model.trim="scope.row.value"
           />
           <!-- 展示状态下显示 -->
           <span v-if="!isshow[scope.$index]">{{ scope.row.value}}</span>
         </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button
              v-if="isshow[scope.$index]"
              size="mini"
              type="success"
              icon="el-icon-check"
              @click="handelCheck(scope.$index, scope.row.value)"
            />
            <el-button
              v-if="!isshow[scope.$index]"
              size="mini"
              type="primary"
              icon="el-icon-edit"
              @click="handleEdit(scope.$index)"
            />
          </template>
        </el-table-column>
      </el-table>
    </el-row>
    <el-row>
      <el-form>
        <el-form-item label="derivedParameterValue:">
          <span>{{$store.state.parameters.derivedParameterValue}}</span>
        </el-form-item>
      </el-form>
    </el-row>
  </el-row>
</template>

<script>
  export default {
    computed:{
      trigger1:function(){
        return this.$store.state.parameters.sourceNum
      },
      trigger2:function(){
        return this.$store.state.parameters.parameterWithValue
      },
      triggerTable:function(){
        return this.$store.state.parameters.calculationPage
      }
    },
    watch:{
      trigger1:function(newVal,oldVal){
        this.valueOfSourceSelection()
      },
      trigger2:function(newVal,oldVal){
        this.valueOfSourceSelection()
      },
      triggerTable:function(newVal,oldVal){
        this.$nextTick(()=>{
          if(this.$store.state.parameters.calculationPage == "Source Selection")
            this.valueOfSourceSelection()

          if(this.$store.state.parameters.calculationPage == "Standard")
            this.valueOfStandard()
        })
      }
    },
    data() {
      return {
        testData: [],
        isshow: [],
      }
    },
    methods: {
      /**
       * @description: 计算Standard的value
       * @param 当前行索引值
       * @return void
       */
      valueOfStandard() {
        this.$bus.$emit("derivedParameter","derivedParameter")
      },

      /**
       * @description: 计算SourceSelection的value
       * @param 当前行索引值
       * @return void
       */
      valueOfSourceSelection() {
        let tmpArr1 = this.$store.state.parameters.parameterWithValue
        let tmpArr2 = this.$store.state.parameters.sourceNum
        let tmpStr = tmpArr1[0]
        for(let i=1; i<tmpArr1.length; i++)
        {
          for(let j=0; j<tmpArr2.length; j++)
          {
            if(parseInt(tmpStr.value) ==tmpArr2[j]){
              for(let i=1; i<tmpArr1.length; i++){
                if(tmpArr1[i].index==tmpArr2[j])
                {
                  this.$store.commit("parameters/derivedParameterValue", tmpArr1[i].value)
                  return
                }
              }
            }
          }
        }
        this.$store.commit("parameters/derivedParameterValue", "NULL")
      },
      /**
       * @description: 编辑单行数参数
       * @param {index} 当前行索引值
       * @return void
       */
      handleEdit(index) {
        this.$set(this.isshow, index, true);
      },
      /**
       * @description: 保存单行参数
       * @param {index} 当前行索引值
       * @return void
       */
      handelCheck(index, value) {
        let tmpArr = this.$store.state.parameters.parameterWithValue
        tmpArr[index]["value"] = value.toString()
        this.$store.commit("parameters/parameterWithValue", tmpArr)
        this.$set(this.isshow, index, false)

        if(this.$store.state.parameters.calculationPage == "Source Selection")
          this.valueOfSourceSelection()

        if(this.$store.state.parameters.calculationPage == "Standard")
          this.valueOfStandard()

      },
    },
    mounted() {

    }
  }
</script>

<style>
</style>
