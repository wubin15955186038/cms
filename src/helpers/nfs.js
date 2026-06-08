import config from '../../config';
import http from '../helpers/http';

export default {
  async get({ secure, file }) {
    const { headers, status_code, originData } = await http({
      method: 'post',
      url: `${config.GTNFSHost}/get`,
      responseType: 'arraybuffer',
      data: {
        secure,
        file
      },
      maxContentLength: config.upload.maxFileSize,
    });

    return {
      status: status_code,
      type: headers[ 'content-type' ] || headers[ 'Content-Type' ] || '',
      stream: originData
    };
  },
  async set({ secure, file }) {
    return await http({
      method: 'post',
      url: `${config.GTNFSHost}/set`,
      data: {
        secure,
        file
      },
      maxContentLength: config.upload.maxFileSize,
    });
  }
};
