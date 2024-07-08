<!-- 此组件功能负责Rule页面的导航，并且接收来自rule主页的参数，作为中转 -->
<template>
  <div>
    <el-row>
      <el-col>
        <el-tabs v-model="activeName" tab-position="left" @tab-click="clickTab">
          <el-tab-pane v-for="(tab, index) in tabInfo" :key="index" :name="tab.name" :label="tab.label" />
        </el-tabs>
      </el-col>
    </el-row>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeName: '0',
      stepIndex: 1,
      tabInfo: [
        {
          label: 'Property',
          name: '0'
        },
        {
          label: 'Calculation',
          name: '1'
        }
      ]
    }
  },
  computed: {
    trigger: function() {
      return this.$store.state.parameters.derivedParameterPageShow
    }
  },
  watch: {
    // el-tab中v-model中的值貌似并不会直接触发页面的渲染变化
    trigger: function(newVal, oldVal) {
      this.activeName = this.$store.state.parameters.derivedParameterPageShow.toString()
    }
  },
  methods: {
    clickTab(tab, event) {
      this.$store.commit('parameters/derivedParameterPageShow', this.activeName)
    }
  }
}
</script>

<style>
</style>
