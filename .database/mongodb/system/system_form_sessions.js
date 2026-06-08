import form from '../../../src/helpers/form';

export default async ({ alias }) => {
  await form.create({ form: 'system_forms', docs: [
    { 
      "form": "system_sessions", 
      "label": "会话管理", 
      "layout": [ "create", "update", "remove", "search", "selection", "pagination" ],
      "secure": true
    }
  ], alias });

  await form.create({ form: 'system_form_fields', docs: [
    { 
      "form":"system_sessions",
      "prop":"key",
      "label":"键",
      "type":"String",
      "default": "",
      "index":"unique",
      "input":{
        "type": "text",
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 0
    },
    { 
      "form":"system_sessions",
      "prop":"session",
      "label":"会话",
      "type":"Object",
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
      "form":"system_sessions",
      "prop":"updated",
      "label":"更新时间",
      "type":{
        default: new Date(),
        expires: 86400,
        type: Date
      },
      "default": "",
      "index":"",
      "input":{
        "type": "text",
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 2
    }
  ], alias });
};
