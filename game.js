
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const world=document.querySelector('#world'), scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ab9b5);scene.fog=new THREE.Fog(0x9ab9b5,34,92);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.1,130);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;world.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe3f4dd,0x68765a,2.05));const sun=new THREE.DirectionalLight(0xffedc3,3.2);sun.position.set(-18,32,14);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-33;sun.shadow.camera.right=33;sun.shadow.camera.top=33;sun.shadow.camera.bottom=-33;scene.add(sun);const fill=new THREE.DirectionalLight(0xb1d9dc,1.1);fill.position.set(15,10,-20);scene.add(fill);
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:1,...extra});
const mats={grass:mat(0x829653),top:mat(0xa3b86a),earth:mat(0x79634b),stone:mat(0x858f89),stoneTop:mat(0xa5aaa0),wood:mat(0x926b47),woodTop:mat(0xb88d57),dark:mat(0x293735,{roughness:.8}),metal:mat(0x626e68,{metalness:.48,roughness:.52}),orange:mat(0xd67e49),yellow:mat(0xe8d275,{emissive:0x56421d}),leaf:mat(0x566c42),sand:mat(0xb9a979),enemy:mat(0xb94e3b),enemyDark:mat(0x4b3030),skin:mat(0xd2a176)};
const cubeGeo=new THREE.BoxGeometry(1,1,1),blocks=[],colliders=[];
function addBlock(x,y,z,material='grass',size=1,opt={}){const m=new THREE.Mesh(cubeGeo,mats[material]||mats.grass);m.position.set(x,y,z);m.scale.setScalar(size);m.castShadow=opt.castShadow!==false;m.receiveShadow=true;scene.add(m);blocks.push(m);if(opt.solid!==false)colliders.push({x,y,z,size,mesh:m});return m;}
function terrainHeight(x,z){return Math.max(0,Math.floor(Math.max(0,(Math.abs(x)-9)*.32)+Math.max(0,(-z-17)*.17)+Math.sin(x*.58+z*.12)*.12+Math.sin(z*.47)*.1+.15));}
function addInstances(material,positions){const m=new THREE.InstancedMesh(cubeGeo,mats[material],positions.length),o=new THREE.Object3D();positions.forEach(([x,y,z],i)=>{o.position.set(x,y,z);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;scene.add(m);blocks.push(m);return m;}
const tg={earth:[],top:[],sand:[]};for(let x=-22;x<=22;x++)for(let z=-25;z<=21;z++){const h=terrainHeight(x,z);for(let y=0;y<h;y++)tg.earth.push([x,y+.5,z]);tg[Math.abs(x)<5&&z<0?'sand':'top'].push([x,h+.5,z]);}for(const k of Object.keys(tg))addInstances(k,tg[k]);
const rg={earth:[],grass:[]};for(const s of [-1,1])for(let x=0;x<7;x++)for(let z=0;z<23;z++){const px=s*(13+x),pz=-18+z,h=Math.max(1,Math.floor((6-x)*.63+Math.sin(z*.5)*.7));for(let y=0;y<h;y++)rg.earth.push([px,y+.5,pz]);rg.grass.push([px,h+.5,pz]);}for(const k of Object.keys(rg)){const m=addInstances(k,rg[k]);m.receiveShadow=false;}
function addBuilding(x,z,w,h,d,material,trim){const base=terrainHeight(x,z);for(let ix=0;ix<w;ix++)for(let iz=0;iz<d;iz++)for(let iy=0;iy<h;iy++){const door=ix===Math.floor(w/2)&&iz===0&&iy<2,win=iy===2&&(ix===1||ix===w-2)&&iz===0;if(!door&&!win)addBlock(x+ix-(w-1)/2,base+iy+.5,z+iz-(d-1)/2,material);}for(let ix=0;ix<w;ix++)for(let iz=0;iz<d;iz++)addBlock(x+ix-(w-1)/2,base+h+.5,z+iz-(d-1)/2,trim);for(const side of [-1,1]){const win=new THREE.Mesh(cubeGeo,mats.yellow);win.scale.set(.7,.68,.09);win.position.set(x+side*Math.max(0,(w-1)/2),base+2.5,z-(d-1)/2-.52);scene.add(win);}}
addBuilding(-3,-10,5,4,4,'wood','woodTop');addBuilding(5,-13,4,3,3,'stone','stoneTop');for(let y=0;y<3;y++)addBlock(-3,6.5+y,-10,'metal');addBlock(-3,9.5,-10,'orange');
for(let z=-5;z>=-15;z-=2){addBlock(-7,terrainHeight(-7,z)+.5,z,'stone');addBlock(8,terrainHeight(8,z)+.5,z,'stone');}for(const [x,z] of [[-9,-4],[10,-7],[-12,-13],[11,-17],[0,-20],[6,3],[-10,4]]){addBlock(x,terrainHeight(x,z)+.5,z,'wood');addBlock(x,terrainHeight(x,z)+1.5,z,'woodTop');}
function makeTree(x,z){const y=terrainHeight(x,z);for(let i=0;i<3;i++)addBlock(x,y+i+.5,z,'wood');for(let dy=2;dy<6;dy++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(Math.abs(dx)+Math.abs(dz)+Math.max(0,dy-3)<=5)addBlock(x+dx,y+dy+.5,z+dz,'leaf',1,{solid:false});}for(const p of [[-13,6],[-17,0],[13,5],[16,-5],[14,-20],[-15,-20],[18,12],[-19,13],[3,15]])makeTree(...p);
const crate=new THREE.Group();function cp(x,y,z,sx,sy,sz,ma){const m=new THREE.Mesh(cubeGeo,ma);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;crate.add(m);}crate.position.set(2,terrainHeight(2,-4),-4);cp(0,.52,0,1.3,1,1.2,mats.wood);cp(0,1.04,0,1.34,.15,1.24,mats.yellow);cp(-.68,.53,0,.08,1.05,1.25,mats.woodTop);cp(.68,.53,0,.08,1.05,1.25,mats.woodTop);scene.add(crate);
const player={x:0,y:1.68,z:8,vy:0,yaw:0,pitch:-.025,health:100,shield:75,ammo:30,reserves:120,alive:true,started:false,paused:false,onGround:true,kills:0,built:0,slot:1,lastShot:0,reloading:false};camera.position.set(player.x,player.y,player.z);
const weapon=new THREE.Group();function gunbox(geo,ma,x,y,z){const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);weapon.add(m);}gunbox(new THREE.BoxGeometry(.21,.17,.63),mats.dark,.28,-.22,-.48);gunbox(new THREE.BoxGeometry(.18,.11,.26),mats.metal,.28,-.16,-.48);gunbox(new THREE.BoxGeometry(.07,.07,.55),mats.metal,.28,-.18,-.99);gunbox(new THREE.BoxGeometry(.17,.14,.25),mats.wood,.28,-.2,-.08);gunbox(new THREE.BoxGeometry(.045,.06,.06),mats.yellow,.28,-.08,-.5);gunbox(new THREE.BoxGeometry(.12,.23,.13),mats.dark,.28,-.35,-.35);camera.add(weapon);scene.add(camera);
const enemies=[];function makeEnemy(x,z,index){const g=new THREE.Group();g.position.set(x,terrainHeight(x,z),z);const part=(geo,ma,px,py,pz)=>{const m=new THREE.Mesh(geo,ma);m.position.set(px,py,pz);m.castShadow=true;g.add(m);return m;};part(new THREE.BoxGeometry(.72,.9,.43),mats.enemy,0,1.12,0);part(new THREE.BoxGeometry(.75,.37,.46),mats.enemyDark,0,1.13,-.015);part(new THREE.BoxGeometry(.48,.48,.46),mats.skin,0,1.82,0);part(new THREE.BoxGeometry(.55,.19,.53),mats.dark,0,2.1,0);part(new THREE.BoxGeometry(.32,.055,.03),mats.yellow,0,1.86,-.25);for(const s of [-1,1]){part(new THREE.BoxGeometry(.24,.65,.28),mats.enemyDark,s*.2,.35,0);part(new THREE.BoxGeometry(.2,.58,.24),mats.skin,s*.48,1.13,-.05);}part(new THREE.BoxGeometry(.14,.13,.6),mats.dark,.22,1.1,-.4);part(new THREE.BoxGeometry(1,.07,.04),mats.dark,0,2.45,0);const bar=part(new THREE.BoxGeometry(.96,.045,.045),mats.orange,0,2.45,-.025);scene.add(g);enemies.push({group:g,x,z,hp:100,bar,fireAt:performance.now()+1600+index*500,phase:index*2.2,alive:true});}[[ -5,-8],[3,-7],[8,-10],[-8,-14],[1,-17]].forEach((p,i)=>makeEnemy(...p,i));
let keys={},mouseDown=false,firing=false,lastFrame=performance.now(),crateUsed=false,soundOn=false;const raycaster=new THREE.Raycaster(),toastEl=document.querySelector('#toast');function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');toastEl.dataset.at=performance.now();}function setSlot(n){player.slot=n;document.querySelectorAll('.slot').forEach(e=>e.classList.toggle('selected',Number(e.dataset.slot)===n));weapon.visible=n===1;document.querySelector('#weapon-name').textContent=n===1?'CINDER-9':n===5?'FIELD KIT':'BUILD TOOL';}function updateVitals(){document.querySelector('#health-num').textContent=Math.max(0,Math.ceil(player.health));document.querySelector('#shield-num').textContent=Math.max(0,Math.ceil(player.shield));document.querySelector('#health-bar').style.width=Math.max(0,player.health)+'%';document.querySelector('#shield-bar').style.width=Math.max(0,player.shield/75*100)+'%';}function updateObjective(){document.querySelector('#objective-count').textContent=`${player.kills} / 5`;document.querySelector('#objective-progress').style.width=`${player.kills*20}%`;}
function damageEnemy(e,n){e.hp-=n;e.bar.scale.x=Math.max(0,.96*e.hp/100);e.bar.position.x=-(.96-e.bar.scale.x)/2;const h=document.querySelector('#hit-marker');h.classList.add('on');setTimeout(()=>h.classList.remove('on'),110);if(e.hp<=0){e.alive=false;scene.remove(e.group);player.kills++;updateObjective();toast('HOSTILE ELIMINATED  +50 XP');if(player.kills>=5)completeGame();}}
function shoot(){const now=performance.now();if(!player.started||player.paused||player.slot!==1||now-player.lastShot<130||player.reloading)return;player.lastShot=now;if(player.ammo<=0){toast('MAG EMPTY · PRESS R TO RELOAD');return;}player.ammo--;document.querySelector('#ammo-count').textContent=player.ammo;weapon.position.z=.035;setTimeout(()=>weapon.position.z=0,45);raycaster.setFromCamera(new THREE.Vector2(0,0),camera);raycaster.far=34;const hits=raycaster.intersectObjects(enemies.filter(e=>e.alive).map(e=>e.group),true);if(hits.length){let n=hits[0].object;const e=enemies.find(v=>{for(let p=n;p;p=p.parent)if(p===v.group)return true;return false;});if(e)damageEnemy(e,34+Math.random()*8);}}
function reload(){if(player.slot!==1||player.reloading||player.ammo===30||player.reserves<=0)return;player.reloading=true;toast('RELOADING…');setTimeout(()=>{const n=Math.min(30-player.ammo,player.reserves);player.ammo+=n;player.reserves-=n;player.reloading=false;document.querySelector('#ammo-count').textContent=player.ammo;toast('MAG READY');},1050);}
function placeBlock(){if(!player.started||player.paused||player.slot===1||player.slot===5)return;const material=player.slot===2?'grass':player.slot===3?'stone':'wood';raycaster.setFromCamera(new THREE.Vector2(0,0),camera);raycaster.far=8;const hits=raycaster.intersectObjects(blocks,false);let pos;if(hits.length){const h=hits[0];pos=h.point.clone().add(h.face.normal.clone().transformDirection(h.object.matrixWorld).multiplyScalar(.51));pos.x=Math.round(pos.x);pos.y=Math.floor(pos.y)+.5;pos.z=Math.round(pos.z);}else{const d=new THREE.Vector3();camera.getWorldDirection(d);pos=camera.position.clone().add(d.multiplyScalar(4));pos.x=Math.round(pos.x);pos.y=Math.max(terrainHeight(pos.x,pos.z)+1.5,Math.floor(pos.y)+.5);pos.z=Math.round(pos.z);}if(pos.y>9||Math.hypot(pos.x-player.x,pos.z-player.z)>8){toast('OUT OF BUILD RANGE');return;}if(colliders.some(c=>Math.abs(c.x-pos.x)<.9&&Math.abs(c.y-pos.y)<.9&&Math.abs(c.z-pos.z)<.9)){toast('SPACE OCCUPIED');return;}const label=document.querySelector(`.slot[data-slot="${player.slot}"] .stack-count`),n=Number(label.textContent.replace('×',''));if(n<=0){toast('NO BLOCKS LEFT');return;}label.textContent='×'+(n-1);addBlock(pos.x,pos.y,pos.z,material);player.built++;toast(`${material.toUpperCase()} BLOCK PLACED`);}
function mineBlock(){
  if(player.slot===1||player.slot===5){shoot();return;}
  raycaster.setFromCamera(new THREE.Vector2(0,0),camera);raycaster.far=5;
  const hits=raycaster.intersectObjects(blocks,false);
  if(!hits.length||hits[0].object.isInstancedMesh)return;
  const mesh=hits[0].object;const collider=colliders.find(c=>c.mesh===mesh);
  if(!collider)return;
  scene.remove(mesh);blocks.splice(blocks.indexOf(mesh),1);colliders.splice(colliders.indexOf(collider),1);
  toast('BLOCK MINED');
}
function useMedkit(){if(player.health>=100){toast('VITALS ALREADY FULL');return;}const label=document.querySelector('.slot[data-slot="5"] .stack-count');let n=Number(label.textContent.replace('×',''));if(n<=0){toast('NO MEDKITS LEFT');return;}n--;label.textContent='×'+n;player.health=Math.min(100,player.health+45);updateVitals();toast('FIELD KIT USED  +45 VITALS');}
function useInteract(){if(player.slot===5){useMedkit();return;}if(crateUsed){toast('SUPPLY CRATE EMPTY');return;}if(Math.hypot(player.x-crate.position.x,player.z-crate.position.z)<2.5){crateUsed=true;player.ammo=Math.min(30,player.ammo+12);player.reserves+=36;player.shield=Math.min(75,player.shield+25);updateVitals();document.querySelector('#ammo-count').textContent=player.ammo;crate.children[1].material=mats.dark;toast('SUPPLY CRATE OPENED  +36 AMMO');}else toast('NO SUPPLIES IN REACH');}
function completeGame(){document.exitPointerLock?.();player.paused=true;document.querySelector('#final-kills').textContent=player.kills;document.querySelector('#final-blocks').textContent=player.built;document.querySelector('#game-over').classList.remove('hidden');}
function startGame(){if(player.started){player.paused=false;document.querySelector('#pause-overlay').classList.add('hidden');document.querySelector('#start-overlay').classList.add('dismiss');}else{player.started=true;player.paused=false;document.querySelector('#start-overlay').classList.add('dismiss');}try{renderer.domElement.requestPointerLock?.();}catch{}}
function togglePause(){if(!player.started)return;if(player.paused){player.paused=false;document.querySelector('#pause-overlay').classList.add('hidden');}else{player.paused=true;document.querySelector('#pause-overlay').classList.remove('hidden');}}

// Keyboard, mouse, and touch controls share the same game actions.
document.querySelector('#dropBtn').addEventListener('click',startGame);
document.querySelector('#resumeBtn').addEventListener('click',startGame);
document.querySelector('#helpBtn').addEventListener('click',()=>document.querySelector('#help-overlay').classList.remove('hidden'));
document.querySelector('#closeHelp').addEventListener('click',()=>document.querySelector('#help-overlay').classList.add('hidden'));
document.querySelector('#helpDone').addEventListener('click',()=>document.querySelector('#help-overlay').classList.add('hidden'));
document.querySelector('#soundBtn').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.textContent=soundOn?'♫':'◖';toast(soundOn?'AUDIO ENABLED':'AUDIO MUTED');});
document.querySelector('#replayBtn').addEventListener('click',()=>location.reload());
document.querySelectorAll('.slot').forEach(el=>el.addEventListener('click',()=>setSlot(Number(el.dataset.slot))));
document.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  keys[e.code]=true;
  if(e.repeat)return;
  if(e.code.startsWith('Digit')){const n=Number(e.code.slice(5));if(n>=1&&n<=5)setSlot(n);}
  if(e.code==='KeyR')reload();if(e.code==='KeyE')useInteract();
  if(e.code==='Escape'&&player.started)togglePause();
  if(e.code==='Space'&&player.onGround&&player.started&&!player.paused){player.vy=6.3;player.onGround=false;}
});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{if(player.started&&!player.paused&&(document.pointerLockElement===renderer.domElement||!('onpointerlockchange'in document))){player.yaw-=e.movementX*.0021;player.pitch-=e.movementY*.0018;player.pitch=THREE.MathUtils.clamp(player.pitch,-1.35,1.15);}});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&player.started&&!player.paused){player.paused=true;document.querySelector('#pause-overlay').classList.remove('hidden');}});
renderer.domElement.addEventListener('mousedown',e=>{if(e.button===0){if(!player.started||player.paused)return;mouseDown=true;if(player.slot===1||player.slot===5){if(player.slot===5)useMedkit();else shoot();}else mineBlock();}if(e.button===2){e.preventDefault();placeBlock();}});
document.addEventListener('mouseup',e=>{if(e.button===0)mouseDown=false;});
renderer.domElement.addEventListener('contextmenu',e=>e.preventEvent?.() || e.preventDefault());
// Touch joystick and action buttons for phone/tablet screens.
const stick=document.querySelector('#stick');let stickId=null,stickX=0,stickY=0;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(e.pointerId);});
stick.addEventListener('pointermove',e=>{if(stickId!==e.pointerId)return;const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.max(1,Math.hypot(dx,dy)),amount=Math.min(30,len);stickX=dx/len*(amount/30);stickY=dy/len*(amount/30);stick.querySelector('i').style.transform=`translate(${stickX*30}px,${stickY*30}px)`;});
function endStick(){stickId=null;stickX=stickY=0;stick.querySelector('i').style.transform='';}
stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
function holdAction(button,action){button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);action(true);});button.addEventListener('pointerup',()=>action(false));button.addEventListener('pointercancel',()=>action(false));}
holdAction(document.querySelector('#mobileFire'),v=>{firing=v;if(v)shoot();});
holdAction(document.querySelector('#mobileBuild'),v=>{if(v)placeBlock();});
holdAction(document.querySelector('#mobileJump'),v=>{if(v&&player.onGround){player.vy=6.3;player.onGround=false;}});
renderer.domElement.addEventListener('touchstart',e=>{if(player.started&&!player.paused&&e.touches.length===1){renderer.domElement.dataset.touchY=e.touches[0].clientY;renderer.domElement.dataset.touchX=e.touches[0].clientX;}},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{if(player.started&&!player.paused&&e.touches.length===1){const x=e.touches[0].clientX,y=e.touches[0].clientY,dx=Number(renderer.domElement.dataset.touchX||x),dy=Number(renderer.domElement.dataset.touchY||y);player.yaw-=(x-dx)*.004;player.pitch=THREE.MathUtils.clamp(player.pitch-(y-dy)*.003,-1.25,1.1);renderer.domElement.dataset.touchX=x;renderer.domElement.dataset.touchY=y;}},{passive:true});

