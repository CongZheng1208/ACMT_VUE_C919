<template>
  <div style="margin-right: 30px;">
    <el-tabs v-model="activeName"
             type="border-card"
             style="height: 80vh; overflow: auto;"
             @tab-click="handleClick">
      <el-tab-pane label="Standard"
                   name="Standard">
        <Standard />
      </el-tab-pane>
      <el-tab-pane label="Conditional"
                   name="Conditional">
        <Conditional />
      </el-tab-pane>
      <el-tab-pane label="Reversion"
                   name="Reversion">
        <Reversion />
      </el-tab-pane>
      <el-tab-pane label="Source Selection"
                   name="Source Selection">
        <SourceSelection />
      </el-tab-pane>
      <el-tab-pane label="Rolling Average"
                   name="Rolling Average">
        <RollingAverage />
      </el-tab-pane>
      <el-tab-pane label="Valid Average"
                   name="Valid Average">
        <ValidAverage />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import Standard from './components/Standard'
import Conditional from './components/Conditional'
import Reversion from './components/Reversion'
import SourceSelection from './components/SourceSelection'
import RollingAverage from './components/RollingAverage'
import ValidAverage from './components/ValidAverage'
// import Custom from './components/CustomPage'
import { getDerivedParameter } from '@/api/parameterDerivedInfo.js';

export default {
  components: {
    Standard,
    Conditional,
    Reversion,
    SourceSelection,
    RollingAverage,
    ValidAverage,
    // Custom
  },
  async created() {
    const rowId = this.$route.query.id; // 从查询参数获取

    if (rowId == "-1") {
      this.activeName = 'Standard';
    } else {
      const parameter_name = this.$route.query.parameter_name; // 从查询参数获取
      const result = await getDerivedParameter({ project_id: this.$store.getters.project_id, id: this.$route.query.id })

      if (result && result.data && result.data.length > 0) {
        const rowData = result.data[0]
        this.$store.dispatch('derivedParameters/updateParameterForm', rowData);

        if (rowData.calculation_standard && rowData.calculation_standard !== "{}") {
          this.activeName = 'Standard';
        } else if (rowData.calculation_conditional && rowData.calculation_conditional !== "{}") {
          this.activeName = 'Conditional';
        } else if (rowData.calculation_reversion && rowData.calculation_reversion !== "{}") {
          this.activeName = 'Reversion';
        } else if (rowData.calculation_source_selection && rowData.calculation_source_selection !== "{}") {
          this.activeName = 'Source Selection';
        } else if (rowData.calculation_rolling_average && rowData.calculation_rolling_average !== "{}") {
          this.activeName = 'Rolling Average';
        } else if (rowData.calculation_valid_average && rowData.calculation_valid_average !== "{}") {
          this.activeName = 'Valid Average';
        } else {
          this.activeName = 'Standard';
        }
      }
    }
  },
  data() {
    return {
      activeName: ''
    }
  },
  methods: {
    handleClick(tab, event) {
      this.$store.commit('parameters/calculationPage', this.activeName)
    }
  }
}
</script>
<style></style>
