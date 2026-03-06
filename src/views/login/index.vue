<template>
  <div class="login-container">
    <!-- 背景模糊层 -->
    <div class="background-blur"></div>
    <el-card class="login-form"
             shadow="none">
      <el-form ref="loginForm"
               :model="loginForm"
               :rules="loginRules"
               autocomplete="on"
               label-position="left">
        <div class="title-container">
          <h3 class="title">WELCOME TO ACMT TOOLS!</h3>
          <div class="title-divider"></div>
        </div>
        <el-form-item prop="username">
          <span class="svg-container">
            <i class="el-icon-user-solid"></i>
          </span>
          <el-input ref="username"
                    v-model="loginForm.username"
                    placeholder="Enter your username"
                    name="username"
                    type="text"
                    clearable
                    tabindex="1"
                    autocomplete="on"
                    class="custom-input" />
        </el-form-item>
        <el-tooltip v-model="capsTooltip"
                    content="Caps lock is On"
                    placement="right"
                    manual>
          <el-form-item prop="password">
            <span class="svg-container">
              <i class="el-icon-s-check"></i>
            </span>
            <el-input :key="passwordType"
                      ref="password"
                      v-model="loginForm.password"
                      :type="passwordType"
                      placeholder="Enter your password"
                      name="password"
                      tabindex="2"
                      clearable
                      autocomplete="on"
                      @keyup.native="checkCapslock"
                      @blur="capsTooltip = false"
                      class="custom-input" />
            <span class="show-pwd"
                  @click="showPwd">
              <i :class="passwordType !== 'password' ? 'el-icon-circle-close' : 'el-icon-view'"></i>
            </span>
          </el-form-item>
        </el-tooltip>
        <el-form-item prop="captcha">
          <!-- 验证码区域（保留注释结构） -->
        </el-form-item>
        <el-button :loading="loading"
                   class="login-content-submit"
                   @click.native.prevent="handleLogin"> L O G I N <i class="el-icon-arrow-right"></i>
        </el-button>
        <div class="credentials-hint">
          <div>Username: Full name in lowercase (no spaces), e.g. "congzheng"</div>
          <div>Password: admin123456</div>
        </div>
      </el-form>
    </el-card>
    <div class="g-text-tail-login">
      <p>Copyright © COMAC All rights reserved</p>
      <div class="golden-line"></div>
    </div>
    <!-- 新增：更新提示弹窗 -->
    <el-dialog title="ACMT 2月重大更新！"
               v-model="showUpdateDialog"
               width="450px"
               :close-on-click-modal="false"
               :close-on-press-escape="false"
               :show-close="true"
               class="update-dialog">
      <div class="update-content">
        <ul>
          <li>1. 优化ACARS消息处理逻辑，支持按sort_order排序XML节点</li>
          <li>2. 提升登录页面交互体验，修复自动填充样式问题</li>
        </ul>
        <div class="countdown-tip"> 弹窗将在 <span class="countdown-num">{{ countdown }}</span> 秒后自动关闭 </div>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { getSystemMenu } from '@/api/login'
import { generateRoutesFromBackendData, insertChildrenToParent } from '@/utils/route'
import { resetRouter } from '@/router/index'

