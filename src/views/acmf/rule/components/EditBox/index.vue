<template>
  <div>
    <el-row>
      <!-- <el-col :span="2"> <span>IF</span> </el-col> -->
      <el-col :span="14">
        <div
          v-clickOutside="clickOutsideShow"
          :class="contentBox"
          contenteditable="false"
          v-on:click="focusSpan()"
          >
            <PopoverSel
            :scroll-page-load="true"
            :content-array="this.$store.state.contentInfo"
            ref="popOverSel"
            :refName="getRandomString(32)"
            >
            </PopoverSel>
        </div>
      </el-col>
      <el-col :push="0" :span="6">
        <el-row>
          <el-button
            style="width: 90px;"
            type="info"
            icon="el-icon-plus"
            size="mini"
            @click="addTimer()"
          >Timer</el-button>
          <el-button
            style="width: 90px;"
            type="info"
            icon="el-icon-minus"
            size="mini"
            @click="removeTimer()"
          >Timer</el-button>
        </el-row>
        <el-row style="margin-top: 10px;">
          <el-button
            style="width: 90px;"
            type="info"
            icon="el-icon-plus"
            size="mini"
            @click="addMemory()"
          >Memory</el-button>
          <el-button
            style="width: 90px;"
            type="info"
            icon="el-icon-minus"
            size="mini"
            @click="removeMemory()"
          >Memory</el-button>
        </el-row>
      </el-col>
    </el-row>

    <el-row>
      <Memory
        v-for="(item,index) in memoryIndex"
        :key="index"
        ref="memory_Index"
      ></Memory>
    </el-row>
    <el-row>
      <Timer
        v-for="(item,index) in timerIndex"
        :key="index"
        ref="timer_Index"
      ></Timer>
    </el-row>
  </div>
</template>

