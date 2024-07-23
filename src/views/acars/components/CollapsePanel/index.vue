<template>
  <div>
    <h3 class="list-item">
      <i
        style="cursor: pointer; display: inline-block;"
        :class="['fas', isCollapsed ? 'el-icon-arrow-right' : 'el-icon-arrow-down']"
        @click="selectAcarsInfo"
      >{{ title
      }}</i>
      <button class="el-icon-delete" @click="deleteAcarsInfo()" />
    </h3>
    <div v-if="!isCollapsed" class="collapse-content">
      <!-- 折叠内容 -->
      <el-row>
        <el-col :span="12">
          <el-row>
            <div class="form-group" :class="{ 'form-group-error': $v.name.$error }">
              <el-col class="form__label" :span="8">
                <label>Name</label>
              </el-col>
              <el-col :push="2" :span="10">
                <el-row>
                  <input v-model.trim="$v.name.$model" size="mini" class="form__input">
                </el-row>
                <el-row>
                  <div v-if="!$v.name.required" class="error">Name is required</div>
                  <div v-if="!$v.name.minLength" class="error">Name must have at least {{ $v.name.$params.minLength.min }}
                    letters.</div>
                </el-row>
              </el-col>
            </div>
          </el-row>
          <el-row>
            <el-col class="form__label" :span="8">
              <label>Enable Report</label>
            </el-col>
            <el-col :push="2" :span="10">
              <input v-model="ableReport" type="checkbox"></input>
            </el-col>
          </el-row>
          <el-row>
            <div class="form-group" :class="{ 'form-group-error': $v.prefix.$error }">
              <el-col class="form__label" :span="8">
                <label>prefix</label>
              </el-col>
              <el-col :push="2" :span="10">
                <input v-model.trim="$v.prefix.$model" size="mini" class="form__input">
              </el-col>
              <!-- <div class="error" v-if="!$v.prefix.required">Name is required</div>
                  <div class="error" v-if="!$v.prefix.minLength">Name must have at least {{$v.prefix.$params.minLength.min}} letters.</div> -->
            </div>
          </el-row>
          <el-row>
            <div class="form-group" :class="{ 'form-group-error': $v.reportID.$error }">
              <el-col class="form__label" :span="8">
                <label>report ID</label>
              </el-col>
              <el-col :push="2" :span="10">
                <input v-model.trim="$v.reportID.$model" class="form__input" type="number">
              </el-col>
              <!-- <div class="error" v-if="!$v.reportID.required">Name is required</div> -->
            </div>
          </el-row>
          <el-row>
            <el-col class="form__label" :span="8">
              <label>Exceedance Report</label>
            </el-col>
            <el-col :push="2" :span="10">
              <input v-model="excReport" type="checkbox"></input>
            </el-col>
          </el-row>
          <!-- 由上面的check按钮来控制是否显示 -->

          <div v-show="excReport">
            <el-row>
              <div class="form-group" :class="{ 'form-group-error': $v.excParameter.$error }">
                <el-col class="form__label" :span="8">
                  <label>Exceedance Parameter</label>
                </el-col>
                <el-col :push="2" :span="10">
                  <div v-click-outside="blurShow" class="autocomplete" @input="onInputChange" @click="showOptions = true">
                    <input v-model.trim="$v.excParameter.$model" type="text" class="form__input">
                    <ul v-if="showOptions && filteredOptions.length" class="autocomplete-results">
                      <li v-for="option in filteredOptions" :key="option" @click="selectOption(option)">{{ option }}</li>
                    </ul>
                  </div>
                </el-col>
              </div>
            </el-row>
            <el-row>
              <div class="form-group" :class="{ 'form-group-error': $v.engineLocation.$error }">
                <el-col class="form__label" :span="8">
                  <label>Engine Location</label>
                </el-col>
                <el-col :push="2" :span="10">
                  <select v-model="$v.engineLocation.$model" class="form__input">
                    <option value="left">left</option>
                    <option value="right">right</option>
                  </select>
                </el-col>
              </div>
            </el-row>
            <el-row>
              <div class="form-group" :class="{ 'form-group-error': $v.triggerID.$error }">
                <el-col class="form__label" :span="8">
                  <label>Trigger ID</label>
                </el-col>
                <el-col :push="2" :span="10">
                  <input v-model="$v.triggerID.$model" class="form__input" type="number">
                </el-col>
              </div>
            </el-row>
          </div>
          <el-row>
            <div style="display: flex;">
              <el-button size="mini" type="info" @click="saveACARS">save</el-button>
              <el-button size="mini" type="info">cancel</el-button>
            </div>
          </el-row>
        </el-col>
        <el-col :span="12">
          <el-row>
            <el-col :span="11">
              <label>Header Parameter Recording Task</label>
            </el-col>
            <el-col :span="10">
              <div class="form-group">
                <div
                  v-click-outside="blurShowTask"
                  class="autocomplete"
                  @input="onInputChangeTask"
                  @click="showOptionsTask = true"
                >
                  <input v-model="headerTask" type="text" class="form__input">
                  <ul v-if="showOptionsTask && filteredOptionsTask.length" class="autocomplete-results">
                    <li
                      v-for="optionsTask in filteredOptionsTask"
                      :key="optionsTask"
                      @click="selectOptionTask(optionsTask)"
                    >{{ optionsTask }}</li>
                  </ul>
                </div>
              </div>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="11">
              <label>Ordered Parameter Recording Task List</label>
            </el-col>
            <el-col :span="10">
              <div class="form-group">
                <div
                  v-click-outside="blurShowTaskL"
                  class="autocomplete"
                  @input="onInputChangeTaskL"
                  @click="showOptionsTaskL = true"
                >
                  <input v-model="headerTaskL" type="text" class="form__input">
                  <ul v-if="showOptionsTaskL && filteredOptionsTaskL.length" class="autocomplete-results">
                    <li
                      v-for="optionsTaskL in filteredOptionsTaskL"
                      :key="optionsTaskL"
                      @click="selectOptionTaskL(optionsTaskL)"
                    >{{ optionsTaskL }}</li>
                  </ul>
                </div>
              </div>
            </el-col>

          </el-row>

          <el-row>
            <label>{{ labelTaskList }}</label>
            <div class="form-group">
              <div v-for="(task, index) in taskList" :key="index">
                <button class="el-icon-error" @click="removeItem(index)" />
                <span> {{ task.name }} </span>
                <select v-model="task.type">
                  <option value="First">First</option>
                  <option value="Last">Last</option>
                </select>
                <button v-show="index != 0" class="el-icon-top" @click="upItem(index)" />
                <button class="el-icon-bottom" @click="downItem(index)" />
              </div>
            </div>
          </el-row>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import { required, minLength, between } from 'vuelidate/lib/validators'
