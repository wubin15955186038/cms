import ico from '../favicon.ico';
import { isBrowser } from '../../helpers/utils';

export default (title) => {
  if (!isBrowser()) {
    return;
  }
  document.title = title;
  const $ = window.Zepto;
  const $iframe = $('<iframe></iframe>')
    .css({
      'position': 'absolute',
      'left': '0',
      'visibility': 'hidden',
      'width': 1,
      'height': 1,
      'opacity': 0,
      'z-index': -1
    })
    .attr('src', ico)
    .on('load', () => {
      setTimeout(() => {
        $iframe.off('load').remove();
      }, 10);
    })
    .appendTo($('body'));
};
