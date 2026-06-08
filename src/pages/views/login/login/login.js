import $ from 'jQuery';
import http from '../../../../helpers/http';

$(() => {
  const refreshCaptcha = () => {
    $('#captcha-img').attr('src', `/login/captcha?_=${+new Date}`);
  };

  $('#captcha-img').on('click', async () => {
    refreshCaptcha();
  });

  $('#submit').on('click', async () => {
    try {
      const username = $('#username').val();
      const password = $('#password').val();
      const captcha = $('#captcha').val();

      await http({
        method: 'post',
        url: '/login/login',
        data: {
          username,
          password,
          captcha
        }
      });

      location.href = '/';
    } catch ({ err_desc = '出错啦' }) {

      $('#error').show().find('.msg').text(err_desc);

      refreshCaptcha();
    }
  });

  refreshCaptcha();
});
