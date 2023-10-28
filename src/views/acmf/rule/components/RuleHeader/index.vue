<!-- 此组件功能负责Rule页面的导航，并且接收来自rule主页的参数，作为中转 -->
<template>
  <div>
    <el-row>
      <el-col>
        <el-tabs tab-position="left" v-model="activeName" @tab-click="clickTab">
          <el-tab-pane v-for="(tab, index) in tabInfo" :name="tab.name" :label="tab.label" :key="index"></el-tab-pane>
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<script>
  export default {
    computed:{
      trigger:function(){
        return this.$store.state.rules.rulePageShow
      }
    },
    watch:{
      // el-tab中v-model中的值貌似并不会直接触发页面的渲染变化
      trigger:function(newVal,oldVal){
        this.activeName=this.$store.state.rules.rulePageShow.toString()
      }
    },
    data() {
      return {
        activeName: "0",
        stepIndex: 1,
        tabInfo: [{
            label: "Property",
            name: "0",
          },
          {
            label: "Conditions",
            name: "1",
          },
          {
            label: "Tasks",
            name: "2",
          },
        ]
      }
    },
    methods: {
      clickTab(tab, event) {
        this.$store.commit("rules/rulePageShow",this.activeName)
      },
      stepIndexIncrease() {
        if (this.stepIndex++ >= 2) this.stepIndex = 2;
      }
    },
    mounted() {
      // this.$router.push({
      //   path:this.activeName,
      //   query:{
      //     index:this.$route.query.index,
      //     info:this.$route.query.info,
      //   }
      // })
      // this.$bus.$on('changeTab', (data) => {
      //   this.activeName = data
      //   this.$router.push({
      //     name:this.activeName,
      //     params:{
      //       index:this.$route.params.index,
      //       info:this.$route.params.info,
      //     }
      //   }
      //   )
      // })
    }
  }
</script>

<style>
</style>
