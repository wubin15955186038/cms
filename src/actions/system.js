import JWT from 'jwt-simple';
import { calcMD5, isOnlyLetterAndNum } from '../helpers/utils';
import config from '../../config';
import aclService from '../services/acl';

export default {
  async changePwd({ ctx }) {
    const uid = ctx.headers.uid;
    const user = await aclService.getAccountByUID(uid);
    if (!user || !user.uid) {
      ctx.status = 404;
      throw {
        err_desc: '未找到用户',
      };
    }
    const { pwd_prev, pwd_cur } = ctx.request.body;
    if (!pwd_prev || !pwd_cur) {
      ctx.status = 400;
      throw {
        err_desc: '非法的参数',
      };
    }

    const enforce_pwd_prev = calcMD5(JWT.encode({
      uid,
      pwd: pwd_prev,
    }, config.jwtsecret));
    if (enforce_pwd_prev !== userInfo.pwd) {
      ctx.status = 400;
      throw {
        err_desc: '原密码校验失败',
      };
    }

    const pwdValid = isOnlyLetterAndNum(pwd_cur);
    if (!pwdValid) {
      ctx.status = 400;
      throw {
        err_desc: '密码格式错误，请重新输入',
      };
    }

    const enforce_pwd_cur = calcMD5(JWT.encode({
      uid,
      pwd: pwd_cur,
    }, config.jwtsecret));

    if (enforce_pwd_cur === enforce_pwd_prev) {
      ctx.status = 400;
      throw {
        err_desc: '新密码与原密码一致',
      };
    }

    await aclService.updateAccountByUID(uid, {
      pwd: enforce_pwd_cur,
    });
    return { uid };
  },
  async refreshPwd ({ ctx }) {
    const { _ids = [] } = ctx.request.body;
    if (_ids.length === 0) {
      throw {
        err_desc: '未指定用户',
      };
    }

    try {
      const accounts = await aclService.getAccountsByInnerId(_ids);
      for (const account of accounts) {
        if (!account.pwd_init) {
          const enforce_pwd = calcMD5(JWT.encode({
            uid: account.uid,
            pwd: account.pwd,
          }, config.jwtsecret));
          await aclService.updateAccountByUID(account.uid, { pwd: enforce_pwd, pwd_init: true });
        }
      }
    } catch (error) {
      //
    }
    return { _ids };
  },
  async refreshRole({ ctx }) {
    const { _ids = [] } = ctx.request.body;
    if (_ids.length === 0) {
      throw {
        err_desc: '未指定用户',
      };
    }

    try {
      const accounts = await aclService.getAccountsByInnerId(_ids);

      for (const account of accounts) {
        const role_prev = await aclService.getUserRoles(account.uid);
        if (role_prev.length) {
          await aclService.removeUserRoles(account.uid, role_prev);
        }
        if (account.roles) {
          await aclService.setUserRoles(account.uid, account.roles);
          await aclService.updateAccountByUID(account.uid, { active: true });
        } else {
          await aclService.updateAccountByUID(account.uid, { active: false });
        }
      }
      return { _ids };
    } catch (error) {
      throw {
        err_desc: '用户角色变更失败',
      };
    }
  },
  async refreshAllows({ ctx }) {
    try {
      await aclService.refreshAllows();

      const roles = await aclService.getAccRoles();
      for (const role of roles) {
        await aclService.refreshRoles(role.alias);
      }
      return {};
    } catch (error) {
      throw {
        err_desc: '刷新权限失败',
      };
    }
  },
  async refreshRoleAllows({ ctx }) {
    const { _ids = [] } = ctx.request.body;
    if (_ids.length === 0) {
      throw {
        err_desc: '未指定角色',
      };
    }

    try {
      const roles = await aclService.getAccRolesById(_ids);

      for (const role of roles) {
        await aclService.removeRoleWithName(role.alias);
        await aclService.refreshRoles(role.alias);
      }
      
      return { _ids };
    } catch (error) {
      throw {
        err_desc: '角色变更失败',
      };
    }
  },
};
