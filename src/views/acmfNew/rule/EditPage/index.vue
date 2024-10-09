<template>
  <div style="min-height: 100%">
    <el-row />
    <el-row style="margin-top: 20px">
      <el-col :span="3">
        <el-row style="max-height: 100px">
          <RuleHeader @pageIndexChange="pageIndexChange" />
        </el-row>

        <el-row style="position: absolute; bottom: 0px">
          <el-button size="mini" type="primary" plain @click="saveOrEdit"
            >save</el-button
          >
          <el-button size="mini" type="primary" plain @click="returnToRules"
            >cancel</el-button
          >
        </el-row>
      </el-col>
      <el-col :span="21">
        <!-- 属性命名组件 -->
        <PropertyPage
          :content="propertyContent"
          v-show="pageIndex == 0"
          ref="property"
        />
        <!-- 触发编辑组件 -->
        <ConditionPage
          :content="conditionContent"
          v-show="pageIndex == 1"
          ref="condition"
        />
        <!-- 联动task组件 -->
        <TaskPage v-show="pageIndex == 2" ref="taskMap" />
      </el-col>
    </el-row>
  </div>
</template>

<script>
import RuleHeader from "../components/RuleHeader";
// 规则触发编辑组件
import ConditionPage from "../components/ConditionPage";
// 规则属性命名组件
import PropertyPage from "../components/PropertyPage";
// 规则联动task组件
import TaskPage from "../components/TasksPage";

import { ruleLibrary, ruleToTask } from "../../../../api/ruleInfo";
import { ruleGet, rulePost, updateRule } from "../../../../api/ruleInfo";
import { compression } from "jszip/lib/defaults";

export default {
  components: {
    RuleHeader,
    ConditionPage,
    PropertyPage,
    TaskPage,
  },
  data() {
    return {
      pageIndex: 0,
      postIndex: "",
      propertyContent: {},
      conditionContent: [],
      ruleData: [],
    };
  },

  // 每次路由传参进来都向vuex中保存数据并且触发页面更新
  mounted() {
    this.ruleInit();
    this.dataReady = true;
  },
  methods: {
    ruleInit() {
      if (this.$route.query.index != -1) {
        ruleGet({ id: this.$route.query.index }).then((res) => {
          let respondData = res.data.data[0];
          this.propertyContent = {
            name: respondData.name,
            group_info: respondData.group_info,
            rate: respondData.rate,
            delay: respondData.delay,
            trigger: respondData.trigger,
            init_state: respondData.init_state,
            state_filter: respondData.state_filter,
            trigger_limit: respondData.trigger_limit,
            log_limit: respondData.log_limit,
            aircraft_part: respondData.aircraft_part,
            event_record: respondData.event_record,
          };
          this.conditionContent = JSON.parse(res.data.data[0].condition);
        });
      } else {
        this.propertyContent = {
          name: "",
          group_info: "Default_File_Event",
          rate: "1 Hz",
          delay: 0,
          trigger: "changes from False to True",
          init_state: "",
          state_filter: 0,
          trigger_limit: 0,
          log_limit: 0,
          aircraft_part: "",
          event_record: false,
        };
        this.conditionContent = [];
      }
    },

    pageIndexChange(index) {
      this.pageIndex = index;
    },
    returnToRules() {
      // this.$router.push({name:'icd_rules'})
      // this.$bus.$emit('changeTab', "icd_rules")
      this.$router.push({ name: "Rule" });
    },
    saveRule() {
      // rule前两个页面的保存
      this.$refs["property"].saveRuleProperty();
      this.$refs["condition"].saveConditionInfo();
      if (this.$refs["property"].judgeContinue == 1) {
        const ruleData = this.$store.state.rules.saveRuleProperty;
        ruleData["conditions"] = JSON.stringify(
          this.$store.state.rules.saveRuleConditions
        );
        ruleData["saveRuleSpan"] = "0";
        this.$store.commit("rules/ruleChange2", ruleData);
        ruleData["gettype"] = "save";
        console.log("ruleData", ruleData);
        ruleLibrary(ruleData)
          .then(function (res) {})
          .catch(function (error) {});
        // rule最后一个页面的保存
        const relateTask = {};
        relateTask["gettype"] = "save";
        const tmp = [];
        for (
          let i = 0;
          i < this.$store.state.rules.ruleTaskRelated.length;
          i++
        ) {
          tmp.push(this.$store.state.rules.ruleTaskRelated[i]["taskName"]);
        }
        relateTask["taskname"] = JSON.stringify(tmp);
        relateTask["rulename"] =
          this.$store.state.rules.saveRuleProperty["name"];
        ruleToTask(relateTask)
          .then(function (res) {
            console.log(res);
          })
          .catch(function (error) {
            console.log(error);
          });
        this.$bus.$emit("totalRule", "1");
      } else {
        this.$alert("缺少必填项或任务名重复", "提示", {
          confirmButtonText: "确定",
        });
      }
    },
    editRule() {
      // /////////rule前两个页面的保存////////////////////////////////
      this.$refs["property"].saveRuleProperty();
      this.$refs["condition"].saveConditionInfo();
      if (this.$refs["property"].judgeContinue == 1) {
        const ruleData = this.$store.state.rules.saveRuleProperty;
        ruleData["conditions"] = JSON.stringify(
          this.$store.state.rules.saveRuleConditions
        );
        ruleData["saveRuleSpan"] = JSON.stringify(
          this.$store.state.rules.saveRuleSpan
        );
        console.log(ruleData);
        this.$store.commit("rules/ruleChange2", ruleData);
        ruleData["gettype"] = "update";
        ruleData["prename"] = this.$route.query.info["name"];
        ruleLibrary(ruleData)
          .then(function (res) {
            console.log(res);
          })
          .catch(function (error) {
            console.log(error);
          });
        // /////////rule最后一个页面的保存////////////////////////////////
        const relateTask = {};
        relateTask["gettype"] = "update";
        relateTask["prename"] = this.$route.query.info["name"];
        const tmp = [];
        for (
          let i = 0;
          i < this.$store.state.rules.ruleTaskRelated.length;
          i++
        ) {
          tmp.push(this.$store.state.rules.ruleTaskRelated[i]["taskName"]);
        }
        relateTask["taskname"] = JSON.stringify(tmp);
        relateTask["rulename"] =
          this.$store.state.rules.saveRuleProperty["name"];
        ruleToTask(relateTask)
          .then(function (res) {
            console.log(res);
          })
          .catch(function (error) {
            console.log(error);
          });
        this.$bus.$emit("totalRule", "1");
      } else {
        this.$alert("缺少必填项或任务名重复", "提示", {
          confirmButtonText: "确定",
        });
      }
    },
    saveOrEdit() {
      let property = this.$refs.property.saveRuleProperty();
      let condition = this.$refs.condition.saveConditionInfo();

      let postObj = { ...property, ...condition };
      if (this.$route.query.index == -1) {
        rulePost(postObj).then((res) => {
          this.$router.push({ name: "Rule" });
        });
      } else {
        postObj["id"] = this.$route.query.index;
        updateRule(postObj).then((res) => {
          console.log(res.data);
          this.$router.push({ name: "Rule" });
        });
      }
    },
  },
};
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