export default {
  name: 'Login',
  data() {
    const validatePassword = (rule, value, callback) => {
      if (value.length < 6) {
        callback(new Error('The password can not be less than 6 digits'))
      } else {
        callback()
      }
    }

    return {
      loginForm: {
        username: '',
        password: '',
        captcha: '',
        captchaKey: '',
        captchaImgBase: ''
      },
      loginRules: {
        username: [{ required: true, trigger: 'blur' }],
        password: [{ required: true, trigger: 'blur', validator: validatePassword }]
      },
      passwordType: 'password',
      capsTooltip: false,
      loading: false,
      redirect: undefined,
      otherQuery: {},
      // 新增：弹窗相关数据
      showUpdateDialog: false,
      countdown: 10,
      countdownTimer: null
    }
  },
  watch: {
    $route: {
      handler: function (route) {
        const query = route.query
        if (query) {
          this.redirect = query.redirect
          this.otherQuery = this.getOtherQuery(query)
        }
      },
      immediate: true
    }
  },
  created() { },
  mounted() {
    if (this.loginForm.username === '') {
      this.$refs.username?.focus()
    } else if (this.loginForm.password === '') {
      this.$refs.password?.focus()
    }
  },
  beforeUnmount() {
    // 清除定时器，防止内存泄漏
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer)
    }
  },
  destroyed() { },
  methods: {
    checkCapslock(e) {
      const { key } = e
      this.capsTooltip = key && key.length === 1 && (key >= 'A' && key <= 'Z')
    },
    getCaptcha() {
      this.$axios.get('/api/captcha/').then((response) => {
        this.loginForm.captchaImgBase = response.data.data.image_base
        this.loginForm.captchaKey = response.data.data.key
      })
    },
    refreshCaptcha() {
      this.loginForm.captcha = ''
      this.$axios.get('/api/captcha/').then((response) => {
        this.loginForm.captchaImgBase = response.data.data.image_base
        this.loginForm.captchaKey = response.data.data.key
      })
    },
    showPwd() {
      this.passwordType = this.passwordType === 'password' ? '' : 'password'
      this.$nextTick(() => {
        this.$refs.password?.focus()
      })
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          this.$store.dispatch('user/login', this.loginForm).then(() => {
            this.initBackEndControlRoutes()
            this.$router.push({ path: '/homePage/index' || '/', query: this.otherQuery })
            this.$message({
              type: 'success',
              message: 'Login successful!'
            })

            this.$notify({
              title: '🎉 ACMT 版本更新 2/10',
              message: `
              <div class="version-update-notice">
                <div class="update-item">
                  <strong>1. 前端样式整体重构</strong><br>
                  重构了所有页面的展示样式、主题配色，你就说帅不帅吧。
                </div>

                <div class="update-item">
                  <strong>2. Project基线/回滚/比较机制</strong><br>
                  - HomePage页面新增基线保存、回溯机制，供用户上传进度基线Project与回滚至指定版本基线。<br>
                  - 新增Project相似度比较机制，供基线/不同Project之间比较差异。
                </div>

                <div class="update-item">
                  <strong>3. 公式编辑机制调整</strong><br>
                  - Derived Parameter/Rule部分的公式编辑样式得到了重新调整。<br>
                </div>

                <div class="update-item">
                  <strong>4. 数据可视化提升</strong><br>
                  - 新增Project热力折线、关系缩略图、操作日志图等。<br>
                </div>
              </div>
            `,
              dangerouslyUseHTMLString: true,
              duration: 0,
              type: 'success', // 绿色成功图标
              position: 'top-center', // 顶部居中（需配合 CSS 实现）
              customClass: 'version-notify', // 自定义样式类
              showClose: true // 显示关闭按钮
            });
            this.loading = false
            // 登录成功后显示更新弹窗
            this.showUpdateDialog = true
            this.startCountdown()
          }).catch(() => {
            this.loading = false
          })
        } else {
          this.loading = false
          return false
        }
      })
    },
    async initBackEndControlRoutes() {
      const res = await getSystemMenu()
      const filteredData = res.data.filter(item => item.id == 105 || item.id == 13 || item.id == 14)
      const routerConfig = generateRoutesFromBackendData(filteredData)
      const backendRoutes = insertChildrenToParent(routerConfig)
      this.$store.commit('permission/SET_ROUTES', backendRoutes)
      // 等待路由重置完成
      await new Promise(resolve => {
        resetRouter(backendRoutes);
        resolve();
      });
    },
    getOtherQuery(query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== 'redirect') {
          acc[cur] = query[cur]
        }
        return acc
      }, {})
    },
    // 新增：倒计时方法
    startCountdown() {
      // 重置倒计时
      this.countdown = 10
      // 清除之前的定时器
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer)
      }
      // 启动新定时器
      this.countdownTimer = setInterval(() => {
        this.countdown--
        // 倒计时结束关闭弹窗
        if (this.countdown <= 0) {
          this.showUpdateDialog = false
          clearInterval(this.countdownTimer)
          this.countdownTimer = null
        }
      }, 1000)
    }
  }
}
</script>
<style lang="scss">
// 主题色定义
$primary-dark-blue: #0a2463; // 深蓝主色
$secondary-blue: #3e92cc; // 浅蓝辅助色
$gold-primary: #451b89; // 蓝绿色
$gold-secondary: #1757c6; // 黄色
$glass-bg: rgba(255, 255, 255, 0.1); // 玻璃背景
$glass-border: rgba(255, 255, 255, 0.2); // 玻璃边框
$text-color: #f8f9fa; // 文本颜色
$shadow-dark: rgba(0, 0, 0, 0.3); // 深色阴影
$shadow-gold: rgba(255, 215, 0, 0.2); // 金色阴影
// 新增：蓝绿色+黄色渐变
$teal-color: #451b89; // 蓝绿色
$yellow-color: #1757c6; // 黄色

