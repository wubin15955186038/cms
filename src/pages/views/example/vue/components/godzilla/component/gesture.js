import Component from '../core/component';
import brush from '../helper/brush';
import dials from '../helper/dials';

const requestAnimationFrame = window.requestAnimationFrame	||
  window.webkitRequestAnimationFrame ||
  window.mozRequestAnimationFrame	||
  window.oRequestAnimationFrame ||
  window.msRequestAnimationFrame ||
  function (callback) {
    window.setTimeout(callback, 1000 / 60)
  };

class Gesture extends Component {
  constructor({holder, dataCtx, touchCvs, touchCtx, bbox, options}) {
    super({holder, dataCtx, touchCvs, touchCtx, bbox, options});

    this.initialize();
  }
  initialize() {

    let dragbbox = this.options.dragbbox;
    let start = null;
    let dragcancel = null;
    //let lining = false;
    //let dragging = null;
    let offset = null;
    let last = null;
    let thickness = null;
    let zoomtouches = null;

    const touchstart = (ev) => {
      const touches = ev.touches;
      if (touches.length === 1) {
        start = {
          clientX: touches[0].clientX,
          clientY: touches[0].clientY,
          timestamp: +new Date//ev.timeStamp
        };
        offset = 0;
        last = null;
        this.dragging = false;
        thickness = Math.abs(this.cx(1) - this.cx(0));
        //touchstart = this.cx(1) - this.cx(0);
        //alert(touchstart);

        dragcancel = !dragbbox; // || !this.inBBox(this.touchCvs, dragbbox, start.clientX, start.clientY);

        if (this.lining) {
          ev.preventDefault();
          ev.stopPropagation();
          ev.stopImmediatePropagation();
        }
      } else if (touches.length === 2) {
        zoomtouches = [
          {
            clientX: touches[0].clientX,
            clientY: touches[0].clientY
          },
          {
            clientX: touches[1].clientX,
            clientY: touches[1].clientY
          }
        ];
      }
    };

    const touchmove = (ev) => {
      const touches = ev.touches;
      if (touches.length === 1) {
        last = {
          clientX: touches[0].clientX,
          clientY: touches[0].clientY,
          timestamp: +new Date //ev.timeStamp
        };

        if (this.lining) {
          const vline = drawVLine(touches[0].clientX);
          if (vline) {
            this.trigger('linefocus', vline.index, vline.cx);
          }

          ev.preventDefault();
          ev.stopPropagation();
          ev.stopImmediatePropagation();
        } else {

          if (!this.dragging && !dragcancel) {
            var dx = Math.abs(last.clientX - start.clientX);
            var dy = Math.abs(last.clientY - start.clientY);

            if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
              var angle = Math.atan((last.clientY - start.clientY) / (last.clientX - start.clientX)) / Math.PI * 180;

              if (Math.abs(dy) < 0.0001 || 30 > Math.abs(angle)) {
                this.dragging = true;
                this.trigger('dragstart');
              }

              dragcancel = true;
            }
          }

          if (this.dragging && !this.disabled) {
            const tmp = Math.ceil((last.clientX - start.clientX) / thickness);
            if (tmp !== offset) {
              this.trigger('dragging', offset = tmp);
            }

            ev.preventDefault();
            ev.stopPropagation();
            ev.stopImmediatePropagation();
          }
        }
      }
      else if (touches.length === 2) {
        const startDist = Math.sqrt(Math.pow(zoomtouches[0].clientX - zoomtouches[1].clientX, 2) +
          Math.pow(zoomtouches[0].clientY - zoomtouches[1].clientY, 2));
        const currentDist = Math.sqrt(Math.pow(touches[0].clientX - touches[1].clientX, 2) +
          Math.pow(touches[0].clientY - touches[1].clientY, 2));
        if (currentDist < 0.0001) {
          return ;
        }
        if (!this.zooming) {
          this.trigger('zoomstart');
        }

        this.zooming = true;
        this.trigger('zooming', Math.min(Math.max(startDist / currentDist, 0.2), 5));

        zoomtouches = [
          {
            clientX: touches[0].clientX,
            clientY: touches[0].clientY
          },
          {
            clientX: touches[1].clientX,
            clientY: touches[1].clientY
          }
        ];

        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
      }
    };

