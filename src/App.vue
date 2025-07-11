<template>
  <div id="app">
    <router-view />
  </div>
</template>
<!--
<script>
export default {
  name: 'App'
}
</script> -->
<script>
export default {
  data() {
    return {
      timeout: 300 * 60 * 1000, // 30 分钟超时
      timer: null,
    };
  },
  created() {
    this.startTimer();
    this.addIdleEventListeners();
  },
  beforeDestroy() {
    this.removeIdleEventListeners();
    this.clearTimer();
  },
  methods: {
    startTimer() {
      this.clearTimer(); // 清除之前的计时器
      this.timer = setTimeout(() => {
        this.handleIdleTimeout();
      }, this.timeout);
    },
    clearTimer() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    },
    handleIdleTimeout() {
      // 执行登出逻辑
      alert('You have timed out and returned to the login page');
      this.$router.push({ path: "/login" }); // 根据实际路由调整
    },
    addIdleEventListeners() {
      window.addEventListener('mousemove', this.startTimer);
      window.addEventListener('keypress', this.startTimer);
      window.addEventListener('click', this.startTimer);
      window.addEventListener('scroll', this.startTimer);
    },
    removeIdleEventListeners() {
      window.removeEventListener('mousemove', this.startTimer);
      window.removeEventListener('keypress', this.startTimer);
      window.removeEventListener('click', this.startTimer);
      window.removeEventListener('scroll', this.startTimer);
    },
  },
};
</script>
