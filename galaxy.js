/* The original galaxy page, living inside the portfolio page. Its four names are covered. */
window.makeGalaxy=(host)=>{'use strict';
const ac=new AbortController(),on=(t,e,f)=>t.addEventListener(e,f,{signal:ac.signal});let dead=false,sized=null;
const requestAnimationFrame=f=>dead?0:window.requestAnimationFrame(f);
if(!document.getElementById('gx-css')){const c=document.createElement('style');c.id='gx-css';c.textContent=".gx{position:relative;overflow:hidden;background:#050609;color:#fff;color-scheme:dark}.gx *{box-sizing:border-box}.gx #universe{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}.gx #universe:active{cursor:grabbing}.gx #universe:focus{outline:none}.gx .site-logo{position:absolute;left:40px;top:32px;width:52px;z-index:3;pointer-events:none}.gx .site-logo svg{display:block;width:100%;height:auto}.gx .focus-card{position:absolute;top:50%;width:370px;z-index:2;pointer-events:none;opacity:0;transform:translateY(calc(-50% + 8px));transition:opacity .85s ease,transform .85s ease}.gx .focus-card.show{opacity:1;transform:translateY(-50%)}.gx[data-focus-side=\"left\"] .focus-card{left:auto;right:8%}.gx[data-focus-side=\"right\"] .focus-card{left:8%;right:auto}.gx .focus-card h2{display:flex;align-items:baseline;gap:12px;white-space:nowrap;margin:0;font-family:Inter,sans-serif;line-height:1.2}.gx .wanpanel-wordmark{font-size:28px;font-weight:550;letter-spacing:.015em}.gx .wanpanel-product{font-size:42px;font-weight:200;letter-spacing:-.045em}.gx .loader{position:absolute;inset:0;display:grid;place-items:center;background:#050609;z-index:20;transition:opacity .85s}.gx .error-panel{display:none;max-width:430px;padding:28px;text-align:left;border:1px solid #ffffff22;border-radius:12px;line-height:1.9}.gx .error-panel p{font-size:12px;color:#9da7ba}.gx .error-panel button{color:#fff;padding:8px 14px;border:1px solid #ffffff30;background:#ffffff0b;border-radius:6px}@media(max-width:700px){.gx .site-logo{left:22px;top:24px;width:40px}.gx .focus-card{width:145px}.gx[data-focus-side=\"left\"] .focus-card{right:20px}.gx[data-focus-side=\"right\"] .focus-card{left:20px}.gx .focus-card h2{flex-direction:column;gap:6px}.gx .wanpanel-wordmark{font-size:18px}.gx .wanpanel-product{font-size:32px}}.gx .star-locators{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;transition:opacity .22s ease}.gx .star-locators.show{opacity:1}.gx .star-locator{position:absolute;left:0;top:0;width:0;height:0;will-change:transform;--rise:46px;--label-offset:0px}.gx .locator-stem{position:absolute;bottom:0;left:-.5px;width:1px;height:var(--rise);background:linear-gradient(to top,rgba(236,237,240,.16),rgba(236,237,240,.55));transform:scaleX(.6);transform-origin:center}.gx .locator-name{position:absolute;left:var(--label-offset);bottom:calc(var(--rise) + 7px);transform:translateX(-50%);font-family:Inter,sans-serif;font-size:14px;line-height:18px;font-weight:300;letter-spacing:.025em;white-space:nowrap;color:rgba(242,242,244,.86);text-shadow:0 1px 7px rgba(0,0,0,.6)}.gx .locator-pin{position:absolute;left:-1px;top:-1px;width:2px;height:2px;border-radius:50%;background:rgba(255,255,255,.7)}@media(max-width:700px){.gx .locator-name{font-size:12px;line-height:16px}.gx .star-locator{--rise:35px}}.gx .gx-mask{display:block;image-rendering:pixelated}.gx .focus-card h2{align-items:center}.gx #universe{touch-action:pan-y}.gx #universe:focus-visible{outline:2px solid #8fb8ff;outline-offset:-4px}";document.head.appendChild(c);}
host.classList.add('gx');host.innerHTML="<canvas id=\"universe\" aria-label=\"A spiral galaxy of 100,000 particles that flies to four stars in turn. Space pauses, 1 to 4 visit a star, 0 goes back.\" tabindex=\"0\"></canvas>\n<div class=\"site-logo\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 300 239\" fill=\"none\" role=\"img\" aria-label=\"WanPanel\">\n<g fill=\"#fff\" transform=\"translate(-60 -103)\">\n<path d=\"M62.5 192.5 129.3 126.4A68.7 68.7 0 0 1 225.2 224.9L155.1 288.5Z\"/>\n<path d=\"m179 314 154.5-145.6 23 23.9L202 338.8Z\"/>\n</g></svg></div>\n<div class=\"star-locators\" id=\"starLocators\" aria-hidden=\"true\"></div>\n\n<aside class=\"focus-card\" id=\"focusCard\" aria-live=\"polite\" aria-hidden=\"true\"><h2 id=\"focusName\"></h2></aside>\n<div class=\"loader\" id=\"loader\"><div id=\"loadingContent\"></div><div class=\"error-panel\" id=\"errorPanel\"><strong>The galaxy could not start</strong><p id=\"errorText\"></p><button>Try again</button></div></div>";const box=()=>canvas.getBoundingClientRect();
// a patch of gray squares where a name would be; drawn from chance, so there is nothing under it
function mask(w,h,px,t=[1,1,1]){const c=document.createElement('canvas');c.width=w;c.height=h;c.className='gx-mask';c.style.cssText='width:'+w*px+'px;height:'+h*px+'px';c.setAttribute('role','img');c.setAttribute('aria-label','Name covered');const x=c.getContext('2d');for(let i=0;i<w;i++)for(let j=0;j<h;j++){const v=95+Math.random()*120;x.fillStyle='rgba('+(v*t[0]|0)+','+(v*t[1]|0)+','+(v*t[2]|0)+','+(.45+Math.random()*.4)+')';x.fillRect(i,j,1,1);}return c;}
// WanPanel — self-contained, procedurally generated visuals; no external assets or network calls.
const $ = id => host.querySelector('#'+id);
const canvas = $('universe');
const gl = canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
function fail(message){$('loader').style.opacity='1';$('loader').style.display='grid';$('loadingContent').style.display='none';$('errorPanel').style.display='block';$('errorText').textContent=message;}
if(!gl){fail('This browser has WebGL 2 turned off, which the galaxy needs.');}
else{try{startUniverse();}catch(error){console.error(error);fail('Something went wrong while starting. Try reloading the page. '+error.message);}}
function startUniverse(){
const TAU=Math.PI*2,COUNT=100000;
let seed=427815;
function rand(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
function gaussian(){return Math.sqrt(-2*Math.log(Math.max(1e-6,rand())))*Math.cos(TAU*rand());}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
function perspective(fov,aspect,near,far){let f=1/Math.tan(fov/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);}
function normalize(v){let l=Math.hypot(...v)||1;return v.map(x=>x/l);}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function lookAt(eye,target,roll=0){const z=normalize(eye.map((v,i)=>v-target[i])),x0=normalize(cross([0,1,0],z)),y0=cross(z,x0),cr=Math.cos(roll),sr=Math.sin(roll),x=x0.map((v,i)=>v*cr+y0[i]*sr),y=y0.map((v,i)=>v*cr-x0[i]*sr);return{matrix:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]),right:x,up:y};}
function multiply(a,b){const c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c;}
function program(vs,fs){function compile(type,source){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}let p=gl.createProgram(),v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
function uniforms(p,names){const o={};names.split(' ').forEach(n=>o[n]=gl.getUniformLocation(p,n));return o;}
function buffer(data){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return b;}
function attribute(loc,size,stride,offset,divisor=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride*4,offset*4);gl.vertexAttribDivisor(loc,divisor);}
// ---- light is kept in linear half floats, so bright things can be brighter than white and bloom like real light ----
const HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
const noiseGLSL=`
uniform highp sampler3D uNoise;
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(uNoise,(i+f+.5)/128.).r;}
float fbm(vec3 p){float v=noise(p)*.53;v+=noise(p*2.03+4.7)*.27;v+=noise(p*4.13+9.2)*.13;v+=noise(p*8.31+1.4)*.07;return v;}
`;
const fullscreenVS=`#version 300 es
precision highp float;out vec2 vUV;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const emptyVAO=gl.createVertexArray();
// A small repeating volume of noise, baked once; the graphics card blends between its cells for free.
const noiseTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_3D,noiseTexture);
gl.texStorage3D(gl.TEXTURE_3D,1,gl.R8,128,128,128);
gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,param,gl.REPEAT);
{const bakeProgram=program(fullscreenVS,`#version 300 es
precision highp float;uniform float uSlice;out vec4 outColor;
float hash(vec3 p){p=fract(p*.3183099+vec3(.11,.27,.37));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){outColor=vec4(hash(vec3(floor(gl_FragCoord.xy),uSlice)),0.,0.,1.);}`);
const fbo=gl.createFramebuffer(),slice=gl.getUniformLocation(bakeProgram,'uSlice');gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.useProgram(bakeProgram);gl.bindVertexArray(emptyVAO);gl.viewport(0,0,128,128);
for(let z=0;z<128;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,noiseTexture,0,z);if(z===0&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('noise cache failed');gl.uniform1f(slice,z);gl.drawArrays(gl.TRIANGLES,0,3);}
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fbo);gl.deleteProgram(bakeProgram);}
gl.activeTexture(gl.TEXTURE0);

// ---- the galaxy itself is painted once, from above, into a map: starlight, young clusters, pink gas and dust.
//      The map is laid down in thin sheets every frame, and the particles are scattered where the map says stars are. ----
const EXTENT=76,MAP=(isSmall=>isSmall?1024:2048)(host.clientWidth<=600);
const mapProgram=program(fullscreenVS,`#version 300 es
precision highp float;in vec2 vUV;uniform float uPopulations;out vec4 outColor;
${noiseGLSL}
float ridge(vec3 p){float v=1.-abs(2.*noise(p)-1.);v=v*.6+(1.-abs(2.*noise(p*2.1+3.3)-1.))*.28+(1.-abs(2.*noise(p*4.4+7.7)-1.))*.12;return v;}
void main(){
 vec2 p=(vUV*2.-1.)*${EXTENT.toFixed(1)};float r=length(p),th=atan(p.y,p.x),lr=log(1.+r*.28);
 float loose=smoothstep(4.,20.,r);
 vec2 wob=(vec2(noise(vec3(p*.16,21.)),noise(vec3(p*.16,33.)))-.5)*3.2*loose+(vec2(noise(vec3(p*.55,41.)),noise(vec3(p*.55,53.)))-.5)*1.1*loose;
 vec2 q=p+wob;float qr=length(q),qlr=log(1.+qr*.28);
 float ph=atan(q.y,q.x)-(qlr*2.8-1.55)+(noise(vec3(p*.042,3.))-.5)*.42*loose;
 float a=.5*atan(sin(2.*ph),cos(2.*ph)),b=.5*atan(-sin(2.*ph),-cos(2.*ph));
 float grow=smoothstep(6.,58.,r);
 float wIn=mix(.13,.20,grow),wOut=mix(.30,.46,grow);
 float arm=exp(-pow(abs(a)/(a<0.?wIn:wOut),1.55));
 float ridgeLine=exp(-pow(abs(a-.03)/mix(.085,.12,grow),2.));
 float minor=exp(-pow(abs(b)/mix(.16,.24,grow),1.6))*smoothstep(11.,20.,r)*smoothstep(.36,.62,noise(vec3(p*.075,61.)));
 float open=th-lr*1.35;vec3 sheared=vec3(cos(open)*7.5,sin(open)*7.5,lr*3.1);
 float feather=smoothstep(.50,.78,ridge(sheared+wob.xyx*.10));
 float clump=fbm(vec3(q*.20,2.)),fine=fbm(vec3(q*.75,5.)),grit=noise(vec3(p*2.3,9.))*.45+noise(vec3(p*4.9,12.))*.33+noise(vec3(p*9.7,15.))*.22;
 float edge=1.-smoothstep(46.,71.,r+(clump-.5)*26.);
 float reach=smoothstep(5.,30.,r)*exp(-r/40.)*edge*1.12;
 float dense=smoothstep(.34,.74,clump*.55+fine*.45),spark=smoothstep(.56,.86,grit)*smoothstep(.40,.70,fine);
 float young=(arm*(.16+.95*dense)+ridgeLine*.55*smoothstep(.36,.70,fine)+minor*.42*(.25+dense)+feather*.26*(.15+dense))*(.30+fine*.95+spark*.85)*(.55+grit*.9)*reach*1.45;
 float older=exp(-r/8.5)*1.10+exp(-r/20.)*.22*edge*(.6+.8*clump);
 older*=.86+.28*fine;
 // dust: a lane along the inside edge of every arm, threads that cross the arms, and a loose web near the middle
 float lane=exp(-pow((a+mix(.115,.17,grow))/mix(.060,.085,grow),2.));
 float laneB=exp(-pow((b+.13)/.07,2.))*smoothstep(12.,20.,r)*.55;
 float web=pow(ridge(vec3(q*.42,71.)+wob.yxy*.25),4.),threads=pow(ridge(vec3(q*1.05,83.)+wob.xyx*.3),5.),torn=smoothstep(.34,.62,fbm(vec3(q*.33,131.)));
 float inner=exp(-pow((a+.14)/.24,2.))*smoothstep(1.4,4.,r)*(1.-smoothstep(9.,16.,r));
 float tau=((lane*1.05+laneB)*(.12+1.0*torn)*(.45+1.3*web+1.3*threads)+inner*1.25*(web*1.1+threads*.9)*torn+arm*threads*1.25*torn+feather*(web+threads)*.42*torn+(web*.30+threads*.35)*exp(-r/22.))*smoothstep(1.2,5.,r)*exp(-r/46.)*edge*1.7;
 float knots=smoothstep(.68,.88,noise(vec3(q*.78,97.)))*(.15+1.3*smoothstep(.3,.7,noise(vec3(p*2.6,101.))));
 float small=smoothstep(.74,.90,noise(vec3(p*1.35,113.)));
 float hii=(knots+small*.7)*(ridgeLine*1.1+arm*.30+minor*.5)*smoothstep(8.,16.,r)*edge*exp(-r/60.)*1.25;
 if(uPopulations>.5){float clear=exp(-tau*1.1);outColor=vec4(clamp(young*clear*1.05,0.,1.),clamp(older*clear,0.,1.),clamp(hii*.9,0.,1.),1.);return;}
 vec3 blue=mix(vec3(.13,.30,.95),vec3(.42,.66,1.),smoothstep(.08,.80,young));
 vec3 light=blue*young*.86+mix(vec3(1.,.60,.34),vec3(1.,.70,.40),smoothstep(.1,.8,older))*older*.62+vec3(1.,.13,.25)*hii*.44+vec3(.35,.55,1.)*hii*.20;
 light*=exp(-tau*vec3(.75,1.10,1.55));
 light+=vec3(.50,.19,.07)*tau*.012*exp(-r/26.);
 float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 outColor=vec4(sqrt(clamp(light,0.,1.))+grain/255.,1.-exp(-tau*.95));
}`);
gl.useProgram(mapProgram);gl.uniform1i(gl.getUniformLocation(mapProgram,'uNoise'),2);
const mapPass=gl.getUniformLocation(mapProgram,'uPopulations');
const mapTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,mapTexture);
gl.texStorage2D(gl.TEXTURE_2D,Math.log2(MAP)+1,gl.RGBA8,MAP,MAP);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
const POP=512,populations=new Uint8Array(POP*POP*4);
{const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.bindVertexArray(emptyVAO);gl.disable(gl.BLEND);
gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mapTexture,0);gl.viewport(0,0,POP,POP);gl.uniform1f(mapPass,1);gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,POP,POP,gl.RGBA,gl.UNSIGNED_BYTE,populations);
gl.viewport(0,0,MAP,MAP);gl.uniform1f(mapPass,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fbo);gl.generateMipmap(gl.TEXTURE_2D);gl.deleteProgram(mapProgram);}
gl.activeTexture(gl.TEXTURE0);

const spiral=r=>Math.log(1+r*.28)*2.8-1.55;
// Four stars, four temperaments. color: its light; deep: the cooler light at its edge; sky: the gas around it; grain: how coarse the surface is.
const stars=[
 {side:'left', arm:0,r:24,radius:.16, color:[.34,.58,1.],  deep:[.05,.16,.95],hot:[.86,.94,1.], sky:[.05,.20,.62],sky2:[.05,.42,.50],grain:.75,spots:.15,flame:.55},
 {side:'right',arm:0,r:46,radius:.19, color:[1.,.60,.20],  deep:[1.,.23,.03], hot:[1.,.92,.70], sky:[.55,.22,.07],sky2:[.42,.08,.20],grain:1., spots:.75,flame:.85},
 {side:'left', arm:1,r:32,radius:.20, color:[1.,.24,.10],  deep:[.80,.03,.02],hot:[1.,.62,.34], sky:[.50,.05,.10],sky2:[.22,.07,.46],grain:.55,spots:1., flame:1.25},
 {side:'right',arm:1,r:56,radius:.165,color:[.66,.56,1.],  deep:[.28,.12,.95],hot:[.82,.74,1.], sky:[.21,.12,.58],sky2:[.05,.26,.52],grain:.9, spots:.30,flame:.6}
];
const popAt=(x,z,c)=>{const u=Math.floor((x/EXTENT*.5+.5)*POP),v=Math.floor((z/EXTENT*.5+.5)*POP);return u<0||v<0||u>=POP||v>=POP?0:populations[(v*POP+u)*4+c];};
// Each star sits on the brightest part of its arm nearby.
stars.forEach(s=>{const t0=spiral(s.r)+s.arm*Math.PI;let best=-1,at=t0;for(let k=-16;k<=16;k++){const t=t0+k*.02;let sum=0;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)sum+=popAt(Math.cos(t)*s.r+i*.5,Math.sin(t)*s.r+j*.5,0);sum*=1-Math.abs(k)*.012;if(sum>best){best=sum;at=t;}}s.position=[Math.cos(at)*s.r,.55,Math.sin(at)*s.r];});

// ---- 100,000 particles ----
const STAR_COLORS=[[.24,.42,1.],[.38,.58,1.],[.68,.82,1.],[1.,.92,.80],[1.,.70,.38],[1.,.45,.15],[1.,.24,.07]];
const pickColor=w=>{let x=rand(),i=0;while(i<6&&(x-=w[i])>0)i++;return STAR_COLORS[i];};
function sampler(channel,power){const cdf=new Float64Array(POP*POP);let sum=0;for(let i=0;i<POP*POP;i++){sum+=Math.pow(populations[i*4+channel]/255,power);cdf[i]=sum;}return()=>{const t=rand()*sum;let lo=0,hi=POP*POP-1;while(lo<hi){const m=lo+hi>>1;if(cdf[m]<t)lo=m+1;else hi=m;}return[(((lo%POP)+rand())/POP*2-1)*EXTENT,((Math.floor(lo/POP)+rand())/POP*2-1)*EXTENT];};}
const particles=new Float32Array(COUNT*9);
{const young=sampler(0,1.15),older=sampler(1,.8),gas=sampler(2,1.);
for(let i=0;i<COUNT;i++){
 let x,y,z,col,size,lum;
 if(i<48000){[x,z]=young();const r=Math.hypot(x,z);y=gaussian()*(.16+.007*r);col=pickColor([.20,.34,.24,.09,.07,.05]);lum=.30+Math.pow(rand(),5)*3.2;size=.060+Math.pow(rand(),7)*.34;}
 else if(i<55000){[x,z]=gas();y=gaussian()*.22;col=rand()<.24?[1.,.26,.38]:pickColor([.5,.4,.1]);lum=.5+Math.pow(rand(),4)*3.6;size=.060+Math.pow(rand(),6)*.36;}
 else if(i<74000){[x,z]=older();const r=Math.hypot(x,z);y=gaussian()*(.34+.011*r);col=pickColor([.01,.04,.12,.26,.30,.20]);lum=.26+Math.pow(rand(),5)*1.9;size=.058+Math.pow(rand(),7)*.28;}
 else if(i<88000){const r=Math.min(20,-Math.log(Math.max(rand(),1e-4))*2.3),t=rand()*TAU,h=rand()*2-1,f=Math.sqrt(1-h*h);x=Math.cos(t)*r*f;y=h*r*.56;z=Math.sin(t)*r*f;col=pickColor([0,.02,.08,.30,.38,.18]);lum=.22+Math.pow(rand(),4)*1.2;size=.052+Math.pow(rand(),6)*.18;}
 else if(i<91500){const r=6+Math.pow(rand(),1.5)*74,t=rand()*TAU,h=rand()*2-1,f=Math.sqrt(1-h*h);x=Math.cos(t)*r*f;y=h*r*.42;z=Math.sin(t)*r*f;col=pickColor([.02,.08,.16,.24,.28,.18]);lum=.14+Math.pow(rand(),5)*1.0;size=.06+Math.pow(rand(),8)*.26;}
 else{const r=480+rand()*160,t=rand()*TAU,h=rand()*2-1,f=Math.sqrt(1-h*h);x=Math.cos(t)*r*f;y=h*r;z=Math.sin(t)*r*f;col=pickColor([.10,.22,.26,.18,.14,.08]);const m=Math.pow(rand(),9);lum=.16+Math.pow(rand(),3)*.55+m*3.2;size=.80+m*2.7;}
 // nothing drifts through the four stars themselves
 for(const s of stars){const dx=x-s.position[0],dy=y-s.position[1],dz=z-s.position[2],d=Math.hypot(dx,dy,dz),min=s.radius*5;if(d<min){const k=min/Math.max(d,1e-3);x=s.position[0]+dx*k;y=s.position[1]+dy*k;z=s.position[2]+dz*k;}}
 particles.set([x,y,z,col[0]*lum,col[1]*lum,col[2]*lum,size,rand()*TAU,rand()],i*9);
}}
const particleProgram=program(`#version 300 es
precision highp float;
layout(location=0)in vec3 aPosition;layout(location=1)in vec3 aColor;layout(location=2)in vec3 aData;
uniform mat4 uVP;uniform vec3 uEye;uniform float uFocal,uTime,uDpr;
out vec3 vColor;
void main(){gl_Position=uVP*vec4(aPosition,1.);float d=length(aPosition-uEye),px=aData.x*uFocal/max(d,.1),least=1.5*uDpr,most=26.*uDpr;
 // a star smaller than a pixel keeps its size and loses light instead, so it does not flicker as it moves; one very close softens away
 float small=min(1.,px/least),big=min(1.,most/px);gl_PointSize=clamp(px,least,most);
 float twinkle=1.+.16*sin(uTime*(.5+aData.z*1.3)+aData.y);
 vColor=aColor*twinkle*pow(small,1.25)*mix(.25,1.,big)*smoothstep(.10,.7,gl_Position.w)*mix(.42,1.,smoothstep(2.,24.,d));}
`,`#version 300 es
precision highp float;in vec3 vColor;out vec4 outColor;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=(exp(-r*5.5)*.42+exp(-r*30.)*1.25)*(1.-r);outColor=vec4(vColor*a,0.);}
`);
const pu=uniforms(particleProgram,'uVP uEye uFocal uTime uDpr');
const particleVAO=gl.createVertexArray();gl.bindVertexArray(particleVAO);buffer(particles);attribute(0,3,9,0);attribute(1,3,9,3);attribute(2,3,9,6);
const quadVAO=gl.createVertexArray();gl.bindVertexArray(quadVAO);buffer(new Float32Array([-1,-1,1,-1,-1,1,1,1]));attribute(0,2,2,0);

// ---- the sky: almost black, a breath of blue, and close to a star the gas that star lights up ----
const skyProgram=program(fullscreenVS,`#version 300 es
precision highp float;in vec2 vUV;uniform vec3 uRight,uUp,uForward,uTint,uTint2;uniform vec2 uLens;uniform float uShift,uNear,uSeed,uTime;out vec4 outColor;
${noiseGLSL}
void main(){vec2 n=vUV*2.-1.;vec3 d=normalize(uForward+uRight*(n.x-uShift)*uLens.x+uUp*n.y*uLens.y);
 float haze=fbm(d*2.4+7.);vec3 c=vec3(.0011,.0016,.0036)+vec3(.0012,.0018,.0046)*smoothstep(.30,.85,haze);
 if(uNear>.01){vec3 p=d*1.7+uSeed;vec3 w=vec3(noise(p*1.4)*.7+noise(p*3.1+5.)*.3,noise(p*1.4+17.)*.7+noise(p*3.1+23.)*.3,noise(p*1.4+31.)+uTime*.003)-.5;float a=fbm(p*1.6+w*2.6),b=fbm(p*3.1+w*3.4+9.),fine=fbm(p*6.5+w*4.5+3.);
  float cloud=pow(smoothstep(.36,.78,a),1.5)*(.35+1.2*smoothstep(.3,.7,fine)),veil=pow(smoothstep(.40,.80,b),2.)*(.4+fine),dark=smoothstep(.46,.72,fbm(p*3.6+w*3.+47.));
  c+=(uTint*cloud*.068+uTint2*veil*.050)*(1.-.80*dark)*uNear;}
 outColor=vec4(c,1.);}`);
const ku=uniforms(skyProgram,'uRight uUp uForward uTint uTint2 uLens uShift uNear uSeed uTime');

// ---- the disc: the map in a few thin sheets, so it has some depth when the camera moves ----

const discProgram=program(`#version 300 es
precision highp float;layout(location=0)in vec2 aCorner;uniform mat4 uVP;uniform float uY;out vec3 vWorld;
void main(){vWorld=vec3(aCorner.x,0.,aCorner.y)*${EXTENT.toFixed(1)}+vec3(0.,uY,0.);gl_Position=uVP*vec4(vWorld,1.);}
`,`#version 300 es
precision highp float;in vec3 vWorld;uniform sampler2D uMap;uniform vec3 uEye;uniform float uGain,uThin;out vec4 outColor;
void main(){vec2 uv=vWorld.xz/${(EXTENT*2).toFixed(1)}+.5;vec3 look=normalize(vWorld-uEye);float flatness=smoothstep(.05,.30,abs(look.y));vec4 m=texture(uMap,uv,(1.-flatness)*3.5);float d=distance(vWorld,uEye),near=smoothstep(3.,34.,d)*mix(.30,1.,flatness);
 outColor=vec4(m.rgb*m.rgb*uGain*near,(1.-pow(1.-m.a*.93,uThin))*near);}