    const touchend = (ev) => {
      //this is tap event
      if (+new Date - start.timestamp < 300 && (!last || (Math.abs(start.clientX - last.clientX) < 10 && Math.abs(start.clientY - last.clientY) < 10))) {
        if (!this.lining) {
          this.lining = true;
          const vline = drawVLine(start.clientX);
          if (vline) {
            this.trigger('linestart');
            this.trigger('linefocus', vline.index, vline.cx);
          }
        } else {
          this.lining = false;
          clearVLine();
          this.trigger('lineend');
        }

        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
      }

      if (this.dragging) {
        this.trigger('dragend');
      }
      this.dragging = false;

      if (this.zooming) {
        this.trigger('zoomend');
      }
      this.zooming = false;

      zoomtouches = null;
      last = null;
      dragcancel = false;

    };

    let select = -1;
    const clearVLine = ((() => {
      let {x0, y0, x1, y1} = this.bbox;
      return () => {
        select = -1;
        brush.clear({
          ctx: this.touchCtx,
          x0,
          y0: y0 - 2,
          x1,
          y1: y1 + 2
        });
      };
    })).call(this);

    const drawVLine = (() => {
      let {x0, y0, x1, y1} = this.bbox;
      let bboxs = this.options.bboxs;
      let clear = clearVLine;
      let line = brush.line;

      return (x) => {
        let xaxis = this.xaxis;
        let data = this.data;
        if (!data || !data.length) {
          return;
        }


        let min = xaxis.min;
        let max = xaxis.max;
        //debugger;
        let index = xaxis[0].value + (((x1 - x) * (max - min) / (x1 - x0)).toFixed(0) - 0);
        index = Math.min(Math.max(index, data[0].index), data[data.length - 1].index);
        if (index === select) {
          return;
        }

        //clear
        clear();
        let cx = this.cx(select = index);
        line({
          ctx: this.touchCtx,
          lines: [
            [{x: cx, y: bboxs[0].y0}, {x: cx, y: bboxs[0].y1}],
            [{x: cx, y: bboxs[1].y0}, {x: cx, y: bboxs[1].y1}],
          ],
          options: {
            color: 'rgba(0, 0, 0, 0.5)'
          }
        });

        return {
          index,
          cx
        };

        //this.trigger('linefocus', index, cx);
      }
    }).call(this);

    this.holder.addEventListener('touchstart', touchstart);
    this.holder.addEventListener('touchmove', touchmove);
    this.holder.addEventListener('touchend', touchend);
    //this.holder.addEventListener('gesturestart', function (ev) {
    //  ev.preventDefault();
    //});

    return this;
  }

  disable() {
    this.disabled = true;
  }

  enable() {
    this.disabled = false;
  }

  clear() {
    if (this.lining) {
      this.trigger('lineend');

      let {x0, y0, x1, y1} = this.bbox;
      brush.clear({
        ctx: this.touchCtx,
        x0,
        y0: y0 - 2,
        x1,
        y1: y1 + 2
      });

      this.lining = false;
    }

    if (this.dragging) {
      //this.trigger('dragend');
    }

    return this;
  }

  //setXAxis(xaxis) {
  //  super.setXAxis(xaxis);
  //
  //  let tmp = xaxis.map((item) => {
  //    return {value: item.value, label: item.label, x: this.cx(item.value)};
  //  });
  //  tmp.max = xaxis.max;
  //  tmp.min = xaxis.min;
  //
  //  super.setXAxis(tmp);
  //
  //  return this;
  //}

  setData(data) {
    this.data = this.calcData(data);
  }

  calcData(data) {
    const tmp = [];

    for (const item of data) {
      if (item && item.visible) {
        tmp.push({
          index: item.index
        });
      }
    }

    return tmp;
  }
}

export default Gesture;


