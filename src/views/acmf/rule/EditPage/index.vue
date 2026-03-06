<template>
  <div class="page-root">
    <!-- <el-row style=" margin-left: 2vh; margin-right: 2vh;">
    </el-row> -->
    <div style=" z-index: 0; margin-top: 2vh;">
      <!-- 属性命名组件 -->
      <PropertyPage v-show="pageIndex == 0"
                    ref="property"
                    :content="propertyContent" />
      <!-- 触发编辑组件 -->
      <ConditionPage v-show="pageIndex == 1"
                     ref="condition"
                     :content="conditionContent" />
      <!-- 联动task组件 -->
      <TaskPage v-show="pageIndex == 2"
                ref="taskMap" />
    </div>
    <div class="global-page-tail-right">
      <!-- 新增外层容器：实现两端对齐 -->
      <div class="tail-content-wrapper">
        <!-- 左区域：RuleHeader 居左 -->
        <div class="tail-left-content">
          <RuleHeader @pageIndexChange="pageIndexChange" />
        </div>
        <!-- 右区域：两个按钮居右，复用原有 tail-btn-group 样式 -->
        <div class="tail-btn-group">
          <el-button class="global-btn-add"
                     icon="el-icon-circle-check"
                     @click="saveOrEdit">Save</el-button>
          <el-button class="global-btn-cancel"
                     icon="el-icon-circle-close"
                     @click="returnToRules">Cancel</el-button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import RuleHeader from '../components/RuleHeader'
// 规则触发编辑组件
import ConditionPage from '../components/ConditionPage'
// 规则属性命名组件
import PropertyPage from '../components/PropertyPage'
// 规则联动task组件
import TaskPage from '../components/TasksPageNew'

import { getRules, addRule, updateRule, deleteRule } from '@/api/rule.js'
import { compression } from 'jszip/lib/defaults'

export default {
  components: {
    RuleHeader,
    ConditionPage,
    PropertyPage,
    TaskPage
  },
  data() {
    return {
      pageIndex: 0,
      postIndex: '',
      propertyContent: {},
      conditionContent: {},
      ruleData: []
    }
  },
  created() {
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
    }
  },

  // 每次路由传参进来都向vuex中保存数据并且触发页面更新
  mounted() {
    this.ruleInit()
    this.dataReady = true
  },
  methods: {
    ruleInit() {
      if (this.$route.query.index != -1) {
        getRules({ project_id: this.$store.getters.project_id, id: this.$route.query.index }).then((res) => {
          const respondData = res.data[0]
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
            event_record: respondData.event_record
          }
          // this.conditionContent = JSON.parse(res.data[0].condition)
          this.conditionContent = res.data[0]
        })
      } else {
        this.propertyContent = {
          name: '',
          group_info: 'Default_File_Event',
          rate: '1',
          delay: 0,
          trigger: 'changes from False to True',
          init_state: '',
          state_filter: 0,
          trigger_limit: 0,
          log_limit: 0,
          aircraft_part: '',
          event_record: false
        }
        this.conditionContent = {}
      }
    },

    pageIndexChange(index) {
      this.pageIndex = index
    },
    returnToRules() {
      this.$router.push({ name: 'Rule' })
    },
    validRuleForm(property, condition, relatedTask) {
      // 检查 property.name 是否为空
      if (!property.name) {
        this.$message.error('Property name is required.');
        return false;
      }

      let isValid = true; // 用于跟踪整体有效性
      let errorMessages = []; // 用于收集错误消息

      JSON.parse(condition.condition_new).forEach((item, index) => {
        // 检查 condition
        if (item.condition.trim() == '') {
          errorMessages.push(`[Condition ${index}] Empty condition!`);
          isValid = false; // 设置无效标记
        }

        console.log("yes!", item.memory)
        // 检查 memory 数组
        item.memory.forEach((mem, memIndex) => {
          if (mem.type.trim() == '') {
            errorMessages.push(`[Memory ${index}, ${memIndex}] Empty memory type!`);
            isValid = false; // 设置无效标记
          } else if (mem.type.trim() !== 'mc' && mem.condition.trim() == '') {
            errorMessages.push(`[Memory ${index}, ${memIndex}] Empty memory condition!`);
            isValid = false; // 设置无效标记
          }
        });

        // 检查 timer 数组
        item.timer.forEach((tim, timIndex) => {
          if (tim.type.trim() == '' || tim.condition.trim() == '()') {
            errorMessages.push(`[Timer ${index}, ${timIndex}] Empty Timer Type or Function!`);
            isValid = false; // 设置无效标记
          }
        });
      });

      // 如果有错误消息，则显示所有错误
      if (!isValid) {
        this.$message({
          message: errorMessages.join('<br>'), // 用 <br> 代替换行符
          type: 'error',
          dangerouslyUseHTMLString: true, // 允许使用 HTML 字符串
        });
      }
      return isValid; // 返回整体有效性
    },


    saveOrEdit() {
      const property = this.$refs.property.saveRuleProperty()
      const condition = this.$refs.condition.saveConditionInfo()
      const relatedTask = this.$refs.taskMap.saveRelatedTaskInfo()

      console.log("condition is:?", condition)

      if (this.validRuleForm(property, condition, relatedTask)) {
        const postObj = { ...property, ...condition, ...relatedTask, project: parseInt(this.$store.getters.project_id) }

        // 获取当前路由中的索引参数（用于判断是新增还是编辑模式）
        const currentIndex = parseInt(this.$route.query.index);

        // 名称不冲突，继续执行添加/更新操作
        if (currentIndex == -1) {
          // 新增规则
          addRule(postObj).then((res) => {
            this.$router.push({ name: 'Rule' })
          })
        } else {
          // 编辑规则
          postObj['id'] = currentIndex;
          console.log("postObj!!!!!!", postObj);
          updateRule(postObj).then((res) => {
            this.$router.push({ name: 'Rule' })
          })
        }
      };
    }
  }
}
</script>
<style scoped>
p {
  font-size: 20px;
  font-weight: 500;
  float: left;
}


.panel-list {
  max-height: 80vh;
  /* 设置最大高度 */
  overflow-y: auto;
  /* 自动添加垂直滚动条 */
  padding: 1vh;
}

.pageTail {
  display: flex;
  position: fixed;
  /* 使用 fixed 而不是 absolute */
  background-color: white;
  bottom: 0;
  /* 使框固定在底部 */
  padding: 1vh;
  /* 可以根据需要调节内边距 */
  width: 100%;
  /* 100% 宽度 */
  height: 7vh;
  /* 固定高度，可以根据需要调整 */
  z-index: 100;
  /* 确保在其他元素之上 */
  border-top: 1px solid #ddd;
  /* 上边框样式 */
  box-sizing: border-box;
  /* 确保 padding 和 border 包含在总高度内 */
}
</style>
