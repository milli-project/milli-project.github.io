/* MILLI — Exploded view of the bearing fixture, not an observation or solver.
   Dimensions in mm follow the released spindlering Gear, Cell and appearance profiles.
   Only the shoulders, journal, race assembly and retaining ring are illustrated.
   The lower mounting plate and manipulators are intentionally outside this detail. */
import * as T from './vendor/three.module.min.js';

const PI = Math.PI, TAU = PI*2;
const clamp = (x,a=0,b=1)=>Math.min(b, Math.max(a,x));
const ease = (a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const V = (x,y,z)=>new T.Vector3(x,y,z);
const bearingZ = -6.746;
const track = 15.987;
const journal = 9.986;
const groove = 9.496;
const sin=Math.sin, cos=Math.cos;

function materialMap() {
  const c = document.createElement('canvas');
  c.width=c.height=1536;
  const ctx=c.getContext('2d');
  ctx.translate(768,768);
  ctx.scale(768/21,768/21);
  ctx.fillStyle='white';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  function engrave(s,mid,spacing,size,r=19.54) {
    ctx.font='500 '+size+'px Arial, sans-serif';
    [...s].forEach((letter,i)=>{
      const a=mid+((s.length-1)/2-i)*spacing/r;
      ctx.save();
      ctx.translate(cos(a)*r,-sin(a)*r);
      ctx.rotate(PI/2-a);
      ctx.scale(.96,1.08);
      ctx.fillText(letter,0,0);
      ctx.restore();
    });
  }
  engrave('6004',-1.45,1.24,1.93);
  engrave('CN',.34,1.34,1.6);
  engrave('B04',PI*.77,1.09,1.49);
  const tex = new T.CanvasTexture(c);
  tex.anisotropy=4;
  return tex;
}

// Narrow reflected softboxes, turned annular tool marks and brushing follow the local part.
const vs = /* glsl */`
varying vec3 vP,vN,vEye,vTang;
void main(){
    vec4 a=modelViewMatrix*vec4(position,1.);
    vN=normalMatrix*normal;
    vP=position;
    vEye=-a.xyz;
    vTang=normalMatrix*vec3(-position.y,position.x,.0001);
    gl_Position=projectionMatrix*a;
}`;
const fs = /* glsl */`
varying vec3 vP,vN,vEye,vTang;
uniform vec3 tint;
uniform float rough,mode,join;
uniform sampler2D lettering;
float sat(float a){return clamp(a,0.,1.);}
float rand21(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
}
float brush(float p){
    return mix(rand21(vec2(floor(p),.3)),rand21(vec2(floor(p)+1.,.3)),fract(p));
}
float band(float x, float a,float b,float w){
    return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);
}
vec3 studio(vec3 r,float roughness){
    // Studio cyclorama with fixed cool flags and one warm fill.
    float w=.009+roughness*.29;
    float u=r.y*.78-r.x*.41+r.z*.43;
    float v=r.x*.77+r.z*.51+r.y*.32;
    vec3 p=vec3(.083,.097,.113)+vec3(.41,.42,.43)*smoothstep(-.22,.92,u);
    p+=vec3(.12,.115,.103)*(1.-smoothstep(-.94,-.17,-.5+r.y*.36+r.z*.28));
    p+=band(v,-.84,-.29,w+.046)*vec3(.47,.49,.51)*(.86+u*.36);
    p+=band(u,.39,.86,w+.07)*vec3(.39,.38,.355)*(.74+.22*r.y);
    p+=band(v,.30,.68,w+.07)*vec3(.655,.64,.616)*(.95-.35*u);
    p+=band(v,.76,.816,w)*vec3(.43,.42,.398);
    p+=band(u,-.55,-.26,w+.01)*vec3(.59,.59,.594)*smoothstep(-.84,-.35,v);
    p+=band(v,-.18,-.105,w+.004)*vec3(.71,.701,.695)*smoothstep(-1.,.18,u);
    p*=1.-.71*band(u,.066,.197,w)*smoothstep(.19,.49,v);
    p*=1.-.63*band(v,.882,1.1,w+.039);
    return p;
}
float hair(float p,float x,float width){
    float w=fwidth(p)*.75+.001;
    return 1.-smoothstep(width-w,width+w,abs(p-x));
}
void main(){
    vec3 n=normalize(vN);
    if(!gl_FrontFacing)n=-n;
    vec3 t=normalize(vTang);
    vec3 eye=normalize(vec3(-.36*vEye.xy,163.));
    float facing=clamp(dot(n,eye),0.,1.);
    float rim=pow(1.-facing,3.);
    float rad=length(vP.xy);
    float z=vP.z;
    float steel=1.-step(.5,abs(mode-1.));
    float stamp=1.-step(.5,abs(mode-2.));
    float race=1.-step(.5,abs(mode-3.));
    float ball=1.-step(.5,abs(mode-4.));
    float cage=1.-step(.5,abs(mode-5.));
    float shaft=1.-step(.5,abs(mode-6.));
    float end=1.-step(.5,abs(mode-7.));
    float face=abs(dot(n,normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz)));
    float coord=mix(z,rad,smoothstep(.46,.78,face));
    float grain=(brush(coord*29.37)-.5)*.50+(brush(coord*74.22)-.5)*.35+(brush(coord*11.26)-.5)*.15;
    float grit=rand21(gl_FragCoord.xy)-.5;
    float textureAmt=(race+shaft+end+steel);
    vec3 refl=reflect(-eye,n);
    vec3 wi=normalize(cross(n,t)+vec3(.000001));
    float r=rough+.016*grain;
    vec3 env=studio(refl,r);
    // Directional blur from the circular turning operation.
    float aniso=(.05+.22*rough)*textureAmt;
    env=env*.5+.25*(studio(normalize(refl+wi*aniso),r)+studio(normalize(refl-wi*aniso),r));
    vec3 color=env*tint;
    vec3 key=normalize(vec3(-.34,.66,.67));
    float lambert=dot(key,n)*.5+.5;
    color=mix(color,tint*(.19+.70*lambert),sat(rough*1.12));
    color+=.082*rim;
    color+=tint*(grain*.134+grit*.068)*textureAmt;
    if(textureAmt>.5){
        float az=dot(t,normalize(vec3(-.61,.75,.24)));
        float glint=pow(max(0.,1.-az*az),18.);
        float inn=dot(t,normalize(vec3(.82,.32,.04)));
        float glint2=pow(max(0.,1.-inn*inn),9.);
        vec3 radial=tint*mix(vec3(.47,.48,.5),vec3(.87,.87,.86),lambert);
        radial*=.84+.076*az+glint*.57+glint2*.32-.195*pow(abs(az),12.);
        radial+=tint*(.18*grain+.065*grit);
        color=mix(color,radial,smoothstep(.83,.966,face)*.91);
    }
    if(race>.5) {
        float banding=hair(rad,10.96,.022)+hair(rad,12.978,.021)+hair(rad,19.05,.015)+hair(rad,20.007,.014);
        color*=1.-.19*sat(banding)*step(5.97,z);
        if(z>5.96 && rad>18.5)color*=1.-.67*texture2D(lettering,vP.xy/42.+.5).a;
        float grooveShadow=(1.-smoothstep(12.72,13.6,rad))*smoothstep(11.7,12.6,rad);
        float scoop=smoothstep(17.8,18.84,rad)*(1.-smoothstep(19.05,19.3,rad));
        color*=1.-.73*max(grooveShadow,scoop)*(1.-smoothstep(.27,5.3,abs(z)));
        color*=1.-(.75-.25*face)*(1.-smoothstep(9.98,10.45,rad))*(1.-smoothstep(-3.,6.,z));
        color*=1.-.086*hair(z,-5.05,.033)*step(20.96,rad);
    }
    if(stamp>.5){
        color=vec3(.048,.056,.066)+color*.83;
        color+=vec3(.064*grit+.022*grain);
        color+=.08*rim;
    }
    if(ball>.5) color*=.49+.56*smoothstep(-.6,.46,dot(n,key));
    if(cage>.5)color*=.68+.32*lambert;
    if(shaft>.5){
        color*=1.-.34*(1.-smoothstep(0.,.81,abs(z+12.746)));
        color*=1.-.41*(1.-smoothstep(.40,.67,abs(z)));
        color*=1.-.20*hair(z,-21.80,.041);
        color*=1.-.20*hair(z,-22.05,.055);
        color*=1.-.18*hair(z,-22.57,.046);
        color*=1.-join*.34*(1.-smoothstep(-21.5,-19.48,z))*smoothstep(-25.,-21.,z);
    }
    if(end>.5) {
        color*=1.-.31*hair(rad,7.835,.028);
        color*=1.-.24*hair(rad,2.09,.031);
        color*=.38+.62*smoothstep(1.25,1.93,rad);
    }
    if(mode>7.5){
        color=vec3(.84,.218,.047)*(.38+.37*lambert+.34*face)
          +vec3(.246,.088,.032)*env+vec3(grit*.037+rim*.056);
        color*=.61+.39*smoothstep(.02,.53,z);
        color+=.26*(1.-smoothstep(.998,1.0,face))*(smoothstep(.55,.66,face));
    } else {
        color=clamp((color-.057)*1.048,0.,1.);
        color-=vec3(.07)*smoothstep(.82,1.,color);
        color+=vec3(.024)*pow(rim,2.);
    }
    gl_FragColor=vec4(clamp(color,0.,1.),1.);
}`;

function build() {
  const group=new T.Group(), hub=new T.Group(), wheel=new T.Group(), clip=new T.Group();
  const tex=materialMap(), closure={value:0};
  function finish(rgb, roughness, mode) {
    return new T.ShaderMaterial({
      vertexShader:vs, fragmentShader:fs,side:T.DoubleSide,
      uniforms:{tint:{value:new T.Vector3(...rgb)},rough:{value:roughness},mode:{value:mode},join:closure,lettering:{value:tex}}
    });
  }
  const materials={
    red:finish([.96,.19,.05],.32,8), plate:finish([.64,.68,.72],.2,1), oxide:finish([.17,.182,.19],.31,2),
    edge:finish([.38,.409,.43],.24,2),pin:finish([.94,.953,.97],.17,1),
    polished:finish([1,1.014,1.03],.142,3), steel:finish([.81,.829,.85],.2,3),
    cage:finish([1.02,.785,.492],.184,5), ball:finish([1.11,1.12,1.14],.04,4),
    bore:finish([.088,.093,.103],.18,0), shaft:finish([.865,.876,.899],.18,6),
    end:finish([1,1.01,1.034],.19,7), black:finish([.051,.06,.07],.23,0)
  };
  function mesh(parent,g,material){
    const o=new T.Mesh(g,materials[material]);parent.add(o);return o;
  }
  // A face and its following face are joined with a small round, in profile.
  function smooth(xy, bevel) {
    const result=[],n=xy.length;
    for(let j=0;j<n;j++){
      const a=xy[(j+n-1)%n],b=xy[j],c=xy[(j+1)%n];
      const len=p=>Math.hypot(p[0]-b[0],p[1]-b[1])||.00001;
      let k=Math.min(.42*len(a),.42*len(c),bevel);
      for(let u=0;u<4;u++){
        const t=u/3;
        result.push([0,1].map(i=>b[i]+k*((1-t)*(1-t)*(a[i]-b[i])/len(a)+t*t*(c[i]-b[i])/len(c))));
      }
    }
    return result;
  }
  function lathe(parent,outline,mat,bevel=.03,segments=152){
    const xy=bevel?smooth(outline,bevel):outline;
    let area=0;
    for(let j=0;j<xy.length;j++){
      const [r,z]=xy[j],[u,w]=xy[(j+1)%xy.length];
      area+=r*w-z*u;
    }
    if(area<0)xy.reverse();
    const n=xy.length,vertices=[],idx=[],normals=[];
    for(let i=0;i<segments;i++){
      const a=TAU*i/segments,X=cos(a),Y=sin(a);
      for(let j=0;j<n;j++){
        const [r,z]=xy[j],p=xy[(j+n-1)%n],q=xy[(j+1)%n];
        const u=Math.hypot(z-p[1],r-p[0])||.01,v=Math.hypot(q[1]-z,q[0]-r)||.01;
        const nr=(z-p[1])/u+(q[1]-z)/v,nz=(p[0]-r)/u+(r-q[0])/v,d=Math.hypot(nr,nz)||1;
        vertices.push(X*r,Y*r,z);
        normals.push(X*nr/d,Y*nr/d,nz/d);
        let ii=(i+1)%segments,jj=(j+1)%n;
        idx.push(i*n+j,ii*n+j,ii*n+jj,i*n+j,ii*n+jj,i*n+jj);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    g.setIndex(idx);
    return mesh(parent,g,mat);
  }
  function ring(parent,r,a,b,mat,ri=.015,c=.115,n=144){
    let z=Math.min(c,(b-a)/3,(r-ri)/3);
    return lathe(parent,[[ri,a+z],[ri+z,a],[r-z,a],[r,a+z],[r,b-z],[r-z,b],[ri+z,b],[ri,b-z]],mat,Math.min(z/2,.041),n);
  }
  group.add(wheel,hub,clip);
  // Centreless ground spindle with a stepped shoulder, centre drill and clip groove.
  ring(hub,20.96,-29.86,-24.77,'oxide',2.55,.57);
  ring(hub,20.99,-28.25,-28.05,'edge',20.70,.016);
  ring(hub,20.99,-27.7,-27.51,'edge',20.70,.016);
  ring(hub,20.07,-24.79,-24.71,'plate',18.18,.03);
  ring(hub,17.05,-24.746,-19.446,'shaft',2.55,.228);
  ring(hub,12.94,-19.54,-12.79,'shaft',2.25,.11);
  for(let j=0;j<3;j++){
    const th=j*TAU/3+.1771;
    const pad=mesh(hub,new T.SphereGeometry(.81,24,12),'plate');
    pad.position.set(11.731*cos(th),11.731*sin(th),-13.556);
  }
  ring(hub,journal,-12.85,-.65,'shaft',1.7,.026);
  ring(hub,groove,-.654,.651,'plate',1.7,.022);
  lathe(hub,[[1.66,1.35],[1.66,.65],[journal-.023,.65],[journal,.671],[journal,2.566],[journal-.654,3.22],[1.96,3.22],[1.85,3.137]],'end',.031);
  ring(hub,1.86,1.32,3.156,'plate',1.32,.21);
  ring(hub,1.48,.15,2.68,'bore',.025,.08);
  // Curved raceways and the relief on the outer race. Local centre plane z=0.
  let r=10,e=.624,half=6,xi=13.58,xo=18.56,cut=3.292;
  let curve=(theta,sign)=>Array.from({length:31},(_,j)=>{
    let a=sign*(theta-2*theta*j/30);
    return [track+sign*cut*cos(a),cut*sin(a)];
  });
  lathe(wheel,[[xi-.17,half],[r+e,half],[r,half-e],[r,-half+e],[r+e,-half],[xi-.17,-half],[xi,-half+.17],
    ...curve(Math.acos((track-xi)/cut),-1),[xi,half-.17]],'polished',.044,224);
  lathe(wheel,[[21-e,half],[xo+.16,half],[xo,half-.16],[xo,half-.641],[xo+.124,half-.763],[xo+.124,half-1.12],[xo,half-1.25],
    ...curve(Math.acos((xo-track)/cut),1),[xo,-half+.16],[xo+.16,-half],[21-e,-half],[21,-half+e],[21,half-e]],'polished',.043,224);
  const n=9;
  const ball=new T.SphereGeometry(3.175,36,28);
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=a+PI/n;
    mesh(wheel,ball,'ball').position.set(track*cos(a),track*sin(a),0);
    const x=track*cos(b),y=track*sin(b);
    ring(wheel,.663,-.952,.952,'cage',.01,.107,28).position.set(x,y,0);
    ring(wheel,.435,.94,1.014,'plate',.01,.057,26).position.set(x,y,0);
  }
  for(const sign of [1,-1]){
    const segments=576,positions=[],indices=[];
    for(let i=0;i<segments;i++){
      const a=TAU*i/segments,d=(a+PI/n)%(TAU/n)-PI/n;
      const h=.504+2.924*Math.sqrt(Math.max(0,1-(sin(d)*track/3.568)**2));
      for(const [radius,z]of [[track+1.247,h],[track-1.247,h],[track-1.247,h-.212],[track+1.247,h-.212]]){
        positions.push(radius*cos(a),radius*sin(a),z*sign);
      }
      const u=4*i,v=4*((i+1)%segments);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        const face=[u+j,v+j,v+k,u+j,v+k,u+k];
        indices.push(...(sign>0?face:face.reverse()));
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setIndex(indices);g.computeVertexNormals();mesh(wheel,g,'cage');
  }
  // C75 external retaining ring. Lug profile from the physical workcell model.
  const ringBody=new T.Shape();
  const free=9.25,outer=13.25,split=.94,eyeRadius=11.244,ey=.5*5.24;
  const edge=PI-Math.asin(split*.5/free);
  ringBody.moveTo(-Math.sqrt(outer*outer-(split/2)**2),split/2);
  for(let i=0;i<=220;i++){
    const a=edge*(1-i/110),b=Math.abs(a);
    const swell=ease(PI*5/6,PI*.933,b);
    const rr=free+1.39+1.21*(1+cos(a))*.5;
    const r=rr+swell*(outer-rr);
    ringBody.lineTo(r*cos(a),r*sin(a));
  }
  ringBody.lineTo(-Math.sqrt(outer*outer-(split/2)**2),-split/2);
  ringBody.lineTo(free*cos(-edge),-split/2);
  ringBody.absarc(0,0,free,-edge,edge,false);ringBody.closePath();
  for(const s of [-1,1]){
    const h=new T.Path();
    h.absarc(-Math.sqrt(eyeRadius*eyeRadius-ey*ey),s*ey,1,0,TAU,true);
    ringBody.holes.push(h);
  }
  const clipGeom=new T.ExtrudeGeometry(ringBody,{steps:1,depth:1.06,bevelThickness:.06,bevelSize:.053,bevelSegments:3,curveSegments:86});
  clipGeom.translate(0,0,-.53);
  const wire=mesh(clip,clipGeom,'red');
  wire.rotation.z=3.56;
  const store=clipGeom.attributes.position.array.slice();
  let last=-1;
  function widen(radius){
    if(last===radius)return;last=radius;
    // Illustrative, nearly constant arc length expansion. The scored solver uses an elastic band.
    const v=clipGeom.attributes.position;
    for(let i=0;i<v.count;i++){
      let x=store[3*i],y=store[3*i+1];
      const a=Math.atan2(y,x)*((free+1)/(radius+1));
      const r=Math.hypot(x,y)+radius-free;
      v.setXY(i,cos(a)*r,sin(a)*r);
    }
    v.needsUpdate=true;clipGeom.computeVertexNormals();
  }
  const pose=(p,yaw)=>{
    wheel.position.z=31.9+(bearingZ-31.9)*ease(0,.52,p);
    clip.position.z=65.5*(1-ease(.43,.944,p));
    widen(free+.987*ease(.51,.74,p)-.694*ease(.945,1,p));
    closure.value=ease(.22,.52,p);
    group.rotation.z=yaw;
    wheel.rotation.z=2.51;
  };
  return {group,pose,wheel,clip};
}

export function createDrawing(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true});
  if(!gl)throw Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0,0);
  const camera=new T.OrthographicCamera(-50,50,47,-47,1,500);
  const scene=new T.Scene(), rig=build();
  scene.add(rig.group);
  const tilt=37*PI/180;
  let w=0,h=0,ratio=0;
  const render=(progress=0,yaw=0,pitch=0,forceRatio=0)=>{
    const x=canvas.clientWidth, y=canvas.clientHeight;
    if(!x||!y)return null;
    let pixelRatio=forceRatio||Math.min(2.15,Math.max(1.55,window.devicePixelRatio),1600/x);
    if(x!==w||y!==h||pixelRatio!==ratio){
      w=x;h=y;ratio=pixelRatio;
      renderer.setPixelRatio(ratio);
      renderer.setSize(x,y,false);
    }
    const elev=(32+pitch)*PI/180;
    // An orthographic inspection view. Reframe continuously rather than rescaling parts.
    const focus=14.25-24.43*ease(.04,.99,progress);
    const height=Math.max(95.8,88*y/x)*(1-.35*ease(.05,1,progress));
    camera.left=-height*x/y/2;camera.right=-camera.left;
    camera.top=height/2;camera.bottom=-height/2;
    camera.position.set(0,-cos(elev)*180,focus+sin(elev)*180);
    camera.up.set(0,0,1);
    camera.lookAt(0,0,focus);
    camera.rotateZ(tilt);
    camera.updateProjectionMatrix();
    rig.pose(progress,yaw);
    renderer.render(scene,camera);
    const project=(x,y,z)=>{
      const point=V(x,y,z).project(camera);
      return [(point.x+1)*50,(1-point.y)*50];
    };
    const axes={
      clip:project(-8.36,5.95,rig.clip.position.z+.64),
      bearing:project(17,-12.28,rig.wheel.position.z-1.42),
      shaft:project(-8.9,-4.53,-7.8),
      foot:project(2.88,-15.3,-28.9),
      top:project(0,0,rig.clip.position.z+22),
      bottom:project(0,0,-52)
    };
    return axes;
  };
  return {render,dispose:()=>renderer.dispose()};
}