<script>
  import PopoverSel from '../PopoverSel'
  import Memory from '../EditBox/Memory/index.vue'
  import Timer from '../EditBox/Timer/index.vue'
  import { conditionGrammarCheck } from '../../../../../utils/ruleValidator.js'
  import { reformParameter, parseContentInfo ,strParseXml } from '../../../../../utils/xmlParse.js'
  export default{
    computed: {
      // inputDiv() {
      //   let reg = /([^//]+)$/
      //   return this.$refs["popOverSel"].textContent.match(reg)[1]
      // },
      inputInfo(){
        return this.$store.state.computeStr
      },
      contentBox(){
        return{
          "content-arrbox": this.showStyle == 0,
          "content-arrbox-active": this.showStyle == 1,
          "content-arrbox-fail": this.showStyle == 2
        }
      }
    },
    watch:{
      // @intro:对输入框进行监听来实现select框的显示与隐藏
      // inputDiv:{
      //   Immediate:true,
      //   handler(newValue,oldValue){
      //     let tmp =this.$store.state.checkParameter.filter((item) => {
      //       return item.Name.toLowerCase().indexOf(newValue.toLowerCase()) != -1
      //       }
      //     )
      //     if(newValue){
      //       if(this.searched_popover.length!==0)
      //         this.$refs.showPopOver.show()
      //     }
      //   }
      // },
      inputInfo:{
        Immediate:true,
        handler(newValue,oldValue){
          let tmpStr = this.$refs["popOverSel"].saveComputeBox()
          // if(tmpStr)
          // {
          //   let checkResult = conditionGrammarCheck(tmpStr)
          //   console.log("newValue", checkResult)
          //   if(checkResult != "pass")
          //     this.showStyle = 2
          // }
          // else
          //   this.showStyle = 0
          if(tmpStr){
            let result = parseContentInfo(tmpStr)
            let tmpObj = strParseXml(result)
            console.log("128hahaha", tmpObj)
          }
        }
      }
    },
    components:{
      PopoverSel,
      Memory,
      Timer
    },
    data() {
      return{
        memoryIndex:[],
        timerIndex:[],
        showStyle: 0,
        activeNames: ['1'],
        saveInfo: {}
      }
    },
    methods:{
      //@intro: 点击框外颜色变化
      clickOutsideShow(){
        if(this.showStyle != 2)
          this.showStyle = 0
      },

      //@intro: 初始化editbox中的内容
      editBoxInitial(info){
        // 清空原来有的内容
        for(let i = 0; i < this.memoryIndex.length; i++){
          this.removeMemory()
        }
        for(let i = 0; i < this.timerIndex.length; i++){
          this.removeTimer()
        }
        // 记录time和memory的长度
        let memoryLength = 0
        let timeLength = 0
        console.log(info)
        if(info != undefined){
          
          if(Object.keys(info).includes("memoryBox")){
            memoryLength = info["memoryBox"].length
          }
          if(Object.keys(info).includes("timeBox")){
            timeLength = info["timeBox"].length
          }
          
          //按照长度增加相应模块内容
          for(let i = 0; i < memoryLength; i++){
            this.addMemory()
            this.$nextTick(() => {
              this.$refs["memory_Index"][i].memoryBoxInitial(info["memoryBox"][i])
            })
          }
          for(let i = 0; i < timeLength; i++){
            this.addTimer()
            this.$nextTick(() => {
              this.$refs["timer_Index"][i].timerInitial(info["timeBox"][i])
            })
          }
          this.$refs["popOverSel"].inputInitial(info["computeBox"])
        }
        



      },

      //@intro: 保存editBox中的内容
      saveEditBox(){
        this.saveInfo["computeBox"] = this.$refs["popOverSel"].saveComputeBox()
        if(this.memoryIndex.length)
        {
          this.saveInfo["memoryBox"] = []
          for(let i=0; i<this.memoryIndex.length; i++)
          {
            this.saveInfo["memoryBox"].push({
              type: this.$refs["memory_Index"][i].memoryType,
              content: this.$refs["memory_Index"][i].saveMemoryBox()
            })
          }
        }

        if(this.timerIndex.length)
        {
          this.saveInfo["timeBox"] = []
          for(let i=0; i<this.timerIndex.length; i++)
          {
            this.saveInfo["timeBox"].push({
              timeType: this.$refs["timer_Index"][i].timerTypeLeft,
              timeTodo: this.$refs["timer_Index"][i].timerTypeRight
            })
          }
        }
        return this.saveInfo
      },
      //@intro: 增加memory模块
      addMemory(){
        this.memoryIndex.push({})
      },
      //@intro: 减少memory模块
      removeMemory(){
        this.memoryIndex.pop({})
      },
      //@intro: 增加Timer模块
      addTimer(){
        this.timerIndex.push({})
      },
      //@intro: 减少Timer模块
      removeTimer(){
        this.timerIndex.pop({})
      },


      //@intro: 点IF框获取该框中Span的焦点
      focusSpan(){
        this.$refs.popOverSel.focusCompute()
        // this.$refs.popOverSel.inputFocus("")
        if(this.showStyle != 2)
          this.showStyle=1
        // this.inputDiv=''
      },
      //@intro: 随机数生成
      getRandomString(len){
        let _charStr = 'abacdefghjklmnopqrstuvwxyzABCDEFGHJKLMNOPQRSTUVWXYZ0123456789',
          min = 0,
          max = _charStr.length-1,
          _str = '';                    //定义随机字符串 变量
          //判断是否指定长度，否则默认长度为15
          len = len || 15;
          //循环生成字符串
          for(var i = 0, index; i < len; i++){
            index = (function(randomIndexFunc, i){
              return randomIndexFunc(min, max, i, randomIndexFunc);
            })(function(min, max, i, _self){
              let indexTemp = Math.floor(Math.random()*(max-min+1)+min),
                  numStart = _charStr.length - 10;
              if(i==0&&indexTemp >=numStart){
                indexTemp = _self(min, max, i, _self);
              }
              return indexTemp ;
            }, i);
            _str += _charStr[index];
          }
          return _str;
      }
    },
    directives: {
      clickOutside: {
        // 初始化指令
        bind (el, binding, vnode) {
            function documentHandler (e) {
                // 这里判断点击的元素是否是本身，是本身，则返回
                if (el.contains(e.target)) {
                    return false
                }
                // 判断指令中是否绑定了函数
                if (binding.expression) {
                    // 如果绑定了函数 则调用那个函数，此处binding.value就是handleClose方法
                    binding.value(e)
                    //this.showOff()
                }
            }
            // 给当前元素绑定个私有变量，方便在unbind中可以解除事件监听
            el.__vueClickOutside__ = documentHandler
            document.addEventListener('click', documentHandler)
        },
        update () { },
        unbind (el, binding) {
            // 解除事件监听
            document.removeEventListener('click', el.__vueClickOutside__)
            delete el.__vueClickOutside__
        }
      }
    }

  }
</script>

<style scoped>
  /* 外层div */
  .content-arrbox {
    /* height: auto; */
    width: 35vw;
    height: 10vh;
    box-sizing: border-box;
    background-color: white;
    border: 2px solid #dcdee2;
    border-radius: 4px;
    font-size: 12px;
    text-align: left;
    word-wrap: break-word;
    overflow:auto;
  }

  .content-arrbox-active {
    /* height: auto; */
    width: 35vw;
    height: 10vh;
    box-sizing: border-box;
    background-color: white;
    border: 2px solid #00aaff;
    border-radius: 4px;
    font-size: 12px;
    text-align: left;
    word-wrap: break-word;
    overflow:auto;
  }

  .content-arrbox-fail {
    /* height: auto; */
    width: 35vw;
    height: 10vh;
    box-sizing: border-box;
    background-color: white;
    border: 2px solid #ff3b00;
    border-radius: 4px;
    font-size: 12px;
    text-align: left;
    word-wrap: break-word;
    overflow:auto;
  }
</style>
