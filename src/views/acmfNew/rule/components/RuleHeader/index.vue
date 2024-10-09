<!-- 此组件功能负责Rule页面的导航，并且接收来自rule主页的参数，作为中转 -->
<template>
  <div>
    <el-row>
      <el-col>
        <el-tabs v-model="activeName" tab-position="left" @tab-click="clickTab">
          <el-tab-pane
            v-for="(tab, index) in tabInfo"
            :key="index"
            :name="tab.name"
            :label="tab.label"
          />
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeName: "0",
      stepIndex: 1,
      tabInfo: [
        {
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
      ],
    };
  },

  methods: {
    clickTab(tab, event) {
      this.$emit("pageIndexChange", this.activeName);
    },
    stepIndexIncrease() {
      if (this.stepIndex++ >= 2) this.stepIndex = 2;
    },
  },
};
</script>

<style></style>
