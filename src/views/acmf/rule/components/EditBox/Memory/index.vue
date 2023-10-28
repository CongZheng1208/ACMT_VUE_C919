<template>
  <div>
    <el-row style="margin-top: 10px;">
      <el-col :push="2" :span="4">
      <el-select style="width: 180px;" size="small" v-model="memoryType" placeholder="">
        <el-option
          v-for="item in optionsMemory"
          :key="item.value"
          :label="item.label"
          :value="item.value"
          >
        </el-option>
      </el-select>
      </el-col>
      <el-col :push="4" :span="18">
        <div
          v-clickOutside="clickOutsideShow"
          class="content-arrbox"
          :class="this.isShowFirst === 1 ? 'content-arrbox-active' : 'content-arrbox'"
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
    </el-row>
  </div>
</template>

<script>
  import PopoverSel from '../../PopoverSel'
  export default{
    computed: {
      inputDiv() {
        let reg = /([^//]+)$/
        return this.$refs["popOverSel"].textContent.match(reg)[1]
      },
    },
    watch:{
      // @intro:对输入框进行监听来实现select框的显示与隐藏
      inputDiv:{
        Immediate:true,
        handler(newValue,oldValue){
          let tmp =this.$store.state.checkParameter.filter((item) => {
            return item.Name.toLowerCase().indexOf(newValue.toLowerCase()) != -1
            }
          )
          if(newValue){
            if(this.searched_popover.length!==0)
              this.$refs.showPopOver.show()
          }
        }
      },
    },
    components:{
      PopoverSel
    },
    data() {
      return{
        memoryIndex:[{}],
        timerIndex:[{}],
        isShowFirst: 0,
        activeNames: ["1"],
        memoryType: "",
        optionsMemory: [
          {
            value: 'Clear memory',
            label: 'Clear memory'
          },
          {
            value: 'Store in memory',
            label: 'Store in memory'
          },
          {
            value: 'Add to memory',
            label: 'Add to memory'
          },
          {
            value: 'Subtract from memory',
            label: 'Subtract from memory'
          }
          ],
      }
    },
    methods:{
      //@intro: 点击框外颜色变化
      clickOutsideShow(){
        this.isShowFirst = 0
      },

      //@intro: Memory初始化
      memoryBoxInitial(info){
        this.memoryType = info["type"]
        this.$refs["popOverSel"].inputInitial(info["content"])
      },

      //@intro: Memory中信息保存
      saveMemoryBox(){
        return this.$refs.popOverSel.saveComputeBox()
      },

      //@intro: 点IF框获取该框中Span的焦点
      focusSpan(){
        this.$refs.popOverSel.focusCompute()
        // this.$refs.popOverSel.inputFocus("")
        this.isShowFirst=1
        // this.inputDiv=''
      },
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
</style>
