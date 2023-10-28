<template>
  <div>
    <el-row>
      <el-col :span="3">
        <span>ELSE IF</span>
      </el-col>
      <el-col :span="20">
        <div v-clickOutside="clickOutsideShow" contenteditable="false" :class="this.isShow === 1 ? 'content-arrbox-active' : 'content-arrbox'" v-on:click="focusElseSpan()" >
          <draggable
            v-model="tagsElse"
            group="compute">
            <div v-for="(item,index) in tagsElse" class="spanbox" contenteditable="false" >
              <!-- 选择区选择后格式 -->
              <div v-if="item.type">
                <el-popover
                  placement="bottom"
                  trigger="hover">
                  <span>Name: {{item.dataHoverShow[0].Name}}</span><br>
                  <span>DataFormatType: {{item.dataHoverShow[0].DataFormatType}}</span><br>
                  <span>ParameterSize: {{item.dataHoverShow[0].ParameterSize}}</span><br>
                  <span>ATA: {{item.dataHoverShow[0].ATA}}</span><br>
                  <span>Guid: {{item.dataHoverShow[0].Guid}}</span><br>
                  <span slot="reference" class="tagspandrag">{{item.value}}</span>
                  <i slot="reference" class="spanclose" @click="removeElseTag(index,item)"></i>
                </el-popover>
              </div>
              <!-- 自行键入格式-->
              <div v-if="!item.type">
                <span class="tagspantype">{{item.value}}</span>
                <span class="spanclose" @click="removeElseTag(index,item)"></span>
              </div>
            </div>

            <!-- <span ref="ElseContent" contenteditable="true" class="tagspaninsert" @keyup.enter="addFromElseSpan()"></span> -->

            <PopoverElseSel
            :scroll-page-load="true"
            :content-array="contentInfoElse"
            ref="ElseContent"
            :refName="getRandomString(32)"
            >
            </PopoverElseSel>

          </draggable>

        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
  import draggable from "vuedraggable"
  import PopoverElseSel from '../PopoverElseSel'
  export default {
    components:{
      draggable,
      PopoverElseSel
    },

    data() {
      return {
        contentInfoElse:[],
        elseString:'',
        tagsElse:[],
        indexNum:0,
        isShow:0
      }
    },
    methods: {
      //获得else页面中所需的全部信息
      dataReceive(data){
        this.contentInfoElse=data
      },
      focusElseSpan(){
        this.isShow=1
        this.$nextTick(() => {
        this.$refs.ElseContent.test()
        this.$bus.$emit('idBindClick',this.indexNum)
        })
      },
      removeElseTag(index, item) {
        this.tagsElse.splice(index, 1)
      },

      addFromElseSpanShow(data){
        this.tagsElse.push(data)
      },
      addFromElseSpan(data){

        this.elseString=data
        // let temp = {
        //   value:data,
        //   type: false,
        //   guid:'',
        //   dataHoverShow:{},
        // }
        // if(this.$refs.ElseContent.textContent){
          // this.tagsElse.push(temp)
        //   this.$refs.ElseContent.textContent=''
        // }
        // else return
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
      },


      addFrom(data){
        this.tagsElse.push(data)
      },

      addIndex(data){
        this.indexNum=data
        console.log(this.indexNum)
      },

      clickOutsideShow(){
        this.isShow=0
        this.$nextTick(() => {
          let temp = {
            value:this.elseString,
            type: false,
            guid:'',
            dataHoverShow:{},
          }
          if(this.elseString){
            this.tagsElse.push(temp)
            this.$refs.ElseContent.clearAll()
            this.elseString=''
            this.$refs.ElseContent.show_popover=false
          }
          else return

          // let temp = {
          //   value:this.$refs.ElseContent.textContent,
          //   type: false,
          //   guid:'',
          //   dataHoverShow:{},
          // }
          // if(this.$refs.ElseContent.textContent){
          //   this.tagsElse.push(temp)
          //   this.$refs.ElseContent.textContent=''
          // }
          // else return
        })
      },


    mounted() {
      this.$bus.$on('idBindButton',(data)=>{
				this.indexNum=data
			})



      this.$bus.$on('valueReceiveElse',(data)=>{
        this.elseString=data

      })


    },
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
                      binding.value(e)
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
  .el-button {
    width: 4rem;
    margin-left: 10px;
    text-align: center;
    display: flex;
    justify-content: center;
    position: absolute;
    bottom: 5px;
  }
  .content-arrbox {
    /* height: auto; */
    width: 40vw;
    height: 20vh;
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
    width: 40vw;
    height: 20vh;
    box-sizing: border-box;
    background-color: white;
    border: 2px solid #00aaff;
    border-radius: 4px;
    font-size: 12px;
    text-align: left;
    word-wrap: break-word;
    overflow:auto;
  }
  .el-row {
    margin-bottom: 10px;
  }
  .spanbox {
    display: inline-block;
    font-size: 14px;
    margin: 3px 0px 3px 5px;
    background-color: #8cc4ff;
    border: 1px solid #e8eaec;
    border-radius: 3px;

  }
  .spanclose:after {
    content: "x";
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    line-height: 27px;
  }
  .spanclose {
    padding: 0 10px 5px 0;
    opacity: 1;
    -webkit-filter: none;
    filter: none;
  }
  .tagspandrag {
    height: 24px;
    line-height: 22px;
    max-width: 99%;
    position: relative;
    display: inline-block;
    padding-left: 8px;
    color: #004ea2;
    font-weight: 700;
    font-size: 12px;
    cursor: pointer;
    opacity: 1;
    vertical-align: middle;
    overflow: hidden;
    transition: 0.25s linear;
  }
 .tagspaninsert {
    padding-top:2px;
    padding-bottom:2px;
    margin-left: 3px;
    background-color:;
    display: inline;
    color: #000000;
    width: auto;
    font-weight: 700;
    font-size: 14px;
    cursor: text;
    opacity: 1;
    vertical-align:auto;
    overflow: hidden;
    transition: 0.25s linear;
    outline: none;
  }
  .tagspantype {
    height: 24px;
    line-height: 22px;
    max-width: 99%;
    position: relative;
    display: inline-block;
    margin-left: 8px;
    color: #000000;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    opacity: 1;
    vertical-align: middle;
    overflow: hidden;
    transition: 0.25s linear;
    border-radius: 1rem;

  }

</style>
