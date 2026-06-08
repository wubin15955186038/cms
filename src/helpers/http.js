import axios from 'axios';
import { isServer, isBrowser, getData, isObject } from '../helpers/utils';
import config from '../../config';

const http = async (opts) => {
  let { url, retry = {}} = opts;

  if (isServer() && !/http/.test(url)) {
    url = `http://127.0.0.1:${config.port}${url}`;
  }

  Object.assign(opts, {
    url: !/^http(s)?:/.test(url) && !isBrowser() ?
      `http:${url}` : url,
    timeout: (retry && --retry.total) ?
      retry.timeout : opts.__timeout
  });

  try {
    return await axios(opts);
  } catch (ex) {
    if (!retry.total) {
      // const { data, status } = getData(ex, 'response') || {};
      // if (isBrowser() && status == 403) {
      //   return location.href = '/login';
      // }

      console.error(`${url} error: ${JSON.stringify(getData(ex, 'response.data'))}`);

      const data = (() => {
        const data = getData(ex, 'response.data');
        if (Buffer.isBuffer(data)) {
          return JSON.parse(data);
        }

        return data || {
          err_code: -1,
          err_desc: '出错啦'
        };
      })();

      return Promise.reject({
        status_code: getData(ex, 'response.status'),
        ...data,
      });
    }

    return await http(opts);
  }
};

export default async (opts) => {
  const reqHeaders = opts.headers;
  if (reqHeaders) {
    
    // only specify header is allowed
    opts.headers = {};

    if (isServer()) {
      // cookies
      const cookies = reqHeaders['cookie'];
      if (cookies) {
        opts.headers['cookie'] = cookies;
      }

      // set-cookie
      const setCookies = reqHeaders['set-cookie'];
      if (setCookies && setCookies.length) {
        if (isServer()) {
          const cookies = setCookies.reduce((cookies, setCookie) => {
            cookies.push(setCookie.split(';')[0]);
            return cookies;
          }, []);

          opts.headers['cookie'] = (opts.headers['cookie'] || '') + cookies.join('; ');
        }
      }
    } 

    // Content-Type
    const contentType = reqHeaders['Content-Type'];
    if (contentType == 'application/x-www-form-urlencoded') {
      opts.transformRequest = [
        (data) => {
          const res = [];
          for (let it in data) {
            res.push(encodeURIComponent(it) + '=' + encodeURIComponent(data[it]));
          }
          return res.join('&');
        }
      ];
    }

    // X-HTTP-Method-Override
    const methodOverride = reqHeaders['X-HTTP-Method-Override'];
    if (methodOverride) {
      opts.headers['X-HTTP-Method-Override'] = methodOverride;
    }
  }

  // backups
  opts.__timeout = opts.timeout || 15000;

  const { data, headers: resHeaders, status: status_code } = await http(opts);

  if (typeof data.err_code != 'undefined' 
    && typeof data.err_desc != 'undefined'
  ) {
    if (data.err_code - 0 !== 0
      || data.err_desc !== '') {
      throw data;
    }

    return { data: data.data, headers: resHeaders, originData: data };
  }

  return { data, headers: resHeaders, status_code, originData: data };
};
