<template>
  <div style="margin-left: 30px;margin-right: 30px,height: 70vh; overflow: auto;">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="Standard" name="Standard">
        <Standard/>
      </el-tab-pane>
      <el-tab-pane label="Conditional" name="Conditional">
        <Conditional/>
      </el-tab-pane>
      <el-tab-pane label="Reversion" name="Reversion">
        <Reversion/>
      </el-tab-pane>
      <el-tab-pane label="Source Selection" name="Source Selection">
        <SourceSelection/>
      </el-tab-pane>
      <el-tab-pane label="Rolling Average" name="Rolling Average">
        <RollingAverage/>
      </el-tab-pane>
      <el-tab-pane label="Valid Average" name="Valid Average">
        <ValidAverage/>
      </el-tab-pane>
      <el-tab-pane label="Custom" name="Custom">
        <Custom/>
      </el-tab-pane>
      


      <!-- <el-tab-pane label="Valid Average" name="Valid Average"></el-tab-pane> -->
    </el-tabs>
  </div>
</template>

<script>
  import Standard from "./components/Standard"
  import Conditional from "./components/Conditional"
  import Reversion from "./components/Reversion"
  import SourceSelection from "./components/SourceSelection"
  import RollingAverage from "./components/RollingAverage"
  import ValidAverage from "./components/ValidAverage"
  import Custom from "./components/CustomPage"


  export default{
    components:{
      Standard,
      Conditional,
      Reversion,
      SourceSelection,
      RollingAverage,
      ValidAverage,
      Custom
    },
    data() {
      return{
        activeName: 'Standard'
      }
    },
    methods: {
      handleClick(tab, event) {
        this.$store.commit("parameters/calculationPage", this.activeName)
        console.log(this.activeName);
      }
    }
  }
</script>

<style>
</style>
