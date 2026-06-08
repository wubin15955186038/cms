import form from '../../../src/helpers/form';

export default async ({ alias }) => {
  await form.create({ form: 'system_forms', docs: [
    { 
      "form": "system_forms", 
      "label": "表单管理", 
      "layout": [ "create", "update", "remove", "search", "selection", "pagination" ],
      "secure": false
    }
  ], alias });

  await form.create({ form: 'system_form_fields', docs: [
    { 
      "form":"system_forms",
      "prop":"form",
      "label":"集合",
      "type":"String",
      "default": "",
      "index":"unique",
      "input":{
        "type": "text",
      },
      "datagrid":{
        "type": "link",
        "value": "/system/form?form={{row.form}}&alias={{rows.alias}}",
        "width": "30%",
      },
      "sequence": 0,
      "search": true
    },
    { 
      "form":"system_forms",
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
        "width": "30%",
      },
      "sequence": 1,
      "search": true
    },
    { 
      "form":"system_forms",
      "prop":"layout",
      "label":"布局",
      "type":"Array",
      "default": "",
      "index":"",
      "input":{
        "type": "select",
        "subtype": "multiple",
        "options": [
          {
            "label": "新增",
            "value": "create" 
          },
          {
            "label": "更新",
            "value": "update" 
          },
          {
            "label": "删除",
            "value": "remove" 
          },
          {
            "label": "搜索",
            "value": "search" 
          },
          {
            "label": "多选",
            "value": "selection" 
          },
          {
            "label": "分页",
            "value": "pagination" 
          }
        ]
      },
      "datagrid":{
        "type": "hidden",
        "width": "30%",
      },
      "sequence": 2,
      "search": false
    },
    { 
      "form":"system_forms",
      "prop":"",
      "label":"操作",
      "type":"Array",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
        "subtype": "textarea",
        "rows": 5
      },
      "datagrid":{
        "type": "button",
        "value": [{"label":"字段配置","link":"/system/form?form=system_form_fields&inform={{row.form}}&alias={{rows.alias}}"}],
        "width": "30%",
      },
      "sequence": 3
    },
    { 
      "form":"system_forms",
      "prop":"hook",
      "label":"钩子函数",
      "type":"text",
      "default": "",
      "index":"",
      "input":{
        "type": "text"
      },
      "datagrid":{
        "type": "hidden"
      },
      "sequence": 4
    }
  ], alias });
};
