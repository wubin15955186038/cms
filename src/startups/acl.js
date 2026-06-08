import acl from '../helpers/acl';
import aclService from '../services/acl';
import config from '../../config';

export default async () => {
  try {
    await acl.init(config.acl);
    await aclService.refreshAcl();
    console.log(`acl system init (prefix: ${config.acl.prefix}) success`);
  } catch (ex) {
    console.error(ex);
    throw ex;
  };
};
