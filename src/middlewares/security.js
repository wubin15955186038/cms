import config from '../../config';

export default async (ctx, next) => {
  //ctx.set('Content-Security-Policy', '*');
  ctx.set('Access-Control-Allow-Origin', '*');
  ctx.set('Access-Control-Allow-Methods","PUT,POST,GET,DELETE,OPTIONS');
  ctx.set('Access-Control-Allow-Headers", "Content-Type,Content-Length, Authorization, Accept,X-Requested-With');

  if (ctx.method == 'OPTIONS') {
    return ctx.body = 'ok';
  }

  await next();
}; 