import { acarsInfoInsert, acarsInfoSelect, acarsInfoUpdate, acarsInfoDelete } from '../../../../api/acarsInfo.js'
import qs from 'qs'
export default {
  data() {
    return {
      name: '',
      // 方便数据库更新
      originName: '',
      isCollapsed: true,
      prefix: '',
      reportID: 0,
      excReport: false,
      excParameter: '',
      options: [],
      filteredOptions: [],
      showOptions: false,
      ableReport: '',

      headerTask: '',
      optionsTask: [],
      filteredOptionsTask: [],
      showOptionsTask: false,

      headerTaskL: '',
      optionsTaskL: [],
      filteredOptionsTaskL: [],
      showOptionsTaskL: false,

      engineLocation: '',
      triggerID: 0,

      labelTaskList: 'No ordered parameter recording tasks',
      taskList: [],
      listSelect: ''
    }
  },
  methods: {
    // 对每一个折叠区域的内容做初始化
    initAcars() {
      // Task加载
      this.optionsTask = this.$store.state.tasks.totalTask.map(item => item.taskName)
      this.optionsTaskL = this.$store.state.tasks.totalTask.map(item => item.taskName)
      this.options = this.$store.state.parameters.checkParameter.map(item => item.Name)
      console.log(this.$store.state.parameters.checkParameter)
    },

    // 对每一个acars报文进行查询
    selectAcarsInfo() {
      // 新建报文时不做查询功能
      if (this.name == '') {
        this.toggleCollapse()
        this.$v.$reset()
        return
      }

      this.toggleCollapse()
      // 查询数据封装
      const data = {}
      data['name'] = this.name
      data['type'] = 1
      // 将数据传递到后端php
      let tmpObj = data
      tmpObj = qs.stringify({
        data: tmpObj
      })
      acarsInfoSelect(tmpObj).then((res) => {
        const tmpData = res.data
        this.name = tmpData['name']
        this.originName = tmpData['name']
        this.ableReport = tmpData['enableReport']
        this.prefix = tmpData['prefix']
        this.reportID = tmpData['reportID']
        this.excReport = tmpData['exceedanceReport']
        this.excParameter = tmpData['exceedanceParameter']
        this.engineLocation = tmpData['engineLocation']
        this.triggerID = tmpData['triggerID']
        this.headerTask = tmpData['headerTask']
        this.taskList = qs.parse(tmpData['recordTask'])
      })
    },

    saveACARS() {
      // 进行验证操作
      let trigger = 0
      if (this.excReport == false) {
        this.$v.validationGroupExecOff.$touch()
        if (this.$v.validationGroupExecOff.$invalid == false) { trigger = 1 }
      } else {
        this.$v.$touch()
        if (this.$v.$invalid == false) { trigger = 1 }
      }
      console.log(this.$v)
      // 验证正确与否
      if (trigger == 0) {

      } else {
        // 按钮变灰
        this.$bus.$emit('alreadyCreate', false)
        if (this.originName == '') {
          console.log('this.triggerID', this.triggerID)
          // 验证通过,进行插入数据封装
          const data = {}
          data['name'] = this.name
          data['enableReport'] = this.ableReport
          data['prefix'] = this.prefix
          data['reportID'] = this.reportID
          data['exceedanceReport'] = this.excReport
          data['exceedanceParameter'] = this.excParameter
          data['engineLocation'] = this.engineLocation
          data['triggerID'] = this.triggerID
          data['headerTask'] = this.headerTask
          data['recordTask'] = qs.stringify(this.taskList)
          // 将数据传递到后端php
          let tmpObj = data
          tmpObj = qs.stringify({
            data: tmpObj
          })
          acarsInfoInsert(tmpObj).then((result) => {
            console.log(result.data)
            this.$bus.$emit('refreshAcars', true)
          })
        } else {
          // 验证通过,进行更新数据封装
          const data = {}
          data['name'] = this.name
          data['originName'] = this.originName
          data['enableReport'] = this.ableReport
          data['prefix'] = this.prefix
          data['reportID'] = this.reportID
          data['exceedanceReport'] = this.excReport
          data['exceedanceParameter'] = this.excParameter
          data['engineLocation'] = this.engineLocation
          data['triggerID'] = this.triggerID
          data['headerTask'] = this.headerTask
          data['recordTask'] = qs.stringify(this.taskList)
          // 将数据传递到后端php
          let tmpObj = data
          tmpObj = qs.stringify({
            data: tmpObj
          })
          acarsInfoUpdate(tmpObj).then((result) => {
            console.log(result.data)
            this.$bus.$emit('refreshAcars', true)
          })
        }
      }
    },
    // 删除acars报文中内容
    deleteAcarsInfo() {
      // 删除时如果是新建应该让按钮复原
      if (this.title == 'New ACARS Report') {
        this.$bus.$emit('refreshAcars', true)
      } else {
        // 有值时将数据删除
        const data = {}
        data['name'] = this.title
        // 将数据传递到后端php
        let tmpObj = data
        tmpObj = qs.stringify({
          data: tmpObj
        })
        acarsInfoDelete(tmpObj).then((result) => {
          console.log(result.data)
          this.$bus.$emit('refreshAcars', 'refresh')
        })
      }
    },

    // @intro: 删除列表中指定项
    removeItem(index) {
      this.taskList.splice(index, 1)
    },
    // @intro: 列表中指定项后移一位
    downItem(index) {
      if (index < this.taskList.length - 1) {
        const temp = this.taskList[index + 1]
        this.$set(this.taskList, index + 1, this.taskList[index])
        this.$set(this.taskList, index, temp)
      }
    },
    // @intro: 列表中指定项前移一位
    upItem(index) {
      const temp = this.taskList[index + 1]
      this.$set(this.taskList, index + 1, this.taskList[index])
      this.$set(this.taskList, index, temp)
    },

    blurShowTaskL() {
      this.$nextTick(() => {
        this.showOptionsTaskL = false
        if (!this.optionsTaskL.includes(this.headerTaskL)) {
          this.headerTaskL = ''
          this.showOptionsTaskL = false
        }
      })
    },

    filterOptionsTaskL() {
      this.filteredOptionsTaskL = this.optionsTaskL.filter(option =>
        option.toLowerCase().includes(this.headerTaskL.toLowerCase())
      )
    },
    selectOptionTaskL(option) {
      this.headerTaskL = option
      this.showOptionsTaskL = false
      const tmpObj = {
        name: option,
        type: ''
      }
      
      this.taskList = Array.from(this.taskList)
      console.log(this.taskList)
      this.taskList.push(tmpObj)
    },
    onInputChangeTaskL() {
      if (!this.filteredOptionsTaskL.includes(this.headerTaskL)) {
        this.showOptionsTaskL = true
      }
    },

    blurShowTask() {
      console.log('132')
      this.$nextTick(() => {
        this.showOptionsTask = false
        if (!this.optionsTask.includes(this.headerTask)) {
          this.headerTask = ''
          this.showOptionsTask = false
        }
      })
    },

    filterOptionsTask() {
      this.filteredOptionsTask = this.optionsTask.filter(option =>
        option.toLowerCase().includes(this.headerTask.toLowerCase())
      )
    },
    selectOptionTask(option) {
      this.headerTask = option
      this.showOptionsTask = false
    },
    onInputChangeTask() {
      if (!this.filteredOptionsTask.includes(this.headerTask)) {
        this.showOptionsTask = true
      }
    },

    blurShow() {
      this.$nextTick(() => {
        this.showOptions = false
        if (!this.options.includes(this.excParameter)) {
          this.excParameter = ''
          this.showOptions = false
        }
      })
    },

    filterOptions() {
      this.filteredOptions = this.options.filter(option =>
        option.toLowerCase().includes(this.excParameter.toLowerCase())
      )
    },
    selectOption(option) {
      this.excParameter = option
      this.showOptions = false
    },
    onInputChange() {
      if (!this.filteredOptions.includes(this.excParameter)) {
        this.showOptions = true
      }
    },

    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed
    }
  },
  validations: {
    name: {
      required,
      minLength: minLength(4)
    },
    prefix: {
      required,
      minLength: minLength(4)
    },
    reportID: {
      required
    },
    engineLocation: {
      required
    },
    excParameter: {
      required
    },
    triggerID: {
      required
    },

    validationGroupExecOff: ['name', 'prefix', 'reportID']

  },

  // 在 Vue 组件中
  directives: {
    clickOutside: {
      bind: function(el, binding, vnode) {
        el.clickOutsideEvent = function(event) {
          // 检查点击事件的目标元素是否在div之外的区域
          if (!(el === event.target || el.contains(event.target))) {
            // 触发指令绑定的事件
            vnode.context[binding.expression](event)
          }
        }
        // 添加document的点击事件监听器
        document.addEventListener('click', el.clickOutsideEvent)
      },
      unbind: function(el) {
        // 移除document的点击事件监听器
        document.removeEventListener('click', el.clickOutsideEvent)
      }
    }
  },
  props: {
    title: {
      type: String,
      required: true
    }
  },

  watch: {
    excParameter(newVal) {
      this.filterOptions()
    },
    headerTask(newVal) {
      this.filterOptionsTask()
    },
    headerTaskL(newVal) {
      this.filterOptionsTaskL()
    }

  },
  mounted() {
    this.filterOptions()
    this.filterOptionsTask()
    this.initAcars()
  }
}
</script>

