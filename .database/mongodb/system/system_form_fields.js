import form from '../../../src/helpers/form';

export default async ({ alias }) => {
  await form.create({ form: 'system_forms', docs: [
    { 
      "form": "system_form_fields", 
      "label": "表单字段管理", 
      "layout": [ "create", "update", "remove", "search", "selection", "pagination" ],
      "secure": false
    }
  ], alias })

  await form.create({ form: 'system_form_fields', docs: [
    { 
      "form":"system_form_fields",
      "prop":"form",
      "label":"集合",
      "type":"String",
      "default": "",
      "index":"",
      "input":{
        "type": "hidden",
      },
      "datagrid":{
        "type": "hidden",
      },
      "sequence": 0
    },
    { 
      "form":"system_form_fields",
      "prop":"prop",
      "label":"属性",
      "type":"String",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 1
    },
    { 
      "form":"system_form_fields",
      "prop":"label",
      "label":"名称",
      "type":"String",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 2
    },
    { 
      "form":"system_form_fields",
      "prop":"type",
      "label":"类型",
      "type":"Mixed",
      "default": "",
      "index":"",
      "input":{
        "type": "select",
        "options": [
          {
            "label": "文本",
            "value": "String"
          },
          {
            "label": "布尔",
            "value": "Boolean"
          },
          {
            "label": "对象",
            "value": "Object"
          },
          {
            "label": "数组",
            "value": "Array"
          },
          {
            "label": "日期",
            "value": "Date"
          }
        ]
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 3
    },
    { 
      "form":"system_form_fields",
      "prop":"index",
      "label":"索引",
      "type":"String",
      "default": "",
      "index":"",
      "input":{
        "type": "select",
        "options": [
          {
            "label": "无",
            "value": ""
          },
          {
            "label": "普通索引",
            "value": "normal"
          },
          {
            "label": "稀疏索引",
            "value": "sparse"
          },
        ]
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 4
    },
    { 
      "form":"system_form_fields",
      "prop":"default",
      "label":"默认值",
      "type":"String",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 5
    },
    { 
      "form":"system_form_fields",
      "prop":"input",
      "label":"输入设置",
      "type":"Object",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
        "subtype": "textarea",
        "rows": "5",
      },
      "datagrid":{
        "type": "hidden",
      },
      "sequence": 6
    },
    { 
      "form":"system_form_fields",
      "prop":"datagrid",
      "label":"列表设置",
      "type":"Object",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
        "subtype": "textarea",
        "rows": "5",
      },
      "datagrid":{
        "type": "hidden",
      },
      "sequence": 7
    },
    { 
      "form":"system_form_fields",
      "prop":"sequence",
      "label":"展示顺序",
      "type":"Number",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 8
    },
    { 
      "form":"system_form_fields",
      "prop":"search",
      "label":"搜索字段",
      "type":"Boolean",
      "default": "",
      "index":"",
      "input":{
        "type": "select",
        "options": [
          {
            "label": "否",
            "value": false
          },
          {
            "label": "是",
            "value": true
          },
        ]
      },
      "datagrid":{
        "type": "hidden",
      },
      "sequence": 9
    },
    { 
      "form":"system_form_fields",
      "prop":"secure",
      "label":"安全访问",
      "type":"Boolean",
      "default": "",
      "index":"",
      "input":{
        "type": "select",
        "options": [
          {
            "label": "否",
            "value": false
          },
          {
            "label": "是",
            "value": true
          },
        ]
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 9
    },
  ], alias });
  
};
