<template>
  <div>
    <el-row style="margin-top: 10px;">
      <el-col :push="2" :span="4">
        <el-select style="width: 180px;" size="small" v-model="timerTypeLeft" placeholder="">
          <el-option
            v-for="item in optionsTimerLeft"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="13">
        <el-select style="width: 180px;margin-right:-5px;" size="small" v-model="timerTypeRight" placeholder="">
          <el-option
            v-for="item in optionsTimerRight"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            >
          </el-option>
        </el-select>
      </el-col>

    </el-row>
  </div>
</template>

<script>
  export default{
    data() {
      return{
        optionsTimerLeft: [
          {
            value: 'Timer1',
            label: 'Timer1'
          },
          {
            value: 'Timer2',
            label: 'Timer2'
          }],
        optionsTimerRight: [
          {
            value: 'Start',
            label: 'Start'
          },
          {
            value: 'Stop',
            label: 'Stop'
          },
          {
            value: 'Reset',
            label: 'Reset'
          },
          ],
        timerTypeLeft: "",
        timerTypeRight: "",

      }
    },
    methods:{

      //@intro: Timer初始化
      timerInitial(info){
        this.timerTypeLeft = info["timeType"]
        this.timerTypeRight = info["timeTodo"]
      },
    }
  }
</script>

<style>

</style>
