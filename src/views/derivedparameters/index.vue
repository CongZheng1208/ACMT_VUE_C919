<template>
  <div>
    <el-row>
      <el-col :span="2">
        <el-row>
          <DerivedParameterHeader></DerivedParameterHeader>
        </el-row>
      </el-col>
      <el-col :span="22">
        <!-- 属性命名组件 -->
        <el-row v-show="$store.state.parameters.derivedParameterPageShow==0">
          <Property></Property>
        </el-row>
        <!-- 触发编辑组件 -->
        <el-row v-show="$store.state.parameters.derivedParameterPageShow==1">
          <el-col :span="15">
            <calculation></calculation>
          </el-col>
          <el-col :push="1" :span="9">
            <el-row>
              <Blocks/>
            </el-row>
            <el-row>
              <el-col :span="17">
                <ResultTest/>
              </el-col>
            </el-row>
          </el-col>
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>

<script>
  import DerivedParameterHeader from "./components/DerivedParameterHeader"
  import Property from "./components/Property"
  import Blocks from "./components/Blocks"
  import Calculation from "./components/Calculation"
  import ResultTest from "./components/ResultTest"
  export default{
    components:{
      Property,
      Blocks,
      Calculation,
      ResultTest,
      DerivedParameterHeader
    },
    data() {
      return{

      }
    }
  }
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
</style>
