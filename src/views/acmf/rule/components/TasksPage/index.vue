<template>
  <div style="height: 80vh">
    <el-row :gutter="20">
      <el-col :span="12">
        <el-row>
          <p style="font-size: 16px;font-weight: 700;">Related Task</p>
        </el-row>
        <el-row>
          <relatedTable ref />
        </el-row>
      </el-col>
      <el-col :span="12">
        <el-row>
          <p style="font-size: 16px;font-weight: 700;">Task Library</p>
        </el-row>
        <el-row>
          <LibraryTable />
        </el-row>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import relatedTable from '../RuleTaskTable/RelatedTable'
import LibraryTable from '../RuleTaskTable/LibraryTable'
export default {
  components: {
    relatedTable,
    LibraryTable
  },
  data() {
    return {
    }
  },
  methods: {
    relateTaskInitial() {
      console.log('this.$store.state.tasks.totalTask.length')

      const tmpLength = this.$store.state.rules.ruletotask.length
      console.log('this.$store.state.tasks.totalTask.length', this.$store.state.rules.ruletotask.length)

      const tmp = []
      for (let i = 0; i < tmpLength; i++) {
        tmp[i] = {
          rulename: this.$store.state.rules.ruletotask[i]['rulename'],
          taskname: JSON.parse(JSON.stringify(this.$store.state.rules.ruletotask[i]['taskname']))
        }
      }
      const tmpName = this.$route.query.info['name']
      let tmpArray1 = []
      let tmpArray2 = []
      const tmpArrayrelated = []
      const tmpArraylibrary = []
      tmpArray1 = tmp.filter((item) => {
        return tmpName === item['rulename']
      })
      if (tmpArray1.length > 0) {
        tmpArray2 = tmpArray1[0]['taskname']
        for (let i = 0; i < this.$store.state.tasks.totalTask.length; i++) {
          if (tmpArray2.indexOf(this.$store.state.tasks.totalTask[i]['taskName']) !== -1) { tmpArrayrelated.push(this.$store.state.tasks.totalTask[i]) } else { tmpArraylibrary.push(this.$store.state.tasks.totalTask[i]) }
        }
        this.$store.commit('rules/libraryToRelated1', tmpArraylibrary)
        this.$store.commit('rules/relatedTolibrary1', tmpArrayrelated)
      } else {
        this.$store.commit('rules/libraryToRelated1', this.$store.state.tasks.totalTask)
        this.$store.commit('rules/relatedTolibrary1', [])
      }
    }
  }
}
</script>
