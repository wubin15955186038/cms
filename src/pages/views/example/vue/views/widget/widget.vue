<template>
  <div>
    <button class="ui-btn-lg" @tap="showWaiting">Waiting</button>
    <button class="ui-btn-lg" @tap="showToast">Toast</button>
    <button class="ui-btn-lg" @tap="showConfirm">Confirm</button>
    <button class="ui-btn-lg" @tap="showSheet">Sheet</button>
    <button class="ui-btn-lg" @tap="setTimeout">Timeout</button>
    <button class="ui-btn-lg" @tap="setInterval">Interval</button>
  </div>  
</template>

<style lang='postcss' scoped> 
  
</style>

<script>

export default {
  methods: {
    showWaiting() {
      this.$waiting.show();

      this.$timeout.set(() => {
        this.$waiting.hide();
      }, 3000);
    },
    async showToast() {
      this.$toast.show({
        content: 'toast',
        timeout: 3000
      });
    },
    async showConfirm() {
      const { index } = await this.$confirm.show({
        title: '安全验证', // can be empty
        content: '开通年费<span style="color:red;">QQ会员</span>即可领取欢乐斗地主感恩节回馈礼包！',
        buttons: ['确定','取消'] // can be empty
      });

      alert( index );
    },
    async showSheet() {
      const { index } = await this.$sheet.show({
        buttons: [
          '置顶',
          '预警',
          { text: '删除', color: '#fd472b' }
        ]
      });

      alert( index );
    },
    setTimeout() {
      this.$timeout.set(() => {
        alert(1);
      }, 3000);
    },
    setInterval() {
      this.$interval.set(() => {
        alert(1);
      }, 3000); 
    }
  }
};
</script>
