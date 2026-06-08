import form from '../../../src/helpers/form';

export default async ({ alias }) => {
  await form.create({ form: 'system_forms', docs: [
    { 
      "form": "system_menus", 
      "label": "字典管理", 
      "layout": [ "create", "update", "remove", "search", "selection", "pagination" ],
      "secure": false
    }
  ], alias });

  await form.create({ form: 'system_form_fields', docs: [
    { 
      "form":"system_menus",
      "prop":"menus",
      "label":"菜单",
      "type":"Array",
      "default": "",
      "index":"",
      "input":{
        "type": "text",
        "subtype": "textarea",
        "rows": 50
      },
      "datagrid":{
        "type": "text",
      },
      "sequence": 0
    }
  ], alias });
};
