<template>
  <div>
    <el-row style="margin-top: 20px;">
    </el-row>
    <el-row>
      <el-col :span="2">
        <el-row style="max-height: 100px;">
          <RuleHeader></RuleHeader>
        </el-row>
        <div style="position: fixed;bottom: 100px;">
          <el-row>
            <el-button style="" type="primary" plain @click="saveOrEdit">save</el-button>
            <el-button style="" type="primary" plain @click="returnToRules">cancel</el-button>
          </el-row>
        </div>
      </el-col>
      <el-col :span="22">
        <!-- 属性命名组件 -->
        <PropertyPage ref="property" v-show="$store.state.rules.rulePageShow==0"></PropertyPage>
        <!-- 触发编辑组件 -->
        <ConditionPage ref="condition" v-show="$store.state.rules.rulePageShow==1"></ConditionPage>
        <!-- 联动task组件 -->
        <TaskPage ref="taskMap" v-show="$store.state.rules.rulePageShow==2"></TaskPage>
      </el-col>
    </el-row>
  </div>
</template>

<script>
  import RuleHeader from '../components/RuleHeader'
  // 规则触发编辑组件
  import ConditionPage from '../components/ConditionPage'
  // 规则属性命名组件
  import PropertyPage from '../components/PropertyPage'
  // 规则联动task组件
  import TaskPage from '../components/TasksPage'
  import Utils from '@/api/util.js'
  import axios from 'axios'
  import { ruleLibrary, ruleToTask } from '../../../../api/ruleInfo'
  export default{
    components:{
      RuleHeader,
      ConditionPage,
      PropertyPage,
      TaskPage
    },
    data() {
      return{
      }
    },
    methods: {
      returnToRules()
      {
        // this.$router.push({name:'icd_rules'})
        // this.$bus.$emit('changeTab', "icd_rules")
        console.log("hahah")
        this.$router.push({name:'icd_rules'})
      },
      saveRule()
      {
        // rule前两个页面的保存
        this.$refs["property"].saveRuleProperty()
        this.$refs["condition"].saveConditionInfo()
        if(this.$refs["property"].judgeContinue==1){
          let ruleData=this.$store.state.saveRuleProperty
          ruleData["conditions"]=JSON.stringify(this.$store.state.saveRuleConditions)
          ruleData["saveRuleSpan"]="0"
          this.$store.commit("ruleChange2",ruleData)
          ruleData["gettype"]="save"
          ruleLibrary(ruleData).then(function(res){
            console.log(res);
          }).catch(function(error){
            console.log(error);
          })
          // rule最后一个页面的保存
          let relateTask={};
          relateTask["gettype"]="save"
          let tmp=[];
          for(let i=0;i<this.$store.state.ruleTaskRelated.length;i++)
          {
            tmp.push(this.$store.state.ruleTaskRelated[i]["taskName"])
          }
          relateTask["taskname"]=JSON.stringify(tmp)
          relateTask["rulename"]=this.$store.state.saveRuleProperty["name"]
          ruleToTask(relateTask).then(function(res){
            console.log(res);
          }).catch(function(error){
            console.log(error);
          })
          this.$bus.$emit("totalRule","1")
        }else{
          this.$alert("缺少必填项或任务名重复","提示",{
            confirmButtonText:"确定",
          })
        }
      },
      editRule(){
        ///////////rule前两个页面的保存////////////////////////////////
        this.$refs["property"].saveRuleProperty()
        this.$refs["condition"].saveConditionInfo()
        if(this.$refs["property"].judgeContinue==1){
          let ruleData=this.$store.state.saveRuleProperty
          ruleData["conditions"]=JSON.stringify(this.$store.state.saveRuleConditions)
          ruleData["saveRuleSpan"]=JSON.stringify(this.$store.state.saveRuleSpan)
          console.log(ruleData)
          this.$store.commit("ruleChange2",ruleData)
          ruleData["gettype"]="update"
          ruleData["prename"]=this.$route.query.info["name"]
          ruleLibrary(ruleData).then(function(res){
            console.log(res);
          }).catch(function(error){
            console.log(error);
          })
          ///////////rule最后一个页面的保存////////////////////////////////
          let relateTask={};
          relateTask["gettype"]="update"
          relateTask["prename"]=this.$route.query.info["name"]
          let tmp=[];
          for(let i=0;i<this.$store.state.ruleTaskRelated.length;i++)
          {
            tmp.push(this.$store.state.ruleTaskRelated[i]["taskName"])
          }
          relateTask["taskname"]=JSON.stringify(tmp)
          relateTask["rulename"]=this.$store.state.saveRuleProperty["name"]
          ruleToTask(relateTask).then(function(res){
            console.log(res);
          }).catch(function(error){
            console.log(error);
          })
          this.$bus.$emit("totalRule","1")

        }else{
          this.$alert("缺少必填项或任务名重复","提示",{
            confirmButtonText:"确定",
          })
        }

      },
      saveOrEdit(){
        if(this.$store.state.ruleInfoEach.index==-1)
          this.saveRule()
        else
          this.editRule()
      },

      toConditions()
      {
        this.$router.push({name: 'ruleCondition'})
      },
    },

    // 每次路由传参进来都向vuex中保存数据并且触发页面更新
    activated() {
      this.$store.commit("ruleInfoEach",this.$route.query)
      this.$refs["property"].rulePropertyInitial()
      this.$refs["condition"].conditionInitial()
      this.$refs["taskMap"].relateTaskInitial()
    }
  }
</script>

<style scoped>
  p {
    font-size: 20px;
    font-weight: 500;
    float: left;
  }
  .el-row {
    margin-top: 10px;
  }
</style>
