import * as THREE from 'three';

const family = {
  lina:  { head: .96, width: .94, rise: .01, skin: '#c5886d', hair: '#332720', style: 'curls', shirt: '#d2a658', pants: '#52626e' },
  mom:   { head: 1.0, width: 1.01, rise: 0, skin: '#ad7359', hair: '#3c2722', style: 'bob', shirt: '#ad5949', pants: '#58414a' },
  dad:   { head: 1.07, width: 1.15, rise: .045, skin: '#95664c', hair: '#635850', style: 'beard', shirt: '#3e6967', pants: '#4c504c' },
  sami:  { head: .95, width: .93, rise: .025, skin: '#b9825e', hair: '#332822', style: 'short', shirt: '#415b83', pants: '#45414b' },
  nanna: { head: .97, width: 1.02, rise: -.035, skin: '#b8876b', hair: '#e4ccb7', style: 'scarf', shirt: '#786086', pants: '#58435f' }
};
export const holoUniforms = {uTime: {value: 0}};
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const sphere = new THREE.SphereGeometry(1,24,16);
const headProfile = [[.01,-.125],[.053,-.113],[.084,-.085],[.108,-.035],[.114,.022],[.110,.08],[.093,.117],[.060,.139],[.001,.15]];
const headGeo = new THREE.LatheGeometry(headProfile.map(p=>new THREE.Vector2(...p)),40);
const torsoGeo = new THREE.LatheGeometry([[.06,0],[.17,0],[.178,.058],[.158,.16],[.193,.31],[.184,.37],[.086,.411],[.055,.419]].map(p=>new THREE.Vector2(...p)),32);
function mesh(parent,geo,material,x,y,z){
  const o=new THREE.Mesh(geo,material); o.position.set(x,y,z); parent.add(o);
  o.castShadow=!material.transparent; o.receiveShadow=true;
  return o;
}
function oval(parent,m,x,y,z,rx,ry,rz){
  const o=mesh(parent,sphere,m,x,y,z);o.scale.set(rx,ry,rz);return o;
}
function limb(parent,m,a,b,r0,r1){
  const A=V(...a), B=V(...b), mid=A.clone().lerp(B,.5);
  const part=mesh(parent,new THREE.CylinderGeometry(r1,r0,A.distanceTo(B),20),m,...mid.toArray());
  part.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return part;
}
function hue(color){
  return new THREE.MeshStandardMaterial({color,roughness:.89});
}
function hologramMaterial(material,uniforms){
  material.transparent=true;
  material.depthWrite=true;
  material.customProgramCacheKey=()=> 'seat-hologram';
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{uTime:holoUniforms.uTime,uReveal:uniforms.reveal});
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float portraitHeight;')
      .replace('#include <project_vertex>','#include <project_vertex>\nportraitHeight=(modelMatrix*vec4(transformed,1.0)).y;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float portraitHeight;uniform float uTime,uReveal;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        if(portraitHeight>uReveal*1.62) discard;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.75,.84),.34);
        diffuseColor.a*=.88+.055*sin(portraitHeight*205.0-uTime*5.0);`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float portraitRim=pow(1.0-saturate(dot(normalize(normal),normalize(vViewPosition))),2.7);
        totalEmissiveRadiance+=vec3(.025,.22,.33)*(.32+portraitRim);`);
  };
  return material;
}
export function makePerson(key,seat,scene,{hologram=false,startRevealed=true}={}){
  const s=family[key], root=new THREE.Group();
  root.position.set(seat.x,0,seat.z);root.rotation.y=seat.yaw;scene.add(root);root.name=key;
  const uniform={reveal:{value:startRevealed?1:0}};
  const m=color=>hologram?hologramMaterial(hue(color),uniform):hue(color);
  const skin=m(s.skin),hair=m(s.hair),shirt=m(s.shirt),pants=m(s.pants),shoe=m('#312b2a'),white=m('#f4e4d3'),iris=m('#342521'),lip=m('#834d49');
  const body=new THREE.Group();root.add(body);body.position.set(0,.51,-.058);
  const torso=mesh(body,torsoGeo,shirt,0,0,0);torso.scale.set(s.width,1+s.rise*2,.65);
  const eyesY=1.17+s.rise;
  limb(root,skin,[0,.89,-.048],[0,eyesY-.13,-.022],.052,.050);
  const head=new THREE.Group();head.position.set(0,eyesY,-.014);head.scale.setScalar(s.head);root.add(head);
  mesh(head,headGeo,skin,0,0,0).scale.z=.86;
  oval(head,skin,0,-.016,.094,.020,.036,.028).rotation.x=.28;
  oval(head,lip,0,-.063,.092,.033,.008,.009);
  for(const sign of [-1,1]){
    oval(head,skin,sign*.111,-.017,-.009,.018,.033,.023);
    oval(head,white,sign*.043,.014,.091,.026,.010,.012);
    oval(head,iris,sign*.043,.014,.101,.010,.010,.006);
    oval(head,hair,sign*.043,.038,.095,.027,.005,.007).rotation.z=sign*.13;
    if(key==='mom'||key==='nanna') oval(head,m('#cba45d'),sign*.116,-.042,-.001,.008,.013,.008);
  }
  const cap=mesh(head,new THREE.SphereGeometry(1,28,16,0,Math.PI*2,0,Math.PI*.58),hair,0,.051,-.018);
  cap.scale.set(.120,s.style==='scarf'?.115:.108,.104);
  if(s.style==='bob'||s.style==='curls'||s.style==='scarf'){
    oval(head,hair,0,.015,-.066,.112,.132,.069);
    for(const side of [-1,1]){
      if(s.style==='curls'){
        for(let n=0;n<7;n++){
          const t=n/6;
          oval(head,hair,side*(.098+.024*Math.sin(t*2.4)),.091-t*.235,-.047+.018*Math.sin(n*2.2),.042,.048,.045);
        }
      }else{
        oval(head,hair,side*.099,-.014,-.032,.035,.120,.050).rotation.z=side*.12;
      }
    }
  }
  if(s.style==='beard'){
    oval(head,hair,0,-.084,.056,.081,.040,.061);
    oval(head,hair,0,-.048,.104,.047,.008,.007);
    oval(head,lip,0,-.062,.108,.027,.004,.005);
  }
  if(key==='sami'){
    for(let i=0;i<5;i++)oval(head,hair,(i-2)*.039,.117-Math.abs(i-2)*.009,.043,.038,.037,.05).rotation.z=-.27;
  }
  if(s.style==='scarf'){
    oval(body,hair,0,.342,-.008,.126,.067,.093).rotation.z=.18;
  }
  const arms=[];
  for(const side of [-1,1]){
    const hip=side*.103*s.width, knee=side*.127*s.width;
    limb(root,pants,[hip,.54,-.075],[knee,.49,.29],.080,.060);
    limb(root,pants,[knee,.49,.29],[knee,.115,.32],.058,.043);
    oval(root,shoe,knee,.057,.368,.053,.054,.104);
    const arm=new THREE.Group();arm.position.set(side*.173*s.width,.825+s.rise,-.057);root.add(arm);
    const elbow=[side*.045,-.18,.128], cuff=[-side*.054,-.135,.290];
    limb(arm,shirt,[0,0,0],elbow,.063,.046);oval(arm,shirt,...elbow,.046,.050,.047);
    limb(arm,shirt,elbow,cuff,.046,.038);
    limb(arm,skin,cuff,[-side*.059,-.136,.332],.032,.029);
    oval(arm,skin,-side*.064,-.137,.352,.037,.020,.047);
    arms.push(arm);
  }
  let emitter=null;
  if(hologram){
    const light=new THREE.MeshBasicMaterial({color:'#75e6f6',transparent:true,opacity:0});
    emitter=mesh(root,new THREE.TorusGeometry(.28,.005,10,64),light,0,.506,0);
    emitter.rotation.x=-Math.PI/2;
  }
  const reveal=hologram&& !startRevealed?0:1;
  root.visible=Boolean(reveal);
  return {key,root,head,body,arms,hologram,emitter,uniform,seat,reveal,revealing:false,gaze:{next:0,who:null},wave:0,nod:0};
}

