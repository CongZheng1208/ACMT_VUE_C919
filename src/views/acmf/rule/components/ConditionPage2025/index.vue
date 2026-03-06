<template>
  <div class="global-subcard"
       style="height: 80vh; overflow: auto;">
    <!-- 复用全局卡片头部样式 -->
    <div class="global-card-header">
      <div class="card-header-left">
        <i class="el-icon-s-grid card-icon"></i>
        <h2 class="card-title">CONDITION</h2>
      </div>
      <div class="card-header-right"></div>
    </div>
    <!-- 复用全局卡片内容区域样式 -->
    <div class="global-card-body">
      <el-row :gutter="24"
              class="g-w-100">
        <!-- 左侧条件编辑区域 -->
        <el-col :span="18">
          <!-- 条件编辑行 - 关键修改：给每个行添加点击事件，强制更新索引 -->
          <el-row v-for="(item, index) in editIndex"
                  :key="index"
                  class="g-mt-10 condition-edit-row"
                  @click="activateEditBox(index)"> <!-- 新增点击事件 -->
            <el-col :span="2"
                    class="condition-label-col">
              <el-row class="g-flex-center">
                <span :class="['g-text-subtitle', index === 0 ? 'if-label' : 'else-if-label']">
                  {{ index === 0 ? 'IF' : 'ELSE IF' }} </span>
              </el-row>
            </el-col>
            <el-col :span="22">
              <!-- 关键修改：添加 ref 命名方式，确保能正确获取 -->
              <EditBox :ref="`editBox_${index}`"
                       :index="index"
                       :selected-data="$store.getters.parameters"
                       :content="contentInfo[index] || {}"
                       @passIndex="handleIndex"
                       @focus="handleEditBoxFocus"
                       :cursor-position-changed="updateCursorPosition"
                       class="edit-box-container" />
            </el-col>
          </el-row>
          <!-- 条件操作按钮 -->
          <el-row class="g-mt-10 g-flex g-justify-center condition-action-group">
            <el-col :span="14"
                    class="g-flex g-gap-12 g-justify-center">
              <el-button class="global-table-btn btn-type-primary"
                         icon="el-icon-plus"
                         @click="addElseCompute()"> Add ELSE IF </el-button>
              <el-button class="global-table-btn btn-type-danger"
                         icon="el-icon-minus"
                         @click="removeElseCompute()"> Delete ELSE IF </el-button>
            </el-col>
          </el-row>
          <!-- 关联信息区域 -->
          <el-row class="g-mt-16 g-w-100 related-sections-container">
            <el-col :span="24"
                    class="g-grid g-grid-cols-3 g-gap-16">
              <!-- 关联总线参数 -->
              <div class="related-section g-radius-8">
                <h4 class="g-text-subtitle related-section-title">
                  <i class="el-icon-data-line section-icon"></i> Related Bus Parameter
                </h4>
                <div class="related-items g-flex g-flex-wrap g-gap-8 g-mt-8">
                  <el-tag v-for="(parameter, index) in parameter_relations"
                          :key="index"
                          class="g-radius-4 related-tag"> {{ parameter.parameter_name }} </el-tag>
                  <p v-if="!parameter_relations || parameter_relations.length === 0"
                     class="g-text-tail-light empty-text"> No related parameter </p>
                </div>
              </div>
              <!-- 关联衍生参数 -->
              <div class="related-section g-radius-8">
                <h4 class="g-text-subtitle related-section-title">
                  <i class="el-icon-s-data section-icon"></i> Related Derived Parameter
                </h4>
                <div class="related-items g-flex g-flex-wrap g-gap-8 g-mt-8">
                  <el-tag v-for="(derived, index) in derived_parameter_relations"
                          :key="index"
                          class="g-radius-4 related-tag"> {{ derived.derived_name }} </el-tag>
                  <p v-if="!derived_parameter_relations || derived_parameter_relations.length === 0"
                     class="g-text-tail-light empty-text"> No related derived parameter </p>
                </div>
              </div>
              <!-- 关联规则 -->
              <div class="related-section g-radius-8">
                <h4 class="g-text-subtitle related-section-title">
                  <i class="el-icon-s-tools section-icon"></i> Related Rule
                </h4>
                <div class="related-items g-flex g-flex-wrap g-gap-8 g-mt-8">
                  <el-tag v-for="(rule, index) in rule_relations"
                          :key="index"
                          class="g-radius-4 related-tag"> {{ rule.target_name }} </el-tag>
                  <p v-if="!rule_relations || rule_relations.length === 0"
                     class="g-text-tail-light empty-text"> No related rule </p>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-col>
        <!-- 右侧快捷操作区域 -->
        <el-col :span="6">
          <div class="right-panel-container g-radius-8 g-p-16 g-bg-light">
            <!-- 操作符按钮组 -->
            <div class="operator-buttons-group g-mb-16">
              <h4 class="g-text-subtitle operator-group-title">
                <i class="el-icon-sort section-icon"></i> Operators
              </h4>
              <el-row class="g-mt-8 g-gap-8">
                <!-- 操作符行1 - 5个按钮 -->
                <el-col :span="24"
                        class="g-flex g-flex-wrap g-gap-6 operator-row g-mt-6">
                  <el-button v-for="(operator, index) in operatorsGroup.row1"
                             :key="index"
                             size="mini"
                             class="global-calc-btn operator"
                             @click="addContent(operator.name)"> {{ operator.name }} </el-button>
                </el-col>
                <!-- 操作符行2 - 4个按钮 -->
                <el-col :span="24"
                        class="g-flex g-flex-wrap g-gap-6 operator-row g-mt-6">
                  <el-button v-for="(operator, index) in operatorsGroup.row2"
                             :key="index"
                             size="mini"
                             class="global-calc-btn operator"
                             @click="addContent(operator.name)"> {{ operator.name }} </el-button>
                </el-col>
                <!-- 操作符行3 - 5个按钮（常量） -->
                <el-col :span="24"
                        class="g-flex g-flex-wrap g-gap-6 operator-row g-mt-6">
                  <el-button v-for="(constant, index) in operatorsGroup.row3"
                             :key="index"
                             size="mini"
                             class="global-calc-btn constant"
                             @click="addContent(constant.name)"> {{ constant.name }} </el-button>
                </el-col>
                <!-- 操作符行4 - 4个按钮（特殊符号） -->
                <el-col :span="24"
                        class="g-flex g-flex-wrap g-gap-6 operator-row g-mt-6">
                  <el-button v-for="(symbol, index) in operatorsGroup.row4"
                             :key="index"
                             size="mini"
                             class="global-calc-btn constant"
                             @click="addContent(symbol.name)"> {{ symbol.name }} </el-button>
                </el-col>
              </el-row>
            </div>
            <el-divider class="operator-divider"></el-divider>
            <!-- 参数选择区域 -->
            <div class="parameter-select-group g-mb-16">
              <h4 class="g-text-subtitle operator-group-title">
                <i class="el-icon-s-data section-icon"></i> Parameter Selection
              </h4>
              <el-row class="g-mt-8 g-flex"
                      :gutter="12">
                <el-col :span="10"
                        class="param-select-col">
                  <label class="param-label g-text-tail-regular">Parameter Decoding</label>
                  <el-select v-model="functionSelect"
                             size="small"
                             :loading="select2Loading"
                             class="g-w-100 g-radius-4 param-select">
                    <el-option v-for="item in functionOptions"
                               :key="item.id"
                               :value="item.value"
                               :label="item.label" />
                  </el-select>
                </el-col>
                <el-col :span="14"
                        class="param-select-col">
                  <label class="param-label g-text-tail-regular">Input Parameter Name</label>
                  <el-select v-model="selectedGuid"
                             size="small"
                             filterable
                             clearable
                             remote
                             :remote-method="parameterSearch"
                             reserve-keyword
                             placeholder="parameter name"
                             :loading="select1Loading"
                             class="g-w-100 g-radius-4 param-select">
                    <el-option v-for="item in parameterOptions"
                               :key="item.Guid"
                               :value="item.Guid"
                               :label="item.Name" />
                  </el-select>
                </el-col>
              </el-row>
              <el-row class="g-mt-8 g-flex">
                <el-button class="global-table-btn btn-type-primary"
                           size="mini"
                           icon="el-icon-folder-add"
                           @click="addFromSelect"> Insert Parameter </el-button>
              </el-row>
            </div>
            <el-divider class="operator-divider"></el-divider>
            <!-- 事件选择区域 -->
            <div class="event-select-group">
              <h4 class="g-text-subtitle operator-group-title">
                <i class="el-icon-s-tools section-icon"></i> Event Selection
              </h4>
              <el-row class="g-mt-8 g-flex"
                      :gutter="12">
                <el-col :span="10"
                        class="param-select-col">
                  <label class="param-label g-text-tail-regular">Event Decoding</label>
                  <el-select v-model="eventFunctionSelect"
                             size="small"
                             filterable
                             class="g-w-100 g-radius-4 param-select custom-dropdown">
                    <el-option v-for="item in eventFunctionOptions"
                               :key="item.label"
                               :value="item.value"
                               :label="item.label" />
                  </el-select>
                </el-col>
                <el-col :span="14"
                        class="param-select-col">
                  <label class="param-label g-text-tail-regular">Input Event Name</label>
                  <el-select v-model="eventGuidSelect"
                             size="small"
                             filterable
                             remote
                             :remote-method="eventSearch"
                             reserve-keyword
                             placeholder="Event name"
                             :loading="select1Loading"
                             class="g-w-100 g-radius-4 param-select">
                    <el-option v-for="item in eventOptions"
                               :key="item.Guid"
                               :value="item.Guid"
                               :label="item.Name" />
                  </el-select>
                </el-col>
              </el-row>
              <el-row class="g-mt-8 g-flex">
                <el-button class="global-table-btn btn-type-primary"
                           size="mini"
                           icon="el-icon-folder-add"
                           @click="addEventFromSelect"> Insert Event </el-button>
              </el-row>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
