import JWT from 'jwt-simple';
import mongoose from 'mongoose';
import formHelper from '../helpers/form';
import acl from '../helpers/acl';
import { calcMD5 } from '../helpers/utils';
import config from '../../config';

const ObjectId = mongoose.Types.ObjectId;

const refreshRoles = async (roleAlias) => {
  const role = await getAccRoleByAlias(roleAlias);
  if (!role) {
    return false;
  }
  if (!role.status) {
    await removeRoleWithName(role.alias);
    return true;
  }
  const allows = await getAccAllowsByAlias(role.allow_alias);
  const allowArray = [];
  for (const allow of allows) {
    const resources = allow.resources.filter(val => {
      if (val && typeof val === 'string') {
        return true;
      }
      return false;
    });
    const permissions = allow.permissions.filter(val => {
      if (val && typeof val === 'string') {
        return true;
      }
      return false;
    });
    allowArray.push({ resources, permissions });
  }
  await setRolesWithArray([{ roles: role.alias, allows: allowArray }]);
  if (role.parents && Array.isArray(role.parents) && role.parents.length > 0) {
    for (const parentRoleAlias of role.parents) {
      if (typeof parentRoleAlias === 'string') {
        await refreshRoles(parentRoleAlias);
      }
    }
    await setRoleParents(role.alias, role.parents);
  }
  return true;
};

const createRootAllows = async () => {
  const rootAllow = await getAccAllowByAlias('root');
  if (!rootAllow) {
    await createAccAllow({
      name: '超级权限',
      alias: 'root',
      resources: [ 'system' ],
      permissions: [ 'manage', 'view', 'edit', 'create', 'delete', 'import', 'export' ],
    });
  }
};

const createRootRole = async () => {
  const rootRole = await getAccRoleByAlias('root');
  const allow_alias = ['root'].concat(config.mongodb.map(i => i.alias));

  if (!rootRole) {
    await createAccRole({
      name: '超级管理员',
      alias: 'root',
      parents: [],
      allow_alias,
      status: true,
    });
  }
};

const createAdmin = async () => {
  const admin = await getAccountByUID(config.administrator.uid);
  if (!admin) {
    await createAccount({
      uid: config.administrator.uid,
      pwd: calcMD5(JWT.encode({ uid: config.administrator.uid, pwd: config.administrator.pwd }, config.jwtsecret)),
      roles: ['root'],
      pwd_init: true,
    });
  }
  await setUserRoles(config.administrator.uid, ['root']);
  await updateAccountByUID(config.administrator.uid, { active: true });
};

const getAccountByUID = async (uid) => {
  const { data } = await formHelper.findOne({
    form: 'system_acl_accounts',
    query: { uid },
    alias: config.acl.alias,
    secret: config.secret,
  });
  return data;
};

const createAccount = async (doc) => {
  const { data } = await formHelper.create({
    form: 'system_acl_accounts',
    doc,
    alias: config.acl.alias,
    secret: config.secret,
  });
  return data;
};

const updateAccountByUID = async (uid, doc) => {
  const { data } = await formHelper.update({
    form: 'system_acl_accounts',
    query: { uid },
    doc,
    alias: config.acl.alias,
    secret: config.secret,
  });
  return data;
};

const createAccAllow = async (doc) => {
  const { data: allow } = await formHelper.create({
    form: 'system_acl_privileges',
    doc,
    alias: config.acl.alias,
    secret: config.secret,
  });
  return allow;
};

const getAccAllowByAlias = async (alias) => {
  const { data: allow } = await formHelper.findOne({
    form: 'system_acl_privileges',
    query: { alias },
    alias: config.acl.alias,
    secret: config.secret,
  });
  return allow;
};

const getAccAllowsByAlias = async (aliasArr = []) => {
  const { data: allows } = await formHelper.find({
    form: 'system_acl_privileges',
    query: { alias: { $in: aliasArr } },
    alias: config.acl.alias,
    secret: config.secret,
  });
  return allows;
};

const createAccRole = async (doc) => {
  const { data: role } = await formHelper.create({
    form: 'system_acl_roles',
    doc,
    alias: config.acl.alias,
    secret: config.secret,
  });
  return role;
};

const getAccRoleByAlias = async (alias) => {
  const { data: role } = await formHelper.findOne({
    form: 'system_acl_roles',
    query: { alias },
    alias: config.acl.alias,
    secret: config.secret,
  });
  return role;
};

const setRoleWithName = (name = '', resources = [], permissions = []) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().allow(name, resources, permissions, (err) => {
      if (err) {
        reject(err);
      }
      resolve();
    });
  });
};

// permissionArray = [{ roles: 'root', allows: [{ resources: ['xxx'], permissions: ['yyy'] }] }]
const setRolesWithArray = (permissionArray = []) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().allow(permissionArray, (err) => {
      if (err) {
        reject(err);
      }
      resolve();
    });
  });
};

// permissionArray = [{ roles: 'root', allows: [{ resources: ['xxx'], permissions: ['yyy'] }] }]
const removeRolesWithArray = (permissionArray = []) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().removeAllow(permissionArray, (err) => {
      if (err) {
        reject(err);
      }
      resolve();
    });
  });
};