`);
const du=uniforms(discProgram,'uVP uY uEye uGain uThin');

// ---- glows: the bulge (0), the air around a star seen close (1), the glint of a star seen from far (2) ----
const glowProgram=program(`#version 300 es
precision highp float;layout(location=0)in vec2 aCorner;uniform mat4 uVP;uniform vec3 uCenter,uRight,uUp;uniform float uRadius,uSquash;out vec2 vUV;
void main(){vUV=aCorner;gl_Position=uVP*vec4(uCenter+(uRight*aCorner.x+uUp*aCorner.y*uSquash)*uRadius,1.);}
`,`#version 300 es
precision highp float;in vec2 vUV;uniform vec3 uColor,uDeep;uniform float uAlpha,uTime,uSeed,uKind,uFlame;out vec4 outColor;
${noiseGLSL}
void main(){float r=length(vUV);if(r>1.)discard;vec3 c;float off=1.-smoothstep(.55,1.,r);
if(uKind<.5){c=uColor*(exp(-r*5.2)+.55*exp(-r*r*26.))*off;}
else if(uKind<1.5){
 float R=r*4.6,h=max(R-1.,0.);vec2 dir=vUV/max(r,1e-4);float turn=.22*h;dir=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*dir;
 float wide=fbm(vec3(dir*1.5,h*.30-uTime*.035+uSeed)),mid=noise(vec3(dir*3.6,h*.8-uTime*.07+uSeed*2.))*.62+noise(vec3(dir*7.4,h*1.6-uTime*.09+uSeed))*.38,fine=h<1.4?noise(vec3(dir*15.,h*1.1-uTime*.12+uSeed)):.5;if(R<.94)discard;
 float stream=smoothstep(.30,.74,wide*.55+mid*.33+fine*.12);
 float air=exp(-h*2.1)*.30*(.35+1.5*stream)+exp(-h*8.)*.55+exp(-h*.85)*.085*stream*stream*2.+.012/(1.+h);
 c=mix(uColor,uDeep,smoothstep(0.,1.6,h)*.8)*air;
 if(h<.7){vec2 lp=vUV/max(r,1e-4);float loop=noise(vec3(lp*4.2,h*2.6-uTime*.045+uSeed*3.)),strand=1.-abs(2.*noise(vec3(lp*8.5,h*7.-uTime*.09+uSeed))-1.);
 float lick=smoothstep(.56,.80,loop)*pow(strand,2.5)*exp(-h*6.5)*smoothstep(-.01,.03,R-1.);
 c+=mix(uColor,uDeep,.6)*lick*1.9*uFlame;}c*=off;}
else{vec2 v=abs(vUV);float core=exp(-r*r*420.)*5.5+exp(-r*13.)*1.05;float spike=exp(-v.y*150.)*exp(-v.x*8.)+exp(-v.x*150.)*exp(-v.y*8.);c=mix(uColor,vec3(1.),exp(-r*r*480.)*.75)*(core+spike*2.1)*off;}
outColor=vec4(c*uAlpha,0.);}
`);
const gu=uniforms(glowProgram,'uVP uCenter uRight uUp uRadius uSquash uColor uDeep uAlpha uTime uSeed uKind uFlame');

// ---- from light to screen: one curve for the galaxy and for the sharp stars drawn on top of it ----
const postGLSL=`
uniform sampler2D uBloom;uniform float uBloomAmount,uFraming;
vec3 film(vec3 c){c*=1.22;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);vec3 a=sqrt(c),b=sqrt(a),d=sqrt(b);return max(.662*a+.684*b-.3236*d-.0225*c,0.);}
vec3 develop(vec3 light,vec2 uv){vec3 c=light+texture(uBloom,uv).rgb*uBloomAmount;vec2 q=uv-.5;float away=clamp(abs(uFraming)/.38,0.,1.);
 float side=uFraming<0.?uv.x:1.-uv.x;c*=(1.-.55*dot(q,q))*(1.-smoothstep(.40,.95,side)*away*.62);
 c=film(c);float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;return c+grain/255.*1.5;}
