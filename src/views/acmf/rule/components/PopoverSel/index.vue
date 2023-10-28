<template>
  <el-popover
    placement="bottom-end"
    popper-class="popview"
    v-model="show_popover"
    trigger="manual"
    offset="-400"
  >
    <!-- :ref="refName" -->
    <div slot="reference" class="customDropDownClass" @click.stop>
       <div
        class="tagspaninsert"
        style="display: inline;"
        contenteditable="true"
        @input="inputValue()"
        :class="refName"
        @keydown="aviodMove"
        ref="onlyIndex"
        >
      </div>
    </div>
    <div class="selPosition">
      <div class="customDropDownClass" @click.stop>
        <div
          :class="'dropDown-'+refName+'-scroll'"
          class="drop-down"
          :style="{'width':dropDownWidth,'height':dropDownHeight,'bottom':dropDownBottom,'top':dropDownTop}"
          @scroll="dropDownScrollFun">
        <div v-for="(item,index) in showContentArray" @click.stop :key="index" class="drop-down-item" @click="itemClick(item)">
          <div class="contentDiv" :class="{'activeContent':index === selectIndex}">
            <div class="content" :class="['ellipsis-' + ellipsisNumber]" v-html="item.label" />
            <div class="item-icon">
              <slot name="item-icon" :selectRow="{$index:index,data:item}" />
            </div>
            </div>
          <!-- <el-divider class="dividerClass" /> -->
          </div>
        </div>
      </div>
    </div>
  </el-popover>

</template>

<script>
import $ from 'jquery'
import { nextTick } from 'vue'

