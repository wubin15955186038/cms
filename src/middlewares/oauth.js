import url from 'url';
import JWT from 'jwt-simple';
import config from '../../config';
import aclService from '../services/acl';
import routes from '../routes';
import { getData, setData } from '../helpers/utils';
import formService from '../helpers/form';

const checkAuthValidation = (ctx, sessionInfo, decodeToken) => {
  if (!sessionInfo && !decodeToken.username) {
    return false;
  }
  if (sessionInfo && sessionInfo.username) {
    return true;
  }
  if (decodeToken.username && decodeToken.logintime) {
    ctx.headers.uid = decodeToken.username;
    return true;
  }
  return false;
};

export default async (ctx, next) => {
  const { method, req } = ctx;
  const pathname = url.parse(req.url).pathname;
  const router = require('../loaders/router').default;
  const matched = getData(router.match(pathname, method), 'path[0].path');

  const route = (routes.filter((route) => {
    return (route.path == matched || route.path === '*') 
      && (route.method && route.method.toLowerCase() == 'all' || method.toLowerCase() == (route.method || 'GET').toLowerCase());
  }) || [])[0];

  // skip if download
  if (pathname.startsWith('/download')) {
    return await next();
  }

  // skip if external by xuxia
  const appid = ctx.query.appid || ctx.request.body.appid;
  const secret = ctx.query.secret || ctx.request.body.secret;
  const alias = ctx.query.alias || ctx.request.body.alias;

  if (appid && secret) {
    const { data } = await formService.findOne({
      form: 'system_external_access',
      query: {
        appid
      },
      alias: 'gt-ums',
    });

    if (!data || data.secret != secret) {
      return ctx.json({
        err_code: ctx.status = 403,
        err_desc: 'forbidden'
      });
    }

    return await next();
  }
  
  const { oauth = true, view } = route || {};
  const userinfoFromSession = ctx.session.userinfo;
  const userinfoFromToken = ctx.headers.authorization && JWT.decode(ctx.headers.authorization, config.jwtsecret) || {};
  if (oauth && !checkAuthValidation(ctx, userinfoFromSession, userinfoFromToken)) {
    if (!view) {
      return ctx.json({
        err_code: ctx.status = 403,
        err_desc: 'forbidden'
      });
    }
    return ctx.redirect('/login');
  }

  // skip if common
  const { form } = ctx.query;

  if ((form == 'system_forms' || form == 'system_form_fields') && (
    pathname.startsWith('/form')) || pathname === '/form/upload' || pathname === '/form/hook') {
    return await next();
  }

  if (/^\/form/.test(pathname) && oauth) {
    const menus = (ctx.session.menus || []).reduce((maps, menu) => {
      const iterator = (menu = {}) => {
        if (/^\/form/.test(menu.path)) {
          const { query: { alias, form } = {} } = menu;
          if (alias && form) {
            setData(maps, `${alias}.${form}`, menu);
          }
        }

        for (const child of menu.children || []) {
          iterator(child);
        }
      };

      iterator(menu);

      return maps;
    }, {});
    const menu = getData(menus, `${alias}.${form}`);
    if (!menu) {
      return ctx.json({
        err_code: ctx.status = 403,
        err_desc: 'forbidden'
      });
    }

    // 目前仅对增删改查导入导出做权限控制
    const actions = [
      'create',
      'remove',
      'find',
      'update',
      'export',
      'import',
    ];

    const action = pathname.split('/')[2];
    const hasAllowed = await aclService.isAllowed(userinfoFromSession.username, `${alias}.${form}`, action);
    const isRoot = await (async () => {
      const { roles: userRoles } = await aclService.getAccountByUID(userinfoFromSession.username);
      return userRoles.indexOf('root') !== -1;
    })();

    if (!isRoot
      && pathname.startsWith('/form')
      && actions.indexOf(action) !== -1
      && !hasAllowed) {
      return ctx.json({
        err_code: ctx.status = 403,
        err_desc: 'forbidden'
      });
    }

  }

  return await next();
};
