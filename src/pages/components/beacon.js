import http from '../../helpers/http';
import config from '../../../config';

const beacon = ({ page, pageName,  element = '', elementName = '', channel = '' }) => {
  if (!page) {
    return;
  }

  if (config.env != 'production') {
    console.log(JSON.stringify({
      page,
      pageName,
      element,
      elementName,
      channel
    }));
  }
  
  const d = Base64.encode(JSON.stringify({
    page,
    pageName,
    element,
    elementName,
    channel
  }));

  try {
    http({
      new_http: true,
      method: 'get',
      url: `${config.apiHost}/v2/api/system/pv`,
      params: {
        d
      }
    });
  } catch (ex) {
    console.dir(ex);
  }
};

export default {
  pv({ page, pageName, channel }) {
    if (!page || !pageName) {
      return;
    }

    beacon({ page, pageName, channel });
  },
  fv({ page, pageName, element, elementName, channel }) {
    if (!page || !pageName || !element || !elementName) {
      return;
    }

    beacon({ page, pageName, element, elementName, channel });
  }
};
