<template>
  <el-row>
    <el-table
      max-height="500px"
      :data="$store.state.ruleTaskRelated">
      <el-table-column
        label=""
        >
        <template slot-scope="scope">
          <el-button
            type="danger"
            icon="el-icon-minus"
            circle
            size="mini"
            @click="relatedToLibrary(scope.$index, scope.row)"
          ></el-button>
          <el-button
            type="success"
            icon="el-icon-top"
            circle
            size="mini"
            @click="buttonUp(scope.$index, scope.row)"></el-button>
          <el-button
            type="success"
            icon="el-icon-bottom"
            circle
            size="mini"
            @click="buttonDown(scope.$index, scope.row)"></el-button>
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
      };
    },
    methods:{
      relatedToLibrary(index,row){
        let tmp=JSON.parse(JSON.stringify(this.$store.state.ruleTaskRelated));
        tmp.splice(index,1);
        this.$store.commit("relatedTolibrary1",tmp);
        this.$store.commit("relatedTolibrary2",row);
      },
      buttonUp(index,row){
        let tmp=JSON.parse(JSON.stringify(this.$store.state.ruleTaskRelated));
        if(index!==0){
          let tmpTask = tmp[index-1]
          this.$set(tmp,index-1,tmp[index])
          this.$set(tmp,index,tmpTask)
        };
        this.$store.commit("relatedTolibrary1",tmp);
      },
      buttonDown(index,row){
        let tmp=JSON.parse(JSON.stringify(this.$store.state.ruleTaskRelated));
        if(index!==tmp.length-1){
          let tmpTask = tmp[index+1]
          this.$set(tmp,index+1,tmp[index])
          this.$set(tmp,index,tmpTask)
        };
        this.$store.commit("relatedTolibrary1",tmp);
      }

    }
  }
</script>

<style>
</style>