`;
const finalProgram=program(fullscreenVS,`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uImage;out vec4 outColor;
${postGLSL}
void main(){outColor=vec4(develop(texture(uImage,vUV).rgb,vUV),1.);}`);
const fu=uniforms(finalProgram,'uImage uBloom uBloomAmount uFraming');
const downProgram=program(fullscreenVS,`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uImage;uniform vec2 uTexel;uniform float uFirst;out vec4 outColor;
vec3 s(vec2 o){vec3 c=texture(uImage,vUV+o*uTexel).rgb;return uFirst>.5?c/(1.+max(c.r,max(c.g,c.b))*.35):c;}
void main(){if(uFirst>.5){vec3 b=(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25;outColor=vec4(b*smoothstep(.02,.55,max(b.r,max(b.g,b.b))),1.);return;}
 vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;outColor=vec4(c,1.);}`);
const copyProgram=program(fullscreenVS,`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uImage;out vec4 outColor;void main(){outColor=texture(uImage,vUV);}`),copyImage=gl.getUniformLocation(copyProgram,'uImage');
const wu=uniforms(downProgram,'uImage uTexel uFirst');
const upProgram=program(fullscreenVS,`#version 300 es
precision highp float;in vec2 vUV;uniform sampler2D uImage;uniform vec2 uTexel;uniform float uKeep;out vec4 outColor;
vec3 s(vec2 o){return texture(uImage,vUV+o*uTexel).rgb;}
void main(){vec3 c=s(vec2(0.))*4.+(s(vec2(1.,0.))+s(vec2(-1.,0.))+s(vec2(0.,1.))+s(vec2(0.,-1.)))*2.+s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.));outColor=vec4(c/16.*uKeep,1.);}`);
const uu=uniforms(upProgram,'uImage uTexel uKeep');

// ---- a star, close: an analytic sphere with boiling cells, dark spots and a deeper color toward its edge ----
const sphereVS=`#version 300 es
precision highp float;layout(location=0)in vec2 aCorner;uniform mat4 uVP;uniform vec3 uCenter,uEye,uUp;uniform float uRadius,uPixelWorld;out vec3 vWorld;
void main(){vec3 forward=normalize(uCenter-uEye),right=normalize(cross(forward,uUp)),up=cross(right,forward);float d=length(uCenter-uEye);float extent=uRadius*inversesqrt(max(1.-uRadius*uRadius/(d*d),.1))+uPixelWorld*1.6;vWorld=uCenter+(right*aCorner.x+up*aCorner.y)*extent;gl_Position=uVP*vec4(vWorld,1.);}
`;
const sphereFS=sharp=>`#version 300 es
precision highp float;in vec3 vWorld;uniform mat4 uVP;uniform vec3 uEye,uCenter,uColor,uDeep,uHot;uniform float uRadius,uTime,uSeed,uReveal,uGrain,uSpots;uniform vec2 uCanvas;out vec4 outColor;
${noiseGLSL}
${sharp?postGLSL:''}
float cells(vec3 p,float foot){float n=noise(p);return mix(.5,1.-pow(1.-abs(2.*n-1.),2.4),1.-smoothstep(.45,1.3,foot));}
void main(){
 vec3 ray=normalize(vWorld-uEye),toCenter=uCenter-uEye;
 float along=dot(toCenter,ray),radial=length(cross(toCenter,ray))/uRadius,edge=max(length(vec2(dFdx(radial),dFdy(radial))),.00001);
 float coverage=1.-smoothstep(1.-edge*.75,1.+edge*.75,radial);
 vec3 hit=uEye+ray*(along-uRadius*sqrt(max(0.,1.-radial*radial)));
 vec3 n=normalize(hit-uCenter);float mu=max(0.,dot(n,-ray));
 float angle=uTime*.045+uSeed;vec3 p=vec3(cos(angle)*n.x+sin(angle)*n.z,n.y,-sin(angle)*n.x+cos(angle)*n.z);
 float foot=max(length(dFdx(p)),length(dFdy(p)));p=mat3(.48,.60,-.64,-.80,.60,0.,.384,.512,.768)*p;
 if(coverage<.002||along<=0.)discard;
 vec4 clip=uVP*vec4(hit,1.);gl_FragDepth=clip.z/clip.w*.5+.5;
 float t=uTime*.05;
 vec3 flow=vec3(noise(p*3.1+uSeed+t),noise(p*3.1+uSeed+11.-t),noise(p*3.1+uSeed+23.+t))-.5;
 vec3 g=p*uGrain+flow*.16;
 float broad=smoothstep(.22,.78,fbm(g*4.2+uSeed+vec3(0.,t,0.)+flow*.8));
 float boil=cells(g*15.+flow*2.4+vec3(0.,t*2.2,0.),foot*uGrain*15.)*.50+cells(g*33.+flow*3.2+vec3(t*3.,0.,5.),foot*uGrain*33.)*.32+cells(g*72.+vec3(0.,0.,t*4.),foot*uGrain*72.)*.18;
 float veins=pow(1.-abs(2.*fbm(g*4.6+flow*3.+uSeed+40.)-1.),9.);
 float sn=fbm(p*2.9+flow*1.6+uSeed+60.)+(noise(p*21.+flow*4.)-.5)*.07,spot=smoothstep(.60,.68,sn)*uSpots,halfway=smoothstep(.55,.62,sn)*uSpots;
 float heat=.05+broad*.40+boil*.40+veins*.30-halfway*.16-spot*.42;
 float limb=pow(mu,.62);heat*=mix(.38,1.08,limb);
 vec3 c=mix(uDeep*.22,uDeep,smoothstep(.0,.28,heat));c=mix(c,uColor,smoothstep(.20,.62,heat));c=mix(c,uHot,smoothstep(.62,1.02,heat));
 c*=.20+1.55*heat*heat+.42*heat;c+=mix(uColor,uDeep,.62)*pow(1.-mu,3.6)*.62;
 vec3 far=mix(uColor,vec3(1.),.55)*(2.+2.*mu);
 vec3 light=mix(far,c*1.18,smoothstep(.04,.45,uReveal));
 ${sharp?'outColor=vec4(develop(light,gl_FragCoord.xy/uCanvas),coverage);':'outColor=vec4(light*coverage,coverage);'}
}
`;
const sphereProgram=program(sphereVS,sphereFS(false)),sharpProgram=program(sphereVS,sphereFS(true));
const sphereNames='uVP uCenter uRadius uEye uUp uPixelWorld uColor uDeep uHot uTime uSeed uReveal uGrain uSpots uCanvas uBloom uBloomAmount uFraming';
const su=uniforms(sphereProgram,sphereNames),hu=uniforms(sharpProgram,sphereNames);
for(const p of [skyProgram,glowProgram,sphereProgram,sharpProgram]){gl.useProgram(p);gl.uniform1i(gl.getUniformLocation(p,'uNoise'),2);}
gl.useProgram(discProgram);gl.uniform1i(gl.getUniformLocation(discProgram,'uMap'),4);
const tint=s=>s.hot.map((v,i)=>.80+.12*v+.08*s.color[i]);
const locatorsLayer=$('starLocators');let locatorsVisible=false;
stars.forEach(s=>{const marker=document.createElement('div');marker.className='star-locator';const name=document.createElement('span');name.className='locator-name';name.append(mask(13,3,4.4,tint(s)));const line=document.createElement('span');line.className='locator-stem';const pin=document.createElement('i');pin.className='locator-pin';marker.append(name,line,pin);locatorsLayer.appendChild(marker);s.locator=marker;s.locatorVisible=true;});

function makeTarget(w,h,depth){let tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);if(HDR)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);let rb=null;if(depth){rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);}if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('render buffer unavailable');return{tex,fb,rb,w,h};}
function deleteTarget(t){if(!t)return;gl.deleteTexture(t.tex);gl.deleteFramebuffer(t.fb);if(t.rb)gl.deleteRenderbuffer(t.rb);}
let sceneTarget,skyTarget,bloom=[],width,height,dpr,displayDpr,renderScale=1;
const maxRenderSize=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
let isMobile=window.matchMedia('(max-width: 600px)').matches;
// The galaxy stays within 1.8 million pixels. The star in view is then drawn once more, alone, at the full sharpness of the display.
function resize(){width=host.clientWidth;height=host.clientHeight;displayDpr=Math.min(devicePixelRatio||1,2,maxRenderSize/Math.max(width,height));dpr=Math.min(displayDpr,1.5,Math.sqrt(1800000/(width*height)))*renderScale;let w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));canvas.width=Math.max(1,Math.round(width*displayDpr));canvas.height=Math.max(1,Math.round(height*displayDpr));deleteTarget(sceneTarget);deleteTarget(skyTarget);bloom.forEach(deleteTarget);sceneTarget=makeTarget(w,h,true);skyTarget=makeTarget(Math.ceil(w/3),Math.ceil(h/3),false);bloom=[];for(let k=2;k<=6;k++)bloom.push(makeTarget(Math.max(2,Math.ceil(w/2**k)),Math.max(2,Math.ceil(h/2**k)),false));}
resize();let resizeRequest=0;sized=(()=>{cancelAnimationFrame(resizeRequest);resizeRequest=requestAnimationFrame(()=>{isMobile=host.clientWidth<=600;resize();desired.distance=selected<0?overviewDistance():focusDistance(stars[selected]);if(tour.phase==='travel'&&tour.end)tour.end.distance=desired.distance;if(manualFlight)manualFlight.end.distance=desired.distance;});});
function overviewDistance(){return Math.max(141,190/(host.clientWidth/host.clientHeight));}
function focusDistance(s){return s.radius*Math.max(10.2,6.8*host.clientHeight/host.clientWidth);}
let camera={target:[0,0,0],distance:overviewDistance(),yaw:.36,elevation:.56,framing:0};
let desired={target:[0,0,0],distance:camera.distance,yaw:.36,elevation:.56,framing:0};
let eye=[0,0,0],vp,look,selected=-1,hovered=-1,rotate=!matchMedia('(prefers-reduced-motion: reduce)').matches,bloomAmount=.235,time=0,last=performance.now(),pointerCount=0,dragging=false,uiHidden=false;

const focusCard=$('focusCard'),focusName=$('focusName'),loader=$('loader');
let captionVisible=false,pendingCaption=-1,captionRevealAfter=0,manualFlight=null;
function showCaption(show){if(show===captionVisible)return;captionVisible=show;focusCard.classList.toggle('show',show);focusCard.setAttribute('aria-hidden',!show);}
function focusStar(index,fromTour=false){if(!fromTour&&!tour.pausedByUser){tour.enabled=true;tour.resumeAt=0;tour.next=index;beginTourView('star',index);return;}if(!fromTour)pauseTour();selected=index;const s=stars[index];desired.target=s.position.slice();desired.distance=focusDistance(s);desired.framing=s.side==='left'?-.38:.38;desired.elevation=.24;captionRevealAfter=performance.now()+(captionVisible?850:0);showCaption(false);pendingCaption=index;if(!fromTour)beginManualFlight();}
function home(fromTour=false){if(!fromTour&&!tour.pausedByUser){if(selected>=0)tour.next=(selected+1)%stars.length;tour.enabled=true;tour.resumeAt=0;beginTourView('overview');return;}if(!fromTour)pauseTour();selected=-1;desired.target=[0,0,0];desired.distance=overviewDistance();desired.yaw=camera.yaw;desired.elevation=.56;desired.framing=0;showCaption(false);pendingCaption=-1;if(!fromTour)beginManualFlight();}

// Camera tour: overview 4.5 s → star 6.5 s → overview 4.5 s → next star, indefinitely.
// Travel time is separate from the requested hold time; background tabs do not advance it.
const ROTATION_MULTIPLIER=4,TRAVEL_SECONDS=3.0;
const tour={enabled:true,view:'overview',next:0,phase:'hold',remaining:4.5,travel:0,start:null,end:null,pausedByUser:false,resumeAt:0};
function pose(){return{target:camera.target.slice(),distance:camera.distance,yaw:camera.yaw,elevation:camera.elevation,framing:camera.framing};}
function syncTourUI(){host.dataset.tourView=tour.view;host.dataset.tourPhase=tour.enabled?tour.phase:'paused';}
function pauseTour(explicit=false){
 if(tour.enabled&&tour.phase==='travel')Object.assign(desired,pose());
 tour.enabled=false;
 if(explicit){tour.pausedByUser=true;tour.resumeAt=0;}
 else if(!tour.pausedByUser)tour.resumeAt=performance.now()+2500;
 syncTourUI();
}
function queueTourResume(){if(!tour.enabled&&!tour.pausedByUser)tour.resumeAt=performance.now()+2500;}
function resumeTourAfterInteraction(now){if(tour.enabled||tour.pausedByUser||!tour.resumeAt||now<tour.resumeAt||dragging||pointers.size||manualFlight)return;if(selected>=0)tour.next=(selected+1)%stars.length;tour.enabled=true;tour.resumeAt=0;beginTourView('overview');}
function beginDrag(){if(dragging)return;pauseTour();cancelManualFlight();dragging=true;}
function beginTourView(view,index){
 const start=pose();manualFlight=null;
 if(view==='star')focusStar(index,true);else home(true);
 tour.view=view;tour.phase='travel';tour.travel=0;tour.spin=0;desired.yaw=start.yaw;tour.remaining=view==='star'?6.5:4.5;
 tour.start=start;tour.end={target:desired.target.slice(),distance:desired.distance,yaw:desired.yaw,elevation:desired.elevation,framing:desired.framing};
 syncTourUI();
}
function toggleTour(){
 if(tour.enabled){pauseTour(true);return;}
 tour.pausedByUser=false;tour.resumeAt=0;
 if(selected>=0)tour.next=(selected+1)%stars.length;
 tour.enabled=true;beginTourView('overview');
}

// Continuous, zero-velocity landing; the final 280 ms add a softer settling tail.
function cinematicEase(t){const base=t*t*t*(t*(6*t-15)+10),u=clamp((t-(1-.28/TRAVEL_SECONDS))/(.28/TRAVEL_SECONDS),0,1);return 1-(1-base)*(1-.45*u*u*u*(u*(u*6-15)+10));}
function applyFlight(flight,elapsed){flight.elapsed+=elapsed;let t=Math.min(flight.elapsed/TRAVEL_SECONDS,1),e=cinematicEase(t),a=flight.start,b=flight.end;for(let i=0;i<3;i++)camera.target[i]=mix(a.target[i],b.target[i],e);camera.distance=Math.exp(mix(Math.log(a.distance),Math.log(b.distance),e));if(rotate)flight.spin+=elapsed*.025*ROTATION_MULTIPLIER;camera.yaw=mix(a.yaw,b.yaw,e)+flight.spin;desired.yaw=b.yaw+flight.spin;camera.elevation=mix(a.elevation,b.elevation,e);camera.framing=mix(a.framing,b.framing,e);return t>=1;}
function beginManualFlight(){const start=pose();desired.yaw=start.yaw;manualFlight={start,end:{target:desired.target.slice(),distance:desired.distance,yaw:desired.yaw,elevation:desired.elevation,framing:desired.framing},elapsed:0,spin:0};}
function cancelManualFlight(){if(manualFlight){Object.assign(desired,pose());manualFlight=null;}}
function updateManualFlight(elapsed){if(!manualFlight)return false;if(applyFlight(manualFlight,elapsed))manualFlight=null;return true;}

function updateTour(elapsed){
 if(!tour.enabled||loader.style.display!=='none')return tour.enabled&&tour.phase==='travel';
 const wasTravelling=tour.phase==='travel';
 if(tour.phase==='travel'){
  tour.elapsed=tour.travel;if(applyFlight(tour,elapsed)){tour.phase='hold';syncTourUI();}tour.travel=tour.elapsed;
 }else{
  tour.remaining-=elapsed;
  if(tour.remaining<=0){if(tour.view==='overview')beginTourView('star',tour.next);else{tour.next=(tour.next+1)%stars.length;beginTourView('overview');}}

 }
 return wasTravelling||tour.phase==='travel';
}
syncTourUI();

function zoom(factor){pauseTour();cancelManualFlight();let min=selected>=0?stars[selected].radius*2.45:2.2;desired.distance=clamp(desired.distance*factor,min,440);}
on(window,'keydown',e=>{if(e.target.closest&&e.target.closest('button,a,input')||!host.isConnected)return;if(e.key>='1'&&e.key<='4')focusStar(+e.key-1);else if(e.key==='0')home();else if(e.code==='Space'){e.preventDefault();toggleTour();}else if(e.key==='+'||e.key==='=')zoom(.83);else if(e.key==='-')zoom(1.2);});
const pointers=new Map();let lastPinch=0,downPosition=null,dragDistance=0;
canvas.addEventListener('pointerleave',()=>canvas.blur());
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:(e.clientX-box().left),y:(e.clientY-box().top)});pointerCount=pointers.size;downPosition={x:(e.clientX-box().left),y:(e.clientY-box().top)};dragDistance=0;if(pointerCount===2){beginDrag();let p=[...pointers.values()];lastPinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);} });
canvas.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId)){hovered=pickStar((e.clientX-box().left),(e.clientY-box().top));canvas.style.cursor=hovered>=0?'pointer':'grab';return;}
 let prev=pointers.get(e.pointerId),dx=(e.clientX-box().left)-prev.x,dy=(e.clientY-box().top)-prev.y;pointers.set(e.pointerId,{x:(e.clientX-box().left),y:(e.clientY-box().top)});dragDistance+=Math.hypot(dx,dy);
 if(!dragging&&dragDistance<6)return;beginDrag();queueTourResume();
 if(pointers.size===2){let p=[...pointers.values()],dist=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);if(lastPinch>0)zoom(lastPinch/Math.max(dist,1));lastPinch=dist;}
 else if(e.shiftKey||e.buttons===2){let scale=desired.distance*.0012;if(look)for(let i=0;i<3;i++)desired.target[i]+=-look.right[i]*dx*scale+look.up[i]*dy*scale;}
 else{desired.yaw-=dx*.0045;desired.elevation=clamp(desired.elevation+dy*.0045,-1.42,1.48);}
});
function release(e){if(!dragging&&dragDistance<6&&pointerCount===1&&downPosition){let i=pickStar((e.clientX-box().left),(e.clientY-box().top));if(i>=0)focusStar(i);}pointers.delete(e.pointerId);pointerCount=pointers.size;if(!pointerCount){dragging=false;downPosition=null;queueTourResume();}lastPinch=0;}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);pointerCount=pointers.size;dragging=pointerCount>0;downPosition=null;queueTourResume();});
canvas.addEventListener('wheel',e=>{if(document.activeElement!==canvas&&!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-180,180)*.0012));},{passive:false});
function project(p){if(!vp)return null;let x=p[0],y=p[1],z=p[2],w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];if(w<=0)return null;return{x:(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/w*width*.5+width*.5,y:height*.5-(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/w*height*.5,w};}
function pickStar(x,y){let best=-1,bestD=Infinity;stars.forEach((s,i)=>{let p=project(s.position);if(!p)return;let radius=Math.max(14,s.radius*height*1.207/p.w),d=Math.hypot(x-p.x,y-p.y);if(d<radius+5&&d<bestD){best=i;bestD=d;}});return best;}

// Reuse already projected star positions; only four compositor transforms
// are updated in the overview, with no DOM layout reads or new WebGL passes.
function updateStarLocators(show){
 if(show!==locatorsVisible){locatorsVisible=show;locatorsLayer.classList.toggle('show',show);locatorsLayer.setAttribute('aria-hidden',!show);}
 if(!show)return;
 const placed=[],base=width<=700?35:46,labelHeight=width<=700?16:18;
 for(const s of stars){
  const p=s.screen,visible=!!p&&p.x>=0&&p.x<=width&&p.y>=base+labelHeight+12&&p.y<height-8;
  if(visible!==s.locatorVisible){s.locatorVisible=visible;s.locator.style.visibility=visible?'visible':'hidden';}
  if(!visible)continue;
  const half=(width<=700?6.4:7.5)*7/2+3,x=clamp(p.x,half+8,width-half-8);
  let rise=base;
  for(let attempt=0;attempt<4;attempt++){const top=p.y-rise-labelHeight-7;if(!placed.some(r=>x+half+6>r.left&&x-half-6<r.right&&top+labelHeight+5>r.top&&top-5<r.bottom))break;rise+=18;}
  rise=Math.min(rise,p.y-labelHeight-14);
  placed.push({left:x-half,right:x+half,top:p.y-rise-labelHeight-7,bottom:p.y-rise-7});
  if(s.locatorRise!==rise){s.locatorRise=rise;s.locator.style.setProperty('--rise',rise+'px');}
  const offset=x-p.x;if(s.locatorOffset!==offset){s.locatorOffset=offset;s.locator.style.setProperty('--label-offset',offset+'px');}
  s.locator.style.transform='translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0)';
 }
}

function drawGlow(center,radius,color,alpha,kind,s,deep=color,flame=1,squash=1){if(alpha<.001)return;const p=project(center);if(!p)return;const r=radius*height*1.20710678/p.w;if(p.x+r<0||p.x-r>width||p.y+r<0||p.y-r>height)return;gl.uniform3fv(gu.uCenter,center);gl.uniform1f(gu.uRadius,radius);gl.uniform1f(gu.uSquash,squash);gl.uniform3fv(gu.uColor,color);gl.uniform3fv(gu.uDeep,deep);gl.uniform1f(gu.uFlame,flame);gl.uniform1f(gu.uAlpha,alpha);gl.uniform1f(gu.uKind,kind);gl.uniform1f(gu.uSeed,s);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
function setGlow(){gl.useProgram(glowProgram);gl.bindVertexArray(quadVAO);gl.uniformMatrix4fv(gu.uVP,false,vp);gl.uniform3fv(gu.uRight,look.right);gl.uniform3fv(gu.uUp,look.up);gl.uniform1f(gu.uTime,time);}
function drawSphere(u,s,i,scale,pixels){gl.uniform3fv(u.uCenter,s.position);gl.uniform1f(u.uRadius,s.radius*scale);gl.uniform1f(u.uPixelWorld,s.distance/(pixels*1.20710678));gl.uniform3fv(u.uColor,s.color);gl.uniform3fv(u.uDeep,s.deep);gl.uniform3fv(u.uHot,s.hot);gl.uniform1f(u.uSeed,i*9.73);gl.uniform1f(u.uReveal,s.reveal);gl.uniform1f(u.uGrain,s.grain);gl.uniform1f(u.uSpots,s.spots);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
function setSphere(p,u){gl.useProgram(p);gl.bindVertexArray(quadVAO);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform3fv(u.uEye,eye);gl.uniform3fv(u.uUp,look.up);gl.uniform1f(u.uTime,time);}
const onScreen=s=>s.screen&&s.screen.x+s.screenRadius>0&&s.screen.x-s.screenRadius<width&&s.screen.y+s.screenRadius>0&&s.screen.y-s.screenRadius<height;
function drawScene(focalHeight){
 for(const s of stars){s.distance=Math.hypot(eye[0]-s.position[0],eye[1]-s.position[1],eye[2]-s.position[2]);const k=1-clamp((s.distance-5)/30,0,1);s.reveal=k*k*(3-2*k);s.screen=project(s.position);s.screenRadius=s.screen?s.radius*height*1.20710678/s.screen.w:0;}
 const near=stars.reduce((a,b)=>a.distance<b.distance?a:b);
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,skyTarget.fb);gl.viewport(0,0,skyTarget.w,skyTarget.h);
 gl.useProgram(skyProgram);gl.bindVertexArray(emptyVAO);gl.uniform3fv(ku.uRight,look.right);gl.uniform3fv(ku.uUp,look.up);gl.uniform3fv(ku.uForward,normalize(cross(look.up,look.right)));gl.uniform2f(ku.uLens,.41421356*width/height,.41421356);gl.uniform1f(ku.uShift,camera.framing);gl.uniform1f(ku.uNear,near.reveal);gl.uniform3fv(ku.uTint,near.sky);gl.uniform3fv(ku.uTint2,near.sky2);gl.uniform1f(ku.uSeed,stars.indexOf(near)*3.7+2);gl.uniform1f(ku.uTime,time);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.FRAMEBUFFER,sceneTarget.fb);gl.viewport(0,0,sceneTarget.w,sceneTarget.h);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthMask(false);
 gl.useProgram(copyProgram);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,skyTarget.tex);gl.uniform1i(copyImage,0);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);setSphere(sphereProgram,su);
 stars.forEach((s,i)=>{if(onScreen(s))drawSphere(su,s,i,s.reveal>.05?.985:1,focalHeight);});
 gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);
 // the bulge first, so that the dust of the disc can cross in front of it
 const flat=mix(.60,1,Math.abs(Math.sin(camera.elevation))),far=mix(1,.35,near.reveal);
 setGlow();drawGlow([0,.2,0],34,[1,.47,.18],.17*far,0,1,undefined,1,flat);drawGlow([0,.2,0],15,[1,.62,.32],.62*far,0,2,undefined,1,flat);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(discProgram);gl.uniformMatrix4fv(du.uVP,false,vp);gl.uniform3fv(du.uEye,eye);
 const outer=.27*(1-clamp(near.reveal*1.6,0,1));for(const k of eye[1]>=0?[-1,0,1]:[1,0,-1]){const share=k?outer:1-2*outer;if(share<.004)continue;gl.uniform1f(du.uY,k*.36);gl.uniform1f(du.uGain,share*1.12);gl.uniform1f(du.uThin,share);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 gl.blendFunc(gl.ONE,gl.ONE);
 gl.useProgram(particleProgram);gl.bindVertexArray(particleVAO);gl.uniformMatrix4fv(pu.uVP,false,vp);gl.uniform3fv(pu.uEye,eye);gl.uniform1f(pu.uFocal,focalHeight*1.20710678);gl.uniform1f(pu.uTime,time);gl.uniform1f(pu.uDpr,dpr);gl.drawArrays(gl.POINTS,0,COUNT);
 setGlow();drawGlow([0,.35,0],6,[1,.80,.55],1.05*far,0,4,undefined,1,flat);drawGlow([0,.4,0],2.2,[1,.93,.80],2.6*far,0,5);
 stars.forEach((s,i)=>{if(s.reveal>.01)drawGlow(s.position,s.radius*4.6,s.color,s.reveal,1,i*9.7,s.deep,s.flame);
  if(s.reveal<.99){const px=(width<=700?30:Math.max(40,height*.062))*(1+.07*Math.sin(time*1.1+i*1.9));drawGlow(s.position,px*s.distance/(height*1.20710678),s.color,1.15*(1-s.reveal),2,i);}});
}
function drawBloom(){
 gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(emptyVAO);gl.activeTexture(gl.TEXTURE0);
 gl.useProgram(downProgram);gl.uniform1i(wu.uImage,0);let from=sceneTarget;
 bloom.forEach((t,k)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.viewport(0,0,t.w,t.h);gl.bindTexture(gl.TEXTURE_2D,from.tex);gl.uniform2f(wu.uTexel,1/from.w,1/from.h);gl.uniform1f(wu.uFirst,k===0?1:0);gl.drawArrays(gl.TRIANGLES,0,3);from=t;});
 gl.useProgram(upProgram);gl.uniform1i(uu.uImage,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 for(let k=bloom.length-1;k>0;k--){const a=bloom[k],b=bloom[k-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.fb);gl.viewport(0,0,b.w,b.h);gl.bindTexture(gl.TEXTURE_2D,a.tex);gl.uniform2f(uu.uTexel,1/a.w,1/a.h);gl.uniform1f(uu.uKeep,.82);gl.drawArrays(gl.TRIANGLES,0,3);}
 gl.disable(gl.BLEND);
}
function develop(u){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bloom[0].tex);gl.uniform1i(u.uBloom,1);gl.uniform1f(u.uBloomAmount,bloomAmount);gl.uniform1f(u.uFraming,camera.framing);gl.activeTexture(gl.TEXTURE0);}
function drawToScreen(){
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.bindVertexArray(emptyVAO);gl.useProgram(finalProgram);develop(fu);gl.bindTexture(gl.TEXTURE_2D,sceneTarget.tex);gl.uniform1i(fu.uImage,0);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);let ready=false;
 stars.forEach((s,i)=>{if(s.reveal<.05||s.screenRadius<4||!onScreen(s))return;if(!ready){ready=true;setSphere(sharpProgram,hu);develop(hu);gl.uniform2f(hu.uCanvas,canvas.width,canvas.height);}drawSphere(hu,s,i,1,canvas.height);});
 gl.disable(gl.BLEND);
}

let frameId=0,contextLost=false,adaptTime=0,adaptFrames=0;
function render(now){
 if(contextLost||dead)return;
 let moving=(tour.enabled&&tour.phase==='travel')||!!manualFlight||dragging||Math.abs(desired.distance-camera.distance)>.03||Math.abs(desired.framing-camera.framing)>.002||Math.abs(desired.yaw-camera.yaw)>.08||Math.hypot(...desired.target.map((v,i)=>v-camera.target[i]))>.03;
 let targetFPS=moving?60:30;
 if(now-last<1000/targetFPS-1){frameId=requestAnimationFrame(render);return;}
 let elapsed=(now-last)/1000,dt=Math.min(elapsed,.05);last=now;time+=dt;
 resumeTourAfterInteraction(now);
 const tourTravelling=updateTour(elapsed)||updateManualFlight(elapsed);
 if(rotate&&!dragging&&!tourTravelling){const spin=dt*.025*ROTATION_MULTIPLIER;desired.yaw+=spin;camera.yaw+=spin;}
 let ease=tourTravelling?0:1-Math.exp(-dt*4.0);camera.distance=mix(camera.distance,desired.distance,ease);camera.yaw=mix(camera.yaw,desired.yaw,ease);camera.elevation=mix(camera.elevation,desired.elevation,ease);camera.framing=mix(camera.framing,desired.framing,ease);for(let i=0;i<3;i++)camera.target[i]=mix(camera.target[i],desired.target[i],ease);
 const ce=Math.cos(camera.elevation);eye=[camera.target[0]+Math.sin(camera.yaw)*ce*camera.distance,camera.target[1]+Math.sin(camera.elevation)*camera.distance,camera.target[2]+Math.cos(camera.yaw)*ce*camera.distance];look=lookAt(eye,camera.target,.15*(1-clamp(Math.abs(camera.framing)/.38,0,1)));let projection=perspective(Math.PI/4,width/height,.045,1400);projection[8]=-camera.framing;projection[9]=-.085*(1-clamp(Math.abs(camera.framing)/.38,0,1));vp=multiply(projection,look.matrix);
 gl.bindFramebuffer(gl.FRAMEBUFFER,sceneTarget.fb);gl.viewport(0,0,sceneTarget.w,sceneTarget.h);drawScene(sceneTarget.h);drawBloom();drawToScreen();

 updateStarLocators(selected<0&&!manualFlight&&(tour.enabled?(tour.view==='overview'&&tour.phase==='hold'):Math.abs(camera.framing)<.002));
 const textReady=selected>=0&&!manualFlight&&(tour.enabled?(tour.view==='star'&&tour.phase==='hold'):(Math.abs(camera.distance-desired.distance)<.012&&Math.hypot(...camera.target.map((v,i)=>v-desired.target[i]))<.012&&Math.abs(camera.framing-desired.framing)<.001))&&performance.now()>=captionRevealAfter;if(textReady&&pendingCaption>=0){host.dataset.focusSide=stars[pendingCaption].side;focusName.replaceChildren(mask(11,3,9,tint(stars[pendingCaption])),mask(15,4,11,tint(stars[pendingCaption])));pendingCaption=-1;}showCaption(textReady);

 adaptTime+=elapsed;adaptFrames++;
 if(adaptTime>4){if(adaptFrames/adaptTime<22&&renderScale>.64){renderScale=Math.max(.64,renderScale*.85);resize();}adaptTime=0;adaptFrames=0;}
 frameId=requestAnimationFrame(render);
}
canvas.addEventListener('webglcontextlost',e=>{if(dead)return;e.preventDefault();contextLost=true;cancelAnimationFrame(frameId);fail('The graphics context was lost. Reload the page to bring the galaxy back.');});
on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);}else if(!contextLost){last=performance.now();frameId=requestAnimationFrame(render);}});
requestAnimationFrame(now=>{last=now;render(now);$('loader').style.opacity='0';setTimeout(()=>{$('loader').style.display='none';},850);});
}
const ro=new ResizeObserver(()=>{if(sized&&host.clientWidth)sized();});ro.observe(host);
return{stop(){dead=true;ac.abort();ro.disconnect();try{gl&&gl.getExtension('WEBGL_lose_context').loseContext();}catch(e){}host.replaceChildren();host.classList.remove('gx');}};
};
