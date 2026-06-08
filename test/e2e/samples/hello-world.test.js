import { Selector } from 'testcafe';

fixture('Testing Hello World')// declare the fixture
  .page('http://127.0.0.1:3016/sni-web/rich-dev/samples/hello-world');  // specify the start page
  
test('title', async t => {
  await t.expect(Selector('title').innerText).eql('hello world');
});
