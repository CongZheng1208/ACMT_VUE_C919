<template>
  <div>
    <el-row style="margin-top: 10px">
      <el-col :span="4">
        <el-select v-model="timerTypeLeft"
                   style="width: 100px"
                   size="small"
                   placeholder="Type">
          <el-option v-for="item in optionsTimerLeft"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
      <el-col :span="13">
        <el-select v-model="timerTypeRight"
                   style="width: 180px; margin-right: -5px"
                   size="small"
                   placeholder="Function">
          <el-option v-for="item in optionsTimerRight"
                     :key="item.value"
                     :label="item.label"
                     :value="item.value" />
        </el-select>
      </el-col>
    </el-row>
  </div>
</template>
<script>
export default {
  props: {
    index: {
      required: true,
      type: Number
    },
    content: {
      required: true,
      type: Object
    }
  },
  data() {
    return {
      optionsTimerLeft: [
        {
          value: 'Timer1',
          label: 'Timer1'
        },
        {
          value: 'Timer2',
          label: 'Timer2'
        }
      ],
      optionsTimerRight: [
        {
          value: 'Start',
          label: 'start'
        },
        {
          value: 'Stop',
          label: 'stop'
        },
        {
          value: 'Reset',
          label: 'reset'
        }
      ],
      timerTypeLeft: '',
      timerTypeRight: ''
    }
  },
  mounted() {
    console.log("this.content:", this.content)
    if (this.content) {
      if (this.content.type && this.content.condition) {
        this.timerTypeLeft = this.content.type
        this.timerTypeRight = this.content.condition.match(/^[^(]+/)[0]
      }
    }
  },
  methods: {
    // @intro: Timer初始化
    timerInitial(info) {
      this.timerTypeLeft = info['timeType']
      this.timerTypeRight = info['timeTodo']
    }
  }
}
</script>
<style></style>