import { getParameter } from '@/api/parameterDistinctInfo.js'
import { getRules } from '@/api/rule.js'
import EditBox from '../EditBox'

export default {
  components: {
    EditBox
  },
  props: {
    content: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      // 原有data数据
      formData: {
        condition: '',
        memory: [],
        timer: [],
        parameters: []
      },
      parameter_relations: [],
      derived_parameter_relations: [],
      rule_relations: [],
      parameterOptions: [],
      eventOptions: [],
      select1Loading: false,
      select2Loading: false,
      saveJson: [],
      functionSelect: '',
      dataSelect: {},
      contentInfo: [],
      editIndex: [{}],
      elseComputeIndex: [],
      functionOptions: [
        { label: 'Scaled Value', value: 'param_value_scaled' },
        { label: 'Is_Valid ?', value: 'param_is_valid' },
        { label: 'Is_Updated ?', value: 'param_is_updated' },
        { label: 'Is_Acquired', value: 'param_is_acquired' },
        { label: 'Is_Derived', value: 'param_is_derived' },
        { label: 'Unscaled Value', value: 'param_value_unscaled' },
        { label: 'Unmasked Validity', value: 'param_validity_unmasked' },
        { label: 'Raw Value & Validity', value: 'param_raw' }
      ],
      operatorsGroup: {
        row1: [
          { name: ' < ', type: 'primary' },
          { name: ' <= ', type: 'primary' },
          { name: ' > ', type: 'primary' },
          { name: ' >= ', type: 'primary' },
          { name: ' != ', type: 'primary' }
        ],
        row2: [
          { name: ' == ', type: 'primary' },
          { name: ' AND ', type: 'primary' },
          { name: ' OR ', type: 'primary' },
          { name: ' XOR ', type: 'primary' }
        ],
        row3: [
          { name: ' MEM ', type: 'primary' },
          { name: ' Timer1 ', type: '' },
          { name: ' Timer2 ', type: '' },
          { name: ' True ', type: 'primary' },
          { name: ' False ', type: 'primary' }
        ],
        row4: [
          { name: ' (', type: '' },
          { name: ') ', type: '' },
          { name: '.', type: '' },
          { name: '\'', type: '' }
        ]
      },
      eventFunctionOptions: [
        { label: 'Current State', value: 'event_current_state' },
        { label: 'Current State Elapsed Time', value: 'event_current_state_elapsed_time' },
        { label: 'Current State Triggered Time', value: 'event_current_state_time' },
        { label: 'Previous State', value: 'event_previous_state' },
        { label: 'Previous State Elapsed Time', value: 'event_previous_state_elapsed_time' },
        { label: 'Previous State Triggered Time', value: 'event_previous_state_time' }
      ],
      eventFunctionSelect: '',
      eventGuidSelect: '',
      cursorPosition: '0',
      activeEditIndex: 0,
      activeMemIndex: -1,
      index1: 0,
      index2: -1,
      selectedData: [],
      selectedConditionName: "",
      selectedGuid: null,
      allParameterOptions: []
    }
  },
  created() {
    console.log('【父组件】created钩子执行');
    const storedProjectId = sessionStorage.getItem('project_id');
    if (storedProjectId) {
      this.$store.dispatch('user/setProject', storedProjectId);
      console.log('【父组件】已设置项目ID:', storedProjectId);
    }
  },
  watch: {
    content: {
      handler(newValue, oldValue) {
        console.log('【父组件】content监听触发', {
          newValue: JSON.stringify(newValue),
          oldValue: JSON.stringify(oldValue),
          isEqual: JSON.stringify(newValue) === JSON.stringify(oldValue)
        });

        if (JSON.stringify(newValue) === JSON.stringify(oldValue)) return;

        this.contentInfo = JSON.parse(newValue.condition_new || '[]');
        this.parameter_relations = newValue.parameter_relations || [];
        this.derived_parameter_relations = newValue.derived_parameter_relations || [];
        this.rule_relations = newValue.rule_relations || [];

        const placeholderMap = {
          ...this.parameter_relations.reduce((map, item) => {
            map[item.sort_order] = item.parameter_name;
            return map;
          }, {}),
          ...this.derived_parameter_relations.reduce((map, item) => {
            map[item.sort_order] = item.derived_name;
            return map;
          }, {}),
          ...this.rule_relations.reduce((map, item) => {
            map[item.sort_order] = item.target_name;
            return map;
          }, {})
        };

        const replacePlaceholders = (str) => {
          if (!str) return '';
          return str.replace(
            /(param|derived|rule)_\d+/g,
            (match) => placeholderMap[match] || match
          );
        };

        this.contentInfo = this.contentInfo.map((item, idx) => {
          const replacedCondition = replacePlaceholders(item.condition);
          const replacedMemory = (item.memory || []).map(mem => ({
            ...mem,
            condition: replacePlaceholders(mem.condition)
          }));
          const replacedTimer = (item.timer || []).map(timer => ({
            ...timer,
            condition: replacePlaceholders(timer.condition)
          }));

          console.log(`【父组件】contentInfo[${idx}]处理后数据`, {
            originalTimer: item.timer,
            replacedTimer: replacedTimer,
            timerLength: replacedTimer.length
          });

          return {
            ...item,
            condition: replacedCondition,
            memory: replacedMemory,
            timer: replacedTimer
          };
        });

        // 确保editIndex和contentInfo长度一致
        this.editIndex = Array.from({ length: Math.max(1, this.contentInfo.length) }, () => ({}));
        console.log('【父组件】contentInfo初始化完成', {
          contentInfoLength: this.contentInfo.length,
          editIndexLength: this.editIndex.length,
          firstItemTimer: this.contentInfo[0]?.timer || []
        });

        // 默认激活第一个编辑框
        this.activeEditIndex = 0;
        this.index1 = 0;
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    console.log('【父组件】mounted钩子执行');
    getParameter({ project_id: this.$store.getters.project_id }).then((res) => {
      this.allParameterOptions = res.data.map((each) => ({
        Name: each.parameter_name,
        Guid: each.global_guid,
        Id: each.id,
        IsDerived: each.type == "derived" || false
      }));
      console.log('【父组件】获取参数列表完成，数量:', this.allParameterOptions.length);
    });

    // 初始化激活第一个编辑框
    this.$nextTick(() => {
      this.activateEditBox(0);
      console.log('【父组件】初始化激活第一个编辑框完成');
    });
  },
  computed: {
    selectedParameterName() {
      const selectedItem = this.allParameterOptions.find(item => item.Guid === this.selectedGuid);
      return selectedItem ? selectedItem.Name : '';
    },
    currentEditBox() {
      const editBox = this.$refs[`editBox_${this.activeEditIndex}`]?.[0];
      console.log(`【父组件】计算currentEditBox`, {
        activeEditIndex: this.activeEditIndex,
        editBoxExists: !!editBox
      });
      return editBox;
    },
    isMemInputActive() {
      const isActive = this.index2 !== -1 && this.index2 >= 0;
      console.log(`【父组件】计算isMemInputActive`, {
        index2: this.index2,
        isActive
      });
      return isActive;
    }
  },
  methods: {
    updateContentInfo(index, value) {
      console.log(`【父组件】updateContentInfo执行`, { index, value });
      if (!this.contentInfo[index]) {
        this.$set(this.contentInfo, index, {
          condition: '',
          memory: [],
          timer: [],
          parameters: []
        });
        console.log(`【父组件】创建新的contentInfo[${index}]`, this.contentInfo[index]);
      }
      this.$set(this.contentInfo[index], 'condition', value);
    },

    maintainCursorPosition(textArea, newText, cursorOffset) {
      console.log(`【父组件】maintainCursorPosition执行`, {
        textAreaExists: !!textArea,
        cursorOffset,
        originalCursor: textArea?.selectionStart
      });
      if (!textArea) return;
      const originalCursorPos = textArea.selectionStart;
      textArea.value = newText;
      textArea.selectionStart = originalCursorPos + cursorOffset;
      textArea.selectionEnd = originalCursorPos + cursorOffset;
      textArea.dispatchEvent(new Event('input'));
    },

    getOrGenerateSortOrder(relationArray, typePrefix, idKey, targetId) {
      const existingItem = relationArray.find(item => item[idKey] === targetId);
      if (existingItem) {
        return existingItem.sort_order;
      }

      if (!relationArray || relationArray.length === 0) {
        return `${typePrefix}_1`;
      }

      const maxOrder = relationArray.reduce((max, item) => {
        const match = item.sort_order.match(new RegExp(`^${typePrefix}_(\\d+)$`));
        return match ? Math.max(max, Number(match[1])) : max;
      }, 0);

      return `${typePrefix}_${maxOrder + 1}`;
    },

    /**
     * 激活指定索引的编辑框
     */
    activateEditBox(index) {
      console.log(`【父组件】activateEditBox执行`, {
        index,
        editIndexLength: this.editIndex.length,
        isIndexValid: index >= 0 && index < this.editIndex.length
      });

      if (index < 0 || index >= this.editIndex.length) return;

      this.activeEditIndex = index;
      this.index1 = index;
      this.index2 = -1;
      this.activeMemIndex = -1;

      this.$nextTick(() => {
        const editBoxRef = this.$refs[`editBox_${index}`];
        console.log(`【父组件】获取editBox_${index}`, {
          refExists: !!editBoxRef,
          refLength: editBoxRef?.length
        });

        if (!editBoxRef || !editBoxRef[0]) return;

        const editBox = editBoxRef[0];
        const textArea = editBox.$el?.querySelector('textarea');
        console.log(`【父组件】聚焦编辑框textarea`, {
          textAreaExists: !!textArea
        });

        if (textArea) {
          textArea.focus();
          this.cursorPosition = textArea.selectionStart || 0;
          console.log(`【父组件】聚焦成功，光标位置:`, this.cursorPosition);
        }
      });
    },

    /**
     * 处理编辑框焦点事件
     */
    handleEditBoxFocus(index) {
      console.log(`【父组件】handleEditBoxFocus执行`, { index });
      this.activeEditIndex = index;
      this.index1 = index;
      this.index2 = -1;
      this.activeMemIndex = -1;
    },

    /**
     * 核心方法：插入内容到当前激活的输入框
     */
    insertToActiveInput(text) {
      console.log(`【父组件】insertToActiveInput执行`, {
        text,
        activeEditIndex: this.activeEditIndex,
        editIndexLength: this.editIndex.length,
        index2: this.index2,
        isMemInputActive: this.isMemInputActive
      });

      const currentIndex = this.activeEditIndex;

      if (currentIndex === null || currentIndex >= this.editIndex.length) {
        this.$message.error('请先点击要插入内容的编辑框');
        console.error(`【父组件】插入失败：激活的索引无效`, { currentIndex, editIndexLength: this.editIndex.length });
        return;
      }

      const editBoxRef = this.$refs[`editBox_${currentIndex}`];
      console.log(`【父组件】获取editBox_${currentIndex}引用`, {
        refExists: !!editBoxRef,
        refLength: editBoxRef?.length
      });

      if (!editBoxRef || !editBoxRef[0]) {
        this.$message.error('编辑框未准备就绪，请稍后重试');
        console.error(`【父组件】插入失败：编辑框实例不存在`);
        return;
      }

      const editBoxInstance = editBoxRef[0];
      console.log(`【父组件】准备调用子组件insertText方法`, {
        hasInsertTextMethod: typeof editBoxInstance.insertText === 'function'
      });

      // 调用子组件插入方法
      if (typeof editBoxInstance.insertText === 'function') {
        editBoxInstance.insertText(text);

        // 更新数据，重点日志监控timer
        this.$nextTick(() => {
          console.log(`【父组件】准备更新contentInfo[${currentIndex}]`, {
            contentInfoExists: !!this.contentInfo[currentIndex],
            beforeUpdateTimer: this.contentInfo[currentIndex]?.timer || [],
            beforeUpdateTimerLength: this.contentInfo[currentIndex]?.timer?.length || 0
          });

          if (this.contentInfo[currentIndex]) {
            const childData = editBoxInstance.generateComputeStr();
            console.log(`【父组件】子组件返回数据`, {
              condition: childData.condition,
              memoryLength: childData.memory.length,
              timerLength: childData.timer.length
            });

            // 深度克隆原有数据
            const originalData = JSON.parse(JSON.stringify(this.contentInfo[currentIndex]));
            console.log(`【父组件】原有数据备份`, {
              originalTimer: originalData.timer,
              originalTimerLength: originalData.timer?.length || 0
            });

            // 更新数据（保留timer）
            this.$set(this.contentInfo, currentIndex, {
              ...originalData,
              condition: childData.condition,
              memory: childData.memory
              // 不覆盖timer！
            });

            console.log(`【父组件】contentInfo更新完成`, {
              afterUpdateTimer: this.contentInfo[currentIndex].timer,
              afterUpdateTimerLength: this.contentInfo[currentIndex].timer.length,
              isTimerPreserved: originalData.timer === this.contentInfo[currentIndex].timer
            });
          }
        });
      }
    },

    addFromSelect() {
      console.log(`【父组件】addFromSelect执行`, {
        selectedGuid: this.selectedGuid,
        functionSelect: this.functionSelect
      });

      if (!this.selectedGuid || !this.functionSelect) {
        this.$message.warning('请先选择「参数名称」和「参数解码方式」');
        return;
      }

      if (this.activeEditIndex === null || this.activeEditIndex >= this.editIndex.length) {
        this.$message.warning('请先点击要插入内容的编辑框');
        return;
      }

      const selectedParam = this.allParameterOptions.find(
        item => item.Guid === this.selectedGuid
      );

      if (!selectedParam) {
        this.$message.error('未找到选中的参数信息，请重新选择');
        console.error(`【父组件】未找到参数`, { selectedGuid: this.selectedGuid });
        return;
      }

      const { Id: paramId, Name: paramName, Guid: paramGuid, IsDerived = false } = selectedParam;

      let targetRelationArray, typePrefix, idKey, nameKey, guidKey;
      if (IsDerived) {
        targetRelationArray = this.derived_parameter_relations;
        typePrefix = 'derived';
        idKey = 'derived_parameter_id';
        nameKey = 'derived_name';
        guidKey = 'derived_guid';
      } else {
        targetRelationArray = this.parameter_relations;
        typePrefix = 'param';
        idKey = 'parameter_id';
        nameKey = 'parameter_name';
        guidKey = 'parameter_guid';
      }

      const existingItem = targetRelationArray.find(
        item => item[idKey] == paramId
      );

      let conditionStr;
      if (existingItem) {
        conditionStr = `${this.functionSelect}(${existingItem[nameKey]})`;
      } else {
        const sortOrder = this.getOrGenerateSortOrder(
          targetRelationArray,
          typePrefix,
          idKey,
          paramId
        );

        targetRelationArray.push({
          id: null,
          function_type: this.functionSelect,
          sort_order: sortOrder,
          [idKey]: paramId,
          [nameKey]: paramName,
          [guidKey]: paramGuid
        });

        conditionStr = `${this.functionSelect}(${paramName})`;
      }

      console.log(`【父组件】生成插入字符串`, { conditionStr });
      this.insertToActiveInput(conditionStr);
      this.$message.success(`已添加${IsDerived ? '衍生参数' : '普通参数'}：${paramName}（${this.functionSelect}）`);
    },

    addEventFromSelect() {
      console.log(`【父组件】addEventFromSelect执行`, {
        eventGuidSelect: this.eventGuidSelect,
        eventFunctionSelect: this.eventFunctionSelect
      });

      if (!this.eventGuidSelect || !this.eventFunctionSelect) {
        this.$message.warning('请先选择「事件名称」和「事件解码方式」');
        return;
      }

      if (this.activeEditIndex === null || this.activeEditIndex >= this.editIndex.length) {
        this.$message.warning('请先点击要插入内容的编辑框');
        return;
      }

      const selectedRule = this.eventOptions.find(
        item => item.Guid == this.eventGuidSelect
      );

      if (!selectedRule) {
        this.$message.error('未找到选中的事件（规则）信息，请重新选择');
        console.error(`【父组件】未找到事件`, { eventGuidSelect: this.eventGuidSelect });
        return;
      }

      const { Id: ruleId, Name: ruleName, Guid: ruleGuid } = selectedRule;

      const targetRelationArray = this.rule_relations;
      const typePrefix = 'rule';
      const idKey = 'target_rule_id';

      const existingItem = targetRelationArray.find(
        item => item[idKey] == ruleId
      );

      let conditionStr;
      if (existingItem) {
        conditionStr = `${this.eventFunctionSelect}(${existingItem.target_name})`;
      } else {
        const sortOrder = this.getOrGenerateSortOrder(
          targetRelationArray,
          typePrefix,
          idKey,
          ruleId
        );

        targetRelationArray.push({
          id: null,
          function_type: this.eventFunctionSelect,
          sort_order: sortOrder,
          [idKey]: ruleId,
          target_name: ruleName,
          target_guid: ruleGuid
        });

        conditionStr = `${this.eventFunctionSelect}(${ruleName})`;
      }

      console.log(`【父组件】生成事件插入字符串`, { conditionStr });
      this.insertToActiveInput(conditionStr);
      this.$message.success(`已添加事件（规则）：${ruleName}（${this.eventFunctionSelect}）`);
    },

    insertConditionText(text) {
      console.log(`【父组件】insertConditionText执行`, { text });
      this.insertToActiveInput(text);
    },

    updateCursorPosition(position) {
      console.log(`【父组件】updateCursorPosition执行`, { position });
      this.$nextTick(() => {
        const currentIndex = this.activeEditIndex;
        const editBoxRef = this.$refs[`editBox_${currentIndex}`];
        if (!editBoxRef || !editBoxRef[0]) return;

        const textArea = editBoxRef[0].$el?.querySelector('textarea');
        if (textArea) {
          this.cursorPosition = textArea.selectionStart;
          console.log(`【父组件】更新光标位置:`, this.cursorPosition);
        }
      });
    },

    /**
     * 处理索引传递
     */
    handleIndex(index1, index2) {
      console.log(`【父组件】handleIndex执行`, { index1, index2 });
      this.activeEditIndex = index1;
      this.index1 = index1;
      this.index2 = index2;
      this.activeMemIndex = index2;

      this.$nextTick(() => {
        const editBoxRef = this.$refs[`editBox_${index1}`];
        console.log(`【父组件】handleIndex获取editBox_${index1}`, {
          refExists: !!editBoxRef,
          refLength: editBoxRef?.length
        });

        if (!editBoxRef || !editBoxRef[0]) return;

        const editBox = editBoxRef[0];

        if (index2 === -1) {
          const textArea = editBox.$el?.querySelector('textarea');
          console.log(`【父组件】聚焦主输入框`, { textAreaExists: !!textArea });
          if (textArea) {
            textArea.focus();
            this.cursorPosition = textArea.selectionStart || 0;
          }
        } else {
          const memTextareaRef = editBox.$refs[`memoryTextarea_${index2}`];
          console.log(`【父组件】聚焦memory输入框${index2}`, {
            memTextareaRefExists: !!memTextareaRef
          });

          if (memTextareaRef) {
            const memTextarea = memTextareaRef.$el?.querySelector('textarea');
            if (memTextarea) {
              memTextarea.focus();
              this.cursorPosition = memTextarea.selectionStart || 0;
              console.log(`【父组件】memory输入框聚焦成功，光标位置:`, this.cursorPosition);
            }
          }
        }
      });
    },

    parameterSearch(query) {
      console.log(`【父组件】parameterSearch执行`, { query });
      if (query !== '') {
        this.select1Loading = true;
        getParameter({ parameter_name: query, project_id: this.$store.getters.project_id }).then((res) => {
          this.select1Loading = false;
          this.parameterOptions = res.data.map((each) => ({
            Name: each.parameter_name,
            Guid: each.global_guid,
            Id: each.id,
            IsDerived: each.type == "derived" || false
          }));
          console.log(`【父组件】参数搜索结果`, { count: this.parameterOptions.length });
        });
      } else {
        this.parameterOptions = [];
      }
    },

    eventSearch(query) {
      console.log(`【父组件】eventSearch执行`, { query });
      if (query !== '') {
        this.select1Loading = true;
        getRules({ name: query, project_id: this.$store.getters.project_id }).then((res) => {
          this.select1Loading = false;
          this.eventOptions = res.data.map((each) => ({
            Name: each.name,
            Guid: each.guid,
            Id: each.id
          }));
          console.log(`【父组件】事件搜索结果`, { count: this.eventOptions.length });
        });
      } else {
        this.eventOptions = [];
      }
    },

    saveConditionInfo() {
      console.log(`【父组件】saveConditionInfo执行`, {
        contentInfoLength: this.contentInfo.length,
        firstItemTimer: this.contentInfo[0]?.timer
      });

      const nameToPlaceholderMap = {
        ...this.parameter_relations.reduce((map, item) => {
          map[item.parameter_name] = item.sort_order;
          return map;
        }, {}),
        ...this.derived_parameter_relations.reduce((map, item) => {
          map[item.derived_name] = item.sort_order;
          return map;
        }, {}),
        ...this.rule_relations.reduce((map, item) => {
          map[item.target_name] = item.sort_order;
          return map;
        }, {})
      };

      const reverseReplace = (condition) => {
        if (!condition) return '';
        return condition.replace(
          /(\w+)\(([^)]+)\)/g,
          (match, functionName, param) => {
            if (nameToPlaceholderMap[param]) {
              return `${functionName}(${nameToPlaceholderMap[param]})`;
            }
            return `${functionName}(${param.replace(
              /(\b\w+\b)/g,
              word => nameToPlaceholderMap[word] || word
            )})`;
          }
        );
      };

      const conditionArray = [];
      const usedPlaceholders = new Set();

      for (let i = 0; i < this.editIndex.length; i++) {
        const editBoxRef = this.$refs[`editBox_${i}`];
        if (!editBoxRef || !editBoxRef[0]) continue;

        const editBox = editBoxRef[0];
        const childData = editBox.generateComputeStr();
        console.log(`【父组件】save时获取editBox_${i}数据`, {
          timerLength: childData.timer.length,
          timerData: childData.timer
        });

        const reversedCondition = reverseReplace(childData.condition);

        reversedCondition.match(/(param|derived|rule)_\d+/g)?.forEach(placeholder => {
          usedPlaceholders.add(placeholder);
        });

        const reversedMemory = childData.memory.map(mem => {
          const reversedMemCondition = reverseReplace(mem.condition);
          reversedMemCondition.match(/(param|derived|rule)_\d+/g)?.forEach(placeholder => {
            usedPlaceholders.add(placeholder);
          });
          return {
            type: mem.type,
            condition: reversedMemCondition
          };
        });

        const reversedTimer = childData.timer.map(timer => {
          const reversedTimerCondition = reverseReplace(timer.condition);
          reversedTimerCondition.match(/(param|derived|rule)_\d+/g)?.forEach(placeholder => {
            usedPlaceholders.add(placeholder);
          });
          return {
            type: timer.type,
            condition: reversedTimerCondition
          };
        });

        conditionArray.push({
          condition: reversedCondition,
          memory: reversedMemory,
          timer: reversedTimer,
          parameters: []
        });
      }

      const usedParameters = this.parameter_relations.filter(
        item => usedPlaceholders.has(item.sort_order)
      );
      const usedDerivedParameters = this.derived_parameter_relations.filter(
        item => usedPlaceholders.has(item.sort_order)
      );
      const usedRules = this.rule_relations.filter(
        item => usedPlaceholders.has(item.sort_order)
      );

      const submitData = {
        condition_new: JSON.stringify(conditionArray),
        parameter_relations: usedParameters,
        derived_parameter_relations: usedDerivedParameters,
        rule_relations: usedRules
      };

      console.log("【父组件】提交给后端的完整数据：", submitData);
      return submitData;
    },

    addElseCompute() {
      console.log(`【父组件】addElseCompute执行`, {
        beforeContentInfoLength: this.contentInfo.length,
        beforeEditIndexLength: this.editIndex.length
      });

      this.contentInfo.push({
        condition: '',
        memory: [],
        timer: [],
        parameters: []
      });

      this.editIndex.push({});

      this.$nextTick(() => {
        const newIndex = this.editIndex.length - 1;
        this.activateEditBox(newIndex);
        console.log(`【父组件】添加ELSE IF完成`, {
          afterContentInfoLength: this.contentInfo.length,
          afterEditIndexLength: this.editIndex.length,
          newIndex
        });
      });
    },

    removeElseCompute() {
      console.log(`【父组件】removeElseCompute执行`, {
        beforeContentInfoLength: this.contentInfo.length,
        beforeEditIndexLength: this.editIndex.length
      });

      if (this.editIndex.length > 1) {
        this.contentInfo.pop();
        this.editIndex.pop();

        this.$nextTick(() => {
          const newIndex = Math.max(0, this.editIndex.length - 1);
          this.activateEditBox(newIndex);
          console.log(`【父组件】删除ELSE IF完成`, {
            afterContentInfoLength: this.contentInfo.length,
            afterEditIndexLength: this.editIndex.length,
            newIndex
          });
        });
      } else {
        this.$message.warning('至少保留一个IF条件框');
      }
    },

    addContent(data) {
      console.log(`【父组件】addContent执行`, {
        data,
        activeEditIndex: this.activeEditIndex,
        editIndexLength: this.editIndex.length
      });

      if (this.activeEditIndex === null || this.activeEditIndex >= this.editIndex.length) {
        this.$message.warning('请先点击要插入内容的编辑框');
        return;
      }

      this.insertToActiveInput(data);
    }
  }
}
</script>
<style scoped>
/* 自定义样式 - 主要是补充全局样式未覆盖的部分 */