const removeRoleWithAllows = (name = '', resources = [], permissions = []) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().removeAllow(name, resources, permissions, (err) => {
      if (err) {
        reject(err);
      }
      resolve();
    });
  });
};

const removeRoleWithName = (name) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().removeRole(name, (err) => {
      if (err) {
        reject(err);
      }
      resolve();
    });
  });
};

const setRoleParents = (name, parents) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().addRoleParents(name, parents, (err) => {
      if (err) {
        reject(err);
      }
      resolve();
    });
  });
};

const setUserRoles = (uid, roles = []) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().addUserRoles(uid, roles, (err) => {
      if (err) {
        reject(err);
      }
      resolve();
    });
  });
};

const getUserRoles = async (uid) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().userRoles(uid, (err, roles) => {
      if (err) {
        reject(err);
      }
      resolve(roles);
    });
  });
};

const isAllowed = async (uid, resource, permission) => {
  return new Promise((resolve, reject) => {
    acl.getAcl().isAllowed(uid, resource, permission, (err, allowed) => {
      if (err) {
        reject(err);
      }
      resolve(allowed);
    });
  });
};

const getAccRoles = async () => {
  const { data: roles } = await formHelper.find({
    form: 'system_acl_roles',
    query: {},
    alias: config.acl.alias,
    secret: config.secret,
  });
  return roles;
};

// 获取所有菜单
const getMenus = async () => {
  const menus = await (async () => {
    const menus = [];

    for (const { alias } of config.mongodb) {
      const { data: forms = [] } = await formHelper.find({
        form: 'system_forms',
        query: {},
        alias
      });

      menus.push({
        name: alias,
        children: forms
          .filter((form) => {
            if (alias == 'gt-ums') {
              return !form.secure;
            }

            return !form.secure && !/^system_/.test(form.form);

            //return !form.secure;
          })
          .map((form) => {
            return {
              name: form.label,
              path: '/form',
              query: {
                alias,
                form: form.form
              }
            };
          })
      });
    }

    return menus;
  })();
  return menus || [];
};

// 通过UID获取该用户具有的权限菜单
const getMenusByUID = async (uid) => {
  // 获取用户的角色
  const userRoles = await getUserRoles(uid);

  const menus = await getMenus();

  // 如果是超级管理员角色 直接返回所有menus
  if (userRoles.indexOf('root') !== -1) return menus;

  const powerMenus = await Promise.all(menus.map(async (menu) => {
    const menuTemp = { name: menu.name, children: [] };

    // 循环判断该数据库中所有集合是否有权限访问
    for (let child of menu.children) {
      const resource = `${child.query.alias}.${child.query.form}`;
      const hasAllowed = await isAllowed(uid, resource, 'find');
      if (hasAllowed) menuTemp.children.push(child);
    }

    return menuTemp;
  }));

  const result = powerMenus.filter(i => i.children && i.children.length > 0);

  return result;
};

// 初始化菜单
const refreshAllows = async () => {
  // 定义所有需要初始化生成的docs
  const docArr = [];

  // 需要修改的权限
  const upaArr = [];

  // 操作集 为*时代表全部
  const actions = [
    'create',
    'remove',
    'find',
    'update',
    'export',
    'import',
    '*',
  ];

  // 取出数据库中已存在的权限
  const { data: db_privileges } = await formHelper.find({
    form: 'system_acl_privileges',
    alias: 'gt-ums',
  });

  // 整理所有权限别名，为了后续判断存在该权限，是否进行初始化生成
  const privilegesAliasArr = db_privileges.map(i => i.alias);

  // 构造所有二级菜单list
  const allMenus = await (async () => {
    
    // 把所有childeren取出
    const result = (await getMenus()).reduce((acc, cur) => {
      
      // 判断库中是否存在该权限，进行push
      if (privilegesAliasArr.indexOf(cur.name) === -1) {
        // 一级菜单的通用权限加入
        docArr.push({
          name: `${cur.name} / 通用权限`,
          alias: cur.name,
          resources: cur.children.map(i => `${i.query.alias}.${i.query.form}`),
          permissions: actions.slice(0, actions.length - 1),
        });

      }

      return acc.concat(cur.children.map(i => Object.assign(i, { parent_name: cur.name })));
    }, []);
    
    return result;
  })();

  // 循环菜单，根据已有privileges进行初始化
  allMenus.forEach((item) => {
    const query = item.query;

    const resource = `${query.alias}.${query.form}`;

    actions.forEach((action) => {

      // 别名命名，规则   db名.集合名.action
      const alias = `${resource}.${action}`;

      // 判断库中是否存在该权限，进行push
      if (privilegesAliasArr.indexOf(alias) === -1) {
        docArr.push({
          name: `${query.alias} / ${item.name} / ${action}`,
          alias: alias,
          resources: [resource],
          permissions: action === '*' ? actions.slice(0, actions.length - 1) : [ action ],
        });
      
        // 若新增collection, 需要在db通用权限中添加相应的resource
        const par_db_pri = db_privileges.find(i => i.alias === query.alias);

        if (par_db_pri && par_db_pri.resources.indexOf(resource) === -1) {
          par_db_pri.resources.push(resource);
          upaArr.push(par_db_pri);
        }
      }

    });

  });

  // 把需要添加的权限写入数据库
  if (docArr.length > 0) {
    await formHelper.create({
      docs: docArr,
      form: 'system_acl_privileges',
      alias: config.acl.alias,
      secret: config.secret,
    });
  }

  if (upaArr.length > 0) {
    await formHelper.update({
      docs: upaArr.map(i => ({
        query: { _id: i._id },
        doc: { resources: i.resources },
      })),
      form: 'system_acl_privileges',
      alias: config.acl.alias,
      secret: config.secret,
    });
  }

};

