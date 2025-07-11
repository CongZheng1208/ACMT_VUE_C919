<template>
  <el-row>
    <el-table max-height="70vh"
              :data="$store.state.rules.ruleTaskRelated">
      <el-table-column label="">
        <template slot-scope="scope">
          <el-button type="danger"
                     icon="el-icon-minus"
                     circle
                     size="mini"
                     @click="relatedToLibrary(scope.$index, scope.row)" />
          <el-button type="success"
                     icon="el-icon-top"
                     circle
                     size="mini"
                     @click="buttonUp(scope.$index, scope.row)" />
          <el-button type="success"
                     icon="el-icon-bottom"
                     circle
                     size="mini"
                     @click="buttonDown(scope.$index, scope.row)" />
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
    }
  },
  methods: {
    relatedToLibrary(index, row) {
      const tmp = JSON.parse(JSON.stringify(this.$store.state.rules.ruleTaskRelated))
      tmp.splice(index, 1)
      this.$store.commit('rules/relatedTolibrary1', tmp)
      this.$store.commit('rules/relatedTolibrary2', row)
    },
    buttonUp(index, row) {
      const tmp = JSON.parse(JSON.stringify(this.$store.rules.state.rules.ruleTaskRelated))
      if (index !== 0) {
        const tmpTask = tmp[index - 1]
        this.$set(tmp, index - 1, tmp[index])
        this.$set(tmp, index, tmpTask)
      }
      this.$store.commit('rules/relatedTolibrary1', tmp)
    },
    buttonDown(index, row) {
      const tmp = JSON.parse(JSON.stringify(this.$store.state.rules.ruleTaskRelated))
      if (index !== tmp.length - 1) {
        const tmpTask = tmp[index + 1]
        this.$set(tmp, index + 1, tmp[index])
        this.$set(tmp, index, tmpTask)
      }
      this.$store.commit('rules/relatedTolibrary1', tmp)
    }

  }
}
</script>
<style></style>
