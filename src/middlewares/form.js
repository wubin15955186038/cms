import url from 'url';
import config from '../../config';
import {srcRoute, srcUrl, writefile, abssrc, abstmp, absdest, abs2rel, tgtURL, getBrowser, isObject} from '../helpers/utils';

export default async (ctx, next) => {
  const route = srcRoute(getRoute(url.parse(ctx.req.url).pathname));

  console.log(route);

  await next();
}; 
