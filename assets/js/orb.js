(() => {
  const canvas = document.querySelector('#knot');
  const ctx = canvas.getContext('2d');
  const stage = document.createElement('div');
  stage.className = 'orbit-stage';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'orbit-toggle';
  canvas.replaceWith(stage);
  stage.append(canvas, toggle);
  const {sin, cos, PI} = Math;
  const turn = 2 * PI;
  const points = [];
  for (let row=-28; row<=28; row++) {
    const lat = row * PI / 58;
    const count = Math.round(106 * cos(lat));
    for (let i=0; i<count; i++) {
      const a = turn*i/count + lat*.9;
      const r = 326 + 21*sin(4*a + 6*lat)*cos(lat);
      points.push([r*cos(lat)*cos(a),r*sin(lat),r*cos(lat)*sin(a)]);
    }
  }
  ctx.translate(600,450);
  ctx.rotate(-.4);
  ctx.lineWidth=2.4;
  function draw(t) {
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.restore();
    const c=cos(t*.085), s=sin(t*.085);
    ctx.beginPath();
    for(const [x,y,z] of points) {
      const X=x*c-z*s, Z=x*s+z*c;
      const Y=y*.95-Z*.31, depth=y*.31+Z*.95;
      if(depth < 0) continue;
      const radius=Math.min(1,depth/110)*(2.6 + depth*.008);
      ctx.moveTo(X+radius,Y);
      ctx.arc(X,Y,radius,0,turn);
    }
    ctx.fill();
    for(let j=0;j<3;j++) {
      const a=520-j*22,b=90+j*17;
      ctx.save();
      ctx.rotate(j*.1);
      ctx.beginPath();
      ctx.ellipse(0,0,a,b,0,0,turn);
      ctx.stroke();
      if(j<2) {
        const theta=j ? PI-t*.41 : t*.53;
        ctx.beginPath();
        ctx.arc(a*cos(theta),b*sin(theta),j?9:13,0,turn);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduce.matches, visible=false, frame, last, elapsed=0;
  function tick(now) {
    if(last===undefined) last=now;
    if(now-last>=1000/60-1) {
      elapsed+=Math.min(now-last,80)/1000;
      last=now;
      draw(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=undefined;
    toggle.dataset.paused=String(paused);
    toggle.title=paused?'구체 애니메이션 재생':'구체 애니메이션 일시정지';
    toggle.setAttribute('aria-label',toggle.title);
    if(!paused && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  toggle.onclick=()=>{paused=!paused;sync()};
  reduce.onchange=()=>{paused=reduce.matches;sync()};
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  draw(0);
  sync();
})();
