import aclService from '../services/acl';

export default {
  async getUserInfo({ ctx }) {
    const uid = ctx.headers.uid;
    const user = await aclService.getAccountByUID(uid);
    return {
      uid: user.uid || '',
      roles: user.roles || [],
      phone: user.phone || '',
    };
  },
};
