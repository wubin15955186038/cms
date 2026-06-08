
import $ from 'Zepto';
import config from '../../../../../config';

$(() => {
  $('#info').html(JSON.stringify(config, null, 2));
});
