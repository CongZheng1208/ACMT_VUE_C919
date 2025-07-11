<template>
  <div class="login-container">
    <el-card class="login-form">
      <el-form ref="loginForm"
               :model="loginForm"
               :rules="loginRules"
               autocomplete="on"
               label-position="left">
        <div class="title-container">
          <h3 class="title">WELCOME TO ACMT TOOLS! </h3>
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
                    autocomplete="on" />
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
                      @blur="capsTooltip = false" />
            <span class="show-pwd"
                  @click="showPwd">
              <i :class="passwordType !== 'password' ? 'el-icon-circle-close' : 'el-icon-view'"></i>
            </span>
          </el-form-item>
        </el-tooltip>
        <el-form-item prop="captcha">
          <!-- <el-col :span="17">
            <span class="svg-container">
              <i class="el-icon-s-opportunity"></i>
            </span>
            <el-input v-model="loginForm.captcha"
                      type="text"
                      maxlength="4"
                      placeholder="Enter the verification code"
                      clearable
                      autocomplete="off">
              <template #prefix>
                <el-icon class="el-input__icon"><ele-Position /></el-icon>
              </template>
</el-input>
</el-col>
<el-col :span="7">
  <el-button class="login-content-captcha">
    <el-image :src="loginForm.captchaImgBase" @click="refreshCaptcha" />
  </el-button>
</el-col> --> </el-form-item>
        <el-button :loading="loading"
                   class="login-content-submit"
                   @click.native.prevent="handleLogin">LOGIN</el-button>
        <el-form-item>
        </el-form-item>
        <span> Username: superadmin </span>
        <span> Password: admin12345 </span>
      </el-form>
    </el-card>
    <div class="login-authorization z-10">
      <p>Copyright © COMAC All rights reserved</p>
    </div>
  </div>
</template>
<script>
import { getSystemMenu } from '@/api/login'
// import { validUsername } from '@/utils/validate'
import { generateRoutesFromBackendData, insertChildrenToParent } from '@/utils/route'
import { resetRouter } from '@/router/index'

export default {
  name: 'Login',

  data() {
    // const validateUsername = (rule, value, callback) => {
    //   if (!validUsername(value)) {
    //     callback(new Error('Please enter the correct user name'))
    //   } else {
    //     callback()
    //   }
    // }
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
        // username: [{ required: true, trigger: 'blur', validator: validateUsername }],
        username: [{ required: true, trigger: 'blur' }],
        password: [{ required: true, trigger: 'blur', validator: validatePassword }]
      },
      passwordType: 'password',
      capsTooltip: false,
      loading: false,
      // showDialog: false,
      redirect: undefined,
      otherQuery: {}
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
  created() {
  },
  mounted() {
    // this.getCaptcha()

    if (this.loginForm.username === '') {
      this.$refs.username.focus()
    } else if (this.loginForm.password === '') {
      this.$refs.password.focus()
    }
  },
  destroyed() {
    // window.removeEventListener('storage', this.afterQRScan)
  },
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
      if (this.passwordType === 'password') {
        this.passwordType = ''
      } else {
        this.passwordType = 'password'
      }
      this.$nextTick(() => {
        this.$refs.password.focus()
      })
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true
          this.$store.dispatch('user/login', this.loginForm).then(() => {
            this.initBackEndControlRoutes()

            // this.$router.push({ path: this.redirect || '/', query: this.otherQuery })
            this.$router.push({ path: '/projectManagement/index' || '/', query: this.otherQuery })
            this.$message({
              type: 'success',
              message: 'Login successful!'
            })
            this.loading = false
          }).catch(() => {
            // this.refreshCaptcha()
            this.loading = false
          })
        } else {
          // this.refreshCaptcha()
          this.loading = false
          return false
        }
      }
      )
    },

    /**
     * 本函数用于接收后端传来的本账号对应的路由信息，生成新路由表并在路由模块中加载
     */
    async initBackEndControlRoutes() {
      const res = await getSystemMenu()

      console.log("res.data:", res.data)

      const filteredData = res.data.filter(item => item.id == 5 || item.id == 13 || item.id == 14);

      const routerConfig = generateRoutesFromBackendData(filteredData)
      // const routerConfig = generateRoutesFromBackendData(res.data)
      const backendRoutes = insertChildrenToParent(routerConfig)

      // 设置全局state.routes，供路由重置函数调用
      this.$store.commit('permission/SET_ROUTES', backendRoutes)

      // 路由重置
      resetRouter(backendRoutes)
    },

    getOtherQuery(query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== 'redirect') {
          acc[cur] = query[cur]
        }
        return acc
      }, {})
    }
  }
}
</script>
<style lang="scss">
$bg: #7897a3;
$dark_gray: #154159;
$light_gray: #363c43;
$cursor: #707070;

@supports (-webkit-mask: none) and (not (cater-color: $cursor)) {
  .login-container .el-input input {
    color: $cursor;
  }
}

/* reset element-ui css */
.login-container {
  .el-input {
    display: inline-block;
    height: 47px;
    width: 80%;

    input {
      background: transparent;
      border: 0px;
      -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 5px 12px 15px;
      color: $light_gray;
      height: 47px;
      caret-color: $cursor;

      &:-webkit-autofill {
        box-shadow: 0 0 0px 1000px rgba(114, 114, 114, 0.1) inset !important;
        -webkit-text-fill-color: $cursor !important;
      }
    }
  }

  .el-form-item {
    border: 1px solid rgba(0, 0, 0, 0.1);
    background: rgba(72, 72, 72, 0.1);
    border-radius: 5px;
  }
}

.login-container {
  min-height: 100%;
  width: 100%;
  background-color: $bg;
  overflow: hidden;

  .login-form {
    width: 600px;
    height: 550px;
    max-width: 100%;
    padding: 50px 55px;
    margin: 15vh auto;
    overflow: hidden;
    border-radius: 10px;
    /* 添加圆角 */
    box-shadow: 0 0 30px rgba(0, 0, 0, 0.2);
    /* 增加阴影 */
    background-color: #e9e9e9;
    /* 变更背景颜色 */
  }

  .login-content-captcha {
    width: 90%;
    height: 3vh;
    padding: 0;
    margin-top: 1vh;
  }

  .login-authorization {
    position: fixed;
    bottom: 30px;
    left: 0;
    right: 0;
    text-align: center;

    p {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.5);
    }

    a {
      color: var(--el-color-primary);
      margin: 0 5px;
    }
  }

  .login-content-submit {
    width: 100%;
    margin-bottom: 30px;
    height: 60px;
    background-color: #51899b;
    color: aliceblue;
    box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(178, 178, 178, 0.1);
    border-radius: 5px;
  }

  .tips {
    font-size: 14px;
    color: #fff;
    margin-bottom: 10px;

    span {
      &:first-of-type {
        margin-right: 16px;
      }
    }
  }

  .svg-container {
    padding: 6px 5px 6px 15px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
  }

  .title-container {
    position: relative;

    .title {
      font-size: 30px;
      color: $light_gray;
      margin: 0px auto 40px auto;
      text-align: center;
      font-weight: bold;
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 7px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }

  .thirdparty-button {
    position: absolute;
    right: 0;
    bottom: 6px;
  }

  @media only screen and (max-width: 470px) {
    .thirdparty-button {
      display: none;
    }
  }
}
</style>
