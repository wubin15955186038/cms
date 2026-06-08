import Router from 'koa-router';
import path from 'path';
import config from '../../config';
import routes from '../routes';
import ssr from '../loaders/ssr';
import { tgtRoute, noop, isArray, isObject } from '../helpers/utils';
import logger from '../helpers/logger';
import http from '../helpers/http';
import NFSService from '../helpers/nfs';

const router = new Router();

// forward
router.forward = async (path, ctx) => {
  action(path, ctx);
};

const action = async (path, ctx) => {
  const { action = noop, proxy, status_code, view, entry, title, data: defaultData = {} } =
    routes.filter((route) => {
      const method = (route.method || '').toLowerCase() || 'get';
      return route.path === path 
        && (method == ctx.method.toLowerCase() || method == 'all');
    })[0];

  try {
    const queries = ctx.query || {};

    let data = null;

    // proxy
    if (proxy) {
      try {
        const method = ctx.method;
        const { headers, status_code, originData } = await http({
          method,
          headers: ctx.req.headers,
          url: isObject(proxy) ? proxy.url : proxy,
          responseType: 'arraybuffer',
          params: { ...ctx.query },
          data: { ...ctx.request.body }
        });

        for (const key in headers) {
          ctx.set(key, headers[key]);
        }

        ctx.status = status_code || 200;
        return ctx.body = originData;
        
      } catch (ex) {

        logger.error(ex);

        ctx.status = isObject(ex) && ex.status_code ? ex.status_code : 500;

        const { err_code = -1, err_desc = '出错啦' } = isObject(ex) ? ex : {};

        return ctx.json({
          err_code,
          err_desc,
          data: {}
        });
      }
    }

    // ssr
    if (entry && entry.ssr && (config.env === 'production' || queries.__ssr)) {
      const { ssr: ssrType, path: ssrPath } = entry;
      const { title, share, html, state, enable, redirect, headers = {} } = await ssr[ssrType]({
        entry: ssrPath,
        route: ctx.req.url,
        headers: ctx.req.headers
      });

      // set cookies
      const cookies = headers['set-cookie'] || [];
      if (cookies && cookies.length) {
        for (const cookie of cookies) {
          const name = cookie.substring(0, cookie.indexOf('='));

          const params = cookie.split(';')
            .map(String.trim)
            .reduce((params, item) => {
              const index = item.indexOf('=');
              if (index == -1) {
                params[item] = true;
              } else {
                params[item.substring(0, index)] = item.substring(index + 1);
              }
              return params;
            }, {});

          ctx.cookies.set(
            name,
            params[name],
            {
              path: params['path'],
              expires: new Date(params['expires']),
              httpOnly: params['httponly']
            }
          );
        }
      }

      if (redirect) {
        return ctx.redirect(redirect);
      }

      data = await action({ ctx, ssr: { title, share, html, state, enable } });
    } else {
      data = await action({ ctx });
    }

    if (data === false) {
      return;
    }

    status_code && (ctx.status = status_code);

    if (view) {
      ctx.render(view, { title, ...defaultData, ...data });
    } else {
      if (isArray(data) && defaultData) {
        return ctx.json({
          err_code: 0,
          err_desc: '',
          data
        });
      }

      return ctx.json({
        err_code: 0,
        err_desc: '',
        data: { ...defaultData, ...data }
      });
    }
  } catch (ex) {

    logger.error(ex);

    ctx.status = isObject(ex) && ex.status_code ? ex.status_code : 500;

    if (view) {
      // print all exception info if dev mode
      if (config.env !== 'production') {
        return ctx.json({
          err_code: -1,
          err_desc: JSON.stringify(ex),
        });
      }

      return await router.forward('/500', ctx);
    }

    const { err_code = -1, err_desc = '出错啦' } = isObject(ex) ? ex : {};
    return ctx.json({
      err_code,
      err_desc,
      data: {}
    });
  }
};

// attach 404, 500
routes.unshift(...[
  {
    path: '/download*',
    action: async ({ ctx }) => {
      const { id } = ctx.query;
      const path = ctx.path.substring('/download'.length);
      if (!id && !path) {
        throw {
          err_desc: 'params error'
        };
      }
      const { type, status, stream } = await NFSService.get({
        secure: 100,
        file: {
          id,
          path: decodeURIComponent(path)
        }
      });

      ctx.type = type;
      ctx.status = status;
      ctx.body = stream;

      return false;
    }
  }
]);

// mount routes
for (const route of routes) {
  const { method = 'get', path } = route;
  router[method](`${tgtRoute(path)}`, async (ctx) => action(path, ctx));
}

export default router;

