<template>
  <el-row>
    <el-table max-height="70vh"
              :data="$store.state.rules.ruleTaskLibrary">
      <el-table-column label=""
                       width="100px">
        <template slot-scope="scope">
          <el-button type="primary"
                     icon="el-icon-plus"
                     circle
                     size="mini"
                     @click="libraryToRelated(scope.$index, scope.row)" />
        </template>
      </el-table-column>
      <el-table-column label="Task Name"
                       prop="task_name" />
      <el-table-column label="Task Type"
                       prop="task_type" />
    </el-table>
  </el-row>
</template>
<script>
export default {
  data() {
    return {
      libraryTask: []
    }
  },
  mounted() {
  },
  methods: {
    libraryToRelated(index, row) {
      const tmpTask = JSON.parse(JSON.stringify(this.$store.state.rules.ruleTaskLibrary))
      tmpTask.splice(index, 1)
      this.$store.commit('rules/libraryToRelated1', tmpTask)
      this.$store.commit('rules/libraryToRelated2', row)
    }
  }
}
</script>
<style></style>
