var label = {
  text({el, text, options}) {
    var div = document.createElement('div');
    div.style.cssText = `
      position: absolute;
      left: 0;
      top: 0;
      width: 10px;
      height: 10px;
      background-color: red;
    `;
    div.innerText = text;

    el.appendChild(div);
  }
};

export default label;
