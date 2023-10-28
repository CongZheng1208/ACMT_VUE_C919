<template>
  <el-row :gutter="20">
    <el-col :span="12">
      <el-row>
        <p style="font-size: 16px;font-weight: 700;">Related Task</p>
      </el-row>
      <el-row>
        <relatedTable ref></relatedTable>
      </el-row>
    </el-col>
    <el-col :span="12">
      <el-row>
        <p style="font-size: 16px;font-weight: 700;">Task Library</p>
      </el-row>
      <el-row>
        <LibraryTable></LibraryTable>
      </el-row>
    </el-col>
  </el-row>
</template>

<script>
  import relatedTable from '../RuleTaskTable/RelatedTable'
  import LibraryTable from '../RuleTaskTable/LibraryTable'
  export default {
    components:{
      relatedTable,
      LibraryTable
    },
    data() {
      return {
      };
    },
    methods:{
      relateTaskInitial(){
        let tmpLength=this.$store.state.ruletotask.length
        let tmp=[]
        for(let i=0;i<tmpLength;i++){
          tmp[i]={
            rulename:this.$store.state.ruletotask[i]["rulename"],
            taskname:JSON.parse(JSON.stringify(this.$store.state.ruletotask[i]["taskname"]))
          }
        }
        let tmpName=this.$route.query.info["name"]
        let tmpArray1=[]
        let tmpArray2=[]
        let tmpArrayrelated=[]
        let tmpArraylibrary=[]
        tmpArray1=tmp.filter((item) => {
          return tmpName==item["rulename"]
        })
        if(tmpArray1.length>0){
          tmpArray2=tmpArray1[0]["taskname"]
          for(let i=0;i<this.$store.state.totalTask.length;i++){
            if(tmpArray2.indexOf(this.$store.state.totalTask[i]["taskName"])!=-1)
              tmpArrayrelated.push(this.$store.state.totalTask[i])
            else
              tmpArraylibrary.push(this.$store.state.totalTask[i])
          }
          this.$store.commit("libraryToRelated1",tmpArraylibrary)
          this.$store.commit("relatedTolibrary1",tmpArrayrelated)
        }else{
          this.$store.commit("libraryToRelated1",this.$store.state.totalTask)
          this.$store.commit("relatedTolibrary1",[])
        }
      }
    },
  }
</script>
