
const sessions = {};

export default {
  getSession(sessionid) {
    return sessions[sessionid];
  },
  setSession(sessionid, session) {
    sessions[sessionid] = session;
  }
};