/* 右侧面板容器 - 修改为更浅的浅紫色背景 */
.right-panel-container {
  background-color: #fcfbff !important;
  /* 更浅的浅紫色背景 */
  box-shadow: 0 2px 8px rgba(75, 95, 193, 0.05);
  border: 1px solid rgba(139, 136, 255, 0.08);
}

/* 编辑行背景也改为更浅的浅紫色调 */
.condition-edit-row {
  background-color: #fcfbff !important;
  /* 更浅的浅紫色背景 */
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 1px 4px rgba(75, 95, 193, 0.03);
}

/* 关联区域背景改为更浅的浅紫色调 */
.related-section {
  width: 100%;
  padding: 16px;
  background-color: #fcfbff !important;
  /* 更浅的浅紫色背景 */
  box-sizing: border-box;
  box-shadow: 0 1px 4px rgba(75, 95, 193, 0.03);
  transition: all 0.3s ease;
}

/* 操作符按钮组样式 */
.operator-group-title {
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(139, 136, 255, 0.08);
  margin-bottom: 0;
}

/* 子标题图标样式 */
.section-icon {
  margin-right: 8px;
  font-size: 14px;
  color: #6b7edf;
  vertical-align: middle;
}

.operator-row {
  margin-bottom: 4px;
}

/* 移除旧的operator-btn样式，使用全局样式 */
.operator-btn {
  display: none;
}