// 全局样式重置
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

// 登录容器
.login-container {
  min-height: 100vh;
  width: 100%;
  background-image: url('~@/assets/image1.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  position: relative;
  overflow: hidden;

  // 背景模糊层
  .background-blur {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: inherit;
    filter: blur(12px);
    -webkit-filter: blur(12px);
    z-index: 1;
    transform: scale(1.05); // 消除模糊边缘
  }

  // 登录表单卡片 - 减小尺寸
  .login-form {
    width: 480px; // 从580px减小到480px
    max-width: 90%;
    top: 10vh;
    padding: 45px 50px; // 减小内边距
    margin: 8vh auto;
    background: $glass-bg;
    backdrop-filter: blur(15px);
    -webkit-backdrop-filter: blur(15px);
    border: 1px solid $glass-border;
    border-radius: 20px;
    box-shadow: 0 8px 32px $shadow-dark, 0 0 15px $shadow-gold;
    position: relative;
    z-index: 10;
    overflow: hidden;

    // 卡片金色装饰
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: linear-gradient(90deg, $gold-primary, $gold-secondary, $gold-primary);
      background-size: 200% 100%;
      animation: goldGradient 3s ease infinite;
    }

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      right: 0;
      width: 100px; // 减小装饰圆尺寸
      height: 100px;
      background: radial-gradient(circle, rgba(255, 215, 0, 0.1) 0%, rgba(255, 215, 0, 0) 70%);
      border-radius: 50%;
      z-index: -1;
    }
  }

  // 表单元素样式
  .el-form {
    width: 100%;

    // 标题容器
    .title-container {
      text-align: center;
      margin-bottom: 35px; // 减小间距

      .title {
        font-size: 32px; // 减小标题字体
        font-weight: 700;
        color: $text-color;
        letter-spacing: 2px;
        position: relative;
        text-shadow: 0 2px 10px $shadow-dark;

        &:after {
          content: '';
          display: block;
          width: 70px; // 减小分割线
          height: 2px;
          background: linear-gradient(90deg, transparent, $gold-primary, transparent);
          margin: 12px auto 0;
        }
      }

      .title-divider {
        height: 1px;
        width: 100%;
        background: linear-gradient(90deg, transparent, $glass-border, transparent);
        margin-top: 15px;
      }
    }

    // 表单项样式
    .el-form-item {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid $glass-border;
      border-radius: 12px;
      margin-bottom: 20px; // 减小间距
      transition: all 0.3s ease;
      position: relative;

      &:hover {
        border-color: $gold-primary;
        box-shadow: 0 0 15px rgba(255, 215, 0, 0.1);
        transform: translateY(-2px);
      }

      &.is-error {
        border-color: #ff6b6b;
      }

      &.is-success {
        border-color: $gold-primary;
      }
    }

    // 图标容器
    .svg-container {
      padding: 12px 12px 12px 18px; // 减小内边距
      color: $gold-primary;
      font-size: 16px; // 减小图标尺寸
      vertical-align: middle;
      width: 45px; // 减小宽度
      display: inline-block;
    }

    .custom-input {
      display: inline-block;
      height: 50px; // 减小高度
      width: calc(100% - 65px);
      vertical-align: middle;

      .el-input__inner {
        background: transparent;
        border: none;
        color: $text-color;
        font-size: 15px; // 减小字体
        letter-spacing: 1px;
        height: 50px;
        padding: 0 12px;
        caret-color: $gold-primary;

        &::placeholder {
          color: rgba(255, 255, 255, 0.6);
          letter-spacing: 1px;
        }

        &:focus {
          box-shadow: none;
          color: $text-color;
        }

        // 核心修复：使用浏览器特定的 autofill 伪类
        &:-webkit-autofill,
        &:-webkit-autofill:hover,
        &:-webkit-autofill:focus,
        &:-webkit-autofill:active {
          // 1. 强制文字颜色
          -webkit-text-fill-color: $text-color !important;
          // 2. 覆盖背景色（使用极透明的同色系，避免默认黄色/灰色）
          -webkit-box-shadow: 0 0 0px 1000px rgba(10, 36, 99, 0.01) inset !important;
          box-shadow: 0 0 0px 1000px rgba(10, 36, 99, 0.01) inset !important;
          // 3. 背景透明（兜底）
          background-color: transparent !important;
          background: transparent !important;
          // 4. 延长样式缓存时间（防止浏览器重置）
          transition: background-color 5000s ease-in-out 0s;
        }
      }
    }

    // 显示密码按钮
    .show-pwd {
      position: absolute;
      right: 55px; // 减小右间距
      top: 50%;
      transform: translateY(-50%);
      font-size: 16px; // 减小图标尺寸
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      user-select: none;
      transition: all 0.3s ease;

      &:hover {
        color: $gold-primary;
        transform: translateY(-50%) scale(1.1);
      }
    }

    // 先确保已定义相关变量（方便参考）

    .login-content-submit {
      width: 100%;
      height: 60px; // 减小高度
      // 70%蓝绿色 + 30%黄色渐变（保留原渐变基础）
      background: linear-gradient(135deg, $yellow-color 20%, $teal-color 80%);
      // 新增：背景叠加一层细微高光渐变，提升丝滑质感
      background-image:
        linear-gradient(135deg, $yellow-color 20%, $teal-color 80%),
        linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0) 100%);
      background-size: 100% 100%, 200% 100%;
      background-position: 0 0, -100% 0;
      color: $text-color;
      border: none;
      border-radius: 12px;
      font-size: 17px; // 减小字体
      letter-spacing: 3px;
      font-weight: 600;
      // 优化：调整过渡曲线为 ease-in-out，更丝滑；同步高光背景的过渡
      transition:
        background 0.4s ease-in-out 0.2s, // 背景渐变变化延迟0.2s，过渡时长0.4s
        background-position 0.6s ease-in-out 0.2s, // 高光滑动过渡，稍长更丝滑
        box-shadow 0.4s ease-in-out 0.2s, // 阴影变化同步延迟0.2s
        transform 0.3s ease-in-out; // 位移曲线优化，更顺滑
      position: relative;
      overflow: hidden;
      margin-bottom: 25px; // 减小间距
      box-shadow: 0 6px 20px $shadow-dark, 0 0 0 rgba($teal-color, 0); // 新增：默认无发光，hover时显现

      // 新增：伪元素添加内层柔光阴影，hover时扩散，提升炫酷层次感
      &::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.05);
        box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
        transition: all 0.4s ease-in-out 0.2s;
        z-index: 1;
      }

      // 按钮内部文字和图标层级提升，避免被伪元素遮挡
      &>* {
        position: relative;
        z-index: 2;
      }

      &:hover {
        // hover状态反转渐变比例（保留核心逻辑）
        background: linear-gradient(135deg, $yellow-color 40%, $teal-color 60%);
        // 新增：高光背景滑动，形成丝滑扫光效果
        background-image:
          linear-gradient(135deg, $yellow-color 20%, $teal-color 80%),
          linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.15) 50%, rgba(255, 255, 255, 0) 100%);
        background-position: 0 0, 100% 0;
        // 优化：位移更细腻，增加轻微缩放，提升炫酷感
        transform: translateY(-3px) scale(1.02);
        // 优化：阴影分层，外层深阴影+内层亮色发光，更有立体感
        box-shadow:
          0 8px 25px $shadow-dark,
          0 0 30px rgba(16, 185, 129, 0.3), // 发光范围扩大，透明度提升
          0 2px 8px rgba(0, 0, 0, 0.1);

        // 新增：伪元素内层阴影强化，提升晶莹质感
        &::before {
          background: rgba(255, 255, 255, 0.1);
          box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.03);
        }
      }

      &:active {
        transform: translateY(-1px) scale(1.01); // 同步缩放还原，更细腻
        background: linear-gradient(135deg, $yellow-color 40%, $teal-color 60%);
        background-image:
          linear-gradient(135deg, $yellow-color 40%, $teal-color 60%),
          linear-gradient(to right, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0) 100%);
        background-position: 0 0, 100% 0;
        // 点击时立即响应，移除所有延迟
        transition: all 0.1s ease;

        &::before {
          transition: all 0.1s ease;
        }
      }

      &:disabled {
        background: linear-gradient(135deg, $yellow-color 40%, $teal-color 60%);
        background-image: none; // 禁用状态移除高光，避免干扰
        transform: none;
        box-shadow: none;
        cursor: not-allowed;
        transition: none; // 禁用状态无过渡

        &::before {
          background: rgba(255, 255, 255, 0.05);
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
        }
      }

      // 按钮内部图标
      i {
        margin-left: 10px;
        // 优化：过渡曲线调整，增加轻微旋转，更炫酷
        transition: all 0.4s ease-in-out 0.2s;
      }

      &:hover i {
        // 优化：图标位移+轻微旋转，交互更丰富
        transform: translateX(5px) rotate(5deg);
      }
    }

    // 账号密码提示 - 移除背景，改为浅灰色文字
    .credentials-hint {
      color: #cccccc7d; // 浅灰色文字
      font-size: 13px; // 减小字体
      line-height: 1.8;
      // text-align: center;
      margin-top: 15px;
      // 移除背景、内边距、边框、圆角
      padding: 0;
      background: none;
      border: none;
      border-radius: 0;

      div {
        margin-bottom: 6px;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }

  // 版权信息
  .login-authorization {
    position: fixed;
    bottom: 40px;
    left: 0;
    right: 0;
    text-align: center;
    z-index: 10;

    p {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.7);
      letter-spacing: 1px;
      text-shadow: 0 1px 5px $shadow-dark;
    }

    .golden-line {
      width: 120px;
      height: 1px;
      background: linear-gradient(90deg, transparent, $gold-primary, transparent);
      margin: 10px auto 0;
    }
  }
}

