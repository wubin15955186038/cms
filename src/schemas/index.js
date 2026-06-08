const mongoose = require('mongoose');
const Schema = mongoose.Schema;

export const system_forms = new Schema({
  form: { type: String, index: true },
  label: String,
  layout: Array,
  secure: Boolean,
}, { strict: false });

export const system_form_fields = new Schema({
  form: { type: String, index: true },
  prop: String,
  label: String,
  type: String,
  index: Object,
  input: Object,
  datagrid: Object,
  sequence: Number,
  search: Boolean,
}, { strict: false });

export const system_acl_privileges = new Schema({
  name: String,
  alias: { type: String, index: true },
  resources: Array,
  permissions: Array,
}, { strict: false });

export const system_acl_roles = new Schema({
  name: String,
  alias: { type: String, index: true },
  parents: Array,
  allow_alias: Array,
  status: Boolean,
}, { strict: false });

export const system_acl_accounts = new Schema({
  uid: { type: String, index: true },
  pwd: String,
  roles: Array,
  phone: String,
  pwd_init: Boolean,
  active: Boolean,
}, { strict: false });

export default {
  system_forms,
  system_form_fields,
  system_acl_privileges,
  system_acl_roles,
  system_acl_accounts,
};
