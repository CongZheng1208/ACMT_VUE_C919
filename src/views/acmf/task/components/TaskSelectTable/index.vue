<template>
  <el-row>
    <el-select ref="selectId"
               v-model="inputData"
               filterable
               remote
               :remote-method="remoteMethod"
               :loading="loading"
               size="mini">
      <el-option v-for="item in optionData.slice(0, 40)"
                 :key="item.value"
                 :value="item.value"
                 :label="item.label"
                 @click.native="selectChoose" />
    </el-select>
    <el-table :data="tableData"
              max-height="500px"
              :header-cell-style="tableHeaderStyle">
      <el-table-column label="Options">
        <!-- <template slot="header">
          <el-select
            ref="selectId"
            v-model="inputData"
            filterable
            remote
            :remote-method="remoteMethod"
            :loading="loading"
            size="mini"
          >
            <el-option
              v-for="item in optionData.slice(0, 40)"
              :key="item.value"
              :value="item.value"
              :label="item.label"
              @click.native="selectChoose"
            />
          </el-select>
        </template> --> <template slot-scope="scope">
          <el-button type="danger"
                     icon="el-icon-delete"
                     circle
                     size="mini"
                     @click="buttonDelete(scope.$index, scope.row)" />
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
      <el-table-column label="Name"
                       prop="Name" />
      <el-table-column label="Guid"
                       prop="Guid" />
    </el-table>
  </el-row>
</template>
<script>
// import draggable from 'vuedraggable'
// import qs from 'qs'
export default {
  data() {
    return {
      // 全部待选数据
      taskDataReceive: [],
      // 待选数据转换为select待选数据
      selectDataList: [],
      inputData: '',
      loading: false,
      // 经搜索后展示在select框的数据
      optionData: [],
      tableData: []
    }
  },
  computed: {
    trigger: function () {
      return this.$store.state.parameters.checkParameter
    }
  },
  watch: {
    trigger: function (newVal, oldVal) {
      this.taskDataReceive = this.$store.state.parameters.checkParameter
    }
  },
  mounted() {
    this.taskDataReceive = this.$store.state.parameters.checkParameter
    console.log("start! this.taskDataReceive :", this.taskDataReceive)
  },
  methods: {
    // 表格中Header的样式
    tableHeaderStyle() {
      return { padding: '0px' }
    },

    // 表格中上调位置
    buttonDown(index, row) {
      if (index !== this.tableData.length - 1) {
        const tmp = this.tableData[index + 1]
        this.$set(this.tableData, index + 1, this.tableData[index])
        this.$set(this.tableData, index, tmp)
      }
    },

    // 表格中上调位置
    buttonUp(index, row) {
      if (index !== 0) {
        const tmp = this.tableData[index - 1]
        this.$set(this.tableData, index - 1, this.tableData[index])
        this.$set(this.tableData, index, tmp)
      }
    },

    // 表格中删除指定行数据
    buttonDelete(index, row) {
      this.tableData.splice(index, 1)
    },
    // 完成数据的选择整理进入表格对象数组
    selectChoose() {
      let tmpCheck = []
      tmpCheck = this.tableData.filter((item) => {
        return item.Guid === this.$refs.selectId.value
      })
      if (tmpCheck.length === 0) {
        // ///返回的是一个数组
        const tmp = this.taskDataReceive.filter((item) => {
          return item.Guid === this.$refs.selectId.value
        })
        this.tableData.push(tmp[0])

        console.log("fuck this.tableData", this.tableData)
      }
    },

    // select框远程搜索函数
    remoteMethod(query) {
      console.log("taskDataReceive:", this.taskDataReceive)
      this.selectDataList = this.taskDataReceive.map((item) => {
        return { value: `${item.Guid}`, label: `${item.Name}` }
      })

      if (query !== '') {
        this.loading = true
        this.optionData = this.selectDataList.filter((item) => {
          return item.label.toLowerCase().indexOf(query.toLowerCase()) > -1
        })
        console.log(this.optionData)
        this.loading = false
      } else {
        this.optionData = []
      }
    },
    // 传递数据进入父组件
    tableTaskSend() {

      const tmpSend = []
      for (let i = 0; i < this.tableData.length; i++) {
        tmpSend[i] = {
          guid: this.tableData[i].guid,
          name: this.tableData[i].name
        }
      }
      this.$bus.$emit('taskSelectTable', tmpSend)
    }
  }
}
</script>
<style scoped></style>
