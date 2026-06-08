import captcha from 'svg-captcha';
import JWT from 'jwt-simple';
import { calcMD5 } from '../helpers/utils';
import config from '../../config';
import aclService from '../services/acl';

export default {
  async login ({ ctx }) {
    const { username, password, captcha } = ctx.request.body;
    const { captcha: captcha2 } = ctx.session || {};

    delete ctx.session.captcha;

    if (!captcha2 || captcha.toLowerCase() != captcha2.toLowerCase()) {
      throw {
        err_desc: '验证码不正确'
      };
    }

    const { userinfo, menus } = await (async () => {
      const account = await aclService.getAccountByUID(username);
      if (!account) {
        throw {
          err_desc: '用户未找到'
        };
      }

      if (!account.pwd_init) {
        throw {
          err_desc: '用户未初始化'
        };
      }

      if (!account.active) {
        throw {
          err_desc: '用户未激活'
        };
      }

      const enforce_pwd = calcMD5(JWT.encode({
        uid: username,
        pwd: password,
      }, config.jwtsecret));
      if (enforce_pwd === account.pwd) {
        const userinfo = {
          username,
          logintime: +new Date(),
          ip: ctx.ip,
        };

        // TODO: deal with menus (acl)
        // const isRoot = await aclService.isAllowed(account.uid, 'system', 'manage');
        const menus = await aclService.getMenusByUID(username);

        return {
          userinfo,
          menus,
        };
      }

      throw {
        err_desc: '用户名、密码错误'
      };
    })();

    ctx.session.userinfo = userinfo;
    ctx.session.menus = menus;
    return {
      userinfo
    };
  },
  async logout ({ ctx }) {
    ctx.session = {};

    return {
      msg: 'ok'
    };
  },
  captcha ({ ctx }) {
    const { text, data } = captcha.create({
      color: true,
      background: '#cc9966',
      ignoreChars: '0o1i'
    });

    ctx.session = ctx.session || {};
    ctx.session.captcha = text;
    ctx.type = 'svg'; 
    ctx.body = data;

    return false;
  },

  userinfo ({ ctx }) {
    return {
      userinfo: ctx.session.userinfo
    };
  },

  menus ({ ctx }) {
    return {
      menus: ctx.session.menus
    };
  },
};
