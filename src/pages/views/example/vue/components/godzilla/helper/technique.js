var technique = {
  ma({index, period, data, field}) {

    if (index + period > data.length) {
      return void 0;
    }

    let sum = 0;
    let tmp = index;
    while (tmp < data.length && tmp < index + period) {
      sum += data[tmp++][field] - 0;
    }
    let ma = sum / period;
    return ma;
  }
};

export default technique;