export function animate(person,t,dt,targets){
  const {head,arms,body,gaze,root}=person;
  if(t>gaze.next&&targets.length){
    gaze.who=targets[(Math.random()*targets.length)|0];
    gaze.next=t+2.5+Math.random()*3;
  }
  const target=gaze.forced||gaze.who;
  if(target){
    const local=root.worldToLocal(target.clone());
    const turn=THREE.MathUtils.clamp(Math.atan2(local.x,local.z),-.56,.56);
    head.rotation.y=THREE.MathUtils.lerp(head.rotation.y,turn,Math.min(1,dt*2.8));
  }
  person.wave=Math.max(0,person.wave-dt);person.nod=Math.max(0,person.nod-dt);
  head.rotation.x=Math.sin(t*.73+root.rotation.y)*.025+Math.sin(person.nod*5)*person.nod*.06;
  body.scale.y=1+Math.sin(t*1.6+root.rotation.y)*.012;
  arms.forEach((arm,index)=>{
    arm.rotation.x=Math.sin(t*.82+index+root.rotation.y)*.04;
    if(index===1&&person.wave>0)arm.rotation.x-=Math.min(1,person.wave)*(.57+Math.sin(t*8)*.08);
  });
  if(person.hologram){
    if(person.revealing)person.reveal=Math.min(1,person.reveal+dt/1.9);
    person.uniform.reveal.value=person.reveal;
    root.visible=person.reveal>.001;
    person.emitter.material.opacity=.46*person.reveal;
  }
}
