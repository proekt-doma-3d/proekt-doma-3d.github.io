import * as T from 'three'
// Reconstruct positions in camera space. Occlusion only comes from surfaces
// in the near hemisphere, so close-ups keep their detail without dark outlines.
const fragmentShader=`
varying vec2 tile;
uniform sampler2D rgb, depths;
uniform vec2 pixel, invFocal;
uniform vec2 clipDepth;
uniform float evening,opacity,rotation,surfaceAO;
vec3 positionAt(vec2 uv) {
 float d=texture2D(depths,uv).r;
 float z=clipDepth.x/(1.-d*clipDepth.y);
 return vec3((uv*2.-1.)*invFocal,-1.)*z;
}
vec3 closest(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
void main(){
 vec3 C=texture2D(rgb,tile).rgb;
 vec3 p=positionAt(tile);
 vec3 a=closest(p-positionAt(tile-vec2(pixel.x,0.)),positionAt(tile+vec2(pixel.x,0.))-p);
 vec3 b=closest(p-positionAt(tile-vec2(0.,pixel.y)),positionAt(tile+vec2(0.,pixel.y))-p);
 vec3 N=normalize(cross(a,b));
 float span=clamp(115./(-p.z*invFocal.y*2.),pixel.y*5.,.13);
 vec2 dir=vec2(cos(rotation),sin(rotation));
 float ao=0.;
 for(int i=0;i<24;i++){
  float t=(float(i)+1.)/24.;
  vec2 coords=tile+dir*pixel*max(1.7,t*t*span/pixel.y);
  vec3 v=positionAt(coords)-p;
  float r2=dot(v,v)+.01;
  float angle=max(0.,(dot(N,v)-.9)*inversesqrt(r2)-.078);
  ao+=angle*(1.-smoothstep(80.,225.,sqrt(r2)));
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 C*=exp(-min(.91,ao*.12*surfaceAO));
 // Modest shoulder and lift, keep the oak and metallic highlights distinct.
 vec2 q=tile-.5;
 float vignette=1.-.39*dot(q,q);
 C*=vignette*mix(1.04,1.29,evening);
 C=pow(max(C,vec3(.0)),vec3(1.045,1.035,1.024));
 C+=vec3(.003,.0026,.0024);
 gl_FragColor=vec4(C,opacity);
 #include <colorspace_fragment>
}
`
const vertexShader='varying vec2 tile;void main(){tile=uv;gl_Position=vec4(position.xy,0.,1.);}'
let target,post,screen,uniforms,average,display,resolve
export function allowsRefine(r){
 return r.capabilities.isWebGL2&&r.domElement.width*r.domElement.height<=9000000
}
// A stationary camera accumulates subpixel samples in linear light. During a
// walk the direct frame always wins, with no reprojection trails.
export function present(r){
 if(display&&average)r.render(display,screen)
}
export function cameraOffset(r,c,index){
 const mat=c.projectionMatrix.elements,x=mat[8],y=mat[9]
 const n=index<=4?index:index-4,sign=index<=4?1:-1
 const u=[0,-.4375,.0625,.3125,-.1875][n],v=[0,.0625,.1875,.4375,.3125][n]
 mat[8]=x+2*u*sign/r.domElement.width;mat[9]=y+2*v*sign/r.domElement.height
 return ()=>{mat[8]=x;mat[9]=y}
}

export function renderRoom(r,scene,c,evening,use,index=0){
 const {width:w,height:h}=r.domElement
 if((!use&&!index)||!allowsRefine(r)){r.render(scene,c);return}
 if(!target){
  target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),samples:Math.min(r.capabilities.maxSamples,w*h>3500000?2:4),colorSpace:T.SRGBColorSpace})
  uniforms={opacity:{value:1},surfaceAO:{value:1},rotation:{value:0},rgb:{value:target.texture},depths:{value:target.depthTexture},pixel:{value:new T.Vector2()},invFocal:{value:new T.Vector2()},clipDepth:{value:new T.Vector2()},evening:{value:0}}
  post=new T.Scene();screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  resolve=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false,transparent:true})
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),resolve))
 }
 if(target.width!==w||target.height!==h)target.setSize(w,h)
 uniforms.pixel.value.set(1/w,1/h)
 uniforms.invFocal.value.set(1/c.projectionMatrix.elements[0],1/c.projectionMatrix.elements[5])
 uniforms.clipDepth.value.set(c.near,1-c.near/c.far)
 uniforms.evening.value=Number(evening)
 uniforms.opacity.value=index?1/index:1
 uniforms.surfaceAO.value=Number(use)
 uniforms.rotation.value=index*.83907
 r.setRenderTarget(target)
 try{r.render(scene,c)}finally{r.setRenderTarget(null)}
 const backup=r.info.autoReset
 r.info.autoReset=false
 const autoClear=r.autoClear
 try{
  if(!index){r.render(post,screen);return}
  if(!average){
   const floating=r.extensions.has('EXT_color_buffer_float')
   average=new T.WebGLRenderTarget(w,h,{depthBuffer:false,type:floating?T.HalfFloatType:T.UnsignedByteType,colorSpace:floating?T.LinearSRGBColorSpace:T.SRGBColorSpace})
   display=new T.Scene()
   const copy=new T.ShaderMaterial({uniforms:{picture:{value:average.texture}},vertexShader,fragmentShader:`varying vec2 tile;
   uniform sampler2D picture;
   void main(){
    gl_FragColor=vec4(texture2D(picture,tile).rgb,1.);
    #include <colorspace_fragment>
   }`,depthWrite:false,depthTest:false})
   display.add(new T.Mesh(new T.PlaneGeometry(2,2),copy))
  }
  average.setSize(w,h)
  r.setRenderTarget(average)
  r.autoClear=index===1
  r.render(post,screen)
  r.setRenderTarget(null)
  r.autoClear=autoClear
  present(r)
 }finally{
  r.setRenderTarget(null);r.autoClear=autoClear;r.info.autoReset=backup
 }
}
