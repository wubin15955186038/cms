<template>
  <div>
    <button class="ui-btn-lg" @tap="onTap">Tap</button>
    <button class="ui-btn-lg" @touchleft="onTouchLeft">Touch Left</button>
    <button class="ui-btn-lg" @touchright="onTouchRight">Touch Right</button>
  </div>  
</template>

<style lang='postcss' scoped> 
  .rect {
    width: 100%;
    height: 50px;
    line-height: 50px;
    text-align: center;
    
    &.red {
      background-color: red;
    }

    &.green {
      background-color: green;
    }

    &.yellow {
      background-color: yellow;
    }
  }
</style>

<script>

export default {
  methods: {
    onTap() {
      alert(1);
    },
    onTouchLeft() {
      alert('left');
    },
    onTouchRight() {
      alert('right');
    }
  }
};
</script>
