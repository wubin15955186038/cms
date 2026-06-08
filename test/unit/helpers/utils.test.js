import { getRealtime } from '../../../src/pages/views/quote/services/quote';

describe('sum test suit',  () => {
  test('test sum result', async () => {
    const data = await getRealtime({
      market: 'sz',
      code: '000776'
    }); 

    expect(data.scene).toBe(0);
  }); 
});