// 新增：更新弹窗样式
.update-dialog {
  .el-dialog__header {
    background: linear-gradient(90deg, $gold-primary, $gold-secondary);
    padding: 15px 20px;
    border-radius: 8px 8px 0 0;

    .el-dialog__title {
      color: white;
      font-weight: 600;
      letter-spacing: 1px;
    }

    .el-dialog__close {
      color: white;
      font-size: 18px;

      &:hover {
        color: #f0f0f0;
      }
    }
  }

  .el-dialog__body {
    padding: 20px;
    font-size: 15px;
    line-height: 1.8;

    .update-content {
      ul {
        padding-left: 20px;
        margin-bottom: 20px;

        li {
          margin-bottom: 10px;
          color: #333;

          &:last-child {
            margin-bottom: 0;
          }
        }
      }

      .countdown-tip {
        color: #666;
        text-align: center;
        padding-top: 10px;
        border-top: 1px solid #eee;

        .countdown-num {
          color: $gold-primary;
          font-weight: 600;
          font-size: 16px;
        }
      }
    }
  }

  .el-dialog__footer {
    display: none;
  }
}

// 动画定义
@keyframes goldGradient {
  0% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }

  100% {
    background-position: 0% 50%;
  }
}

// 响应式适配
@media (max-width: 768px) {
  .login-container {
    .login-form {
      width: 90%;
      padding: 35px 25px;
      margin: 5vh auto;
    }

    .el-form .title-container .title {
      font-size: 26px;
    }

    .el-form .login-content-submit {
      height: 50px;
      font-size: 15px;
    }

    .login-authorization {
      bottom: 20px;

      p {
        font-size: 12px;
      }
    }

    // 响应式适配弹窗
    .update-dialog {
      width: 90% !important;

      .el-dialog__header {
        padding: 12px 15px;
      }

      .el-dialog__body {
        padding: 15px;
        font-size: 14px;
      }
    }
  }
}

// 覆盖Element UI默认样式
.el-card {
  border: none;
  background: transparent;
}

.el-tooltip__popper {
  background: rgba(10, 36, 99, 0.9);
  border: 1px solid $gold-primary;
  color: $text-color;
  border-radius: 8px;
  box-shadow: 0 4px 15px $shadow-dark;
}

.el-tooltip__popper[x-placement^="right"] .popper__arrow {
  border-right-color: rgba(10, 36, 99, 0.9);
}

.el-input__clear {
  color: rgba(255, 255, 255, 0.7);

  &:hover {
    color: $gold-primary;
  }
}

.el-loading-mask {
  background: rgba(10, 36, 99, 0.3);
}

.el-loading-spinner .path {
  stroke: $gold-primary;
}
</style>