function damagePlayer(amount){if(player.shield>0){const absorbed=Math.min(player.shield,amount);player.shield-=absorbed;amount-=absorbed;}if(amount>0)player.health-=amount;updateVitals();if(player.health<=0){player.health=0;updateVitals();player.paused=true;document.querySelector('#complete-copy').textContent='The frontier got the better of you. Ready for another drop?';document.querySelector('#game-over .over-kicker').textContent='MISSION FAILED';document.querySelector('#game-over .over-card h2').innerHTML='BACK TO<br/><em>THE DROP.</em>';document.querySelector('#game-over').classList.remove('hidden');document.exitPointerLock?.();}}
function movePlayer(dt){
  let forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-stickY;
  let side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stickX;
  const mag=Math.hypot(forward,side);if(mag>1){forward/=mag;side/=mag;}
  const speed=keys.ShiftLeft?8.2:5.2;
  const dx=(-Math.sin(player.yaw)*forward+Math.cos(player.yaw)*side)*speed*dt;
  const dz=(-Math.cos(player.yaw)*forward-Math.sin(player.yaw)*side)*speed*dt;
  let nx=THREE.MathUtils.clamp(player.x+dx,-20,20),nz=THREE.MathUtils.clamp(player.z+dz,-23,19);
  const ground=terrainHeight(nx,nz)+1.68;
  // Low cover blocks movement at torso height; jump clears one-block walls.
  const blocked=colliders.some(c=>Math.abs(c.x-nx)<.68&&Math.abs(c.z-nz)<.68&&c.y+c.size/2>ground-.9&&c.y-c.size/2<ground+.2);
  if(!blocked){player.x=nx;player.z=nz;}
  player.vy-=17*dt;player.y+=player.vy*dt;
  const floor=terrainHeight(player.x,player.z)+1.68;
  if(player.y<=floor){player.y=floor;player.vy=0;player.onGround=true;}
  else player.onGround=false;
  camera.position.set(player.x,player.y,player.z);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
  const moving=mag>.1;weapon.position.y=moving?Math.sin(performance.now()*.012)*.008:0;
  if(mouseDown&&player.slot===1)shoot();
}