export default {
  name: 'CustomDropDown',
  props: {
    // 输入框的值
    value: {
      type: String,
      default: ''
    },
    // 输入框类型  textarea、input
    type: {
      type: String,
      default: 'textarea'
    },
    // 参数配置
    options: {
      type: Object,
      default() {
        return {
          'key': 'key', // 下拉框key对应的field
          'value': 'value' // 下拉value对应的field
        }
      }
    },
    // 超出省略行数 0为不省略
    ellipsisNumber: {
      type: Number,
      default: 0
    },
    // 内容数组 item为{key:'',value:''}
    contentArray: {
      type: Array,
      default() {
        return []
      }
    },
    // 是否开启远程加载数据
    remote: {
      type: Boolean,
      default: false
    },
    // 是否开启滚动分页加载数据
    scrollPageLoad: {
      type: Boolean,
      default: false
    },
    // 滚动分页加载每页条数
    scrollSize: {
      type: Number,
      default: 10
    },
    // 远程加载数据方法
    remoteLoadFun: {
      type: Function,
      default() {
        return (query, curPage, size, callback) => {}
      }
    },
    // 映射项ref名称
    refName: {
      type: String,
      default() {
         //return this.$string.UUIDRandomString(32)
         return 'hahah'

      }
    },
    // 下拉列表高度
    dropDownHeight: {
      type: String,
      default() {
        return '300px'
      }
    },
    // 下拉列表宽度
    dropDownWidth: {
      type: String,
      default() {
        return '350px'
      }
    },
    // 输入提示
    placeholder: {
      type: String,
      default: '请选择'
    },
    // 在这个class名下就不隐藏
    noHideClass: {
      type: String,
      default: 'noHideClass'
    }
  },
  data() {
    return {
      showContentArray: [], // 显示的内容列表
      remoteContentArray: [], // 获取的远程数据数组
      customValue: '', // 自定义输入框的值
      curPage: 1, // 当前页数
      selectIndex: -1, // 选中下标
      dropDownBottom: 0,
      dropDownTop: 0,
      scrollBottomLoadDistance: 3, // 滚动到距离底部x距离时进行加载数据
      moreLoading: false, // 加载更多loading
      showDropDown: false ,// 下拉框显示标记
      keyIndex:0,
      show_popover:false,
      cursorPosition: 0,
      replaceStr: '',
      rules:{
        customValue:[{required: true, message: '请选择活动区域', trigger: 'change' }]
      },
      checkString:""
    }
  },
  watch: {
    // 监听下拉框的显示标记
    showDropDown(value) {
      // 当前为隐藏时 跳过
      if (!value) {
        return
      }
      this.$nextTick(() => {
        const brotherArray = this.$parent.$children
        if (brotherArray && brotherArray.length) {
          // 循环隐藏非当前项的下拉框
          brotherArray.forEach(item => {
            if (item.refName !== this.refName) {
              item.showDropDown = false
            }
          })
        }
      })
    }
  },
  mounted() {
    this.$nextTick(() => {
      // 给document添加点击事件 点击空白处 关闭下拉框
      document.addEventListener('click', this.hideDropDown)
      // 获取输入框对象
      // eslint-disable-next-line no-undef
      let forwardstep=0
      let tmp_filter=[]
      const inputObj = $('.customDropDownClass').find('.' + this.refName)
      if (inputObj && inputObj.length) {
        const that = this
        // 方向键监听
        inputObj[0].addEventListener('keyup', (event) => {
          // 上
          if (event.keyCode === 38) {
            // 当前选中第一个元素时,重置下标为最后一个元素  不是第一个元素时,下标-1 (等于-1时,如果按上键 则跳转到最后一个元素)
            that.selectIndex = that.selectIndex === 0 ? that.showContentArray.length - 1 : that.selectIndex === -1 ? that.showContentArray.length - 1 : that.selectIndex - 1
            that.$nextTick(() => {
              // 向上滚动
              that.scrollUpFun()
            })
            this.keyIndex=1
            forwardstep=that.selectIndex
            tmp_filter=that.showContentArray


          // 下
          } else if (event.keyCode === 40) {
            // 当前选中最后一个元素时,重置下标为0  不是最后一个元素时,下标+1
            that.selectIndex = that.selectIndex === that.showContentArray.length - 1 ? 0 : that.selectIndex + 1
            that.$nextTick(() => {
              // 向下滚动
              that.scrollDownFun()
            })
            // 回车时 且下拉框显示 且下拉框选中值不为 -1
            this.keyIndex=1
            forwardstep=this.selectIndex
            tmp_filter=that.showContentArray
          }
          else if (event.keyCode === 13) {
            if(this.keyIndex===1&&forwardstep !== -1){
              // 赋值
              that.customValue = tmp_filter[forwardstep].value

              let tmpArray=[]
              tmpArray.push(tmp_filter[forwardstep].info)

              let temp={
                value:tmp_filter[forwardstep].value,
                type:true,
                guid:tmp_filter[forwardstep].Guid,
                dataHoverShow:tmpArray
              }

              let reg = /\/\/(.*)$/
              this.pasteHtmlAtCaret(tmp_filter[forwardstep].value)
              this.$refs.onlyIndex.textContent=this.$refs.onlyIndex.textContent.replace(this.replaceStr,"")
              this.$refs.onlyIndex.focus()
              document.execCommand('selectAll', false, null);
              document.getSelection().collapseToEnd();
              // this.$refs.onlyIndex.textContent=this.$refs.onlyIndex.textContent.replace("//","")
              this.keyIndex=0
              this.show_popover = 0
              // 更新外部值
            }
            else{
              let temp = {
                value:this.$refs.onlyIndex.textContent,
                type: false,
                guid:'',
                dataHoverShow:{},
              }
            }
          }
        })
      }
    })

    // 文本域自动调整高度
    $.fn.autoTextarea = function(options) {
      const defaults = {
        maxHeight: null,
        // 文本框是否自动撑高，默认：null，不自动撑高；如果自动撑高必须输入数值，该值作为文本框自动撑高的最大高度
        minHeight: $(this).height() // 默认最小高度，也就是文本框最初的高度，当内容高度小于这个高度的时候，文本以这个高度显示
      }

      const opts = $.extend({}, defaults, options)

      return $(this).each(function() {
        let height
        const style = this.style
        this.style.height = opts.minHeight + 'px'
        if (this.scrollHeight > opts.minHeight) {
          if (opts.maxHeight && this.scrollHeight > opts.maxHeight) {
            height = opts.maxHeight
            style.overflowY = 'scroll'
          } else {
            height = this.scrollHeight
            style.overflowY = 'hidden'
          }
          style.height = height + 'px'
        }

        $(this).bind('paste cut keydown keyup focus blur ready',
          function() {
            let height
            const style = this.style
            this.style.height = opts.minHeight + 'px'
            if (this.scrollHeight > opts.minHeight) {
              if (opts.maxHeight && this.scrollHeight > opts.maxHeight) {
                height = opts.maxHeight
                style.overflowY = 'scroll'
              } else {
                height = this.scrollHeight
                style.overflowY = 'hidden'
              }
              style.height = height + 'px'
            }
          })
      })
    }
  },
  destroyed() {
    // 给document移除点击事件
    document.removeEventListener('click', this.hideDropDown)
  },

  provide() {
   return {
    setChildrenRef: (name, ref) => {
     this[name] = ref
    },
    getChildrenRef: name => {
     return this[name]
    },
    getRef: () => {
     return this
    }
   }
  },


  methods: {
    //intro:初始化div中的内容
    inputInitial(str){
      this.$refs.onlyIndex.textContent = str
    },

    //@intro:保存div中的内容：
    saveComputeBox(){
      return this.$refs.onlyIndex.textContent
    },

    //@intro:向div中光标位置添加内容
    pasteHtmlAtCaret(html) {
      var sel, range;
      if (window.getSelection) {
          // IE9 and non-IE
          sel = window.getSelection();
          if (sel.getRangeAt && sel.rangeCount) {
              range = sel.getRangeAt(0);
              range.deleteContents();

              // Range.createContextualFragment() would be useful here but is
              // only relatively recently standardized and is not supported in
              // some browsers (IE9, for one)
              var el = document.createElement("div");
              el.innerHTML = html;
              var frag = document.createDocumentFragment(), node, lastNode;
              while ( (node = el.firstChild) ) {
                  lastNode = frag.appendChild(node);
              }
              range.insertNode(frag);

              // Preserve the selection
              if (lastNode) {
                  range = range.cloneRange();
                  range.setStartAfter(lastNode);
                  range.collapse(true);
                  sel.removeAllRanges();
                  sel.addRange(range);
              }
          }
      } else if (document.selection && document.selection.type != "Control") {
          // IE < 9
          document.selection.createRange().pasteHTML(html);
      }
    },
    inputValue(){
      this.$nextTick(()=>{
        this.$store.commit("computeStr", this.$refs.onlyIndex.textContent)
        this.checkString = this.$refs.onlyIndex.textContent
      })
      this.customValue = this.$refs.onlyIndex.textContent
      let reg = /\/\/(.*)$/
      console.log("this.customValue", this.customValue)
      if(reg.test(this.customValue))
        this.customValue = this.customValue.match(reg)[1]
      if(this.customValue)
      {
        this.replaceStr = "\/\/" + this.customValue
        this.inputFocus(this.customValue)
      }
      else
        this.show_popover = 0
    },

    // 阻止在按方向键时
    aviodMove(event){
      if(event.keyCode==38||event.keyCode==40||event.keyCode==13)
        event.preventDefault()
    },
    focusCompute(){
      this.$refs.onlyIndex.focus()
    },

    // 向上滚动方法
    scrollUpFun() {
      // 获取下拉框对象
      // eslint-disable-next-line no-undef
      const scroll = $('.customDropDownClass').find('.dropDown-' + this.refName + '-scroll')
      // 获取到下拉框中选中的内容
      const activeContent = scroll.find('.activeContent')
      // 下拉框dom对象
      const scrollDom = scroll && scroll.length ? scroll[0] : null
      // 获取到dom节点
      const activeDom = activeContent && activeContent.length ? activeContent[0] : null
      // 下标等于最后一个元素时
      if (this.selectIndex === this.showContentArray.length - 1) {
        // 滚动到底部  底部的距离顶部值 =  用整个滚动条的高度 - 可视区域的高度
        scrollDom.scrollTop = scrollDom ? scrollDom.scrollHeight - scrollDom.offsetHeight : 0
        return
      }
      // 选中元素的距离顶部高度
      const activeOffSetTop = activeDom ? activeDom.offsetTop : 0
      // 当前滚动条的 距离顶部高度
      const scrollScrollTop = scrollDom ? scrollDom.scrollTop : 0
      // 如果选中元素的距离顶部高度 小于 滚动条距离顶部的高度 说明 当前项未显示完全
      if (activeOffSetTop < scrollScrollTop) {
        // 向上滚动 差值
        scrollDom.scrollTop = scrollScrollTop - (scrollScrollTop - activeOffSetTop)
      }
    },
    // 向下滚动方法
    scrollDownFun() {
      // 获取下拉框对象
      // eslint-disable-next-line no-undef
      const scroll = $('.customDropDownClass').find('.dropDown-' + this.refName + '-scroll')
      // 获取到下拉框中选中的内容
      const activeContent = scroll.find('.activeContent')
      // 下拉框dom对象
      const scrollDom = scroll && scroll.length ? scroll[0] : null
      // 获取到dom节点
      const activeDom = activeContent && activeContent.length ? activeContent[0] : null
      // 下标为0时
      if (this.selectIndex === 0) {
        // 滚动到顶部
        scrollDom.scrollTop = 0
        return
      }
      // 可视区域底部距离顶部高度 = 滚动条距离顶部的高度 + 可视区域高度
      const visibleBottomHeight = scrollDom ? scrollDom.scrollTop + scrollDom.clientHeight : 0
      // 当前项底部距离顶部高度 = 绝对高度 + 当前项实际高度
      const curItemVisibleBottomHeight = activeDom ? activeDom.offsetTop + activeDom.offsetHeight : 0
      // 当前项距离顶部高度 小于 可视区域底部距离顶部高度时  说明 当前项未完全显示
      if (curItemVisibleBottomHeight > visibleBottomHeight) {
        // 向下滚动 差值 再多偏移2px 显示更多内容
        scrollDom.scrollTop = scrollDom.scrollTop + (curItemVisibleBottomHeight - visibleBottomHeight) + 2
      }
    },
    // 下拉框滚动条监听
    dropDownScrollFun(val) {
      // 获取下拉框对象
      const scroll = document.querySelector('.dropDown-' + this.refName + '-scroll')
      /**
       * 处理div内部滚动条滚动到底部后导致 再次滚动时触发外部的滚动条
       * 处理方法为：
       * 当前内部滚动条滚动到距离底部小于等于2px时,将其滚动条位置 重置为距离底部2px
       * scrollTop: 可视区域顶部与滚动条顶部的距离
       * scrollHeight: 整个滚动条的高度
       * clientHeight: 可视区域的高度
        */
      // 当前滚动条距离底部还剩2px时
      if (scroll.scrollHeight - (scroll.scrollTop + scroll.clientHeight) <= 2) {
        // 定位到距离底部2px的位置
        scroll.scrollTop = (scroll.scrollHeight - scroll.clientHeight - 2)
      }
      // 当前滚动条距离底部还剩 指定高度时
      if (scroll.scrollHeight - (scroll.scrollTop + scroll.clientHeight) <= this.scrollBottomLoadDistance) {
        // 触发加载数据方法
        this.scrollPageLoadFun()
      }
    },
    // 滚动分页加载数据方法
    scrollPageLoadFun() {
      // 开启远程加载 且 开启滚动分页加载
      if (this.remote && this.scrollPageLoad) {
        // 开启加载更多loading
        this.moreLoading = true
        // 页码自增
        this.curPage++
        // 调用远程加载方法 传入分页参数
        this.remoteLoadFun(this.customValue, this.curPage, this.scrollSize, (dataList) => {
          if (dataList && dataList.length) {
            // 远程数据追加
            this.remoteContentArray = this.remoteContentArray.concat(dataList)
            // 调用过滤数据
            this.filterShowArray(this.customValue)
          }
          this.moreLoading = false
        })
      }
    },
    // 输入框聚焦
    inputFocus(val) {
      // 开启远程加载数据
      if (this.remote) {
        // 远程加载数据成功后的回调
        const callBack = (dataList) => {
          // 远程数据重新赋值
          this.remoteContentArray = dataList
          // 调用过滤数据
          this.filterShowArray(val)
        }
        // 开启滚动分页加载
        if (this.scrollPageLoad) {
          // 调用远程加载方法 传入分页参数
          this.remoteLoadFun(val, this.curPage, this.scrollSize, callBack)
        } else {
          // 调用远程加载方法  无需分页 查询全部数据
          this.remoteLoadFun(val, 0, 0, callBack)
        }
      } else {
        // 过滤数据 显示下拉框
        this.filterShowArray(this.customValue)
      }
      // 获取输入框对象
      // eslint-disable-next-line no-undef
      const inputObj = $('.customDropDownClass').find('.' + this.refName)
      if (inputObj && inputObj.length) {
        // 当前输入框底部距离页面顶部的高度
        const clientRectBottom = inputObj.parent()[0].getBoundingClientRect().bottom
        // 当前输入框的高度
        const inputHeight = inputObj.parent()[0].clientHeight
        // 当前下拉框本身的高度
        const dropDownHeightVal = Number(this.dropDownHeight.replace('px', ''))
        // 当前可视区域的高度
        const pageHeight = document.body.clientHeight
        // 下拉框显示部分超出了可视区域
        if ((clientRectBottom + dropDownHeightVal) > pageHeight) {
          // 向上偏移 下拉框本身高度 额外加2
          this.dropDownBottom = (inputHeight + 2) + 'px'
          this.dropDownTop = 'auto'
        } else {
          // 向下偏移 下拉框本身高度 额外加2
          this.dropDownBottom = 'auto'
          this.dropDownTop = (inputHeight + 2) + 'px'
        }
      }
    },
    // 隐藏下拉框方法
    hideDropDown() {
      // 如果点击的不是这个class或者这个class的子节点则隐藏
      if (!($(window.event.target).closest('.' + this.noHideClass).length)) {
        this.showDropDown = false
      }
    },
    // 输入框值变化
    inputChange(val) {
      // 开启远程加载数据
      if (this.remote) {
        // 远程加载数据成功后的回调
        const callBack = (dataList) => {
          // 远程数据重新赋值
          this.remoteContentArray = dataList
          // 调用过滤数据
          this.filterShowArray(val)
        }
        // 开启滚动分页加载
        if (this.scrollPageLoad) {
          // 每次发生变化 重置页数为1
          this.curPage = 1
          // 调用远程加载方法 传入分页参数
          this.remoteLoadFun(val, this.curPage, this.scrollSize, callBack)
        } else {
          // 调用远程加载方法  无需分页 查询全部数据
          this.remoteLoadFun(val, 0, 0, callBack)
        }
      } else {
        // 过滤数据 显示下拉框
        // this.filterShowArray(this.customValue)
        // 过滤数据
        this.filterShowArray(val)


      }
      // 更新外部值
      // this.$emit('input', val)
    },
    // 在外部删除时同步数据，判断是否开启了远程加载
    initDataList(data) {
      if (this.remote) {
        this.remoteContentArray = data
        this.filterShowArray()
      }
    },
    // 过滤显示数据
    filterShowArray(filterValue) {
      // 获取下拉数据 如果是开启远程加载 则获取远程数据 否则获取传入数据
      const dropDownArray = (this.remote ? this.remoteContentArray : this.contentArray) || []
      // 过滤数据  如果传入值则置空数组 未传入值取全部数据
      let filterArray = filterValue ? [] : dropDownArray
      // 完全匹配下标
      let allMatchingIndex = -1
      // 如果过滤值不为空
      if (filterValue) {
        // 根据过滤值  从下拉数据中 进行模糊匹配  获取过滤后的数据
        filterArray = dropDownArray.filter(item => {
          return item && item[this.options.value] && item[this.options.value].toLowerCase().indexOf(filterValue.toLowerCase()) !== -1
        })
        // 高亮显示值处理
        filterArray.forEach((item, index) => {
          // 获取内容值
          const value = item[this.options.value] || ''
          // 设置显示值增加加粗效果
          let temp=value.replace(filterValue.toLowerCase(), '<b>' + filterValue.toLowerCase() + '</b>')
          temp=temp.replace(filterValue.toUpperCase(), '<b>' + filterValue.toUpperCase() + '</b>')
          item.label = temp
          // item.label = value.replace(filterValue.toUpperCase(), '<b>' + filterValue.toUpperCase() + '</b>')
          // item.label = value.replace(filterValue, '<b>' + filterValue + '</b>')
          // 如果内容值与过滤值完全一致 则设置对应下标 否则取-1
          allMatchingIndex = value === filterValue ? index : -1
        })
      } else {
        // 处理显示值
        filterArray.forEach(item => {
          item.label = item[this.options.value]
        })
      }
      // 设置到显示值数组中

      this.showContentArray = JSON.parse(JSON.stringify(filterArray))
      // 下拉框显示隐藏处理 如果没有匹配数据 则不显示
      this.show_popover = this.showContentArray.length > 0
      // 设置选中下标
      this.selectIndex = allMatchingIndex
      if(this.$refs.onlyIndex.textContent==='')
        this.show_popover=false
    },
    // 选项点击
    itemClick(item) {
      // 赋值
      this.customValue = item[this.options.value]
      // 更新外部值
      // this.$emit('input', this.customValue)
      let temp={
        value:item.value,
        type:true,
        guid:item.Guid,
        dataHoverShow:[item.info]
      }
      this.$refs.onlyIndex.textContent=this.$refs.onlyIndex.textContent.replace(this.replaceStr,"")
      this.$refs.onlyIndex.textContent=this.$refs.onlyIndex.textContent+item.value
      this.$refs.onlyIndex.focus()
      document.execCommand('selectAll', false, null);
      document.getSelection().collapseToEnd();
      this.show_popover = false
    }
  }
}
</script>

