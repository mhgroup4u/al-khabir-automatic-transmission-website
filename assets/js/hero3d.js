(function(){
"use strict";
var wrap=document.getElementById("hero3d");
if(!wrap||typeof THREE==="undefined")return;
if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var canvas=document.createElement("canvas");
var gl=null;
try{gl=canvas.getContext("webgl")||canvas.getContext("experimental-webgl");}catch(e){}
if(!gl)return;
wrap.querySelector(".hero3d-fallback").style.display="none";
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
wrap.appendChild(canvas);
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(42,1,0.1,100);
camera.position.set(0,1.6,11);
scene.add(new THREE.AmbientLight(0x8fa3b8,0.55));
var key=new THREE.DirectionalLight(0xffffff,1.15);key.position.set(5,7,6);scene.add(key);
var rim=new THREE.PointLight(0xD9A441,1.6,30);rim.position.set(-6,2,4);scene.add(rim);
var fill=new THREE.PointLight(0x5b7ea6,0.7,30);fill.position.set(6,-3,5);scene.add(fill);
var steel=new THREE.MeshStandardMaterial({color:0x9aa7b4,metalness:0.92,roughness:0.32});
var darkMetal=new THREE.MeshStandardMaterial({color:0x2a333f,metalness:0.9,roughness:0.42});
var gold=new THREE.MeshStandardMaterial({color:0xD9A441,metalness:0.95,roughness:0.28});
function gearGeo(radius,teeth,depth){
  var shape=new THREE.Shape(),step=Math.PI*2/teeth;
  for(var i=0;i<teeth;i++){
    var a=i*step;
    var pts=[[radius,a],[radius,a+step*0.32],[radius*1.16,a+step*0.42],[radius*1.16,a+step*0.62],[radius,a+step*0.72]];
    pts.forEach(function(p,j){
      var x=Math.cos(p[1])*p[0],y=Math.sin(p[1])*p[0];
      if(i===0&&j===0)shape.moveTo(x,y);else shape.lineTo(x,y);
    });
  }
  shape.closePath();
  var hole=new THREE.Path();hole.absarc(0,0,radius*0.3,0,Math.PI*2,true);shape.holes.push(hole);
  var g=new THREE.ExtrudeGeometry(shape,{depth:depth,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.05,bevelSegments:2});
  g.center();return g;
}
var group=new THREE.Group();scene.add(group);
var main=new THREE.Mesh(gearGeo(1.9,18,0.85),steel);group.add(main);
var g2=new THREE.Mesh(gearGeo(1.05,12,0.7),gold);g2.position.set(2.75,1.15,-0.25);group.add(g2);
var g3=new THREE.Mesh(gearGeo(0.85,11,0.65),darkMetal);g3.position.set(-2.55,-1.35,-0.2);group.add(g3);
var ring=new THREE.Mesh(new THREE.TorusGeometry(3.05,0.14,20,90),darkMetal);ring.position.z=-0.7;group.add(ring);
var ring2=new THREE.Mesh(new THREE.TorusGeometry(3.35,0.05,16,90),gold);ring2.position.z=-0.85;group.add(ring2);
var shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,2.4,28),gold);
shaft.rotation.x=Math.PI/2;group.add(shaft);
group.rotation.x=0.32;
var tx=0,ty=0,cx=0,cy=0,scrollRot=0,visible=true,dragging=false,lastX=0,lastY=0,dragX=0,dragY=0;
window.addEventListener("pointermove",function(e){
  tx=(e.clientX/window.innerWidth-0.5)*0.7;
  ty=(e.clientY/window.innerHeight-0.5)*0.45;
},{passive:true});
canvas.style.touchAction="pan-y";
canvas.addEventListener("pointerdown",function(e){dragging=true;lastX=e.clientX;lastY=e.clientY;});
window.addEventListener("pointerup",function(){dragging=false;});
window.addEventListener("pointermove",function(e){
  if(!dragging)return;
  dragX+=(e.clientX-lastX)*0.006;dragY+=(e.clientY-lastY)*0.004;
  dragY=Math.max(-0.6,Math.min(0.6,dragY));
  lastX=e.clientX;lastY=e.clientY;
},{passive:true});
window.addEventListener("scroll",function(){
  scrollRot=Math.min(window.scrollY/700,1.4);
},{passive:true});
function resize(){
  var w=wrap.clientWidth,h=wrap.clientHeight;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
}
window.addEventListener("resize",resize);resize();
if("IntersectionObserver" in window){
  new IntersectionObserver(function(en){visible=en[0].isIntersecting;},{threshold:0.02}).observe(wrap);
}
var clock=new THREE.Clock();
(function animate(){
  requestAnimationFrame(animate);
  if(!visible||document.hidden)return;
  var t=clock.getElapsedTime();
  cx+=(tx-cx)*0.045;cy+=(ty-cy)*0.045;
  main.rotation.z=t*0.22+scrollRot*1.6;
  g2.rotation.z=-t*0.38-scrollRot*2.6;
  g3.rotation.z=-t*0.46-scrollRot*3;
  ring.rotation.z=-t*0.05;
  group.rotation.y=cx+dragX+scrollRot*0.7;
  group.rotation.x=0.32+cy+dragY-scrollRot*0.25;
  group.position.y=Math.sin(t*0.8)*0.12;
  camera.position.x=cx*1.6;camera.position.y=1.6-cy*1.2;
  camera.lookAt(0,0,0);
  renderer.render(scene,camera);
})();
})();
