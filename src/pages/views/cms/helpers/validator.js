

let lastErr = null;

export default {
  isTrade(str) {
    if (!str || !(/^\d{12}$/.test(str))) {
      lastErr = '请输入12位客户编号（交易号）';
      return false;
    }
    return true;
  },
  isMobile(str) {
    if (!str) {
      lastErr = '请填写手机号码';
      return false;
    }
        
    if (!/^1\d{10}$/.test(str)) {
      lastErr = '手机号码格式不正确';
      return false;
    }

    return true;
  },
  isTicket(str) {
    if (!str) {
      lastErr = '请输入短信验证码';
      return false;
    }
    return true;
  },
  isCaptcha(str) {
    if (!str) {
      lastErr = '请输入图形验证码';
      return false;
    }
    return true;
  },
  isPassword(str) {
    if (!str) {
      lastErr = '请输入交易密码';
      return false;
    }
        
    if (!/^\S{6,16}$/.test(str)) {
      lastErr = '交易密码格式不正确';
      return false;
    }

    return true;
  },
  getLastErr() {
    return lastErr;
  }
};