export default {
  async refreshAcl () {
    await createRootAllows();
    await createRootRole();
    const roles = await getAccRoles();
    for (const role of roles) {
      await refreshRoles(role.alias);
    }
    await createAdmin();
  },
  async getAccountByInnerId (id) {
    const { data } = await formHelper.findOne({
      form: 'system_acl_accounts',
      query: { _id: ObjectId(id) },
      alias: config.acl.alias,
      secret: config.secret,
    });
    return data;
  },
  async getAccountsByInnerId (ids) {
    const { data } = await formHelper.find({
      form: 'system_acl_accounts',
      query: { _id: { $in: ids.map(v => ObjectId(v)) } },
      alias: config.acl.alias,
      secret: config.secret,
    });
    return data;
  },
  async getAccAllows () {
    const { data: allows } = await formHelper.find({
      form: 'system_acl_privileges',
      query: {},
      alias: config.acl.alias,
      secret: config.secret,
    });
    return allows;
  },
  async getAccAllowsById (_ids = []) {
    const { data: allows } = await formHelper.find({
      form: 'system_acl_privileges',
      query: { _id: { $in: _ids.map(v => ObjectId(v)) } },
      alias: config.acl.alias,
      secret: config.secret,
    });
    return allows;
  },
  async getAccRolesById (_ids = []) {
    const { data: roles } = await formHelper.find({
      form: 'system_acl_roles',
      query: { _id: { $in: _ids.map(v => ObjectId(v)) } },
      alias: config.acl.alias,
      secret: config.secret,
    });
    return roles;
  },
  async getAccRolesByAlias (aliasArr = []) {
    const { data: roles } = await formHelper.find({
      form: 'system_acl_roles',
      query: { alias: { $in: aliasArr } },
      alias: config.acl.alias,
      secret: config.secret,
    });
    return roles;
  },
  async updateAccRoleStatus (_id, status = false) {
    await formHelper.update({
      form: 'system_acl_roles',
      query: { _id: ObjectId(_id) },
      doc: { status },
      alias: config.acl.alias,
      secret: config.secret,
    });
  },
  removeUserRoles(uid, roles = []) {
    if (roles.length === 0) {
      return;
    }
    return new Promise((resolve, reject) => {
      acl.getAcl().removeUserRoles(uid, roles, (err) => {
        if (err) {
          reject(err);
        }
        resolve();
      });
    });
  },
  getUserRoles(uid) {
    return new Promise((resolve, reject) => {
      acl.getAcl().userRoles(uid, (err, roles) => {
        if (err) {
          reject(err);
        }
        resolve(roles);
      });
    });
  },
  removeRoleParents(name, parents) {
    return new Promise((resolve, reject) => {
      acl.getAcl().removeRoleParents(name, parents, (err) => {
        if (err) {
          reject(err);
        }
        resolve();
      });
    });
  },
  getRolePermissions(name) {
    // {"system":["create","delete","edit","export","import","manage","view"]}
    return new Promise((resolve, reject) => {
      acl.getAcl().whatResources(name, (err, results) => {
        if (err) {
          reject(err);
        }
        resolve(results);
      });
    });
  },
  enableRole(name, status) {
    return new Promise((resolve, reject) => {
      acl.getAcl().enableRole(name, status, (err) => {
        if (err) {
          reject(err);
        }
        resolve();
      });
    });
  },
  checkRole(roles) {
    return new Promise((resolve, reject) => {
      acl.getAcl().checkRole(roles, (err, results) => {
        if (err) {
          reject(err);
        }
        resolve(results);
      });
    });
  },
  hasRole(uid, role) {
    return new Promise((resolve, reject) => {
      acl.getAcl().hasRole(uid, role, (err, hasRole) => {
        if (err) {
          reject(err);
        }
        resolve(hasRole);
      });
    });
  },
  isAllowed,
  getMenus,
  getMenusByUID,
  getAccountByUID,
  createAccount,
  updateAccountByUID,
  createAccAllow,
  getAccAllowByAlias,
  getAccAllowsByAlias,
  createAccRole,
  getAccRoles,
  getAccRoleByAlias,
  setRoleWithName,
  setRolesWithArray,
  removeRoleWithName,
  removeRoleWithAllows,
  removeRolesWithArray,
  setRoleParents,
  setUserRoles,
  refreshRoles,
  refreshAllows,
};
