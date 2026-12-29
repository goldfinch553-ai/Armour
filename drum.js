// The four product models share the same lighting and rotation controls.
(() => {
  const vertex = `#version 300 es
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in float material;
  uniform mat3 rotation;
  uniform vec2 scale;
  out vec3 n, model, world;
  flat out float metal;
  void main(){
    metal=material;
    model=position;
    world=rotation*position;
    n=rotation*normal;
    gl_Position=vec4(world.xy*scale,-world.z*.22,1.-world.z*.055);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec3 n,model,world;
  flat in float metal;
  out vec4 colour;
  uniform vec3 bolts;
  float hash(vec3 p){
    p=fract(p*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  uniform int shape;
  float band(float x, float width){
    return exp(-x*x/(width*width));
  }
  float boltDistance(float a,float r,float count,float ring){
    float pitch=6.2831853/count;
    float theta=mod(a+pitch*.5,pitch)-pitch*.5;
    return length(vec2(cos(theta),sin(theta))*r-vec2(ring,0.));
  }
  void main(){
    float r=length(model.xy);
    float a=atan(model.y,model.x);
    float hole=boltDistance(a,r,bolts.x,bolts.y);
    float bore=bolts.z;
    if(metal==6.){
      hole=boltDistance(a-1.5707963,r,5.,.57);
      bore=.038;
    }
    bool flange=metal==1. || metal==6.;
    if(flange && hole<bore) discard;

    vec3 N=normalize(n);
    vec3 V=normalize(vec3(0.,0.,12.)-world);
    bool raw=metal==0.;
    float grain=hash(floor(model*165.))-.5;
    float pits=hash(floor(model*79.))-.5;
    float fine=hash(floor(model*365.))-.5;
    vec3 roughness=vec3(grain,hash(floor(model*224.))-.5,fine);
    N=normalize(N+roughness*(raw?.125:.014));
    vec3 R=reflect(-V,N);
    vec3 L=normalize(vec3(-.55,.82,.65));
    float diffuse=clamp(.48+.52*dot(N,L),0.,1.);
    float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
    float key=band(R.x+.28*R.y+.52,.22)*smoothstep(-.4,.55,R.y);
    float strip=band(R.x-.54*R.y-.54,.085);
    float box=band(R.y-.65,.33)*smoothstep(-.9,.25,R.x);
    float spec=pow(max(dot(R,L),0.),raw?9.:28.);
    float ambient=.82+.18*smoothstep(-.83,.4,world.y);
    float value=.105+.29*diffuse+.14*key+.095*strip+.16*box+.19*spec;
    value+=(.08*grain+.045*pits+.04*fine)*(.55+diffuse);
    value+=rim*.19;
    if(shape==1) value*=1.42;
    if(!raw){
      float turn=flange || abs(n.z)>.72 ? r : model.z;
      float lines=sin(turn*540.)*.026+sin(turn*211.)*.017;
      float reflection=2.*a+R.x*1.65-R.y*.56;
      float brushed=.14*cos(reflection)+.075*sin(2.*reflection+.69)+.045*cos(3.*reflection);
      value=.28+.33*diffuse+.34*key+.32*strip+.26*box+.28*spec+lines+.025*fine;
      if(flange || abs(n.z)>.72) value+=brushed;
      if(flange) value+=.17*band(hole-bore,.009);
      if(metal==2.) value*=.52+.35*smoothstep(-.32,.45,model.z);
      if(metal==3.) value*=.26+.25*smoothstep(-.4,.4,model.z);
      if(metal==4.) value*=.27+.24*abs(n.z);
      if(metal==5. && abs(n.z)<.5) value+=.12*band(R.x+.28,.19);
    }
    // Recesses around the hub, vane roots and mounting shoulders.
    if(shape==1){
      if(raw) value*=.68+.32*smoothstep(-.14,.24,model.z);
      if(metal==3.) value*=.78+.22*smoothstep(.08,.35,model.z);
    }
    if(shape==2 && raw) value*=.76+.24*smoothstep(.02,.3,model.z);
    if(shape==3){
      if(raw) value*=.67+.33*smoothstep(-.25,.24,model.z);
      if(flange) value*=.68+.32*smoothstep(.54,.78,r);
    }
    if(shape==0 && flange && model.z<.55) value*=.39;
    if(flange && model.z<-.3) value*=.75;
    vec3 steel=mix(vec3(.94,.96,1.),vec3(1.,.985,.96),diffuse);
    vec3 light=steel*value*ambient;
    light+=rim*vec3(.18,.18,.19)*smoothstep(-.2,.62,world.y);
    colour=vec4(light,1.);
  }`;

  const models = {
    auto: {bolts:[10,.585,.073], tilt:-.17, yaw:-.68, size:.8},
    valves: {bolts:[1,0,0], tilt:-.88, yaw:-.24, size:.89, spins:true},
    engineering: {bolts:[6,.85,.062], tilt:-.24, yaw:.49, size:.83},
    agriculture: {bolts:[8,.83,.071], tilt:-1.02, yaw:-.12, size:.87, spins:true}
  };

  function geometry(range) {
    const vertices=[];
    function lathe(profile,steps=128,x=0,y=0){
      for(let i=1;i<profile.length;i++){
        const [r0,z0]=profile[i-1], [r1,z1,material]=profile[i];
        const length=Math.hypot(r1-r0,z1-z0);
        const nr=(z0-z1)/length, nz=(r1-r0)/length;
        function vertexAt(j,r,z){
          const a=2*Math.PI*j/steps,c=Math.cos(a),s=Math.sin(a);
          vertices.push(x+c*r,y+s*r,z,c*nr,s*nr,nz,material);
        }
        for(let j=0;j<steps;j++){
          vertexAt(j,r0,z0);vertexAt(j,r1,z1);vertexAt(j+1,r1,z1);
          vertexAt(j,r0,z0);vertexAt(j+1,r1,z1);vertexAt(j+1,r0,z0);
        }
      }
    }

    // Sweep a tapered rib or a curved impeller blade between two radii.
    function fin(angle, inner, outer, base, top, width, sweep) {
      const steps = sweep ? 28 : 1;
      function section(t) {
        const radius = inner + (outer-inner)*t;
        const a = angle+sweep*t*(1.35-.35*t);
        const c = Math.cos(a), s = Math.sin(a);
        const height = top-(top-base)*t*(sweep ? .28 : .94);
        const edge=width*(1-.36*t);
        return [[-width,base],[width,base],[edge,height],[-edge,height]]
          .map(([offset,z]) => [radius*c-offset*s,radius*s+offset*c,z]);
      }
      function triangle(a,b,c) {
        const u=b.map((v,i)=>v-a[i]), v=c.map((n,i)=>n-a[i]);
        const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
        for(const point of [a,b,c]) vertices.push(...point,...normal,0);
      }
      let previous=section(0);
      for(let j=1;j<=steps;j++){
        const next=section(j/steps);
        for(let i=0;i<4;i++){
          const k=(i+1)%4;
          triangle(previous[i],previous[k],next[k]);
          triangle(previous[i],next[k],next[i]);
        }
        previous=next;
      }
      triangle(previous[0],previous[1],previous[2]);
      triangle(previous[0],previous[2],previous[3]);
    }

    if(range==='auto'){
      lathe([[.36,.605],[.375,.62,2],[.77,.62,1],[.785,.61,2],[.79,.565,0],
        [.814,.535,0],[.9,.477,0],[.933,.425,0],[.946,.365,0],[.952,.21,0],
        [.969,.198,0],[.974,.186,0],[.974,.133,0],[.96,.122,0],[.952,.112,0],
        [.952,-.28,0],[.967,-.296,0],[.975,-.309,0],[.975,-.358,0],[.955,-.375,0],
        [.955,-.466,0],[.993,-.49,0],[1,-.51,0],[1,-.60,0],[.987,-.62,0],
        [.873,-.62,2],[.855,-.60,2],[.855,.21,3],[.82,.3,3],[.744,.41,3],
        [.7,.437,3],[.36,.437,1],[.36,.605,2]]);
    }else if(range==='valves'){
      lathe([[.37,.33],[.38,.35,2],[.415,.35,5],[.43,.33,2],[.43,-.12,0],
        [.92,-.12,0],[.94,-.14,0],[.94,-.225,0],[.91,-.245,0],[.42,-.245,0],
        [.4,-.29,0],[.25,-.29,5],[.23,-.27,2],[.23,-.12,3],[.28,-.12,5],
        [.28,.01,3],[.33,.01,5],[.33,.21,3],[.37,.21,5],[.37,.33,3]]);
      for(let i=0;i<10;i++) fin(i*Math.PI/5,.415,.99,-.13,.275,.023,.84);
    }else if(range==='engineering'){
      // Six rounded mounting ears, with a recessed machined face and bore.
      const outline=angle=>{
        const radius=.77+.22*Math.pow(Math.cos(3*angle),6);
        return [radius*Math.cos(angle),radius*Math.sin(angle)];
      };
      const inner=angle=>[.7*Math.cos(angle),.7*Math.sin(angle)];
      for(let j=0;j<240;j++){
        const a=j*Math.PI/120, b=(j+1)*Math.PI/120;
        const p=outline(a),q=outline(b);
        const normal=[q[1]-p[1],p[0]-q[0],0];
        for(const [xy,z] of [[p,.04],[q,.04],[p,-.18],[q,.04],[q,-.18],[p,-.18]]){
          vertices.push(...xy,z,...normal,0);
        }
        for(const z of [.04,-.18]){
          for(const xy of [inner(a),p,q,inner(a),q,inner(b)]){
            vertices.push(...xy,z,0,0,z>0?1:-1,1);
          }
        }
      }
      lathe([[.4,.34],[.415,.36,2],[.65,.36,6],[.665,.34,2],[.665,.2,0],
        [.61,.195,0],[.61,.13,0],[.68,.115,5],[.7,.09,2],[.7,.04,0],
        [.7,-.18,0],[.53,-.18,1],[.51,-.3,0],[.32,-.3,5],[.3,-.28,2],
        [.3,-.12,3],[.26,-.12,5],[.26,.05,3],[.32,.05,5],[.33,.13,2],
        [.4,.13,5],[.4,.34,3]]);
      for(let i=0;i<5;i++){
        const a=i*2*Math.PI/5+Math.PI/2;
        lathe([[.038,.36],[.038,.21,4]],24,.57*Math.cos(a),.57*Math.sin(a));
        lathe([[.001,.21],[.038,.21,4]],24,.57*Math.cos(a),.57*Math.sin(a));
      }
    }else{
      lathe([[.235,.56],[.25,.58,2],[.32,.58,5],[.34,.56,2],[.34,.37,5],
        [.365,.36,5],[.39,.335,2],[.41,.16,0],[.49,-.13,0],[.53,-.2,0],
        [.6,-.24,0],[.98,-.24,1],[1,-.26,2],[1,-.48,0],[.98,-.5,0],
        [.58,-.5,1],[.55,-.44,0],[.25,-.44,5],[.235,-.42,2],[.235,.56,3]]);
      for(let i=0;i<8;i++) fin((i+.5)*Math.PI/4,.38,.7,-.25,.29,.052,0);
    }
    const [count,radius,hole]=models[range].bolts;
    const [bottom,top]=range==='auto' ? [.437,.62] : range==='engineering' ? [-.18,.04] : [-.5,-.24];
    if(hole){
      for(let i=0;i<count;i++){
        const a=i*2*Math.PI/count;
        lathe([[hole,bottom],[hole,top,4]],32,radius*Math.cos(a),radius*Math.sin(a));
      }
    }
    return new Float32Array(vertices);
  }

  function createViewer(host) {
    const range=host.closest('button').dataset.range;
    const model=models[range];
    const still=host.querySelector('img');
    const viewer=document.createElement('span');
    viewer.className='turntable';
    const surface=document.createElement('canvas');
    viewer.append(surface);
    const gl=surface.getContext('webgl2',{antialias:true,alpha:true});
    if(!gl) return;
    const program=gl.createProgram();
    for(const [source,type] of [[vertex,gl.VERTEX_SHADER],[fragment,gl.FRAGMENT_SHADER]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const vertices=geometry(range);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    [3,3,1].forEach((size,i)=>{
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,size,gl.FLOAT,false,28,i*12);
    });
    gl.enable(gl.DEPTH_TEST);
    gl.uniform3fv(gl.getUniformLocation(program,'bolts'),model.bolts);
    gl.uniform1i(gl.getUniformLocation(program,'shape'),Object.keys(models).indexOf(range));
    const rotation=gl.getUniformLocation(program,'rotation');
    const scale=gl.getUniformLocation(program,'scale');
    let yaw=model.yaw, spin=0, last=0, request, dragging=false, inspecting=false, touched=false, visible=false;
    function render(){
      const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(model.tilt),v=Math.sin(model.tilt);
      const cos=Math.cos(spin), sin=Math.sin(spin);
      gl.uniformMatrix3fv(rotation,false,[
        c*cos,s*v*cos+u*sin,-s*u*cos+v*sin,
        -c*sin,u*cos-s*v*sin,v*cos+s*u*sin,
        s,-c*v,c*u
      ]);
      gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/7);
    }
    function resize(){
      const w=viewer.clientWidth,h=viewer.clientHeight;
      if(!w||!h) return;
      const dpr=Math.min(Math.max(devicePixelRatio,1.35),2,1024/w);
      surface.width=Math.round(w*dpr);
      surface.height=Math.round(h*dpr);
      gl.viewport(0,0,surface.width,surface.height);
      const size=Math.min(w,h)*model.size;
      gl.uniform2f(scale,size/w,size/h);
      const contact=range==='valves' ? .8 : range==='agriculture' ? .91 : 1;
      viewer.style.setProperty('--shadow-y', (50+50*size/h*contact)+'%');
      render();
    }
    function turn(now){
      if(!last || now-last>=30){
        if(last) {
          const delta=Math.min(now-last,64);
          const angle=delta*(inspecting ? .00018 : .0004);
          if(model.spins) spin+=angle;
          else yaw+=angle;
        }
        last=now;
        render();
      }
      request=requestAnimationFrame(turn);
    }
    function run(){
      cancelAnimationFrame(request);
      last=0;
      if(!paused && visible && !document.hidden && !dragging && !touched &&
        !quote.open && (!catalog.open || inspecting)) request=requestAnimationFrame(turn);
    }
    function moveViewer(){
      const preview=catalog.open && catalog.dataset.range===range && catalog.querySelector('figure img');
      if(preview){
        inspecting=true;
        yaw=model.yaw;
        spin=0;
        touched=false;
        preview.replaceWith(viewer);
        viewer.tabIndex=0;
        viewer.setAttribute('aria-label',still.alt+'. Drag or use the left and right arrow keys to rotate.');
        viewer.setAttribute('role','group');
      }else if(inspecting && !catalog.open){
        inspecting=false;
        touched=false;
        host.prepend(viewer);
        viewer.removeAttribute('tabindex');
        viewer.removeAttribute('aria-label');
        viewer.removeAttribute('role');
      }
      run();
    }
    viewer.onpointerdown=e=>{
      if(!inspecting) return;
      dragging=true;
      const x=e.clientX,start=yaw;
      viewer.setPointerCapture(e.pointerId);
      viewer.onpointermove=event=>{
        yaw=start+(event.clientX-x)*.012;
        touched=true;
        render();
      };
      run();
    };
    viewer.onlostpointercapture=()=>{dragging=false;viewer.onpointermove=null;run()};
    viewer.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      touched=true;
      yaw+=e.key==='ArrowLeft'?-.25:.25;
      render();
      run();
    };
    const resizeObserver=new ResizeObserver(resize);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()});
    const dialogState=new MutationObserver(moveViewer);
    surface.addEventListener('webglcontextlost',()=>{
      cancelAnimationFrame(request);
      resizeObserver.disconnect();
      visibility.disconnect();
      dialogState.disconnect();
      document.removeEventListener('playbackchange',run);
      document.removeEventListener('visibilitychange',run);
      if(inspecting) viewer.replaceWith(still.cloneNode());
      else viewer.remove();
      still.hidden=false;
    });
    host.prepend(viewer);
    still.hidden=true;
    resizeObserver.observe(viewer);
    visibility.observe(viewer);
    [catalog,quote].forEach(dialog=>dialogState.observe(dialog,{attributes:true,attributeFilter:['open']}));
    document.addEventListener('playbackchange',run);
    document.addEventListener('visibilitychange',run);
  }
  $$('.range-art').forEach(createViewer);
})();