<style lang="scss" scoped>
.customDropDownClass{
  display: inline;
  // position: absolute;
  .input-icon{
    cursor: pointer;
    position: absolute;
    bottom: 0;
    right:0;
  }
  .drop-down{
    &::-webkit-scrollbar {
      width:4px
    }
    &::-webkit-scrollbar-thumb {
      background:transparent;
      border-radius:4px
    }
    &:hover::-webkit-scrollbar-thumb {
      background:hsla(0,0%,53%,.4)
    }
    &:hover::-webkit-scrollbar-track {
      background:hsla(0,0%,53%,.1)
    }

    // width: 250px;

    width: auto;
    height: 100px;
    overflow-y: scroll;
    background-color: #FFF;

    border: 2px solid #E0E4ED;
    box-shadow: 2px 2px 8px #d8d5d5;
    border-radius: 5px;
    // z-index: 999999;
  }
  .drop-down-item{
    align-content:center;
    height: 30px;
    .contentDiv{
      // margin-bottom: -35px;
      // margin-top:5px ;
      padding-top: 7px;
      display: flex;
      align-items:center;
    }
    .contentDiv:hover{
      background-color: #dde0e2;
      .item-icon{
        display: inline;
      }
    }
    .item-icon{
      display: none;
      position: absolute;
      right: 0;
      transition: 0.3s;
    }
    .activeContent{
      color: #1890ff;
    }
    .content{
      text-align: left;
      padding-left:5px;
      margin-bottom:5px;
      cursor: pointer;
    }
    // /deep/.dividerClass{
    //   // margin:2px 0 !important;
    //   background-color: #e2e2e2 !important;
    // }
  }
}
</style>

<style>
  .tagspantype {
    height: 22px;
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
  .el-popover.popview {
    min-width: 0px;
    padding: 0;

  }
  .tagspaninsert {
      border: none;
      margin-left: 3px;
      background-color:;
      display:inline;
      color: #000000;
      width: 35vw;
      font-weight: 500;
      font-size: 14px;
      opacity: 1;
      vertical-align:auto;
      overflow: hidden;
      transition: 0.25s linear;
      outline: none;
      border-color: #55ff00;
   }
  .popview .popper__arrow::after {
    display: none;
  }

  .popview.el-popper[x-placement^=bottom] .popper__arrow{
    display: none;

  }
  .selPosition{
    position: absolute;
    left: 20vw;
  }

</style>
