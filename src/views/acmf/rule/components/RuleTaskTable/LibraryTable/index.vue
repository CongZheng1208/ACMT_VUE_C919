<template>
  <el-row>
    <el-table
      max-height="500px"
      :data="$store.state.ruleTaskLibrary">
      <el-table-column
        label=""
        width="100px"
        >
        <template slot-scope="scope">
          <el-button
            type="primary"
            icon="el-icon-plus"
            circle
            size="mini"
            @click="libraryToRelated(scope.$index, scope.row)"
          ></el-button>
        </template>
      </el-table-column>
      <el-table-column
        label="Task Name"
        prop="taskName"
        >
      </el-table-column>
      <el-table-column
        label="Task Type"
        prop="taskType"
        >
      </el-table-column>
    </el-table>
  </el-row>
</template>

<script>
  export default {
    data() {
      return {
        libraryTask:[],
      };
    },
    methods:{
      libraryToRelated(index, row){
        let tmpTask=JSON.parse(JSON.stringify(this.$store.state.ruleTaskLibrary));
        tmpTask.splice(index,1);
        this.$store.commit("libraryToRelated1",tmpTask);
        this.$store.commit("libraryToRelated2",row);
      }
    },
    mounted() {
    }
  }
</script>

<style>
</style>