<style scoped>
.list-item {
  background-color: #e7e7e7;
  padding: 10px;
  margin-bottom: 5px;
  text-align: left;
  font-size: 16px;
  align-items: center;
}

.collapse-content {
  background-color: #f8f8f8;
  padding: 10px;
}

.form__label {
  text-align: right;
}

.form-group {
  margin-top: 2px;
  margin-bottom: 2px;

  .form__input {
    width: 200px;
    border: 2px solid;
  }

  .form__input:focus {
    border-color: #000000;
    outline: none;
    border: 2px solid;
  }
}

.form-group-error {
  color: #ff0000;

  .form__input {
    width: 200px;
    border-width: 0.5px;
    border-color: #ff0000;
    border: 2px solid;
  }

  .form__input:focus {
    border-width: 0.5px;
    outline-color: #ff0000;
    border-color: #ff0000;
    border: 2px solid;
  }
}

.autocomplete {
  /* margin: auto; */
  /* margin: auto; */
  position: relative;
  width: 200px;
}

.autocomplete-results {
  background-color: #ffffff;
  border: 1px solid #ccc;
  max-height: 300px;
  overflow-y: auto;
  list-style-type: lower-alpha;
  padding: 0;
  margin: 0;
  position: absolute;
  width: 200px;
  box-sizing: border-box;
  z-index: 1;

}

.autocomplete-results li {
  border-bottom: 1px solid #ccc;
}

.autocomplete-results li:last-child {
  border-bottom: none;
}

.autocomplete-results li:hover {
  background-color: #eee;
}

.el-icon-delete {
  border-radius: 10%;
  /* 将按钮变为圆形 */
  border: 10px;
  background-color: transparent;
  /* 将按钮背景设置为黑白色调 */
  color: black;
  /* 将按钮文本颜色设置为黑色 */
  transition: transform 0.3s;
  /* 添加过渡效果动画，可以根据需要调整时间 */
  float: right;
}

.el-icon-delete:hover {
  transform: scale(1.1);
  /* 在悬停时将按钮放大1.1倍，以创建动画效果 */
}
</style>
