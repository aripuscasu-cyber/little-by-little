const {chromium}=require('playwright');const fs=require('fs');
const FS=`precision highp float;uniform vec2 R;
float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<6;i++){if(i>=o)break;s+=a*n(p);p=p*2.03+vec3(7.1,3.3,1.7);a*=.5;}return s;}
float den(vec3 p,int o){float big=n(vec3(p.x*.32+4.,0.,p.z*.32+1.5));float top=-1.5+2.1*big;
float d=fbm(p*1.15+vec3(0.,0.,2.),o)+.12*(.5-abs(n(p*3.1)-.5)*1.6);return clamp((d-.52)*5.5+(top-p.y)*2.1,0.,1.);}
vec3 sky(vec2 u){vec3 a=vec3(.995,.905,.815),b=vec3(.955,.735,.725),c=vec3(.975,.80,.74);
float t=smoothstep(.15,1.05,u.x*.75+(1.-u.y)*.55);vec3 s=mix(a,b,t);s=mix(s,c,smoothstep(.55,.1,u.y)*.35);return s;}
void main(){vec2 u=gl_FragCoord.xy/R;vec2 q=(u-vec2(.5,.68))*vec2(R.x/R.y,1.)*1.25;
vec3 ro=vec3(1.2,1.05,-3.),rd=normalize(vec3(q.x,q.y-.06,1.5));vec3 L=normalize(vec3(-.8,.42,.3));
vec3 S=sky(u);vec3 C=vec3(0.);float T=1.;float t=1.4+.06*h(vec3(gl_FragCoord.xy,1.));
for(int i=0;i<120;i++){vec3 p=ro+rd*t;if(p.y>1.1&&rd.y>0.)break;float d=den(p,6);
if(d>.01){float l=0.;for(int j=1;j<5;j++)l+=den(p+L*float(j)*.2,4);float s=exp(-l*.55);
vec3 col=mix(vec3(.895,.70,.715),vec3(1.,.972,.945),s);col=mix(col,col*vec3(1.0,.945,.94),smoothstep(-1.,3.,p.x)*.75);
col=mix(col,S,1.-exp(-t*t*.006));float a=1.-exp(-d*1.1);C+=T*a*col;T*=1.-a;if(T<.01)break;}
t+=max(.055,t*.016);if(t>16.)break;}
vec3 o=C+T*S;gl_FragColor=vec4(o,1.);}`;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
const W=+process.argv[2],H=+process.argv[3];
const d=await p.evaluate(async([FS,W,H])=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl',{preserveDrawingBuffer:true});
const P=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[g.FRAGMENT_SHADER,FS]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(P,x)}
g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.uniform2f(g.getUniformLocation(P,'R'),W,H);g.viewport(0,0,W,H);g.enable(g.SCISSOR_TEST);
for(let y=0;y<H;y+=50){g.scissor(0,y,W,50);g.drawArrays(g.TRIANGLES,0,3);g.finish();await new Promise(r=>setTimeout(r))}
return c.toDataURL('image/png')},[FS,W,H]);fs.writeFileSync('clouds.png',Buffer.from(d.split(',')[1],'base64'));await b.close()})()
