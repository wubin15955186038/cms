<template>
  <div class="form">
    <div v-for="item in data" class="item row" v-if="item.input.type != 'hidden'">
      <label class="col-sm-2 control-label">{{ item.label }}</label>
      <div class="col-sm-10">
        <x-text v-if="item.input.type == 'text'" :data="item.input"></x-text>
        <x-datepicker v-if="item.input.type == 'date'" :data="item.input"></x-datepicker>
        <x-radio v-if="item.input.type == 'radio'" :data="item.input"></x-radio>
        <x-checkbox v-if="item.input.type == 'checkbox'" :data="item.input"></x-checkbox>
        <x-select v-if="item.input.type == 'select'" :data="item.input"></x-select>
        <x-upload v-if="item.input.type == 'upload'" :data="item.input"></x-upload>
        <x-richtext v-if="item.input.type == 'richtext'" :data="item.input"></x-richtext>        
      </div>  
    </div>
    <div class="row" >
      <label class="col-sm-2 control-label"></label>
      <div v-if="operation == 'create' || operation == 'update'" class="col-sm-10 btns " >
        <button type="button" class="btn btn-block btn-primary" @click="onSubmit">确定</button>
        <button type="button" class="btn btn-block btn-default" @click="onCancel">取消</button>
      </div>  
      <div v-else class="col-sm-10 btns " >
        <button type="button" class="btn btn-block btn-default" @click="onBack">返回</button>
      </div>  
    </div>  
  </div>  
</template>

<style lang='postcss' scoped> 
  .form {
    .item {
      display: flex;
      align-items: center;
      margin: 10px 0;
    }

    .btns {
      display: flex;
      justify-content: flex-end; 

      .btn-block {
        margin: 5px 10px 0;
      }

      > button {
        width: 100px;
      }
    }
  }
</style>

<script>

export default {
  props: [ 'data', 'operation' ],
  methods: {
    onSubmit() {
      this.$emit('onSubmit', this.data);
    },
    onCancel() {
      this.$emit('onCancel');
    },
    onBack() {
      this.$emit('onBack');
    }
  }
};
</script>
