import ACL from 'acl-forked';
import mongodb from './mongodb';

const acls = {};

export default {
  async init({ alias = 'gt-ums', prefix = '' }) {
    const db = mongodb.getConnect({ alias });
    return acls[ alias ] = new ACL(new ACL.mongodbBackend(db, prefix));
  },
  getAcl(name = 'gt-ums') {
    return acls[ name ];
  },
};