/* 操作符分隔线 */
.operator-divider {
  margin: 16px 0;
  background-color: rgba(139, 136, 255, 0.08);
}

/* 参数选择区域样式 */
.param-label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
}

.param-select-col {
  margin-bottom: 0;
}

.param-select {
  width: 100% !important;
}

/* 条件标签样式 */
.condition-label-col {
  padding-right: 8px;
}

.if-label {
  color: var(--el-color-primary);
  font-weight: 700;
}

.else-if-label {
  color: var(--el-color-info);
  font-weight: 600;
}

/* 条件操作按钮组 */
.condition-action-group {
  margin-top: 16px !important;
}

/* 关联信息区域样式 */
.related-sections-container {
  margin-top: 20px !important;
}

.g-grid {
  display: grid;
}

.g-grid-cols-3 {
  width: 100%;
  /* grid-template-columns: repeat(3, 1fr); */
}

.g-gap-16 {
  gap: 16px !important;
}

.related-section:hover {
  box-shadow: 0 4px 12px rgba(75, 95, 193, 0.08);
  transform: translateY(-2px);
}

.related-section-title {
  margin: 0 0 8px 0 !important;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(139, 136, 255, 0.08);
}

.related-tag {
  background-color: rgba(75, 95, 193, 0.08);
  color: var(--el-color-primary);
  border: 1px solid rgba(75, 95, 193, 0.1);
}

.empty-text {
  color: var(--el-text-color-placeholder);
  font-style: italic;
}

/* 自定义下拉框样式 */
.custom-dropdown .el-select-dropdown {
  max-height: 200px;
}

/* 响应式适配 */
@media (max-width: 1200px) {
  .g-grid-cols-3 {
    grid-template-columns: repeat(1, 1fr);
  }
}

@media (max-width: 768px) {
  :deep(.global-calc-btn) {
    min-width: 40px;
    padding: 0 4px;
    font-size: 11px;
  }
}

/* 工具类补充 - 使用更浅的浅紫色 */
.g-bg-light {
  background-color: #fcfbff !important;
}

.g-p-16 {
  padding: 16px !important;
}

.g-justify-center {
  justify-content: center !important;
}

.g-mt-16 {
  margin-top: 16px !important;
}

.g-mb-16 {
  margin-bottom: 16px !important;
}
</style>
