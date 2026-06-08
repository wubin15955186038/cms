<template>
  <div class="datagrid">
    <div class="operations row">
      <div class="buttons col-xs-6">
        <button
          @click="onCreate"
          v-if="_layout.create"
          type="button"
          class="el-button el-button--default el-button--mini"
        >
          <span>新增</span>
        </button>
        <button
          @click="onUpdate"
          v-if="_layout.update"
          v-bind:class="{ 'is-disabled': !selects || !selects.length || selects.length != 1 }"
          data-v-18c3effe
          type="button"
          class="el-button el-button--default el-button--mini"
        >
          <span>修改</span>
        </button>
        <button
          @click="onRemove"
          v-if="_layout.remove"
          v-bind:class="{ 'is-disabled': !selects || !selects.length }"
          data-v-18c3effe
          type="button"
          class="el-button el-button--default el-button--mini"
        >
          <span>删除</span>
        </button>
        <button
          @click="onImport"
          v-if="_layout.import"
          data-v-18c3effe
          type="button"
          class="el-button el-button--default el-button--mini"
        >
          <span>导入</span>
        </button>
        <button
          @click="onExport"
          v-if="_layout.export"
          data-v-18c3effe
          type="button"
          class="el-button el-button--default el-button--mini"
        >
          <span>导出</span>
        </button>
        <button v-if="options" v-for="action in options.actions"
          @click="onAction(action.action)"
          data-v-18c3effe
          type="button"
          class="el-button el-button--default el-button--mini"
        >
          <span>{{action.label}}</span>
        </button>
      </div>
      <div class="search col-xs-6" v-if="_layout.search">
        <div v-for="item in search" class="el-input el-input--mini col-xs-6 pull-right">
          <x-text v-if="item.input.type == 'text'" :data="item.input"></x-text>
          <x-select v-if="item.input.type == 'select'" :data="item.input" @change="onSearchChange(item)" @clear="onSearchClear(item)"></x-select>
        </div>
        <button
          @click="onSearch"
          data-v-18c3effe
          type="button"
          class="el-button el-button--default el-button--mini pull-right"
        >
          <span>搜索</span>
        </button>
      </div>
    </div>
    <el-table 
      :data="data.data" 
      stripe 
      border 
      style="width: 100%" 
      highlight-current-row 
      @selection-change="onSelection"  
      @current-change="onChange"
      @sort-change="onSort">
      <el-table-column type="selection" v-if="_layout.selection && data.data && data.data.length"></el-table-column>
      <slot></slot>
    </el-table>
    <el-pagination
      v-if="_layout.pagination"
      class="pagination"
      :current-page="data.pagination ? data.pagination.page + 1 : 0"
      :page-size="data.pagination ? data.pagination.size : 0"
      layout="total, prev, pager, next"
      :total="data.pagination ? data.pagination.total : 0"
      @current-change="onPagination"
      @prev-click="onPagination"
      @nextprev-click="onPagination"
    ></el-pagination>
  </div>
</template>

<style lang='postcss'>
.datagrid {
  overflow: hidden;

  .el-button+.el-button {
    margin-left: 8px;
  }

  .operations {
    margin-bottom: 10px;

    .search {
      .el-input {
        width: auto;
      }
    }
  }

  .pagination {
    float: right;
    margin: 10px 0 0;
  }

  .search {
    display: flex;
    justify-content: flex-end;

    .el-input {
      padding-left: 5px;
      padding-right: 5px;
    }

    .el-input__inner {
      width: 120px;
    }
  }
}
</style>

<script>
import $ from 'jQuery';
import Vue from 'vue';
import { getData, toCamelCase, deepClone } from '../../helpers/utils';

export default {
  props: ['data', 'layout', 'search', 'options'],
  data() {
    return {
      selects: []
    };
  },
  computed: {
    _layout() {
      //const { layout = '' } = this.$attrs;
      return (this.layout || []).reduce((layout, item) => {
        layout[item.trim()] = true;
        return layout;
      }, {});
    }
  },
  methods: {
    onCreate() {
      this.$emit('onCreate');
    },
    onUpdate() {
      this.$emit('onUpdate', deepClone(this.selects));
    },
    async onRemove() {
      this.$emit('onRemove', deepClone(this.selects));
    },
    onSearch() {
      this.$emit('onSearch');
    },
    onPagination(current) {
      this.$emit('onPagination', { 
        page: current - 1, 
        size: this.data.pagination.size
      });
    },
    onSelection(selects) {
      this.selects = deepClone(selects);
    },
    onChange(selects) {
      this.$emit('onChange', deepClone(selects));
    },
    onSort(sort) {
      this.$emit('onSort', sort);
    },
    onSearchChange(field) {
      if (field.prop == 'prop') {
        this.$emit('onSearchPropChange', field);
      }
    },
    onSearchClear(field) {
      if (field.prop == 'prop') {
        this.$emit('onSearchPropChange');
      }
    },
    onImport() {
      this.$emit('onImport');
    },
    onExport() {
      this.$emit('onExport', deepClone(this.selects));
    },
    onAction(action) {
      this.$emit('onAction', action, deepClone(this.selects));
    }
  }
};
</script>
