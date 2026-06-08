import $ from 'Zepto';
import { isMobile } from '../helpers/utils';

$(() => {
  const $body = $('body');

  // PC
  if (!isMobile()) {
    const onclick = (ev) => {
      $(ev.srcElement).trigger('tap');
    };

    $body.on('click', onclick);
    $body.on('contextmenu', (ev) => {
      $(ev.srcElement).trigger('longtap');
      ev.preventDefault();
    });
    return;
  }

  let start = null;
  let end = null;
  let timeoutid = null;
  const ontouchstart = (ev) => {
    const touch = ev.touches[0];
    end = start = {
      el: ev.srcElement,
      cx: touch.clientX,
      cy: touch.clientY,
      timestamp: +new Date
    };
 
    timeoutid = setTimeout(() => {
      $(start.el).trigger('longtap');
      end = start = null;
      timeoutid =  null;
    }, 500);
  };
  const ontouchmove = (ev) => {
    const touch = ev.touches[0];
    end = {
      el: ev.srcElement,
      cx: touch.clientX,
      cy: touch.clientY,
      timestamp: +new Date
    };
  };
  const ontouchend = (ev) => {
    clearTimeout(timeoutid);

    if (start && end) {
      const dx = Math.abs(end.cx - start.cx);
      const dy = Math.abs(end.cy - start.cy);

      // tap event
      if (dx < 20 && dy < 20) {
        const el = start.el;
        const nodeType = el.nodeType;
        const tagName = el.tagName.toLowerCase();
        const preventBlur = (($el) => {
          const iterable = ($el) => {
            if (!$el || !$el.length) {
              return;
            }

            if ($el.attr('prevent-blur')) {
              return $el.attr('prevent-blur');
            }
  
            return iterable($el.parent());
          };
  
          return iterable($el);
        })($(el));

        if (nodeType == 1 && tagName != 'input' && tagName != 'textarea' && !preventBlur) {
          $('input').blur();
          ev.preventDefault();
        }

        return $(start.el).trigger('tap');
      }

      const ds = Math.sqrt(dx * dx + dy * dy) / ((end.timestamp - start.timestamp) || 1);
      if (ds > 0.35) {
        const angle = Math.atan((end.cy - start.cy) / (end.cx - start.cx)) / Math.PI * 180;

        // touchleft
        if (end.cx < start.cx 
        && (end.cy == start.cy || 15 > Math.abs(angle))) {
          return $(start.el).trigger('touchleft');
        }

        // touchright
        if (end.cx > start.cx) {
          if (end.cy == start.cy || 15 > Math.abs(angle)) {
            return $(start.el).trigger('touchright');
          }
        }
      }
    }

    end = start = null;
  };

  $body.on('touchstart', ontouchstart);
  $body.on('touchmove', ontouchmove);
  $body.on('touchend', ontouchend);
});
