import url from 'url';
import fs from 'fs';
import path from 'path';
import config from '../../config';
import {calcMD5, srcUrl, abssrc, getExtname, getfiles} from '../helpers/utils';
import asset from '../loaders/asset';

const expires = new Date('2099-12-31T23:59:59');
export default async (ctx, next) => {
  if (config.env !== 'production' && config.useIE8) {
    ctx.set('Cache-Control', 'no-cache');
    ctx.set('Expires', 'no-cache');
    ctx.set('Pragma', '0');
    return next();
  }

  if (config.env === 'production') {
    const extname = getExtname(url.parse(ctx.req.url).pathname);
    if (extname) {
      ctx.set('Cache-Control', `max-age=${Math.floor((+expires - config.timestamp) / 1000)}, public`);
      ctx.set('Expires', expires.toUTCString());
    }
    return await next();
  }

  const queries = ctx.query || {};
  const { 
    __cache: cache = 'false', 
    __includes: includes = '', 
    __excludes: excludes = '', 
  } = queries;

  if (cache !== 'true' && cache !== 'auto') {
    return await next();
  }

  const pathname = srcUrl(url.parse(ctx.req.url).pathname);
  const ifNoneMatch = ctx.get('If-None-Match');

  //npm
  if (asset.externals.test(pathname)) {
    const etag = config.timestamp;
    if (ifNoneMatch != etag) {
      ctx.set('etag', etag);
      return await next();
    } else {
      return ctx.status = 304;
    }
  }

  const filepath = abssrc(pathname);
  if (!fs.existsSync(filepath)) {
    return await next();
  }

  if (cache == 'true') {
    const stat = fs.statSync(filepath);
    const etag = +new Date(stat.mtime);
    if (ifNoneMatch != etag) {
      ctx.set('etag', etag);
      return await next();
    }
  }

  if (cache == 'auto') {
    const dirname = path.dirname(filepath);
    const watches = (() => {
      
      const includePaths = includes
        .split(',')
        .map(include => path.join(dirname, include))
        .reduce((filepaths, filepath) => {
          filepaths.push(...getfiles(filepath));
          return filepaths;
        }, []);

      const excludesPaths = excludes
        .split(',')
        .map(exclude => path.join(dirname, exclude))
        .reduce((filepaths, filepath) => {
          filepaths.push(...getfiles(filepath));
          return filepaths;
        }, []); 
        
      return includePaths.filter(includePath => !excludesPaths.includes(includePath));  
    })();

    if (!watches || !watches.length) {
      return await next();
    }

    const mtimes = watches
      .reduce((mtimes, filepath) => {
        const stat = fs.statSync(filepath);
        mtimes.push(+new Date(stat.mtime));
        return mtimes;
      }, []);
    const etag = calcMD5(mtimes.join('-'));

    if (ifNoneMatch != etag) {
      ctx.set('etag', etag);
      return await next();
    }
  }

  ctx.status = 304;
}; 
