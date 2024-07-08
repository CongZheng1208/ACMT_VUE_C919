<template>
  <div style="padding: 15px;">
    <el-row>
      <el-col>
        <h2>
          ACARS Report Parameter Formats
        </h2>
      </el-col>
    </el-row>
    <Table></Table>
    <!-- <el-row :gutter="20">
      <el-col :span="12">
        <Table />
      </el-col>
      <el-col :span="12">
        <Drag />
      </el-col>
    </el-row> -->
  </div>
</template>
<script>
import Table from './components/Table'
// import Drag from './components/Drag'
export default {
  components: { Table }
}
</script>
<style>

</style>
