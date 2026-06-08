
import http from '../../../../helpers/http';

$(() => {
  $('#set').on('click', async () => {
    try {
      const { data } = await http({
        url: '/example/cookie/set',
        params: {
          name: 'xuxia'
        }
      });

      alert(JSON.stringify(data));
    } catch (ex) {
      alert('出错了');
    }
  });

  $('#get').on('click', async () => {
    try {
      const { data } = await http({
        url: '/example/cookie/get',
      });

      alert(JSON.stringify(data));
    } catch (ex) {
      alert('出错了');
    }
  });
});
