// Films the moving grounds of the film: blood that flows, and a flight through a vein. Each is a loop of 12 seconds without a seam.
//   node video/film/tools/grounds.mjs [vein plasma abyss] [still]     writes public/grounds/NAME/0001.jpg …
import { createServer } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "../../../tests/node_modules/@playwright/test/index.mjs";
const OUT = join(import.meta.dirname, "../public/grounds"), FRAMES = 720, still = process.argv.includes("still");
const NOISE = `#version 300 es
precision highp float; uniform vec2 R; uniform float T; out vec4 O;
const float P=6.2831853;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+31.7),h1(p+71.3));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(7.1,3.3,1.7);a*=.5;}return s;}
`;
/** Thick liquid with a wet shine. The loop: the noise is read along a circle. */
const liquid = (deep, base, light, shine) => `${NOISE}
float f2(vec3 p){return .6*n3(p)+.28*n3(p*1.9+vec3(5.2,1.3,2.8))+.12*n3(p*3.7+vec3(1.7,9.2,4.1));}
float H(vec2 p){vec3 c=vec3(cos(T*P),sin(T*P),0.)*.5;vec2 q=vec2(f2(vec3(p*.9,0.)+c),f2(vec3(p*.9+4.3,1.)+c.yxz));vec2 r=vec2(f2(vec3(p*.8+1.9*q,2.)+c.yxz*.7),f2(vec3(p*.8+1.9*q+8.1,3.)-c*.7));return f2(vec3(p*.7+2.1*r,4.)+c*.4);}
void main(){vec2 u=gl_FragCoord.xy/R.y,p=u*1.5;float e=.004,h=H(p),x=H(p+vec2(e,0)),y=H(p+vec2(0,e));
vec3 n=normalize(vec3((h-x)/e*.62,(h-y)/e*.62,1.)),l=normalize(vec3(-.45,.7,.55)),v=vec3(0,0,1);
float d=max(dot(n,l),0.),s=pow(max(dot(reflect(-l,n),v),0.),60.),s2=pow(max(dot(reflect(-normalize(vec3(.8,-.35,.5)),n),v),0.),9.),rim=pow(1.-n.z,1.6);
vec3 c=mix(${deep},${base},smoothstep(.16,.62,h)*(.45+1.1*d));c+=${light}*rim*.42*d+${light}*s2*.16;c+=${shine}*s*.34;
vec2 w=gl_FragCoord.xy/R-.5;c*=1.-dot(w,w)*1.1;c+=(h1(vec3(gl_FragCoord.xy,1.))-.5)/255.;O=vec4(pow(max(c,0.),vec3(.86)),1);}`;
/** A flight between red blood cells. They repeat every ${"`L`"} units, and the camera flies over whole repeats only. */
const vein = `${NOISE}
const float L=2.9;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float cell(vec3 p){float r=length(p.xz);vec2 t=vec2(r-.56,p.y);float ring=length(t*vec2(1.,1.06))-.235;float disc=max(abs(p.y)-.085,r-.56);float k=.16,h=clamp(.5+.5*(ring-disc)/k,0.,1.);return mix(ring,disc,h)-k*h*(1.-h);}
vec2 map(vec3 p){vec2 tw=vec2(0);vec3 id=floor(p/L),q=p-(id+.5)*L;id.z=mod(id.z,4.);vec3 r=h3(id+11.);float away=length((id.xy+.5)*L+(r.xy-.5)*1.1);float d=9.;
if(away>1.9&&away<7.4&&r.z>.16){vec3 o=q-(r-.5)*.62;float a=P*(r.x+T*(r.y>.5?1.:-1.)),b=P*r.z+.7*sin(P*(T+r.y));o.xz=o.xz*rot(b);o.xy=o.xy*rot(a);float sc=.8+.3*r.y;d=cell(o/sc)*sc;}else d=.75;
float wall=7.1-length(p.xy)+.55*sin(p.z*P/(L*2.)+atan(p.y,p.x)*3.)+.3*sin(atan(p.y,p.x)*7.+p.z*P/L);return d<wall?vec2(d,1):vec2(wall,2);}
vec3 nor(vec3 p){vec2 e=vec2(.004,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec3 ray(vec2 u,vec2 lens){vec3 ro=vec3(.35*sin(T*P),.25*cos(T*P),T*L*4.),f=normalize(vec3(.06*cos(T*P),.05*sin(T*P),1)),rt=normalize(cross(vec3(0,1,0),f)),up=cross(f,rt);
vec3 rd=normalize(f*1.25+u.x*rt+u.y*up),fp=ro+rd*7.5;ro+=(rt*lens.x+up*lens.y)*.085;rd=normalize(fp-ro);
float t=.3,m=0.,glow=0.;for(int i=0;i<110;i++){vec2 h=map(ro+rd*t);glow+=exp(-max(h.x,0.)*5.)*.008;if(h.x<.003*t){m=h.y;break;}t+=h.x*.62;if(t>34.)break;}
vec3 far=mix(vec3(.16,.006,.012),vec3(1.,.2,.11),exp(-dot(u,u)*3.2)*.72),c=far;
if(m>0.){vec3 p=ro+rd*t,n=nor(p),l=normalize(vec3(-.4,.75,-.55));float d=max(dot(n,l),0.),fr=pow(1.-max(dot(n,-rd),0.),2.6),s=pow(max(dot(reflect(-l,n),-rd),0.),38.),back=max(dot(n,vec3(0,0,1)),0.);
if(m<1.5){c=vec3(.42,.012,.02)*(.28+.95*d)+vec3(1.,.2,.13)*fr*.62+vec3(.5,.04,.03)*back*.5+vec3(1.,.78,.7)*s*.42;}
else{float g=fbm(p*1.3*vec3(1,1,0)+vec3(0,0,sin(p.z*P/L)));c=vec3(.3,.012,.022)*(.3+.6*d)*(.6+g)+vec3(.6,.05,.05)*fr*.22;}
c=mix(c,far,1.-exp(-t*t*.0042));}
return c+vec3(1.,.16,.09)*glow*.03;}
void main(){vec3 c=vec3(0);vec2 u0=(gl_FragCoord.xy-.5*R)/R.y;for(int i=0;i<6;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/6.);vec2 j=vec2(cos(a),sin(a))*r;c+=ray(u0+j*.55/R.y,j);}c/=6.;
vec2 w=gl_FragCoord.xy/R-.5;c*=1.-dot(w,w)*1.25;c=c/(c*.35+.82);c+=(h1(vec3(gl_FragCoord.xy,2.))-.5)/255.;O=vec4(pow(max(c,0.),vec3(.88)),1);}`;
const KIND = { vein, plasma: liquid("vec3(.018,.002,.004)", "vec3(.34,.012,.022)", "vec3(.62,.05,.05)", "vec3(1.,.55,.48)"), abyss: liquid("vec3(.002,.006,.016)", "vec3(.012,.085,.19)", "vec3(.05,.3,.58)", "vec3(.55,.84,1.)") };
const asked = Object.keys(KIND).filter((k) => process.argv.includes(k)), names = asked.length ? asked : Object.keys(KIND);
const server = createServer((q, a) => { if (q.method !== "POST") return a.setHeader("content-type", "text/html").end("<body>"); const parts = []; q.on("data", (d) => parts.push(d)).on("end", () => { writeFileSync(join(OUT, q.url), Buffer.concat(parts)); a.end(); }); });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
await Promise.all(names.map(async (name) => {
  mkdirSync(join(OUT, name), { recursive: true });
  const page = await browser.newPage(), began = Date.now();
  page.on("pageerror", (e) => console.log(name, e.message.slice(0, 600)));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.evaluate(async ([name, code, all, still]) => {
    const c = new OffscreenCanvas(1920, 1080), g = c.getContext("webgl2", { preserveDrawingBuffer: true }), pr = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}"], [g.FRAGMENT_SHADER, code]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(pr, o); }
    g.linkProgram(pr); g.useProgram(pr); g.viewport(0, 0, 1920, 1080); g.uniform2f(g.getUniformLocation(pr, "R"), 1920, 1080);
    const T = g.getUniformLocation(pr, "T");
    for (const f of still ? [1, 240, 480] : Array.from({ length: all }, (_, k) => k + 1)) { g.uniform1f(T, (f - 1) / all); g.drawArrays(g.TRIANGLES, 0, 3); await fetch(`/${name}/${String(f).padStart(4, "0")}.jpg`, { method: "POST", body: await c.convertToBlob({ type: "image/jpeg", quality: 0.88 }) }); }
  }, [name, KIND[name], FRAMES, still]);
  console.log(`${name}: ${Math.round((Date.now() - began) / 1000)} s`);
}));
await browser.close(); server.close();