function updateEnemies(dt,now){
  for(const enemy of enemies){
    if(!enemy.alive)continue;
    const dx=player.x-enemy.x,dz=player.z-enemy.z,distance=Math.hypot(dx,dz);
    enemy.group.rotation.y=Math.atan2(-dx,-dz);
    enemy.phase+=dt*3.2;
    enemy.group.position.y=terrainHeight(enemy.x,enemy.z)+Math.abs(Math.sin(enemy.phase))*.045;
    if(player.started&&!player.paused&&player.health>0){
      if(distance>5&&distance<25){
        const speed=dt*.72,nx=enemy.x+dx/distance*speed,nz=enemy.z+dz/distance*speed;
        const blocked=colliders.some(c=>Math.abs(c.x-nx)<.55&&Math.abs(c.z-nz)<.55&&c.y+c.size/2>1&&c.y-c.size/2<2.1);
        if(!blocked){enemy.x=nx;enemy.z=nz;enemy.group.position.x=nx;enemy.group.position.z=nz;}
      }
      if(distance<20&&now>=enemy.fireAt){
        enemy.fireAt=now+2200+Math.random()*900;
        damagePlayer(4+Math.random()*3);
        toast('UNDER FIRE');
      }
    }
  }
}
function updateCompass(){
  let degrees=((THREE.MathUtils.radToDeg(player.yaw)%360)+360)%360;
  const dirs=['N','NE','E','SE','S','SW','W','NW'];
  document.querySelector('#compass').textContent=`${dirs[Math.round(degrees/45)%8]}  ${Math.round(degrees)}°`;
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min((now-lastFrame)/1000,.05);lastFrame=now;
  if(player.started&&!player.paused&&player.health>0){
    movePlayer(dt);
    updateEnemies(dt,now);
    if(firing&&player.slot===1)shoot();
  }
  updateCompass();
  if(toastEl.classList.contains('show')&&now-Number(toastEl.dataset.at)>1900)toastEl.classList.remove('show');
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
