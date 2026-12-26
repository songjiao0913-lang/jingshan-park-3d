import{a as e,c as t,i as n,l as r,n as i,o as a,r as o,s,t as c,u as l}from"./index-CoN29xoe.js";import{$t as u,A as d,Cn as f,D as p,E as m,H as h,I as g,J as _,Kt as v,M as y,N as b,T as x,U as S,W as C,Y as w,Zt as T,_ as E,a as D,b as O,bn as k,en as A,et as j,g as M,h as N,i as P,in as F,it as I,j as L,l as R,ln as z,mn as ee,nn as B,nt as te,on as V,q as ne,r as H,rt as re,s as ie,tn as ae,tt as oe,ut as se,vn as ce,x as le,yn as U,z as ue}from"./three-core-BQve_5jk.js";import{n as de,t as fe}from"./three-renderer-Cgmc_UPn.js";var W=new Map;function pe(e){return e.isColor?e:(W.has(e)||W.set(e,new R(e)),W.get(e))}var G=(e,t)=>pe(e).clone().multiplyScalar(t),K=class{constructor(){this.pos=[],this.cols=[],this.uv=[],this.idx=[],this.coatings=[],this.x=0,this.z=0,this.y=0,this.a=0,this.s=0,this.c=1}get count(){return this.pos.length/3}coat(e,t,n=1,r=0){this.coatings.push([e,this.count,Math.round(t*255),Math.round(n*255),r])}place(e,t,n,r,i){let a=[this.x,this.y,this.z,this.a,this.s,this.c];this.x+=e*this.c+n*this.s,this.z+=n*this.c-e*this.s,this.y+=t,this.a+=r,this.s=Math.sin(this.a),this.c=Math.cos(this.a),i(),[this.x,this.y,this.z,this.a,this.s,this.c]=a}vertex(e,t,n,r,i=1,a=0,o=0){this.pos.push(this.x+e*this.c+n*this.s,this.y+t,this.z+n*this.c-e*this.s);let s=pe(r);this.cols.push(s.r*i,s.g*i,s.b*i),this.uv.push(a,o)}sheet(e,t,n,r,i=1,a=1,o=1,s=!1,c){let l=this.pos.length/3;for(let u=0;u<=t;u++)for(let d=0;d<=e;d++){let f=d/e,p=u/t,[m,h,g]=r(f,p),[_,v]=c?c(f,p):[f*a,p*o];if(this.vertex(m,h,g,typeof n==`function`?n(f,p):n,typeof i==`function`?i(f,p):i,_,v),!d||!u)continue;let y=l+u*(e+1)+d,b=y-e-2;s?this.idx.push(b,y,b+1,b,y-1,y):this.idx.push(b,b+1,y,b,y,y-1)}}quad(e,t,n,r,i,a=1,o=1,s=1){let c=this.pos.length/3;this.vertex(...e,i,s,0,0),this.vertex(...t,i,s,a,0),this.vertex(...n,i,s,a,o),this.vertex(...r,i,s,0,o),this.idx.push(c,c+1,c+2,c,c+2,c+3)}box(e,t,n,r,i,a,o,s=!0){let c=e-r/2,l=e+r/2,u=t+i/2,d=t-i/2,f=n-a/2,p=n+a/2;this.quad([c,d,p],[l,d,p],[l,u,p],[c,u,p],o,r,i),this.quad([l,d,f],[c,d,f],[c,u,f],[l,u,f],o,r,i),this.quad([c,d,f],[c,d,p],[c,u,p],[c,u,f],o,a,i),this.quad([l,d,p],[l,d,f],[l,u,f],[l,u,p],o,a,i),this.quad([c,u,p],[l,u,p],[l,u,f],[c,u,f],o,r,a),s&&this.quad([c,d,f],[l,d,f],[l,d,p],[c,d,p],o,r,a,.6)}turn(e,t,n,r=12,i=0){let o=this.pos.length/3;for(let s=0;s<n.length;s++){let[c,l,u,d=1]=n[s];for(let n=0;n<r;n++){let f=i+a*n/r;if(this.vertex(e+Math.sin(f)*l,c,t+Math.cos(f)*l,u,d,n/r,c),s){let e=o+n,t=o+(n+1)%r;this.idx.push(e-r,t-r,t,e-r,t,e)}}o+=r}}post(e,t,n,r,i,a,o=10,s=r){this.turn(e,n,[[t,r,a,.72],[t+i,s,a],[t+i,0,a]],o)}beam(e,t,n,r,i=6,o=n){let s=t[0]-e[0],c=t[1]-e[1],l=t[2]-e[2],u=Math.hypot(s,c,l);if(u<1e-4)return;let d=Math.hypot(s,l),f=d>1e-5?l/d:1,p=d>1e-5?-s/d:0,m=c*p/u,h=(l*f-s*p)/u,g=-c*f/u,_=this.pos.length/3;for(let s=0;s<i;s++){let c=s*a/i+Math.PI/4,l=Math.cos(c),u=Math.sin(c),d=f*l+m*u,v=h*u,y=p*l+g*u;this.vertex(e[0]+n*d,e[1]+n*v,e[2]+n*y,r),this.vertex(t[0]+o*d,t[1]+o*v,t[2]+o*y,r);let b=_+2*s,x=_+2*((s+1)%i);this.idx.push(b,x,x+1,b,x+1,b+1)}}pipe(e,t,n,r=6){for(let i=1;i<e.length;i++)this.beam(e[i-1],e[i],t,n,r)}finish(e,t,n=!0,r=!0){if(!this.pos.length)return;let i=new D;if(i.setAttribute(`position`,new x(this.pos,3)),i.setAttribute(`color`,new x(this.cols,3)),i.setAttribute(`uv`,new x(this.uv,2)),t.userData.surface){let e=new Uint8Array(3*this.count);for(let t=0;t<e.length;t+=3)e[t]=211,e[t+1]=238;for(let[t,n,r,i,a]of this.coatings)for(let o=t*3;o<n*3;o+=3)e[o]=r,e[o+1]=i,e[o+2]=a;i.setAttribute(`surface`,new P(e,3,!0))}i.setIndex(this.idx),i.computeVertexNormals(),i.computeBoundingSphere();let a=new S(i,t);return a.castShadow=n,a.receiveShadow=r,e.add(a),this.pos=[],this.cols=[],this.uv=[],this.idx=[],this.coatings=[],a}};function me(e,t,n,r,i,a,o,s,c,l=1){let{body:u,cap:d,end:f,border:p}=t,m=2*Math.ceil(r/(2*c)),h=r/m,g=h*(l>1?.405:.466)*.5,[,,_]=n(.5,0),[,,v]=n(.5,1),y=(_-v)*l/(h*.746),b=r*.5,x=e=>b+e*(i-b);if(e.sheet(a,o,u,n,(e,t)=>.981+.124*Math.cos(4.7*t),1,1,!1,(e,t)=>[(m*.5+(2*e-1)*x(t)/h)*l*.25,t*y*.25]),!s)return;let S=d,C=f,w=(e,t)=>n(.5+.5*e/Math.max(1e-6,x(t)),t),T=e=>Math.min(.998,(b-Math.abs(e))/Math.max(1e-6,b-i)),E=_-v;for(let t=0;t<m;t++){let n=(t+.5)*h-b,i=T(n),a=Math.max(2,Math.ceil(o*i)),s=-.97*g/E,c=(i-s)*E/(h*.706);e.sheet(l>1?4:7,a,S,(e,t)=>{let r=(e-.5)*Math.PI,a=g*Math.sin(r),o=s+(Math.min(i,T(n+a))-s)*t,[c,l,u]=w(n+a,o);return[c,l+g*(.053+1.163*Math.cos(r)),u]},e=>(.857+.321*Math.sin(Math.PI*e))*(.919+.119*Math.sin(17.484*t+r)),1,c,!1,(e,n)=>[t+e,n*c]);let[u,d,f]=w(n,s);if(e.sheet(l>1?8:14,2,C,(e,t)=>{let n=e*Math.PI*2,r=g*(t===0?1.061:t===.5?1.146:0);return[u+r*Math.cos(n),d+.097*g+r*Math.sin(n),f+g*(t===0?-.457:.261+.043*t)]},(e,t)=>t===.5?1.397:1.135,1,1,!1,(e,t)=>{let n=t===1?0:.5;return[.5+n*Math.cos(Math.PI*2*e),.5+n*Math.sin(Math.PI*2*e)]},!0),t===m-1)continue;let _=n+h*.5;e.sheet(4,1,p,(e,t)=>{let n=1-Math.abs(2*e-1),[r,i,a]=w(_+(e-.5)*h*.68,s*.667);return[r,i+g*(.147-t*(.491+1.057*n)),a+g*(.36*n+.169*t)]},(e,t)=>1.262-.366*t,1,1,!0,(e,n)=>[t+e,n])}}var he={beam:[0,0,1024,192],clouds:[0,192,1024,144],bracket:[0,336,512,176],crest:[512,336,256,176],panel:[768,336,256,176],door:[0,512,128,512],window:[128,512,128,512],stele:[256,512,272,512],tablet:[528,512,176,512],relief:[704,512,320,320],pedestal:[704,832,320,192]},ge;function _e(){let e=document.createElement(`canvas`);e.width=e.height=1024;let t=e.getContext(`2d`),n=r(1683),i=`#f0c16e`,o=`#ffedb4`,s=`#173c78`,c=`#25579b`,l=`#25736a`,u=`#0a2344`,d=`#99d2be`,f=`#792f25`;t.lineJoin=`round`,t.lineCap=`round`;function p(e,n,r,i=2,a=!0){t.beginPath(),e.forEach(([e,n],r)=>r?t.lineTo(e,n):t.moveTo(e,n)),a&&t.closePath(),n&&(t.fillStyle=n,t.fill()),r&&(t.lineWidth=i,t.strokeStyle=r,t.stroke())}function m(e,n,r,i,a,o,s=2){a&&(t.fillStyle=a,t.fillRect(e,n,r,i)),o&&(t.lineWidth=s,t.strokeStyle=o,t.strokeRect(e,n,r,i))}function h(e,n,r,i,o,s,c=2){t.beginPath(),t.ellipse(e,n,r,i,0,0,a),o&&(t.fillStyle=o,t.fill()),s&&(t.lineWidth=c,t.strokeStyle=s,t.stroke())}function g(e,n,r,i){t.save(),t.translate(e,n),t.rotate(r),i(),t.restore()}function _(e,n,r){let[i,a,o,s]=he[e];t.save(),t.translate(i,a),t.beginPath(),t.rect(0,0,o,s),t.clip(),m(0,0,o,s,n),r(o,s),t.restore()}function v(e,t,n,r=8,o=l,s=d,c=i){g(e,t,0,()=>{for(let e=0;e<r;e++)g(0,0,e*a/r,()=>{h(0,-n*.55,n*.2,n*.38,o,s,Math.max(1,n*.04)),h(0,-n*.61,n*.058,n*.18,s)});h(0,0,n*.29,n*.29,c,s,1.5),h(-n*.04,-n*.04,n*.13,n*.13,s)})}function y(e,t,n,r,i,a,o){let s=n/i;for(let n=0;n<i;n++)g(e+(n+.5)*s,t,n%2?Math.PI:0,()=>{let e=Array.from({length:41},(e,t)=>{let n=t/40,i=n*Math.PI*2.38;return[Math.cos(i)*(1-n)*.49*s,Math.sin(i)*(1-n)*r*.54]});p(e,null,o,r*.135,!1),p(e,null,a,r*.07,!1),p([[-s*.42,-.17*r],[-s*.1,-.39*r],[s*.27,-.32*r]],null,o,r*.042,!1)})}function b(e,t,n,r,i,a,o,s){p([[e+i,t],[e+n-i,t],[e+n,t+r/2],[e+n-i,t+r],[e+i,t+r],[e,t+r/2]],a,o,s)}_(`beam`,u,(e,t)=>{for(let n of[4,13,23])m(n,n,e-2*n,t-2*n,null,n===13?l:i,n===13?13:3);for(let e of[0,809])b(e+3,25,210,142,58,s,d,6),b(e+17,32,182,128,57,l,i,4),v(e+108,96,58,12,c,o);b(162,22,700,148,62,c,o,6),b(179,32,666,128,55,l,d,5),b(196,41,632,110,50,u,i,4);for(let e of[261,763])v(e,96,45,10,c,d);b(305,51,414,90,36,s,o,4),b(315,58,394,76,30,c,i,2),y(347,96,330,51,6,o,i);for(let t of[22,e-22])for(let e of[40,152])v(t,e,13,6)}),_(`clouds`,u,(e,t)=>{m(0,7,e,t-14,s,d,3);for(let e=0;e<8;e++){let t=64+e*128;b(t-64,18,128,108,34,l,o,4),b(t-54,25,108,94,34,c,d,4),v(t,72,44,8,e%2?s:l,i)}}),_(`bracket`,s,(e,t)=>{m(6,6,e-12,t-12,l,i,5),b(14,17,e-28,t-34,40,c,d,7),b(28,28,e-56,t-56,38,u,i,5);for(let e of[108,404])v(e,88,51,9,l,d);y(162,88,188,77,3,i,o)}),_(`crest`,l,(e,t)=>{b(4,5,e-8,t-10,49,s,o,6),b(15,13,e-30,t-26,46,c,i,5),v(128,88,74,12,l,d,f)}),_(`panel`,f,(e,t)=>{m(5,5,e-10,t-10,`#59251e`,i,4),b(14,13,e-28,t-26,42,f,i,5),v(128,88,62,8,f,i)});for(let e of[`window`,`door`])_(e,`#6d2a21`,(t,n)=>{m(1,2,t-2,n-4,null,`#ca8752`,3);let r=e===`door`?60:9;m(10,r,t-20,n-r*2,`#251c1b`,i,3);for(let e=r+5;e<n-r-12;e+=32)for(let t of[31,64,97]){let n=[[t,e],[t+16,e+16],[t,e+32],[t-16,e+16]];p(n,`#5d4130`,`#a74b37`,5),p(n,null,`#dda764`,1.5),h(t,e+15,5,9,`#e5d2ac`),h(t,e,3,3,i)}if(e===`door`)for(let e of[6,n-53])m(7,e,t-14,47,`#5a211d`,`#cb8c52`),b(20,e+6,88,36,13,f,i,2),y(34,e+24,60,25,2,i,o)});function x(e,t,r){for(let i=0;i<r;i++){let r=1+n()**4*21;m(n()*e,n()*t,r,r*(1+n()*2),n()<.61?`#28251e14`:`#ffefda1b`)}}_(`stele`,`#68645d`,(e,t)=>{m(9,8,e-18,t-16,null,`#a09a87`,9);for(let r=22;r<e-19;r+=11)for(let e=23;e<t-18;e+=13)if(!(n()<.09))for(let t=0;t<7;t++)m(r+n()*8,e+n()*8,n()*4+1,1.5,`#d4cbb597`);x(e,t,2300)}),_(`tablet`,`#bbb4a6`,(e,n)=>{x(e,n,1800),t.font=`bold 66px STKaiti, KaiTi, "Songti SC", serif`,t.textAlign=`center`,t.textBaseline=`middle`,Array.from(`明思宗殉國處`).forEach((n,r)=>{t.fillStyle=`#efe6cf`,t.fillText(n,e/2+2,70+r*75+3),t.fillStyle=`#5c594e`,t.fillText(n,e/2,70+r*75)})});for(let e of[`relief`,`pedestal`])_(e,`#9a978e`,(t,n)=>{for(let e of[8,19])m(e,e,t-2*e,n-2*e,null,e===8?`#6c6557`:`#d8cbb4`,5);e===`relief`&&v(t/2,n/2,91,10,`#a59a86`,`#d9d1bd`,`#71695a`);for(let e of[59,n-59])y(29,e,t-58,81,4,`#e1d5bf`,`#716a5f`);for(let e of[56,t-56])v(e,n/2,42,8,`#71695a`,`#e1d5bf`,`#b9ab94`);x(t,n,1200)});let S=new ie(e);return S.colorSpace=T,S.anisotropy=4,new w({map:S,roughness:.61,metalness:0})}function q(e,t,n,r,i,a,o){let s=e.art??=new K;for(let t of[`x`,`y`,`z`,`s`,`c`])s[t]=e[t];let[c,l,u,d]=he[t],f=s.count;for(let[e,t]of[[0,0],[1,0],[1,1],[0,1]]){let f=(c+3+e*(u-6))/1024,p=1-(l+3+(1-t)*(d-6))/1024;s.vertex(n+(e-.5)*a,r+(t-.5)*o,i,16777215,1,f,p)}s.idx.push(f,f+1,f+2,f,f+2,f+3)}function ve(e,t){if(!e.art?.count)return;ge??=_e();let n=e.art.finish(t,ge,!1,!0);n.name=`梁枋彩画与棂花`}var ye=10173740,be=8730412,xe=6827299,Se=4334879,Ce=3167352,we=3503987,Te=2646161,J=16039251,Y=13357256,X={body:11430949,cap:15116355,end:15185998,border:3242339},Ee={body:2052935,cap:3966836,end:15842130,border:14258982},De={body:1271678,cap:2531258,end:10980694,border:6439009},Oe={body:5002069,cap:7632503,end:6844529,border:3620417},ke=(e,t)=>Array.from({length:e+1},(n,r)=>t(r/e)),Ae=new Map;function je(e,t,n,r,i,a,o,s,c=!1){if(!Ae.has(t)){let e=document.createElement(`canvas`);e.width=c?256:768,e.height=c?768:256;let n=e.getContext(`2d`),r=t===`故宫博物院`;n.fillStyle=r?`#e7dec8`:`#10254b`,n.fillRect(0,0,e.width,e.height);for(let t of[6,16,27])n.strokeStyle=t===16?`#a6512d`:`#ecb95b`,n.lineWidth=t===6?11:4,n.strokeRect(t,t,e.width-t*2,e.height-t*2);n.textAlign=`center`,n.textBaseline=`middle`,n.fillStyle=r?`#231d17`:`#ffe399`,n.font=`bold `+Math.min(154,Math.floor(612/t.length))+`px STKaiti, KaiTi, "Songti SC", serif`;for(let e=0;e<t.length;e++){let r=(e+.5)/t.length;n.fillText(t[e],c?128:70+r*628,c?55+r*660:138)}let i=new ie(e);i.colorSpace=T,i.anisotropy=4,Ae.set(t,new C({map:i}))}let l=new S(new I(o,s),Ae.get(t));l.position.set(n,r,i),l.rotation.y=a,e.add(l)}function Z(e,n,r,i,o,s=X,c=1,l=4,u=0,d=!1){let f=l===0,p=f?40:l,m=r*.5,h=l===4?(n-r)*.47:0,g=(f?0:l===8?.065:.053)*r,_=c===2?.122:c?.14:.24;for(let v=0;v<p;v++)e.place(0,0,0,v*a/p,()=>{let a=v%2==1&&l===4,y=l===4?a?r:n:r*Math.tan(Math.PI/p),b=a?n*.5:m,x=a?0:h,S=a?h:0,C=f?1:c===2?20:c?8:2,w=c===2?9:c?5:2,T=(e,n)=>{let r=u?n*(1-u+.069):n,s=2*e-1,c=g*Math.abs(s)**(f?1:4.2)*(1-r)**3,l=d?Math.min(1,r/.78):r,p=s*t(y/2,x,a?r:l),m=t(b,S,a?l:r);return[p,i+c+o*(.42*r+.58*r*r),m]},E=s.border,D=e.count;if(c===2&&!f){let t=T(1,1)[0];me(e,s,T,y,t,C,w,!0,.235)}else if(e.sheet(C,w,s.body,T,(e,t)=>1.12-.23*t,1,1,!1,c<=0?(e,t)=>[T(e,t)[0],t*Math.hypot(o,m)*(u?1-u+.069:1)]:void 0),c<=0&&e.coat(D,.334,1,1),c>0){let n=Math.max(2,Math.round(y/(c===2?.225:.34)));for(let r=0;r<n;r++){let i=(r+.5)/n,a=f?1:Math.min(1,(1-Math.abs(2*i-1))/(1-x*2/y)/(1-u)),o=ke(c===2?5:3,e=>{let n=a*e*(1-u),r=t(y*.5,x,n),o=f?i:.5+(i-.5)*y*.5/Math.max(.001,r);return T(o,a*e)});e.pipe(o,c===2?.054:.065,s.cap,4)}}let O=(e,t,n=0)=>{let r=T(e,t);return r[1]+=n,r},k=e.count;e.sheet(C,1,E,(e,t)=>O(e,0,-_*(1-t))),e.coat(c<=0?k:D,s===Oe?.56:.307);let A=e.count;if(e.sheet(C,2,Se,(e,n)=>{let[r,a,o]=T(e,0);return[r*(1-.36*n),t(a-_,i-.38,n),o*(1-.36*n)]},(e,t)=>1-.6*t,1,1,!0),e.coat(A,.76,.44),c){let t=e.count,n=ke(C,e=>O(e,0,-_-.025));if(e.pipe(n,.045,s===Oe?Oe.cap:J,5),e.pipe(ke(C,e=>O(e,.053,.046)),.078,E,5),!f){let t=ke(w+2,e=>O(0,e,.12));e.pipe(t,.128,s.cap,7),e.pipe(ke(w+1,e=>O(0,e,.253)),.057,s.end,5);let[n,r,i]=T(0,0);if(e.beam([n,r+.04,i],[n-.22,r+.52,i+.22],.17,s.cap,6,.055),c===2){for(let t=0;t<5;t++){let[n,r,i]=T(0,(t+1)*.047);e.turn(n,i,[[r+.18,.103,s.body],[r+.36,.102,s.cap],[r+.43,.058,s.cap],[r+.48,.1,s.end],[r+.57,.019,s.cap]],6)}e.post(n,r-.51,i,.018,.55,J,5),e.turn(n,i,[[r-.59,.012,Se],[r-.52,.14,J],[r-.39,.07,s.body],[r-.35,.01,J]],9)}}if(e.coat(t,.285),c===2){let t=e.count,n=Math.max(2,Math.round(y/.24));for(let t=0;t<n;t++){let[r,a,o]=O((t+.5)/n,0,-.195);e.beam([r*.72,i-.43,o*.72],[r,a,o+.018],.067,t%2?3368032:8667193,6),e.beam([r,a,o],[r,a,o+.043],.056,15262391,7),e.beam([r,a,o+.044],[r,a,o+.048],.028,Ce,6)}e.coat(t,.59,.72)}}});if(u)return;let v=e.count;if(h>.2){if(e.box(0,i+o+.1,0,h*2+.32,.31,.35,s.cap),c)for(let t of[-1,1]){let n=t*h;e.beam([n,i+o,0],[n+.26*t,i+o+.78,0],.3,s.cap,7,.052),e.beam([n+.13*t,i+o+.34,0],[n-.31*t,i+o+.23,0],.16,s.end)}}else c&&e.turn(0,0,[[i+o-.2,.46,s.body],[i+o+.08,.53,s.cap],[i+o+.17,.37,J],[i+o+.32,.26,s.body],[i+o+.48,.38,J],[i+o+.84,.31,J],[i+o+1,.11,s.cap],[i+o+1.18,.016,J]],16);e.coat(v,.32)}function Me(e,t,n,r,i,a,o){let s=e.count;e.box(t,n,r,i,.56,.42,Ce);for(let[a,o]of[[.295,we],[.205,J],[-.205,5678473],[-.297,J]])e.box(t,n+a,r,i+.04,.047,.465,o);for(let s=0;s<a;s++){let c=t-i/2+(s+.5)*i/a;if(o){let t=i/a;e.box(c,n,r+.224,t*.992,.46,.056,Te),q(e,`beam`,c,n,r+.254,t*.99,.461),e.box(c,n+.375,r+.021,t,.155,.55,Te),q(e,`clouds`,c,n+.375,r+.302,t,.15);for(let i of[-1,1]){let a=c+i*(t*.5-.31);e.box(a,n-.412,r,.61,.243,.396,Ce),q(e,`bracket`,a,n-.411,r+.202,.594,.235)}}else e.box(c,n,r+.22,i/a*.68,.29,.052,Te),e.box(c,n,r+.25,i/a*.41,.176,.03,we)}for(let s=0;s<=a*2;s++){let c=t-i/2+s*i/(a*2);if(e.box(c,n+.43,r+.1,.31,.24,.55,Te),e.box(c,n+.61,r+.17,.69,.15,.42,we),e.box(c,n+.75,r+.24,.23,.14,.93,Ce),o&&(q(e,`crest`,c,n+.43,r+.381,.308,.228),q(e,`bracket`,c,n+.61,r+.387,.65,.146),q(e,`crest`,c,n+.75,r+.711,.23,.139)),o)for(let t of[-1,1])e.box(c+.25*t,n+.705,r+.25,.12,.18,.5,Te),e.box(c+.285*t,n+.49,r+.365,.09,.125,.12,J),e.box(c+.21*t,n+.835,r+.45,.53,.075,.26,5540988)}e.coat(s,.54,.7)}function Ne(e,t,n,r,i,a=.23,o=!0){let s=e.count;if(e.turn(t,r,[[n,.34,Y],[n+.16,.34,Y],[n+.235,.29,8550757],[n+.3,a*1.13,Y],[n+.39,a,ye],[n+i-.56,a*.87,ye],[n+i,a*.88,xe]],o?14:8),e.coat(s,.45,.79),o){let a=e.count;e.box(t,n+i-.15,r,.6,.46,.64,we),e.box(t,n+i-.35,r,.54,.054,.58,J),q(e,`crest`,t,n+i-.15,r+.326,.59,.44),e.coat(a,.5,.63)}}function Pe(e,t,n,r,i,a,o){let s=e.count;e.box(0,n+r*.5,i-.13,t,r,.24,xe);let c=t/a;for(let s=0;s<a;s++){let a=(s+.5)*c-t/2;e.box(a,n+r*.55,i,c*.87,r*.72,.1,3218457),e.box(a,n+r*.12,i,c*.84,r*.22,.17,be);for(let t of[-.44,0,.44])e.box(a+c*t,n+r/2,i+.09,.077,r,.12,be);for(let t of[.24,.79,.86,.98])e.box(a,n+r*t,i+.102,c,.065,.096,ye);if(o){let t=Math.max(2,2*Math.round(c/.98));for(let o=0;o<t;o++){let s=c*.835/t,l=a+s*(o-(t-1)/2);e.box(l,n+r*.517,i+.075,s*.982,r*.546,.046,be),q(e,`door`,l,n+r*.517,i+.102,s*.968,r*.543),q(e,`panel`,l,n+r*.148,i+.091,s*.84,r*.083),q(e,`window`,l,n+r*.921,i+.09,s*.917,r*.102)}for(let t of[-1,1])e.box(a+t*.077,n+r*.222,i+.176,.069,.089,.045,J)}}e.coat(s,.537,.58)}function Fe(e,t,n,r,i){let o=t*Math.tan(Math.PI/r);for(let s=0;s<r;s++)e.place(0,0,0,s*a/r,()=>{if(!i&&s%(r/4)!=0)return;let a=i?s%2?2.1:2.9:1.3;if(i)for(let r of[-1,1]){let i=(o+a)*r/2,s=o-a;e.box(i,n+.18,t,s,.36,.43,Y);let c=e.count;for(let r=0;r<4;r++){let a=Math.ceil(s/.31);for(let o=0;o<a;o++)(r+o)%3!=0&&e.box(i-s/2+(o+.5)*s/a,n+.43+r*.141,t,s/a,.14,.26,(o+r)%2?2449750:13270049)}e.box(i,n+.982,t,s,.155,.36,16094243),e.coat(c,.325)}let c=i?6:3;for(let r=0;r<c;r++){let i=c-r;e.box(0,n-.15*r-.09,t+.16+r*.34,a*2,i*.15+.06,.37,Y)}})}function Ie(e,t,n,r,i=.92,a=Y){let[o,s]=t,[c,l]=n,u=Math.hypot(c-o,l-s),d=Math.ceil(u/1.65);u<.15||e.place((o+c)/2,r,(s+l)/2,-Math.atan2(l-s,c-o),()=>{e.box(0,.14,0,u,.21,.24,a),e.box(0,i*.8,0,u,.14,.165,a);for(let t=0;t<=d;t++){let n=(t/d-.5)*u;e.box(n,i*.53,0,.19,i*1.07,.19,a),e.turn(n,0,[[i,.14,a],[i+.1,.077,a],[i+.24,.123,a],[i+.32,.01,a]],7),t<d&&(e.box(n+u/d*.5,i*.49,0,u/d*.8,i*.36,.09,G(a,.83)),e.box(n+u/d*.5,i*.64,0,u/d*.87,.062,.14,a))}})}function Le(e,t,[n,r,i,o,s,c],l){let u=c===4,d=c===0,f=c||12,p=u?1.12:.72,m=u?6.38:d?3.77:4.18,h=u?4.09:2.65,g=l===2;if(e.place(r,o,i,0,()=>{let t=(u?7.15:m+.56)/Math.cos(Math.PI/f);e.turn(0,0,[[-.45,t,9536884],[p-.13,t,Y],[p-.09,t+.11,Y],[p,t+.11,Y],[p,0,13878701]],f,Math.PI/f),Fe(e,u?7.15:m+.56,p,f,u);let n=u?5.98:4.47,r=u?[[18.95,n,3.8,.635],[15.45,n+2.89,3.85,.609],[11.86,n+5.57,4.67,0]]:[[d?10.23:10.72,n,3.36,.61],[d?7.47:7.82,n+2.82,d?3.28:3.58,0]],i=u?X:d?De:Ee;for(let t=0;t<f;t++)e.place(0,0,0,t*a/f,()=>{let t=Math.tan(Math.PI/f),i=u?5:1,a=m*t;for(let t=0;t<i;t++)Ne(e,-a+2*a*t/i,p,m,n-p-.84,u?.258:.198,g);if(Pe(e,2*h*t,p,n-p-.6,h,u?5:1,g),u)for(let t=0;t<3;t++)Ne(e,(2*t/3-1)*h,p,h,n-p-.83,.218,g);for(let[n,[i,a]]of r.entries()){let r=n===0?m:i*.355,o=r*t*2;n>0&&e.box(0,a-1.52,r-.25,o,2.66,.6,4400417),Me(e,0,a-1.07,r,o,u?5-n:1,g),e.box(0,a-.34,r,o+.11,.18,.78,xe)}});e.turn(0,0,[[n-.42,m/Math.cos(Math.PI/f),Se],[n-.42,0,Se]],f,Math.PI/f);for(let[t,n,a,o]of r)Z(e,t,t,n,a,i,l,c,o)}),g){let e=o+(u?10.31:6.144),a=u?4.98:d?3.31:3.5,s={周赏亭:`周賞亭`,观妙亭:`觀妙亭`,万春亭:`萬春亭`,辑芳亭:`輯芳亭`,富览亭:`富覽亭`};for(let o of[0,2])je(t,s[n]??n,r+Math.sin(o*Math.PI/2)*a,e,i+Math.cos(o*Math.PI/2)*a,o*Math.PI/2,u?.83:.555,u?1.51:1.03,!0)}}function Re(e,t,n,r=3.6,i=.62,a=0,o=10565928){let[s,c]=t,[l,u]=n,d=Math.hypot(l-s,u-c);d<.05||e.place((s+l)/2,a,(c+u)/2,-Math.atan2(u-c,l-s),()=>{e.box(0,r/2,0,d+.07,r,i,o),e.box(0,.32,0,d+.09,.64,i+.16,7828072),e.box(0,r,0,d+.17,.15,i+.37,14722367),e.box(0,r+.158,0,d+.15,.21,i+.1,12481565),e.box(0,r+.31,0,d+.13,.122,i*.62,15772992)})}function Q(e,t,n,r,i,a,o,s,c,l,u=``,d=0,f=!1,p=!0){let m=f?0:u===`寿皇殿`?1.81:1.07,h=o*.32;if(e.place(n,i,r,d,()=>{if(!f){e.box(0,m*.5-.18,0,a+2.7,m+.38,o+2.6,10656393),e.box(0,m-.126,0,a+3.25,.25,o+3.18,Y);let t=Math.round(m/.15);for(let n=0;n<t;n++)e.box(0,m-(n+.5)*m/t,o*.5+1.77+n*.354,a*.66,.18,.36,Y);if(u===`寿皇殿`){for(let n of[-1,1]){for(let r=0;r<t;r++)e.box(n*(a*.5+1.78+r*.354),m-(r+.5)*m/t,0,.36,.18,5.8,Y);e.beam([n*1.82,.1,o*.5+5.98],[n*1.82,m+.13,o*.5+1.55],.149,Y,4)}e.quad([-1.7,.21,o*.5+5.93],[1.7,.21,o*.5+5.93],[1.7,m+.22,o*.5+1.53],[-1.7,m+.22,o*.5+1.53],15853255)}if(c>1||u===`寿皇殿`)for(let t of[-1,1]){let n=t*(a*.5+1.4);u===`寿皇殿`?(Ie(e,[n,-o/2-1],[n,-3],m),Ie(e,[n,3],[n,o/2+1.46],m)):Ie(e,[n,-o/2-1],[n,o/2+1.46],m),Ie(e,[t*a*.34,o/2+1.46],[t*(a*.5+1.4),o/2+1.46],m)}}for(let t=0;t<c;t++){let n=a-t*2.22,r=o-t*1.9,i=s+s*.76*t,d=t?s+.68:m;if(f&&e.box(0,i-.48,0,n+.5,.34,r+.32,Se),!f)e.box(0,(i+d)/2-.2,0,n-1.1,i-d-.4,r-2.15,be);else for(let t of[-1,1])e.box(t*n*.405,i*.46,0,n*.19,i*.92,r-1.7,ye);for(let a of[0,Math.PI])e.place(0,0,0,a,()=>{f||Pe(e,n-1.25,d,i-d-1.04,r/2-1.044,l*2,p);for(let t=0;t<=l;t++)Ne(e,n*(t/l-.5),d,r*.5,i-d-.75,.244,p);Me(e,0,i-1.15,r*.5,n,l,p),t&&Ie(e,[-n*.5,r*.5+.29],[n*.5,r*.5+.29],d,.76,ye)});for(let t of[-1,1])for(let a=1;a<3;a++)Ne(e,t*n/2,d,r*(a/3-.5),i-d-.92);if(u===`寿皇殿`){Z(e,n+4.2,r+4.2,i,6.15,X,1,4,.6),e.box(0,i+.95,0,n-5.25,3.05,r-5.25,xe);for(let t of[0,Math.PI])e.place(0,0,0,t,()=>Me(e,0,i+2.32,r/2-2.4,n-5,9,!0));Z(e,n-1.36,r-1.36,i+3.56,6.98,X,1)}else Z(e,n+3.66,r+3.66,i,h,X,p&&n<38?2:1,4,t<c-1?.59:0,t===c-1&&u===`绮望楼`)}}),u&&p){let e=o*.5-(c-1)*.95+.54;for(let a of[-1,1])je(t,u,n+Math.sin(d)*e*a,i+s*(1+(c-1)*.76)-1.15,r+Math.cos(d)*e*a,d+(a<0?Math.PI:0),3,.99)}}function ze(e,t,n,r){e.place(t,0,n,r,()=>{for(let t of[-7,-3,3,7]){Ne(e,t,0,0,8.02,.315),e.box(t,.6,0,.96,1.2,1.36,Y);for(let n of[-1,1])e.beam([t,0,n*1.52],[t,4.3,0],.11,be)}for(let t of[-5,0,5]){let n=t===0?8.35:6.97,r=t===0?6:4;Me(e,t,n-1.49,0,r,2,!0),e.box(t,n-.9,0,r,1.26,.53,we),e.box(t,n-2.2,0,r,.24,.4,Ce),e.place(t,0,0,0,()=>Z(e,r+1.47,2.84,n,1.1,X,1))}for(let t of[-7,-3,3,7])e.place(t,0,0,0,()=>Z(e,2.6,2.3,7.98,.6,X,1))})}function Be(e){let n=16.2,r=7.34,i=11617329;e.place(-3.2,0,-211.76,0,()=>{for(let t of[-1,1])for(let[a,o]of[[1.43,4.33],[6.87,n]]){let n=t*(a+o)/2;e.box(n,r/2,0,o-a,r,1.4,i),e.box(n,.38,0,o-a,.76,1.64,Y),e.box(n,.83,0,o-a,.14,1.77,Y)}for(let n of[-5.6,0,5.6]){let a=n?1.27:1.43,o=n?2.06:2.33,s=n?5.12:5.65,c=(e,t)=>[n+a*Math.cos(e*Math.PI),o+a*Math.sin(e*Math.PI),t];for(let a of[-1,1])e.sheet(24,1,i,(e,n)=>{let[i,o,s]=c(e,a*.7);return[i,t(o,r,n),s]}),e.pipe(ke(22,e=>c(e,.705*a)),.066,10894890),e.box(n,s-1.17,a*.81,3.82,.24,.24,we),e.place(n,0,.75*a,a<0?Math.PI:0,()=>{Me(e,0,s-.71,0,3.78,2,!0),Z(e,4.62,1.62,s,.69,X,1)});e.sheet(24,1,9124137,(e,t)=>c(e,t*1.4-.7))}for(let t of[-1,1]){e.box(t*.715,1.97,0,1.423,3.95,.28,10368038);for(let n=0;n<8;n++)for(let r=0;r<5;r++){let i=t*(.158+.274*r),a=.52+.37*n;a<2.33+Math.sqrt(1.43**2-i*i)&&e.beam([i,a,.14],[i,a,.21],.058,J,6,.042)}e.box(t*.716,.18,.148,1.39,.21,.07,11833945)}e.box(0,r,0,n*2,.21,1.82,6125400),Z(e,32.72,2.06,7.56,.69,X,1);for(let t of[-10.6,10.6])for(let n of[3.7,-3.7])e.box(t,.31,n,1.52,.62,1.49,11840925),e.box(t,.67,n,1.62,.18,1.57,Y),e.turn(t,n,[[.72,.57,Y],[.88,.56,Y],[.97,.39,Y],[1.19,.48,Y],[1.31,.23,Y],[1.41,0,Y]],12)})}function Ve(e){let t=r(1611);e.place(192.1,1.54,38.1,1.18,()=>{let n=11315612;for(let n=0;n<17;n++){let n=(t()-.5)*7,r=-.63-t()*1.24,i=t()**2*1.41+.35,o=.64+t()*1.02,s=Array.from({length:10},()=>o*(.74+t()*.41));e.sheet(10,5,9603707,(e,t)=>{let o=s[Math.round(e*10)%10]*[1.13,.88,1.1,.88,.96,0][Math.round(t*5)];return[n+o*Math.sin(a*e),i+t*.98-1.14+e*(1-e)*.46,r+.65*o*Math.cos(a*e)]},(e,t)=>.29+.67*t)}e.box(-1.18,-.14,.61,1.53,.71,.99,n),e.box(-1.18,.25,.61,1.64,.153,1.07,Y),e.box(-1.18,1.36,.61,1.03,2.1,.53,n),e.box(-1.18,2.84,.61,1.084,.91,.606,Y),e.box(-1.18,3.31,.61,.996,.09,.54,Y),q(e,`stele`,-1.18,1.36,.883,1.002,2.02),q(e,`relief`,-1.18,2.838,.921,1.036,.897),e.box(1.04,.36,.05,1.27,1.49,.97,7960427),e.box(1.04,1.12,.05,1.16,.13,.89,n),e.box(1.04,1.42,.05,.95,.52,.69,Y),q(e,`pedestal`,1.04,1.417,.399,.93,.48),e.box(1.04,2.48,.05,.77,1.71,.4,Y),e.box(1.04,3.356,.05,.724,.087,.39,Y),q(e,`tablet`,1.04,2.52,.256,.737,1.65);let r=4997425,i=[[-2.16,.02,-1.03],[-2.44,1.44,-1.26],[-2.27,2.57,-1.3],[-2.15,3.66,-1.33],[-2.44,4.48,-1.37],[-1.41,5.74,-1.53],[-.28,6.55,-1.6]];for(let t=0;t<i.length-1;t++)e.beam(i[t],i[t+1],.43-.041*t,r,11,.4-.041*t);e.beam(i[4],[-4.1,5.46,-1.1],.2,r,8,.07),e.beam(i[5],[1.85,6.77,-.25],.129,r,7,.056);for(let t=0;t<7;t++){let n=t*a/7;e.beam(i[0],[-2.12+Math.sin(n)*1.83,-.23,-1.17+Math.cos(n)*1.83],.23,r,7,.056)}})}function He(t,n,r){let i=[],a=new K,o=(e,n,i)=>{let o=new d;return o.name=`建筑 `+e+`, `+n,t.add(o),i(o),a.finish(o,r.built),ve(a,o),o};for(let t of e){let[,e,n]=t,r=o(e,n,e=>Le(a,e,t,2)),s=o(e,n,e=>Le(a,e,t,1));i.push({x:e,z:n,hi:r,lo:s})}let s=new Set([26390116,26390117,26390175,26390235,26390236,26390237,26390246,189309369,189309372,189309373,189309374,584628614,26390170,654418861,26390169,984073435]);return o(0,0,e=>{for(let{id:e,p:t}of n.data.walls)for(let n=1;n<t.length;n++){let[r,i]=t[n-1],[o,s]=t[n];e===29201967&&(Math.abs(r+4)<14&&Math.abs(o+4)<14&&i>155||i>-102.5&&i<-78&&s>-102.5&&s<-78)||e!==29201967&&(Math.abs(r)<18&&Math.abs(o)<18||Math.abs(r-151)<4&&Math.abs(o-151)<4)||e===654420571&&Math.abs(i+212)<1&&Math.abs(s+212)<1&&Math.min(Math.abs(r),Math.abs(o))<5||Re(a,[r,i],[o,s],e===29201967?4.13:3.35)}for(let{id:e,x:t,z:r,w:i,d:o}of n.data.buildings){if(s.has(e))continue;let c=Math.min(6.21,3.4+Math.min(i,o)*.179),l=n.ground(t,r),u=Math.max(i,o)*.925,d=Math.min(i,o)*.904,f=r<-170&&t>-76&&t<178?X:Oe;a.place(t,l,r,i<o?Math.PI/2:0,()=>{a.box(0,c/2-.17,0,u,c+.38,d,f===Oe?10589314:10696483),a.box(0,.29,0,u+.6,.6,d+.6,Y);for(let e=-u/2+1.34;e<u/2;e+=3)for(let t of[-1,1])a.box(e,c*.53,t*d*.5,1.42,c*.57,.14,Se);Z(a,u+1.38,d+1.38,c,d*.296,f,0)})}}),o(-4,160,e=>{Q(a,e,-4.14,160.55,0,23.25,7.88,7.1,1,5,`景山门`,0,!0);for(let[t,n,r]of[[`山左裏門`,204.08,-91.56],[`山右裏門`,-211.6,-88.29]]){Q(a,e,n,r,0,16.7,7.68,6.37,1,3,``,Math.PI/2,!0,!0);for(let i of[-1,1])a.place(n,0,r,Math.PI/2*i,()=>{a.box(0,4.93,4.43,1.04,1.76,.19,ye);for(let e of[-1,1])for(let t of[-1,1]){let n=[e*.33,4.93+t*.69,4.43],r=[e*.77,4.93+t*.98,4.43];a.beam(n,r,.123,ye,8),a.beam(r,[r[0],r[1],4.51],.099,J,8)}}),je(e,t,n+i*4.535,4.93,r,Math.PI/2*i,.81,1.49,!0)}}),o(-4,100,e=>{Q(a,e,-4.17,99.78,0,20.5,10.63,6.83,2,5,`绮望楼`);for(let e of[-1,1])Re(a,[e*10-4,99.8],[e*23-4,99.8],3.02)}),o(-1,-260,e=>{ze(a,-4,-167,0),ze(a,-26.3,-188,Math.PI/2),ze(a,16,-188,Math.PI/2),Be(a),Re(a,[-26.44,-212.06],[-19.39,-211.76],7.35,1.36),Re(a,[12.99,-211.76],[16.21,-211.52],7.35,1.36),Q(a,e,-1.8,-262,0,24.8,12.95,8.5,1,5,`寿皇门`,0,!0,!1),Q(a,e,-1.22,-332,0,52,21.1,10.62,1,9,`寿皇殿`);for(let t of[-1,1])Q(a,e,-1.22+t*36,-332,0,15.4,15,7.7,1,3,``,0,!1,!1)}),o(151,-210,e=>{Q(a,e,151.25,-156.26,0,5.2,3.46,4.8,1,1,``,0,!0,!0),a.place(151.25,0,-156.26,0,()=>{for(let e of[-1,1])a.box(e*2.15,.44,1.05,1.1,.88,.54,Y),a.box(e*1.53,1.7,1.04,.17,3.29,.31,be),a.box(e*1.415,1.59,.19,.126,3.1,1.55,9580067),a.box(e*1.339,1.46,-.33,.032,.153,.22,8870690),a.box(e*2.09,2.09,1.21,.81,2.43,.26,ye),q(a,`beam`,e*2.09,3.09,1.35,.82,.51);a.box(0,3.19,1.03,3.2,.28,.37,xe),a.box(0,3.13,1.24,3.09,.064,.11,J),a.box(0,.14,1.04,3.08,.28,.55,Y)}),Q(a,e,152.1,-178.75,0,19.6,8.62,6.2,1,3,``,0,!0,!1),Q(a,e,151,-209,0,23.42,12.76,7.35,1,5,`观德殿`),Q(a,e,152,-229,0,22.38,8.7,6.2,1,5,``,0,!1,!1)}),o(192,38,()=>Ve(a)),o(0,0,()=>{for(let e of[-1,1]){Ie(a,[-11.4,12.9*e],[11.4,12.9*e],42.82,1,Y);for(let t of[-1,1])Ie(a,[14*e,12*t],[14*e,3.3*t],42.82,.94)}}),e=>{for(let{x:t,z:n,hi:r,lo:a}of i)r.visible=Math.hypot(e.x-t,e.z-n,e.y-35)<75,a.visible=!r.visible}}var Ue=11815221,$=14077888,We={body:12284200,cap:15046193,end:16763751,border:13603379},Ge={body:4539462,cap:7105123,end:9539974,border:4276542},Ke={钦安殿:{bays:5,top:15.7,base:1.1,roof:`flat-hip`},坤宁门:{bays:3,top:10.4,base:.7,roof:`single-gable`},坤宁宫:{bays:9,top:21.8,base:1.7,roof:`double-hip`},交泰殿:{bays:3,top:20.1,base:1.7,roof:`pyramid`},乾清宫:{bays:9,top:25.1,base:2.3,roof:`double-hip`},乾清门:{bays:5,top:16,base:1.5,roof:`single-gable`},保和殿:{bays:9,top:29.5,base:7.1,roof:`double-gable`},中和殿:{bays:3,top:26.6,base:8.1,roof:`pyramid`},太和殿:{bays:11,top:35.05,base:8.13,roof:`double-hip`},太和门:{bays:9,top:23.2,base:2,roof:`double-gable`}};function qe(e,t,n,r){let{bays:i,top:a,base:o,roof:s}=Ke[t],c=t===`太和门`?54:n,l=t===`太和门`?26:t===`乾清门`?18:r,u=s.startsWith(`double`)||s===`flat-hip`,d=a-o,f=o+d*(u?.435:.535),p={...We,body:i<5?12022829:12089381},m=e.count;for(let t=0;t<(o>6?3:1);t++){let n=o>6?o/3:o;e.box(0,(t+.5)*n,0,c+4-2*t,n,l+4-2*t,12300191),e.box(0,(t+1)*n,0,c+4.4-2*t,.36,l+4.4-2*t,$)}e.box(0,(o+f)*.5,0,c*.87,f-o,l*.81,10369828);let h=c*.855/i;for(let t=0;t<=i;t++){let n=(t-i/2)*h;e.box(n,(o+f)*.5,-l*.455,.59,f-o,.59,11483430),t<i&&e.box(n+.5*h,o+(f-o)*.48,-l*.409,h*.79,(f-o)*.66,.25,4402469)}let g=(t,n,r)=>{e.box(0,t-.52,0,n,1.08,r,2439992),e.box(0,t-.97,0,n+.33,.31,r+.33,3429989),e.box(0,t-.16,0,n+.27,.13,r+.27,13933396)};if(g(f,c*.945,l*.908),e.coat(m,.64,.72),!u){let t=s===`pyramid`?Math.min(c,l)+1.1:0,n=s===`pyramid`?1.18:.255;Z(e,t||c+1.9,t||l+1.68,f,a-f-n,p,-1,4,0,s===`single-gable`);return}let _=o+d*.628;if(Z(e,c+2.91,l+2.1,f,d*.354,p,-1,4,.626),e.box(0,(_+f)*.5,0,c*.78,_-f,l*.72,7680032),g(_,c*.824,l*.745),s===`flat-hip`)Z(e,c*.91,l*.87,_,(a-_)/.598,p,-1,4,.362),e.box(0,a-.08,0,c*.91-.707*l*.87,.22,l*.87*.293,p.cap);else if(Z(e,c*.89+.7,l*.856,_,a-_-.25,p,-1,4,0,s===`double-gable`),t===`太和殿`)for(let t of[-1,1]){let n=t*(c*.89+.7-l*.856)*.47;e.beam([n-.3*t,a-.25,0],[n+t,a+2.79,0],.85,p.cap,7,.34),e.beam([n,a+.17,0],[n-1.12*t,a+.62,0],.73,p.body,6,.09)}}function Je(e,t,n,r,i){e.box(0,r,0,t,n,i,4205606);for(let a of[-1,1])e.place(0,0,0,a<0?Math.PI:0,()=>{e.box(0,r,i/2+.12,t,n*.94,.31,1462344);for(let a=0;a<5;a++)q(e,`beam`,t*((a+.5)/5-.5),r,i/2+.289,t/5,n*.75);e.box(0,r+n*.41,i/2+.25,t,.18,.41,10378025),e.box(0,r-n*.41,i/2+.25,t,.18,.41,1651794)})}function Ye(e,t){let n=-4.3;e.place(n,0,288.5,Math.PI,()=>{e.box(0,4.7,0,44.5,10.6,25.9,12602162),e.box(0,9.96,0,45.2,.68,26.1,9734518);for(let t=0;t<4;t++)e.box(0,9.6+t*.22,13.16,45.53,.15,.32,$);for(let t=0;t<3;t++)e.box(0,.11+t*.27,13.13,44.84,.28,.89-t*.16,12366758);for(let t of[-10.06,0,10.06]){let n=2365976;e.box(t,2.23,13.08,5.35,5,.33,n),e.box(t,1.68,13.265,4.88,3.4,.04,4595738);for(let n of[-1,1])for(let r=0;r<6;r++)e.box(t+n*(.29+r*.378),1.72,13.29,.326,3.38,.045,6299929);e.sheet(18,1,n,(e,n)=>[t+2.67*Math.cos(Math.PI*e),4.63+2.43*Math.sin(Math.PI*e)*n,13.25]);for(let n of[-1,1])e.box(t+n*2.78,2.24,13.1,.18,4.82,.29,8467234),e.box(t+n*2.86,.37,13.1,.41,.79,.53,$);e.pipe(Array.from({length:19},(e,n)=>[t+2.75*Math.cos(Math.PI*n/18),4.6+2.51*Math.sin(Math.PI*n/18),13.17]),.134,11104072,5)}e.box(0,8.19,13.15,8.62,1.79,.21,15391424);for(let t=-12;t<=12;t++)e.box(t*1.804,10.81,12.89,.34,1.26,.4,$),e.post(t*1.804,11.44,12.89,.244,.19,$,6,.09);e.box(0,11.07,12.85,43.38,.19,.22,$),e.box(0,10.61,12.75,43.38,.49,.27,$);for(let t=0;t<3;t++)e.box(0,10.54+t*.25,0,39-t*.75,.29,16-t*.54,$);e.box(0,13.68,0,34.5,5.37,13.37,10040100);for(let t of[-1,1])e.place(0,0,0,t===1?0:Math.PI,()=>{for(let t=-2;t<=2;t++){let n=t*6.86;e.box(n,13.78,6.81,6.55,4.46,.19,Math.abs(t)>1?4794912:6628121);for(let t=0;t<8;t++){let r=n+(t-3.5)*.784;e.box(r+.37,13.61,6.94,.099,4.33,.09,12007713),q(e,`window`,r,14.25,7.02,.66,2.55)}for(let t=0;t<2;t++)e.box(n,12.63+t*2.94,6.98,6.72,.14,.117,11810596);e.box(n,15.95,7.05,6.84,.46,.42,2380115)}for(let t=0;t<=5;t++){let n=(t/5-.5)*35.8;e.post(n,11.1,7.82,.39,5.33,12666667,10,.31),e.post(n,11,7.82,.474,.36,$,8);for(let t=0;t<3;t++)e.box(n,15.87+t*.27,8+t*.23,.94+t*.44,.28,.82,t===1?2641253:3175790)}});Je(e,36.5,1.19,16.56,16.13),Z(e,45.2,20.9,17.19,5.91,We,-1,4,.62),e.box(0,19.34,0,31.8,4.35,12.36,6760480),Je(e,32.25,2.21,21.13,12.76);for(let t=-14;t<=14;t++)e.box(t*1.09,21.96,6.97,.47,.52,1.37,2053445),e.box(t*1.09,22.23,7.5,.83,.21,1.29,2507894);Z(e,38.9,17.94,22.47,7.7,We,-1)}),je(t,`神武門`,n,20.75,280.33,Math.PI,1.65,2.56,!0),je(t,`故宫博物院`,n,8.19,275.19,Math.PI,7.14,1.54)}function Xe(e,t){let n=new K,i=r(1755),a=new d;a.name=`神武门、北城墙与筒子河`,e.add(a),n.box(-4,-.35,226.2,45.8,1.29,74.92,12037275);let o=n.count;n.box(-4,.251,227.6,45.5,.192,73.1,11051932),n.box(-4,-.17,268,795,.35,27.4,9867393),n.coat(o,.752,.92,3),n.box(-4,.01,253.65,794,1.83,1.56,11644315),n.box(-4,.09,202.85,835,1.56,1.46,11840147),n.box(-4,-.43,197,871,.64,10.65,9606798);for(let e of[-1,1]){let t=-4+e*22.43;n.box(t,.6,228.47,.68,.53,52.31,$),n.box(t,1.27,228.47,.46,.15,52.48,$);for(let e=0;e<25;e++){let r=202.73+e*2.14;n.box(t,.92,r,.53,1.38,.55,$),n.post(t,1.61,r,.32,.21,$,6,.16)}for(let r=0;r<3;r++)n.box(t-e*(3.3+r*5),.36,228,.091,.049,53.27,13288621);let r=-4+e*208.8;n.box(r,4.32,284,373.6,10.1,12.97,8486256),n.box(r,9.49,284,373.7,.395,13.14,12826527);for(let t=0;t<10;t++){let r=-4+e*(40.4+t*36.5);n.count,n.box(r,4.19,277.424,36.54,9.17,.29,[8748918,9733751,8420208,9274231][t%4]);for(let e=0;e<25;e++)n.box(r+(i()-.5)*35,.6+i()*7.8,277.21,.45+i()*2,.1+i()*.35,.13,7828843);for(let e=0;e<22;e++)n.box(r+(e-10.5)*1.67,9.81,277.68,1.47,.47,.77,7826781)}let a=-4+e*210.8;n.box(a,1.57,261.42,351.88,3.21,6.32,11091244),n.box(a,.23,261.35,351.94,.57,6.82,9668214),n.place(a,0,261.42,0,()=>{Z(n,352.97,8.09,3.24,2.54,Ge,-1)});let o=-4+e*28.58;n.place(o,0,261.75,Math.PI*.5,()=>{n.box(0,1.91,0,10.54,3.81,7.56,Ue),n.box(0,.52,0,10.86,1.13,7.87,9012346),Z(n,12.12,9.08,3.9,3.17,Ge,-1,4,0,!0)});let s=-4+e*191;n.box(s,5.85,304.4,368.1,11.52,3.1,Ue),n.box(s,11.67,304.3,368.7,.38,4.83,13731892),n.box(s,12.16,304.3,368.7,.79,2.06,11822371),n.box(s,12.71,304.4,368.7,.44,.46,14257204)}Ye(n,a),n.finish(a,t.built,!1,!1),ve(n,a),a.traverse(e=>e.layers.enable(3))}function Ze(e,n){if(!n.length)return;let i=new K,a=r(472);for(let e=0;e<1250;e++){let e=2150+a()*3560,t=(a()-.35)*e,n=16+a()**2*(e/66),r=24+a()*64,o=17+a()*45;i.box(e,n*.5-6,t,r,n+12,o,a()<.5?9474187:8945525,!1)}for(let[e,r,o,s,c,l,u]of n){let n=l??u*3.5,d=[6913159,9800834,5597304,8813682][Math.floor(a()*4)];i.place(r,0,o,0,()=>{if(e===599547918){let e=e=>s*.67*(1-.29*Math.sin(e*Math.PI*.876)),t=Array.from({length:25},(t,r)=>[n*r/24,e(r/24),7835289]);i.turn(0,0,[...t,[n,0,11777714]],4,Math.PI/4);for(let t=1;t<12;t++){let r=n*t/12,a=e(r/n);i.turn(0,0,[[r,a+.72,6585483],[r+3,a+.72,6585483]],4,Math.PI/4)}}else if(e===-7820447){for(let e of[-1,1])i.beam([e*s*.249,0,e*c*.39],[e*s*.34,n*.89,e*c*.22],41,5202030,4),i.beam([e*s*.34,n*.89,e*c*.22],[-s*.3,n*.89,c*.245],41,7504006,4);i.box(0,21,0,s,42,c,8753818)}else{i.box(0,n*.49,0,s*.92,n,c*.92,d,!1),i.box(0,n-.8,0,s*.78,5,c*.76,9345440);for(let e=0;e<6;e++)i.box(-s*.463,n*.55,t(-.42,.42,e/5)*c,.67,n*.82,1.14,9871780)}})}let o=new ne({vertexColors:!0,side:2});o.onBeforeCompile=e=>{e.vertexShader=`varying float skyHeight;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 skyHeight=position.y;`),e.fragmentShader=`varying float skyHeight;
`+e.fragmentShader.replace(`#include <fog_fragment>`,`
      #ifdef USE_FOG
        float clearAir=smoothstep(3.,min(224.,vFogDepth*.029),skyHeight);
        float extinction=mix(.92,.38,clearAir);
        vec3 skylineHaze=mix(fogColor,mix(vec3(.29,.365,.46),fogColor,.28),.10+clearAir*.9);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,skylineHaze,extinction);
      #endif`)};let s=i.finish(e,o,!1,!1);s.name=`东望国贸`}function Qe(e){let t=new Map,n=new Map;for(let r of e){n.set(r,[]);for(let e of[0,1]){let n=[r.x+e*r.dx,r.z+e*r.dz].map(e=>Math.round(e*100)).join(`/`);t.has(n)||t.set(n,[]);let i=e?-1:1;t.get(n).push({s:r,end:e,sign:i,x:i*r.dx/r.L,z:i*r.dz/r.L})}}for(let e of t.values()){if(e.length!==2)continue;let[t,r]=e,i=t.x*r.x+t.z*r.z;if(i>.47)continue;let a=.25*(t.s.w+r.s.w),o=a*Math.sqrt(Math.max(0,(1+i)/(1-i)));if(!(o>.38*Math.min(t.s.L,r.s.L)))for(let[e,s]of[[t,r],[r,t]]){let t=e.sign*a/(1-i);n.get(e.s)[e.end]={x:(e.z-s.z)*t,z:(s.x-e.x)*t,reach:Math.min(.5*e.s.L,2.15+o),other:s.s}}}return n}function $e(n,i,o){let{ground:c,segments:u}=i,d=new K,f=r(938);d.sheet(450,240,(e,t)=>{let n=e*450-225,r=130-t*240;return G(12042875,.74+.13*Math.sin(n/6+r/2)+.12*Math.cos(r/9-n/5)+.1*f())},(e,t)=>[e*450-225,c(e*450-225,130-t*240),130-t*240],1,75,40),d.quad([-225,0,-110],[225,0,-110],[225,0,-366],[-225,0,-366],10399083,75,43),d.quad([-225,0,170],[225,0,170],[225,0,130],[-225,0,130],10990459,75,7),d.finish(n,o.earth,!1);for(let[e,t,n,r,i]of[[-4,142,46,57,.035],[-4,174,49,8,.044],[-4,-187,44,45,.048],[-2,-286,127,142,.038],[151,-208,49,98,.055],[102,-299,44,71,.047]])d.quad([e-n/2,i,t+r/2],[e+n/2,i,t+r/2],[e+n/2,i,t-r/2],[e-n/2,i,t-r/2],16181209,n/3,r/3);for(let[,t,n,r,i,o]of e){let e=o===4,s=e?20:i,c=e?4:32;d.turn(t,n,[[r-2,s,9537919],[r+.12,s,13945532],[r+.22,s,15260865]],c,Math.PI/c),e?d.quad([-14.17,r+.22,14.17],[14.17,r+.22,14.17],[14.17,r+.22,-14.17],[-14.17,r+.22,-14.17],16774632,9,9):d.sheet(32,1,16772311,(e,o)=>[t+Math.sin(e*a)*i*(1-o),r+.22,n+Math.cos(e*a)*i*(1-o)],1,1,1,!1,(e,t)=>[Math.sin(e*a)*i*(1-t)/3,Math.cos(e*a)*i*(1-t)/3])}d.finish(n,o.tile,!1);let p=new K,m=new K,h=Qe(u),g=0;for(let e of u){let{x:n,z:r,dx:o,dz:u,L:_,w:v}=e,y=o/_,b=u/_,x=v*.5,S=e=>c(n+e*y,r+e*b),C=h.get(e),w=(e,i,a)=>{let o=C[e<=_/2?0:1],c=o?s(1-Math.min(e,_-e)/o.reach):0,l=c?t(b,o.x/x,c):b,u=c?t(-y,o.z/x,c):-y;return[n+y*e+l*i,a,r+b*e+u*i]},T=e=>Math.abs(S(Math.min(e+1.7,_))-S(Math.max(e-1.7,0)))/Math.min(_,Math.min(1.7,_-e)+Math.min(1.7,e)),E=e.type===`steps`||Array.from({length:Math.ceil(_)+1},(e,t)=>T(Math.min(_,t))).some(e=>e>.19),D=Math.ceil(_/(E?.309:1.095)),O,k=null,A=t=>{let n=i.nearest(t[0],t[2],e);return n.seg&&C.some(e=>e.other===n.seg)?1/0:n.dist},j=(e,t)=>A(e)<t,M=(e,t,n,r)=>d.vertex(...e,15063754,r,t/2.7,n/2.7);for(let n=0;n<D;n++){let r=n*_/D,a=(n+1)*_/D,o=(r+a)*.5,s=T(o),u=E&&s>(e.type===`steps`?.07:.186),h=S(r)+.146,y=S(a)+.146,b=u?Math.max(h,y):h,C=u?b:y,N=(e,n,r)=>{let i=w(e,n,r),a=A(i);return a<.48&&(i[1]=t(c(i[0],i[2])+.128,r,l(-.45,.48,a))),i},P=N(r,-x,b),F=N(r,x,b),I=N(a,-x,C),L=N(a,x,C),R=u?.78+.154*f():1,z=d.count;for(let[e,t,n]of[[P,0,g],[I,0,g+a-r],[w(a,0,C),x,g+a-r],[w(r,0,b),x,g],[L,v,g+a-r],[F,v,g]])M(e,t,n,R);if(d.idx.push(z,z+1,z+2,z,z+2,z+3,z+3,z+2,z+4,z+3,z+4,z+5),g+=a-r,u||Math.abs((O??h)-b)>.03){let e=(e,t)=>{let n=([e,t,n])=>[e,t-.33,n],r=m.count;m.quad(n(e),n(t),t,e,G(8945264,R)),m.coat(r,.88,.69)};e(P,w(r,0,b)),e(w(r,0,b),F),(n===D-1||b>y)&&(e(L,w(a,0,C)),e(w(a,0,C),I)),u&&!j(w(r,0,b),.35)&&(p.beam(P,w(r,0,b),.014,11641225,4),p.beam(w(r,0,b),F,.014,11641225,4))}O=C;for(let e of[-1,1]){let[t,n]=e<0?[P,I]:[F,L];if(!j(w(o,x*e,0),.03)){if(m.quad(t,n,w(a,x*e,C-.84),w(r,x*e,b-.84),9801085),E&&s>.081){let t=w(r,(x-.13)*e,h+.16),n=w(a,(x-.13)*e,y+.16),i=w(r,(x+.07)*e,h+.16),s=w(a,(x+.07)*e,y+.16),c=([e,t,n])=>[e,t-.41,n],l=G(11049865,.88+.12*Math.sin(Math.floor(o/1.55)));m.quad(t,n,s,i,l),m.quad(c(t),c(n),n,t,7629406),m.quad(i,s,c(s),c(i),9009770)}else i.inCourt(t[0],t[2])||p.beam(t,n,.047,9538174,4)}}if(!(!E||_<3.4)&&(n%5==0||n===D-1)){let e=n===D-1?_:r,t=S(e)+1.105,i=[-1,1].map(n=>{let r=w(e,n*(x-.14),t);return j(r,.06)||s<.085?null:r});for(let[e,t]of i.entries()){if(!t)continue;let[n,r,i]=t;p.post(n,r-1.21,i,.041,1.22,2378298,7),k?.[e]&&(p.beam(k[e],t,.044,4152654,8),p.beam([k[e][0],k[e][1]-.43,k[e][2]],[n,r-.43,i],.024,3755589,5))}k=i}}for(let e of[0,_])C[e===0?0:1]||d.sheet(16,2,15589842,(t,n)=>{let r=w(e+Math.cos(t*a)*x*(1-n),Math.sin(t*a)*x*(1-n),0);return r[1]=c(r[0],r[2])+.111,r},1,1,1,!1,(e,t)=>[Math.cos(e*a)*(1-t)*v/5.4,Math.sin(e*a)*(1-t)*v/5.4])}d.finish(n,o.path,!1),m.finish(n,o.built,!1),p.finish(n,o.built)}function et(e,t,n,r){let i=new ae(t.map(([e,t])=>new ce(e,-t))),a=new B(i);a.rotateX(-Math.PI/2);let o=new S(a,r);o.position.y=n,e.add(o)}function tt(e,t){return 30*s(1-((e+636)/125)**2-((t+120)/160)**2)**1.5}function nt(e,t,n){let i=new K,a=r(7916);Ze(e,t.data.skyline??[]),i.quad([-5200,-1.6,5200],[5200,-1.6,5200],[5200,-1.6,-5200],[-5200,-1.6,-5200],9734263);for(let{p:e,w:n}of t.data.streets)for(let t=1;t<e.length;t++){let[r,a]=e[t-1],[o,s]=e[t],c=Math.hypot(o-r,s-a);i.place((r+o)*.5,0,(a+s)*.5,-Math.atan2(s-a,o-r),()=>i.box(0,-.5,0,c+1,.65,n,7829625,!1))}for(let{p:r,id:i}of t.data.water)et(e,r,i===9487828?-.17:-.8,i===9487828?n.isle:n.water);i.sheet(45,45,5330745,(e,t)=>{let n=-760+247*e,r=42-320*t;return[n,tt(n,r)-.43,r]}),Xe(e,n),i.box(-4,-.57,764,790,1,1007,12229753,!1),Re(i,[-378,1230],[371,1230],10.5,9);for(let e of[-375,369])Re(i,[e,281],[e,1232],10.5,9);for(let e of[-370,363])for(let t of[287,1227])i.place(e,10,t,0,()=>{for(let e=0;e<3;e++)i.box(0,3+e*4,0,17-e*4,6.6,17-e*4,9841946),Z(i,23-e*5,23-e*5,6+e*4,5,void 0,0)});let o=new Set;for(let[e,n,r]of t.data.palaceWalls){if(o.add(e),[156145604,156146621,156148328,156148390].includes(e))continue;let t=s(n??(e===639108975||e===639108976?7.8:4.72),2.8,10.6);for(let e=1;e<r.length;e++){let[n,a]=r[e-1],[o,s]=r[e],c=Math.hypot(o-n,s-a);c<.94||i.place((n+o)/2,0,(a+s)/2,-Math.atan2(s-a,o-n),()=>{i.box(0,(t-1)*.5,0,c+.42,t,.98,10697767,!1),i.box(0,t-.51,0,c+.61,.48,1.69,12878897,!1),i.box(0,t-.12,0,c+.59,.39,.57,14652466,!1)})}}for(let[e,n,r,c,l,u]of t.data.outside){if(o.has(u))continue;let d=e>-375&&e<370&&n>270&&n<1240,f=d&&Math.abs(e)<14&&Object.hasOwn(Ke,l);if(u===561193504||u===638741722||n>255&&n<270&&Math.abs(e)<375||c*r>4200&&!f||d&&!l&&(Math.abs(e)<19&&c>21||Math.min(c,r)>37))continue;let p=d||e<-465&&n<120||l,m=Math.max(r,c),h=Math.min(r,c),[g,_,v,y,b]=t.data.profiles?.[u]??[],x=_??h*.267,S=g?Math.max(1.6,g-x):y?y*3.2:p?s(3.3+h*.265,4,10):4.5+a()*5;i.place(e,tt(e,n),n,c>r&&!f?Math.PI/2:0,()=>{if(f)qe(i,l,r,c);else{i.box(0,S*.5-.4,0,m*.9,S+1,h*.89,p?b?11354929:8466213:9997696,!1);let t=p?x:Math.min(3.25,x),r=p?[10380077,11958069,12552004,13274423][u%4]:[5592153,5524808,7432542][Math.floor(a()*3)];if(v===`gabled`){let e=m*.5+.29,n=h*.52;for(let a of[-1,1])i.quad([-e,S,a*n],[e,S,a*n],[e,S+t,0],[-e,S+t,0],r);i.box(0,S+t,0,m+.54,.21,.29,14254651)}else if(d&&h>5.2&&Math.abs(e)<274&&n<783){let e={body:r,cap:15180625,end:13076801,border:10046507};Z(i,m+1.44,h+1.48,S,t*1.17,e,0);let a=S+t*1.17,o=Math.max(.31,m-h);if(i.box(0,a,0,o,.36,.39,e.cap),i.box(0,S-.23,0,m+1.1,.52,h+1.02,3421486),i.box(0,S-.59,0,m+.27,.28,h+.42,2249819),m>10&&n<616){let e=2*Math.floor(m/10)+1;for(let t=0;t<e;t++){let n=(t-(e-1)*.5)*m*.86/e;i.box(n,S*.55,-h*.45,m*.71/e,S*.47,.17,3943972,!1)}for(let e of[-1,1]){i.beam([e*(o*.5-.28),a,0],[e*(o*.5+.24),a+.84,0],.36,14063674,5,.115);let n=m*.5+.72,r=h*.5+.74,s=r*.106;i.pipe([[e*n,S+s,-r],[e*(n+o*.47)/2,S+.355*t*1.17+s*.125,-.5*r],[e*o*.47,a,0]],.106,14128947,4)}}}else if(!p&&h>15&&m>24){i.box(0,S,0,m*.93,.54,h*.91,6053984),i.box(0,S+.68,0,m*.34,.92,h*.32,8026485);for(let e of[-1,1])for(let t=1;t<S-1;t+=3.4)i.box(0,t,e*h*.445,m*.845,1.6,.19,5658714),i.box(e*m*.45,t,0,.19,1.6,h*.825,6184281)}else rt(i,m+.42,h+.48,S,t,r)}})}for(let e=0;e<2100;e++){let e=a()*1270-580,t=-a()*850-396;if(Math.abs(e)<24)continue;let n=11+a()*17,r=6+a()*5,o=3.6+a()*4.6;i.place(e,0,t,0,()=>{i.box(0,o/2-.4,0,n,o+1,r,8615014,!1),rt(i,n+1,r+1,o,2,a()<.55?5330267:6973022)})}i.finish(e,n.built,!1,!1),i.place(-634,29.8,-124,0,()=>{let e=16314337;i.box(0,1,0,23,2.5,23,e),i.turn(0,0,[[2,10,e],[4,9,e],[5,8,e],[6,8.2,e],[12,6.45,e],[14,5.35,e],[15,6.3,e],[16,4.1,e],[28,2,e],[29,4,12028722],[30,4.3,10578476],[31,2.77,14065729],[32,1.34,e],[35,.08,15122273]],28);for(let e=0;e<12;e++)i.post(0,16+e,0,4.31-e*.168,.24,14800839,20)});for(let e=0;e<4650;e++){let t=a()*4700-2350,n=a()*4600-2140;if(t>-1110&&t<656&&n>-628&&n<1430||Math.abs(t)<24&&n<0)continue;let r=Math.hypot(t,n),o=r>1700?8+a()**4*32:r>1040?7+a()**3*14:5+a()**4*9,s=[9865339,10065289,9470326,8683382,11641226][e%5],c=i.count;i.box(t,o/2-1,n,12+a()*26,o,13+a()*20,s,!1),i.coat(c,.71,.94,4)}for(let e=0;e<2;e++)i.place(-8,0,-1650-e*136,0,()=>{i.box(0,10,0,47,20,36,11487284),Z(i,56,46,20,10,void 0,0),i.box(0,29,0,38,18,30,9322544),Z(i,45,37,39,9,void 0,0)});i.finish(e,n.built,!1,!1)}function rt(e,t,n,r,i,a){let o=t/2,s=n/2,c=Math.max(.02,o-s),l=[-c,r+i,0],u=[c,r+i,0];e.quad([-o,r,s],[o,r,s],u,l,a),e.quad([o,r,-s],[-o,r,-s],l,u,a),e.quad([o,r,s],[o,r,-s],u,u,a),e.quad([-o,r,-s],[-o,r,s],l,l,a)}function it(e,n=!1){let i=document.createElement(`canvas`);i.width=i.height=512;let o=i.getContext(`2d`),c=r(e?517:257);o.translate(256,498),o.scale(.84,.92);function l(r,i,u,d,f){let p=r+d*Math.sin(u),m=i-d*Math.cos(u);if(o.lineWidth=n?1.55+f*f*.49:.6+f*f*.41,o.strokeStyle=n?`#b3a693`:f>1?`#504537`:`#78745a`,o.beginPath(),o.moveTo(r,i),o.lineTo(p,m),o.stroke(),f>0){l(p,m,u+(c()-.5)*.59,d*(.53+c()*.22),f-1);for(let e=0;e<3;e++){let n=.18+e*.25+c()*.22;l(t(r,p,n),t(i,m,n),u+(e%2?1:-1)*(.56+c()*.68),d*(.46+.27*c()),f-1)}}else if(!n){let n=.86-i/1200;for(let l=0;l<(e?35:13);l++){let l=c()*1.55-.24,d=2+c()*4,f=Math.floor(s(n*(.47+c()*.64))*255);o.save(),o.translate(t(r,p,l)+16*c()-8,t(i,m,l)+17*c()-8),o.rotate(u+Math.PI*(c()-.5)),o.fillStyle=`rgb(`+[f,f,f].join(`,`)+`)`,o.beginPath(),o.ellipse(0,-d,e?1.8:d*.89,e?13:d*1.86,0,0,a),o.fill(),o.restore()}}}l(0,0,-.07,e?143:154,4),l(0,-35,.64,138,3),l(0,-56,-.79,121,3);let u=new ie(i);return u.colorSpace=T,u.anisotropy=2,u}function at(e){let t=document.createElement(`canvas`);t.width=t.height=256;let n=t.getContext(`2d`),i=r(e?1431:733);n.fillStyle=`#776e65`,n.beginPath(),n.moveTo(122,256),n.lineTo(128,54),n.lineTo(133,256),n.fill();function o(e,t,r,i){let o=Math.round(s(i)*255);n.fillStyle=`rgb(`+[o,o,o].join(`,`)+`)`,n.beginPath(),n.arc(e,t,r,0,a),n.fill()}let c=[];for(let t=0;t<86;t++){let t=a*i(),n=i(),r=e?16+Math.sin(n*2.65)*46:64*Math.sin(Math.PI*n),o=e?8+i()*13+n*7:13+i()*21,s=128+Math.sin(t)*r+12*Math.sin(n*14),l=(e?28:47)+n*(e?145:121)+Math.cos(t)*18;c.push([s,l,o])}c.sort((e,t)=>t[1]-e[1]);for(let[e,t,n]of c){let r=.95-t/420+i()*.14;o(e,t,n,r*.77);for(let s=0;s<23;s++){let c=s*a/23,l=n*(.78+i()*.285),u=e+l*Math.sin(c),d=t+l*Math.cos(c);o(u,d,n*(.14+i()*.21),r*(.74+i()*.33));for(let e=0;e<4;e++)o(u+(i()-.5)*18,d+(i()-.5)*18,1+i()*3,r)}o(e,t,n*.77,r*.92)}n.globalCompositeOperation=`source-atop`;for(let e=0;e<8300;e++){let e=i()*256,t=i()*256;n.fillStyle=i()<.58?`#171b1f42`:`#faffd838`,n.fillRect(e,t,1.2+i()*4,1+i()*4)}let l=new ie(t);return l.colorSpace=T,l}function ot(n,i,o,c={value:0}){let l=r(95339),u=it(!1),d=it(!0),f=new K,p=new K,m=[[],[],[],[]],h=[],g=[13413443,16235105,10842953,15182914,12347942,10398541,12299588,9980206,15252036,9474885,9017674],_=[4352066,6518344,4941368,4941648,7503671,5399104],v=new j,y=new R;function x(e,t,n,r,i,a,o,s,c,l,u){v.position.set(t,n,r),v.scale.set(s,c,1),v.rotation.set(a,i,o,`YXZ`),v.updateMatrix(),e.push([v.matrix.clone(),y.set(l).multiplyScalar(u).clone()])}function S(n,o,s,c,l=!1,u=!1){let d=r(Math.round(19441*n+397741*s));if(!l){if(s>12&&s<180&&Math.abs(n+1)<5.2+.125*s&&(c=Math.min(c,Math.max(1.16,43-o-.22*(s-12)))),Math.abs(n-195)<8&&Math.abs(s-40)<6&&n>189.5||Math.abs(n+4)<13.2&&s>-183&&s<-100||n>153&&n<211&&Math.abs(s+91.56-.065*(204-n))<10.8||n<-158&&n>-215&&Math.abs(s+88.29+.123*(n+211.6))<10.7)return;for(let[e,t,r,i]of[[-s-12,n,.145,.46],[-n-13,s+3-.195*(n+13),.065,.26],[n-13,s+5-.266*(n-13),.066,.32],[s-12,n+.012*(s-12),.175,.28]]){if(e<-3||e>122||Math.abs(t)>6+i*e)continue;let n=43.5-r*e-o;if(n<4.74)return;c=Math.min(c,n*.65)}for(let[,t,r,i,,a]of e){let e=Math.hypot(n-t,s-r);e>40||(a===4&&s<-12&&n>-5&&n<23&&(c=Math.min(c,Math.max(3.6,i+3-o))),a!==4&&s>r-3&&(c=Math.min(c,Math.max(3.4,i+2.5-o+.21*(e-13)))))}}let p=u||d()<.45,v=p?_[Math.floor(d()*_.length)]:g[Math.floor(d()*g.length)],y=c*(p?.24:.324)*(.81+d()*.41),b=(d()-.5)*c*.15,S=d()<.5?5653042:4732716,C=m[+!!p];if(l){let e=m[p?3:2];x(e,n,o,s,0,0,0,y*(p?4.15:3.71)*(.78+.54*d()),c,v,.92+d()*.54);return}l||(f.beam([n,o-.45,s],[n+b,o+c*.76,s],.023*c,S,7,c*.006),Math.hypot(i.ground(n+1,s)-o,i.ground(n,s+1)-o)<.12&&h.push([n,o+.048,s,y*1.39]));let w=p?14:12,T=d()*a;for(let e=0;e<w;e++){let r=e/w,a=e*2.399+T,u=y*(.7+d()*.37)*(p?1-.67*r:Math.sqrt(1-((r-.25)*1.23)**2)),m=n+b+u*Math.sin(a),h=s+u*Math.cos(a),g=o+c*((p?.26:.395)+r*(p?.59:.41)+.13*d()),_=y*(p?1.47:1.29)*(.77+.46*d())*(p?1-r*.5:1),E=g-.16*_;if(!l){i.nearest(m,h).dist<_*.76&&(E=Math.max(E,i.ground(m,h)+2.86+_*.18));let a=Math.min(.706,.257+.414*r),l=[n+b*((c*a+.45)/(c*.76+.45)),o+c*a,s],u=[m,E+.096*_,h];if(e%2==0){let e=[t(l[0],m,.38),t(l[1],u[1],.63),t(l[2],h,.38)];f.beam(l,e,c*.008,S,5,c*.0047),f.beam(e,u,c*.0049,S,4,.014)}else p||f.beam(l,u,c*.0042,S,4,.011)}let D=(.57+r*.64)*(.82+.4*d());x(C,m,E,h,a,.96-d()*.76,d()-.5,_*1.52,_*1.21,v,D),l||x(C,m,E,h,a+1.34,.32+d()*.86,d()-.5,_*1.34,_*1.12,v,D*.91)}}let w=new Set;for(let t=0;t<6300;t++){let t=l()*414-212,n=l()*508-351,r=Math.floor(t/6.1)*1e3+Math.floor(n/6.1);if(w.has(r)||i.inCourt(t,n)||!i.clear(t,n,3.2)||i.nearest(t,n).dist<1.65||e.some(([,e,r,,,i])=>i===4?Math.max(Math.abs(t),Math.abs(n))<16.4:Math.hypot(t-e,n-r)<11.7)||Math.abs(t+3)<9&&n<-90||n>86&&Math.abs(t+4)<25)continue;let a=i.ground(t,n),o=5.3+l()**.7*8.1;Math.abs(t)<28&&Math.abs(n)>10&&(o*=.81),Math.abs(t)<12&&n>12&&(o*=.33),!(n<-130&&l()<.21)&&(S(t,a,n,o),w.add(r))}for(let e=0;e<34;e++)for(let e of[-1,1]){let t=-118-l()*40,n=e*(8+l()*27)-3;i.nearest(n,t).dist>1.2&&S(n,0,t,10+l()*5,!1,!0)}S(189.26,i.ground(189.26,34.14),34.14,8.93);for(let e=0;e<128;e++){let t=a*e/128,n=16+l()*19,r=n*Math.sin(t),o=n*Math.cos(t);Math.abs(o)<15&&Math.abs(r)<15||i.nearest(r,o).dist<1.2||o>0&&Math.abs(r)<10||S(r,i.ground(r,o),o,4+l()*6,!1,e%3==1)}for(let e=0;e<250;e++){let t=l()*400-202,n=l()*22+137;Math.abs(t+4)>18&&S(t,0,n,9+l()*8,!1,e%3==1)}for(let e of[-1,1])for(let t=0;t<9;t++)S(-4+e*(19.75+l()*.45),.36,209+t*5.9,8.8+l()*3.6,!1,!0);let T=r(34518),E=i.data.outside.filter(([e,t])=>Math.abs(e)<388&&t>270&&t<1240);for(let e=0;e<2400;e++){let t=l()*860-435,n=l()*1040+261;if(Math.abs(t+4)<44||Math.abs(t)<365&&n<306)continue;let r=8+l()*12;if(Math.abs(t)<375&&n<1240){if(E.some(([e,r,i,a])=>Math.abs(e-t)<i*.47+1.3&&Math.abs(r-n)<a*.47+1.3))continue;S(t,-.5,n,r*(n<410?.84:.656),!0,T()<.39)}else S(t,-.5,n,r,!0,e%5!=0)}for(let e=0;e<1800;e++){let t=l()*979-423,n=-l()*582-368;Math.abs(t)>18&&S(t,-1,n,9+l()*14,!0,e%3!=0)}for(let e=0;e<2400;e++){let e=l()*1350-700,t=l()*1250-410;e<-415||Math.abs(e)<225&&t<195&&t>-380||t>196&&t<277||t>270&&Math.abs(e)<49||t>270&&l()<.78||S(e,-.94,t,7+l()*10,!0)}for(let e=0;e<960;e++){let t=-636+(l()-.5)*250,n=-120+(l()-.5)*320,r=s(1-((t+636)/125)**2-((n+120)/160)**2);r>.026&&S(t,r**1.5*30-.7,n,8+l()*10,!0,e%3!=0)}for(let e=0;e<1400;e++){let t=l()<.44?-1:1;S(t*(228+l()*(t===-1?187:360)),-.45,l()*573-372,8+l()*10,!0,e%3!=0)}for(let e=0;e<2350;e++){let e=l()*396-201,t=l()*153-69,n=i.ground(e,t);if(n<.8||!i.clear(e,t,3.8)||Math.max(Math.abs(e),Math.abs(t))<15||Math.abs(e)<9&&t>12||e>186&&t>30&&t<48||Math.max(Math.abs(e),Math.abs(t))<22)continue;let r=.31+l()**3*1.5;if(!(i.nearest(e,t).dist<Math.max(.44,1.41*r))){if(l()<.57)for(let i=0;i<4;i++)x(m[0],e,n-.21,t,l()*a,.76,l()-.5,r*1.87,1.61*r,l()<.82?7569975:11951129,.86);else{let i=Array.from({length:6},()=>r*(.74+l()*.68));p.sheet(6,3,15458501,(o,s)=>{let c=i[Math.round(6*o)%6]*(s===1?0:1-.34*s);return[e+c*Math.sin(o*a),n+(s-.42)*r*1.63,t+c*Math.cos(o*a)]},(e,t)=>.5+.57*t,r*2,r)}}}let D=r(4167);for(let e of i.segments)if(!(e.z>130||e.z<-168))for(let t=l();t<e.L;t+=.33+l()*1.19){let n=(e.w*.5+.51+l()*1.33)*(l()<.5?1:-1),r=e.x+(t*e.dx+n*e.dz)/e.L,o=e.z+(t*e.dz-n*e.dx)/e.L;if(i.inCourt(r,o)||i.nearest(r,o).dist<.5||!i.clear(r,o,2.4)||Math.abs(r+4)<12&&o<-91||Math.max(Math.abs(r),Math.abs(o))<16||l()<.21)continue;let s=i.ground(r,o),c=.82+.24*Math.sin(r*1.1+o*.19)+.16*Math.sin(o*.45),u=Math.min(.38+i.nearest(r,o).dist*.92,(.49+l()**1.13*(s>3?1.58:.78))*c),d=l()<.12?13207599:l()<.37?8754237:7374401;for(let e=0;e<5;e++)x(m[0],r,s-.074,o,e*1.257+l(),.25+l()*.67,l()-.5,u*1.24,u,d,1.14+l()*.53);u>.75&&D()<.5&&x(m[1],r,s-.08,o,a*D(),.1,D()-.5,u*1.52,u*1.08,5796152,1.38)}for(let e of[-1,1]){let t=150.45+e*2.48,n=-140.54;f.place(t,0,n,-.039,()=>{f.box(0,.12,0,1.18,.24,15.48,8418918),f.box(0,.48,0,.944,.62,15.33,4739368)});for(let e=0;e<92;e++){let e=D()*15.15-7.57;x(m[0],t-.039*e+(D()-.5)*.8,.36,n+e,D()*a,.59,D()-.5,.83,.68,7899706,1.31+D()*.59)}S(151+e*5.73,0,-154.32,6.97,!1,!0)}let O=[u,d,at(!1),at(!0)],k=[];for(let e of[0,1,2,3]){let t=new I(1,1,2,1);t.translate(0,.5,0);let r=t.attributes.normal;for(let e=0;e<6;e++)t.attributes.position.setZ(e,e%3==1&&e<3?.11:0),r.setXYZ(e,(e%3-1)*.34,.65,.54);let i=new ne({map:O[e],alphaTest:e<2?.33:.32,side:2,shadowSide:2});i.customProgramCacheKey=()=>e<2?`leaf-cluster-v2`:`distant-crown-v2`,i.onBeforeCompile=t=>{e>=2?(t.vertexShader=t.vertexShader.replace(`#include <project_vertex>`,`
          vec4 mvPosition=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
          mvPosition.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
          gl_Position=projectionMatrix*mvPosition;
        `),t.fragmentShader=t.fragmentShader.replace(`#include <normal_fragment_begin>`,`
          #include <normal_fragment_begin>
          vec2 curved=(vMapUv-.5)*vec2(1.62,1.71)+vec2(0.,.22);
          normal=normalize(vec3(curved,.82));
        `)):(t.uniforms.realistic=c,t.fragmentShader=`uniform float realistic;
`+t.fragmentShader.replace(`#include <normal_fragment_begin>`,`#include <normal_fragment_begin>
normal *= faceDirection;`).replace(`#include <lights_fragment_end>`,`
          #include <lights_fragment_end>
          #if NUM_DIR_LIGHTS > 0
            float reverseLight=max(0.,-dot(normal,directLight.direction));
            float forwardGlow=pow(max(0.,-dot(geometryViewDir,directLight.direction)),4.);
            float transmission=realistic*(.13+.56*forwardGlow)*reverseLight;
            reflectedLight.directDiffuse+=transmission*directLight.color*BRDF_Lambert(material.diffuseColor)
              *mix(.33,1.,smoothstep(.1,.86,vMapUv.y))*vec3(1.,.93,.77);
          #endif
        `))};let a=new Map;for(let t of m[e]){let e=t[0].elements,n=e[12],r=e[14],i=Math.abs(n)<222&&r>-363&&r<170,o=i?92:288,s=(i?1e4:0)+Math.floor(n/o)*100+Math.floor(r/o);a.has(s)||a.set(s,{near:i,items:[]}),a.get(s).items.push(t)}for(let{near:r,items:o}of a.values()){let a=new b(t,i,o.length);o.forEach(([e,t],n)=>{a.setMatrixAt(n,e),a.setColorAt(n,t)}),a.castShadow=a.receiveShadow=r,a.name=e%2?`松柏`:`落叶林`,n.add(a),e%2==0&&k.push({mesh:a,index:e,original:a.instanceColor.array.slice()}),o.some(([e])=>e.elements[14]>205&&e.elements[14]<268&&Math.abs(e.elements[12])<39)&&a.layers.enable(3)}}p.finish(n,o.rock,!0),f.finish(n,o.built,!0);let A=document.createElement(`canvas`);A.width=A.height=128;let M=A.getContext(`2d`),N=M.createRadialGradient(64,64,0,64,64,64);N.addColorStop(0,`rgba(32,20,14,.42)`),N.addColorStop(1,`rgba(30,23,15,0)`),M.fillStyle=N,M.fillRect(0,0,128,128);let P=new I(2,2);P.rotateX(-Math.PI/2);let F=new b(P,new C({map:new ie(A),transparent:!0,depthWrite:!1}),h.length);v.rotation.set(0,0,0),h.forEach(([e,t,n,r],i)=>{v.position.set(e,t,n),v.scale.set(r,1,r),v.updateMatrix(),F.setMatrixAt(i,v.matrix)}),n.add(F);let L=`秋`,z;return function(e){if(L===e)return;L=e;let t=e===`冬`;t&&(z??=it(!1,!0));for(let{mesh:n,index:r,original:i}of k){n.material.map=t?z:O[r],n.material.alphaTest=t?.145:r===0?.33:.32;let a=n.instanceColor;if(e===`秋`)a.array.set(i);else for(let n=0;n<a.count;n++){let r=i[3*n],o=i[3*n+1],s=i[3*n+2];t?a.setXYZ(n,.26+.28*o,.23+.21*o,.21+.14*o):e===`春`?a.setXYZ(n,.19*r+.178*o,.27*r+.67*o,.082*o+.31*s):a.setXYZ(n,.066*r+.15*o,.191*r+.447*o,.086*o+.36*s)}a.needsUpdate=!0}}}var st=class extends M{constructor(e){super(e),this.type=L}parse(e){let t=function(e,t){switch(e){case 1:throw Error(`THREE.HDRLoader: Read Error: `+(t||``));case 2:throw Error(`THREE.HDRLoader: Write Error: `+(t||``));case 3:throw Error(`THREE.HDRLoader: Bad File Format: `+(t||``));default:case 4:throw Error(`THREE.HDRLoader: Memory Error: `+(t||``))}},n=function(e,t,n){t||=1024;let r=e.pos,i=-1,a=0,o=``,s=String.fromCharCode.apply(null,new Uint16Array(e.subarray(r,r+128)));for(;0>(i=s.indexOf(`
`))&&a<t&&r<e.byteLength;)o+=s,a+=s.length,r+=128,s+=String.fromCharCode.apply(null,new Uint16Array(e.subarray(r,r+128)));return-1<i&&(!1!==n&&(e.pos+=a+i+1),o+s.slice(0,i))},r=function(e){let r=/^#\?(\S+)/,i=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,a=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,o=/^\s*FORMAT=(\S+)\s*$/,s=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,c={valid:0,string:``,comments:``,programtype:`RGBE`,format:``,gamma:1,exposure:1,width:0,height:0},l,u;for((e.pos>=e.byteLength||!(l=n(e)))&&t(1,`no header found`),(u=l.match(r))||t(3,`bad initial token`),c.valid|=1,c.programtype=u[1],c.string+=l+`
`;l=n(e),!1!==l;)if(c.string+=l+`
`,l.charAt(0)===`#`)c.comments+=l+`
`;else if((u=l.match(i))&&(c.gamma=parseFloat(u[1])),(u=l.match(a))&&(c.exposure=parseFloat(u[1])),(u=l.match(o))&&(c.valid|=2,c.format=u[1]),(u=l.match(s))&&(c.valid|=4,c.height=parseInt(u[1],10),c.width=parseInt(u[2],10)),c.valid&2&&c.valid&4)break;return c.valid&2||t(3,`missing format specifier`),c.valid&4||t(3,`missing image size specifier`),c},i=function(e,n,r){let i=n;if(i<8||i>32767||e[0]!==2||e[1]!==2||e[2]&128)return new Uint8Array(e);i!==(e[2]<<8|e[3])&&t(3,`wrong scanline width`);let a=new Uint8Array(4*n*r);a.length||t(4,`unable to allocate buffer space`);let o=0,s=0,c=4*i,l=new Uint8Array(4),u=new Uint8Array(c),d=r;for(;d>0&&s<e.byteLength;){s+4>e.byteLength&&t(1),l[0]=e[s++],l[1]=e[s++],l[2]=e[s++],l[3]=e[s++],(l[0]!=2||l[1]!=2||(l[2]<<8|l[3])!=i)&&t(3,`bad rgbe scanline format`);let n=0,r;for(;n<c&&s<e.byteLength;){r=e[s++];let i=r>128;if(i&&(r-=128),(r===0||n+r>c)&&t(3,`bad scanline data`),i){let t=e[s++];for(let e=0;e<r;e++)u[n++]=t}else u.set(e.subarray(s,s+r),n),n+=r,s+=r}let f=i;for(let e=0;e<f;e++){let t=0;a[o]=u[e+t],t+=i,a[o+1]=u[e+t],t+=i,a[o+2]=u[e+t],t+=i,a[o+3]=u[e+t],o+=4}d--}return a},a=function(e,t,n,r){let i=2**(e[t+3]-128)/255;n[r+0]=e[t+0]*i,n[r+1]=e[t+1]*i,n[r+2]=e[t+2]*i,n[r+3]=1},o=function(e,t,n,r){let i=2**(e[t+3]-128)/255;n[r+0]=E.toHalfFloat(Math.min(e[t+0]*i,65504)),n[r+1]=E.toHalfFloat(Math.min(e[t+1]*i,65504)),n[r+2]=E.toHalfFloat(Math.min(e[t+2]*i,65504)),n[r+3]=E.toHalfFloat(1)},s=new Uint8Array(e);s.pos=0;let c=r(s),l=c.width,u=c.height,d=i(s.subarray(s.pos),l,u),f,p,h;switch(this.type){case m:h=d.length/4;let e=new Float32Array(h*4);for(let t=0;t<h;t++)a(d,t*4,e,t*4);f=e,p=m;break;case L:h=d.length/4;let t=new Uint16Array(h*4);for(let e=0;e<h;e++)o(d,e*4,t,e*4);f=t,p=L;break;default:throw Error(`THREE.HDRLoader: Unsupported type: `+this.type)}return{width:l,height:u,data:f,header:c.string,gamma:c.gamma,exposure:c.exposure,type:p}}setDataType(e){return this.type=e,this}load(e,t,n,r){function i(e,n){switch(e.type){case m:case L:e.colorSpace=ue,e.minFilter=g,e.magFilter=g,e.generateMipmaps=!1,e.flipY=!0}t&&t(e,n)}return super.load(e,i,n,r)}},ct=[{u:.59985,azimuth:-1.055,elevation:.106,sky:14017791,earth:15977387,ambient:1.04,sun:16760179,power:5.82,haze:16762520,fog:748e-6,brightness:.44,ibl:.263,exposure:1.13},{u:.60034,azimuth:-.53,elevation:.713,sky:12705279,earth:16768962,ambient:1.37,sun:16773847,power:3.9,haze:13820658,fog:58e-5,brightness:2.76,ibl:1.16,exposure:1.02},{u:.6062,azimuth:-1.48,elevation:.13,sky:12243455,earth:12820113,ambient:1.08,sun:16755842,power:.84,haze:11843274,fog:96e-5,brightness:.44,ibl:.197,exposure:1.18}];function lt(e,t){let{width:n,height:r,data:i}=e.image,a=Math.max(1,Math.floor(n/(t?512:1024))),o=Math.floor(n/a),s=Math.floor(r/a),c=new Uint16Array(o*s*4),{fromHalfFloat:l,toHalfFloat:u}=E;for(let e=0;e<s;e++)for(let t=0;t<o;t++){let r=4*((e*a+(a>>1))*n+t*a+(a>>1)),s=4*(e*o+t),d=l(i[r]),f=l(i[r+1]),p=l(i[r+2]),m=Math.min(1,5/Math.max(1e-4,d,f,p));c[s]=u(d*m),c[s+1]=u(f*m),c[s+2]=u(p*m),c[s+3]=15360}let d=new N(c,o,s,se,L);return d.flipY=e.flipY,d.mapping=303,d.colorSpace=ue,d.minFilter=d.magFilter=g,d.wrapS=v,d.needsUpdate=!0,d}function ut(e){let t=new w({vertexColors:!0,side:2,metalness:0,roughness:.8});return t.onBeforeCompile=t=>{t.uniforms.patina={value:e},t.vertexShader=`attribute vec3 surface; varying vec3 finishData; varying vec3 sitePosition; varying vec2 siteUV;
`+t.vertexShader.replace(`#include <begin_vertex>`,`
        #include <begin_vertex>
        finishData=vec3(surface.xy,surface.z*255.);
        siteUV=uv;
        sitePosition=position;
      `),t.fragmentShader=`uniform sampler2D patina; varying vec3 finishData; varying vec3 sitePosition; varying vec2 siteUV;
`+t.fragmentShader.replace(`#include <roughnessmap_fragment>`,`
        #include <roughnessmap_fragment>
        vec2 faceUV=sitePosition.xy+vec2(.78,.63)*sitePosition.z;
        faceUV.y-=.16*sitePosition.x;
        float glaze=1.-smoothstep(.35,.442,finishData.x);
        float mottling=texture2D(patina,faceUV*.22).g;
        float grain=texture2D(patina,faceUV*1.33).r;
        float weathering=clamp(.74+1.17*mottling+.68*grain,.78,1.25);
        diffuseColor.rgb*=mix(weathering,.69+.33*weathering,glaze);
        roughnessFactor=clamp(finishData.x+.12*(grain-.12)+.19*(mottling-.12),.19,.98);
        vec2 footprint=fwidth(siteUV);
        if(finishData.z>1.5){
          bool street=finishData.z>2.5;
          bool windows=finishData.z>3.5;
          vec2 cell=windows?vec2(2.8,3.45):street?vec2(1.17,.71):vec2(.57,.268);
          vec2 grid=siteUV/cell;
          if(!windows)grid.x+=.5*mod(floor(grid.y),2.);
          vec2 tile=floor(grid);
          vec3 seed=fract(vec3(tile.xyx)*vec3(.1031,.1030,.0973));
          seed+=dot(seed,seed.yzx+33.33);
          float shade=fract((seed.x+seed.y)*seed.z)-.5;
          vec2 px=max(footprint/cell,vec2(.001));
          float visibility=1.-smoothstep(.62,2.1,max(px.x,px.y));
          vec2 edge=abs(fract(grid)-.5);
          if(windows){
            vec2 win=1.-smoothstep(vec2(.327,.25)-px*.44,vec2(.327,.25)+px*.44,edge);
            diffuseColor.rgb*=mix(vec3(.86),vec3(1.)-win.x*win.y*vec3(.49,.4,.34)+.22*shade,visibility);
          }else{
            vec2 g=smoothstep(.475-px*.54,.495+px*.41,edge);
            float mortar=max(g.x,g.y);
            diffuseColor.rgb*=1.+visibility*((street?.19:.39)*shade-.39*mortar);
          }
        }
      `).replace(`#include <normal_fragment_maps>`,`
        #include <normal_fragment_maps>
        vec3 side=dFdx(vViewPosition)*dFdy(siteUV.y)-dFdy(vViewPosition)*dFdx(siteUV.y);
        if(finishData.z>.5&&finishData.z<1.5){
          float f=1.-smoothstep(.34,1.14,footprint.x/.276);
          float rib=6.2831853*siteUV.x/.276;
          float edge=cos(rib);
          float course=(1.-smoothstep(.35,.89,footprint.y/.33))*cos(siteUV.y*19.04);
          diffuseColor.rgb*=1.26+f*(.29*edge+.09*edge*edge)+.096*course;
          normal=normalize(normal+side*inversesqrt(max(1.e-12,dot(side,side)))*sin(rib)*f*.45);
          // Unresolved tile rolls act as a wider lobe in the distance.
          // Otherwise an entire palace roof facet can flash white at noon.
          roughnessFactor+=.048*(1.-f)+.198*smoothstep(138.,465.,length(vViewPosition));
        }
      `).replace(`#include <aomap_fragment>`,`
        #include <aomap_fragment>
        // The porch is open at the sides. Do not darken direct sun or multiply
        // a shadow into the reflected direct term a second time.
        // At grazing angles the tile facets are subpixel. Integrate the
        // narrow specular streak rather than painting a whole hip mirror-white.
        float unresolvable=glaze*smoothstep(108.,318.,length(vViewPosition));
        reflectedLight.directSpecular*=1.-.78*unresolvable;
        float opening=finishData.y;
        reflectedLight.indirectDiffuse*=opening;
        reflectedLight.indirectSpecular*=opening*mix(opening,1.,glaze);
      `)},t}function dt(){let e=new w({color:3626588,metalness:0,roughness:.245,side:2});return e.onBeforeCompile=e=>{e.vertexShader=`varying vec2 lakeUV;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 lakeUV=position.xz;`),e.fragmentShader=`varying vec2 lakeUV;
`+e.fragmentShader.replace(`#include <normal_fragment_maps>`,`
      #include <normal_fragment_maps>
      vec2 ripple=vec2(
        sin(lakeUV.x*.91+lakeUV.y*5.89+sin(lakeUV.x*4.3)),
        sin(lakeUV.y*7.2+sin(lakeUV.x*1.6+lakeUV.y)*1.75));
      float visibility=1.-smoothstep(.62,2.7,length(fwidth(lakeUV)));
      normal=normalize(normal+mat3(viewMatrix)*vec3(.006*ripple.x,0.,.009*ripple.y)*visibility);
    `)},e}var ft=class e extends S{constructor(t,n={}){super(t),this.isReflector=!0,this.type=`Reflector`,this.forceUpdate=!1,this.camera=new te;let r=this,i=n.color===void 0?new R(8355711):new R(n.color),a=n.textureWidth||512,o=n.textureHeight||512,s=n.clipBias||0,c=n.shader||e.ReflectorShader,l=n.multisample===void 0?4:n.multisample,u=new re,d=new U,p=new U,m=new U,g=new h,_=new U(0,0,-1),v=new k,y=new U,b=new U,x=new k,S=new h,C=this.camera,w=new f(a,o,{samples:l,type:L}),T=new A({name:c.name===void 0?`unspecified`:c.name,uniforms:z.clone(c.uniforms),fragmentShader:c.fragmentShader,vertexShader:c.vertexShader});T.uniforms.tDiffuse.value=w.texture,T.uniforms.color.value=i,T.uniforms.textureMatrix.value=S,this.material=T,this.onBeforeRender=function(e,t,n){if(p.setFromMatrixPosition(r.matrixWorld),m.setFromMatrixPosition(n.matrixWorld),g.extractRotation(r.matrixWorld),d.set(0,0,1),d.applyMatrix4(g),y.subVectors(p,m),y.dot(d)>0&&this.forceUpdate===!1)return;y.reflect(d).negate(),y.add(p),g.extractRotation(n.matrixWorld),_.set(0,0,-1),_.applyMatrix4(g),_.add(m),b.subVectors(p,_),b.reflect(d).negate(),b.add(p),C.position.copy(y),C.up.set(0,1,0),C.up.applyMatrix4(g),C.up.reflect(d),C.lookAt(b),C.far=n.far,C.updateMatrixWorld(),C.projectionMatrix.copy(n.projectionMatrix),S.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),S.multiply(C.projectionMatrix),S.multiply(C.matrixWorldInverse),S.multiply(r.matrixWorld),u.setFromNormalAndCoplanarPoint(d,p),u.applyMatrix4(C.matrixWorldInverse),v.set(u.normal.x,u.normal.y,u.normal.z,u.constant);let i=C.projectionMatrix;x.x=(Math.sign(v.x)+i.elements[8])/i.elements[0],x.y=(Math.sign(v.y)+i.elements[9])/i.elements[5],x.z=-1,x.w=(1+i.elements[10])/i.elements[14],v.multiplyScalar(2/v.dot(x)),i.elements[2]=v.x,i.elements[6]=v.y,i.elements[10]=v.z+1-s,i.elements[14]=v.w,r.visible=!1;let a=e.getRenderTarget(),o=e.xr.enabled,c=e.shadowMap.autoUpdate;e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,e.setRenderTarget(w),e.state.buffers.depth.setMask(!0),e.autoClear===!1&&e.clear(),e.render(t,C),e.xr.enabled=o,e.shadowMap.autoUpdate=c,e.setRenderTarget(a);let l=n.viewport;l!==void 0&&e.state.viewport(l),r.visible=!0,this.forceUpdate=!1},this.getRenderTarget=function(){return w},this.dispose=function(){w.dispose(),r.material.dispose()}}};ft.ReflectorShader={name:`ReflectorShader`,uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};function pt(e,t){let n=new ft(new I(790,48),{textureWidth:t?320:704,textureHeight:t?320:424,multisample:0,clipBias:8e-5,shader:{name:`Moat reflection`,uniforms:ft.ReflectorShader.uniforms,vertexShader:`uniform mat4 textureMatrix;
        varying vec4 mirror;
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          mirror=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,fragmentShader:`uniform sampler2D tDiffuse;
        varying vec4 mirror;
        varying vec3 world;
        float randomAt(vec2 p){
          vec3 f=fract(p.xyx*vec3(.1031,.1030,.0973));
          f+=dot(f,f.yzx+19.19);
          return fract((f.x+f.y)*f.z);
        }
        float noise(vec2 p){
          vec2 u=floor(p),f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(randomAt(u),randomAt(u+vec2(1,0)),f.x),
            mix(randomAt(u+vec2(0,1)),randomAt(u+vec2(1)),f.x),f.y)-.5;
        }
        void main(){
          vec2 p=world.xz;
          vec2 uv=mirror.xy/mirror.w;
          vec3 view=normalize(cameraPosition-world);
          float fresnel=pow(1.-abs(view.y),3.6);
          float detail=1.-smoothstep(1.6,7.,length(fwidth(p)));
          float a=noise(p*vec2(.44,1.93)),b=noise(p*vec2(.83,4.36));
          float c=noise(p*.128+49.);
          vec2 offset=vec2(.004*(c-b),.039*a+.022*b+.016*c)*(.3+.7*detail);
          vec2 q=clamp(uv+offset,.002,.998);
          vec3 reflected=texture2D(tDiffuse,q).rgb*.56;
          reflected+=.22*texture2D(tDiffuse,clamp(q+vec2(.002,.012),.002,.998)).rgb;
          reflected+=.22*texture2D(tDiffuse,clamp(q-vec2(.002,.012),.002,.998)).rgb;
          reflected=min(reflected,vec3(2.));
          vec3 base=vec3(.055,.115,.127)*(.86+.24*c+.12*b);
          vec3 result=mix(base,reflected*vec3(.68,.83,.86),.29+.45*fresnel);
          result+=vec3(.034,.043,.055)*(.76+detail*(a+b));
          gl_FragColor=vec4(result,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}});return n.rotation.x=-Math.PI/2,n.position.set(-4,-.756,228.5),n.camera.layers.set(3),n.name=`筒子河倒影`,e.add(n),n}var mt=class e extends S{constructor(){let t=e.SkyShader,n=new A({name:t.name,uniforms:z.clone(t.uniforms),vertexShader:t.vertexShader,fragmentShader:t.fragmentShader,side:1,depthWrite:!1});super(new H(1,1,1),n),this.isSky=!0}};mt.SkyShader={name:`SkyShader`,uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},sunPosition:{value:new U},up:{value:new U(0,1,0)}},vertexShader:`
		uniform vec3 sunPosition;
		uniform float rayleigh;
		uniform float turbidity;
		uniform float mieCoefficient;
		uniform vec3 up;

		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		// constants for atmospheric scattering
		const float e = 2.71828182845904523536028747135266249775724709369995957;
		const float pi = 3.141592653589793238462643383279502884197169;

		// wavelength of used primaries, according to preetham
		const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
		// this pre-calculation replaces older TotalRayleigh(vec3 lambda) function:
		// (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
		const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

		// mie stuff
		// K coefficient for the primaries
		const float v = 4.0;
		const vec3 K = vec3( 0.686, 0.678, 0.666 );
		// MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
		const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

		// earth shadow hack
		// cutoffAngle = pi / 1.95;
		const float cutoffAngle = 1.6110731556870734;
		const float steepness = 1.5;
		const float EE = 1000.0;

		float sunIntensity( float zenithAngleCos ) {
			zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
			return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
		}

		vec3 totalMie( float T ) {
			float c = ( 0.2 * T ) * 10E-18;
			return 0.434 * c * MieConst;
		}

		void main() {

			vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
			vWorldPosition = worldPosition.xyz;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			gl_Position.z = gl_Position.w; // set z to camera.far

			vSunDirection = normalize( sunPosition );

			vSunE = sunIntensity( dot( vSunDirection, up ) );

			vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

			float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

			// extinction (absorption + out scattering)
			// rayleigh coefficients
			vBetaR = totalRayleigh * rayleighCoefficient;

			// mie coefficients
			vBetaM = totalMie( turbidity ) * mieCoefficient;

		}`,fragmentShader:`
		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		uniform float mieDirectionalG;
		uniform vec3 up;

		// constants for atmospheric scattering
		const float pi = 3.141592653589793238462643383279502884197169;

		const float n = 1.0003; // refractive index of air
		const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

		// optical length at zenith for molecules
		const float rayleighZenithLength = 8.4E3;
		const float mieZenithLength = 1.25E3;
		// 66 arc seconds -> degrees, and the cosine of that
		const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

		// 3.0 / ( 16.0 * pi )
		const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
		// 1.0 / ( 4.0 * pi )
		const float ONE_OVER_FOURPI = 0.07957747154594767;

		float rayleighPhase( float cosTheta ) {
			return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
		}

		float hgPhase( float cosTheta, float g ) {
			float g2 = pow( g, 2.0 );
			float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
			return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
		}

		void main() {

			vec3 direction = normalize( vWorldPosition - cameraPosition );

			// optical length
			// cutoff angle at 90 to avoid singularity in next formula.
			float zenithAngle = acos( max( 0.0, dot( up, direction ) ) );
			float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
			float sR = rayleighZenithLength * inverse;
			float sM = mieZenithLength * inverse;

			// combined extinction factor
			vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

			// in scattering
			float cosTheta = dot( direction, vSunDirection );

			float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
			vec3 betaRTheta = vBetaR * rPhase;

			float mPhase = hgPhase( cosTheta, mieDirectionalG );
			vec3 betaMTheta = vBetaM * mPhase;

			vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
			Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - dot( up, vSunDirection ), 5.0 ), 0.0, 1.0 ) );

			// nightsky
			float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
			float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
			vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
			vec3 L0 = vec3( 0.1 ) * Fex;

			// composition + solar disc
			float sundisk = smoothstep( sunAngularDiameterCos, sunAngularDiameterCos + 0.00002, cosTheta );
			L0 += ( vSunE * 19000.0 * Fex ) * sundisk;

			vec3 texColor = ( Lin + L0 ) * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

			vec3 retColor = pow( texColor, vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) );

			gl_FragColor = vec4( retColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};var ht=`
      float hash(float k){return fract(sin(k*35.511)*7742.64);}
      float ridge(float k){float u=fract(k);return mix(hash(floor(k)),hash(floor(k)+1.),smoothstep(0.,1.,u));}`,gt=`
        float angle=sin(a*.5)*sin(a*.5)+.25*sin(2.*a);
        float west=.27+.73*smoothstep(.0,1.,-d.x-.6*d.z);
        for(int i=0;i<3;i++){
          float f=float(i);
          float v=angle*49.+f*48.;
          float h=(.022*ridge(v)+.049*ridge(v*.27)+.009*ridge(v*4.)+.003*ridge(v*12.))*west-.010*f;
          c=mix(c,mix(fogCol,vec3(.27,.32,.43),.26+f*.13),(1.0-smoothstep(h-.002,h+.002,d.y))*.82);
        }
        c=mix(fogCol,c,smoothstep(-.028,.022,d.y));`;function _t(e){let t=Math.cos(e.elevation);return new U(t*Math.sin(e.azimuth),Math.sin(e.elevation),t*Math.cos(e.azimuth))}function vt(e,n){let r=e.altitude,i=l(2,29,r),a=l(-.25,5,r),o=l(-.5,9,r),s=(e,t,n)=>new R(e).lerp(new R(t),o).lerp(new R(n),i);return{azimuth:e.yaw,elevation:e.elevation,sky:s(10994164,13229311,12705279),earth:s(11434869,16765098,16768962),ambient:t(.84,1.38,o),sun:s(16741435,16764558,16773855),power:a*t(5.46,3.95,i),haze:s(16036252,16766636,13492725),fog:t(93e-5,59e-5,o),exposure:t(1.19,1.03,o),ibl:n.ibl*t(.59,1.05,o),u:n.u}}function yt(e){let t=new mt;t.name=`北京 · 日照模拟`,t.scale.setScalar(10400),t.layers.enable(3),t.renderOrder=10,t.frustumCulled=!1;let n=t.material;return n.uniforms.fogCol=e,n.uniforms.turbidity.value=3.65,n.uniforms.rayleigh.value=1.85,n.uniforms.mieCoefficient.value=.0042,n.uniforms.mieDirectionalG.value=.845,n.fragmentShader=`uniform vec3 fogCol;
`+ht+`
`+n.fragmentShader.replace(`gl_FragColor = vec4( retColor, 1.0 );`,`
      vec3 d=direction;
      float a=atan(d.x,d.z);
      // Keep the in-scattered sky within the exposure of the landscape.
      // Restore the solar disc separately so it remains distinct in the haze.
      float low=1.-smoothstep(.025,.395,vSunDirection.y);
      float air=1.-smoothstep(.025,.38,d.y);
      float r=length(direction-vSunDirection);
      vec3 c=retColor*retColor*vec3(.38,.49,.81);
      float warmth=low*pow(air,.57);
      vec3 peak=mix(vec3(1.75,2.03,2.9),vec3(1.52,.48,.19),warmth);
      c=c/(1.+c/peak);
      c*=1.-warmth*vec3(0.,.27,.62);
      c+=low*air*vec3(.15,.031,.012);
      c=mix(fogCol,c,smoothstep(-.009,.083,d.y));
      vec3 tint=mix(vec3(1.,.97,.89),vec3(1.,.55,.157),low);
      float radius=.00465;
      float aa=clamp(fwidth(r),.00025,.0026);
      float disk=1.-smoothstep(radius-aa,radius+aa,r);
      c+=tint*(disk*27.+.62*exp(-r*32.)+.42*exp(-r*105.));
      ${gt}
      gl_FragColor=vec4(c,1.);
    `),t.visible=!1,t}var bt=[{name:`夕照`,key:`sunset`,brightness:.33,azimuth:-.634,elevation:.307,haze:16107926,fog:.00103,sky:16773595,earth:13095663,ambient:1.4,sun:16764803,power:4.5},{name:`晴昼`,key:`afternoon`,brightness:2.14,azimuth:1.75,elevation:.83,haze:13951199,fog:71e-5,sky:13623807,earth:15912887,ambient:1.91,sun:16772556,power:2.7},{name:`暮色`,key:`dusk_2`,brightness:.46,azimuth:-1.52,elevation:.24,haze:12231596,fog:.00108,sky:11648485,earth:9335154,ambient:1.4,sun:16292193,power:1.7}];function xt(e,t,n){fe.fog_fragment=`
    #ifdef USE_FOG
      float scaledDistance = fogDensity * max(0.0,vFogDepth-9.);
      float strength = 1.0-exp(-.255*scaledDistance-.397*scaledDistance*scaledDistance);
      vec3 nearHaze=mix(vec3(.238,.283,.35),fogColor,smoothstep(.34,2.37,scaledDistance));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,nearHaze,strength);
    #endif
  `;let r=new y,i=new le;e.add(r,i,i.target),i.castShadow=!0;let s=i.shadow,c=s.camera;s.mapSize.setScalar(Math.min(t.capabilities.maxTextureSize,n?2048:4096)),s.bias=-21e-5,s.normalBias=.041,s.radius=2.17;let l=n?112:134;Object.assign(c,{left:-l,right:l,top:l,bottom:-l,near:5,far:670}),c.updateProjectionMatrix(),t.shadowMap.enabled=!0,t.shadowMap.type=1,t.shadowMap.autoUpdate=!1;let u=new st,d=new Map,f=t.extensions.has(`EXT_color_buffer_float`),m=f&&!new URLSearchParams(location.search).has(`classic`),h={value:+!!m},g={skyTex:{value:null},yaw:{value:0},intensity:{value:1},fogCol:{value:new R},sunset:{value:1},warm:{value:1},realistic:h,sunU:{value:.6}},_=new S(new F(5500,48,24),new A({side:1,depthWrite:!1,uniforms:g,vertexShader:`varying vec3 vDir;
      void main(){
        vDir=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
        gl_Position.z=gl_Position.w;
      }`,fragmentShader:`varying vec3 vDir;
      uniform sampler2D skyTex;
      uniform float yaw,intensity,sunset,realistic,sunU,warm;
      uniform vec3 fogCol;
      ${ht}
      float noise2(vec2 p){
        vec2 v=fract(p); v=v*v*(3.-2.*v);
        float q=dot(floor(p),vec2(1.,317.));
        return mix(mix(hash(q),hash(q+1.),v.x),mix(hash(q+317.),hash(q+318.),v.x),v.y);
      }
      float cloud(vec2 uv){
        float s=0.,amp=.54;
        for(int i=0;i<5;i++){
          s+=amp*noise2(uv);
          uv=mat2(1.72,-1.01,1.01,1.72)*uv+17.1;
          amp*=.51;
        }
        return s;
      }
      void main(){
        vec3 d=normalize(vDir);
        float a=atan(d.x,d.z);
        float x=(a-yaw)/6.28318530718;
        vec2 uv=vec2(fract(sunU+x*(1.-2.*realistic)),.50+asin(clamp(d.y,-1.,1.))/3.14159265);
        vec3 c=texture2D(skyTex,uv).rgb*intensity;
        float glow=pow(max(0.,cos(a-yaw)),5.);
        if(warm>.01){
          float altitude=smoothstep(.018,.239,d.y);
          float air=smoothstep(.016,.078,d.y)*(1.-smoothstep(.078,.24,d.y));
          vec3 horizon=vec3(1.24,.63,.31)*(1.+.68*glow);
          vec3 blue=vec3(.43,.68,1.16);
          c*=mix(vec3(1.),mix(horizon,blue,altitude),warm);
          c+=warm*air*vec3(.32,.071,.015);
        }
        c*=mix(vec3(1.),vec3(1.26,.82,.55),sunset*(1.-smoothstep(.0,.34,d.y)));
        c=mix(c,c*vec3(.42,.75,1.23),sunset*(1.-glow)*smoothstep(.035,.21,d.y));
        c+=sunset*vec3(.69,.39,.07)*glow*exp(-abs(d.y-.1)*5.);
        if(d.y>.004 && realistic<.5){
          vec2 q=d.xz/(d.y+.09);
          float clouds=cloud(q*vec2(.97,1.39)+vec2(2.5,1.1));
          vec3 cloudLight=mix(vec3(1.25,1.35,1.55),vec3(2.5,1.1,.52),sunset);
          c=mix(c,cloudLight,smoothstep(.53,.74,clouds)*smoothstep(.01,.08,d.y)*.57);
        }
        vec3 solar=vec3(sin(yaw)*.994,.109,cos(yaw)*.994);
        float r=length(solar-d);
        c+=sunset*vec3(1.5,.66,.14)*(.0013/(.00031+r*r)+.5*exp(-r*14.));
        c+=sunset*vec3(9.,6.,3.)*(1.-smoothstep(.012,.014,r));
        c=mix(fogCol,c,smoothstep(-.004,.08,d.y));
      ${gt}
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));_.renderOrder=10,_.frustumCulled=!1,_.layers.enable(3),e.add(_);let b=f?pt(e,n):null,x,C=0,w=-1,T=null,E=null,D,O;function k(t,n){n&&(O=n),T=t,e.traverse(e=>{e.isMesh&&((e.material===t.built||e.material===t.heritage)&&(e.material=m?t.heritage:t.built),(e.material===t.water||e.material===t.lake)&&(e.material=m?t.lake:t.water))})}function j(e,n,r){let a=_t(x);i.target.position.set(e,n,r),i.position.copy(i.target.position).addScaledVector(a,330),t.shadowMap.needsUpdate=!0}function M(o){w=o;let c=E?vt(E,ct[o]):m?ct[o]:bt[o];_.visible=!E,O?.(E?.season??`秋`),D&&(D.visible=!!E,E&&D.material.uniforms.sunPosition.value.copy(_t(c)).multiplyScalar(45e4));let l=d.get(o);x=c,g.skyTex.value=l.sky,g.intensity.value=c.brightness,g.yaw.value=c.azimuth,g.sunU.value=c.u??.6,g.sunset.value=+(!m&&o===0),g.fogCol.value.set(c.haze),g.warm.value=m&&o===0?1:0,h.value=+!!m,m?(l.probe??=lt(l.sky,n),e.environment=l.probe,e.environmentRotation.y=c.azimuth+(c.u-.75)*a,e.environmentIntensity=c.ibl):e.environment=null,t.toneMappingExposure=c.exposure??1.05,s.bias=m?-64e-6:-21e-5,s.normalBias=m?.026:.041,s.radius=m?1.65:2.17,r.color.set(c.sky),r.groundColor.set(c.earth),r.intensity=c.ambient,i.color.set(c.sun),i.intensity=c.power,e.fog?(e.fog.color.set(c.haze),e.fog.density=c.fog):e.fog=new p(c.haze,c.fog),j(...i.target.position.toArray())}async function N(e){let t=++C;if(!d.has(e)){let n=bt[e].key,r=await u.loadAsync(o(`/assets/qwantani_`+n+`_puresky_2k.hdr`));if(t!==C)return r.dispose(),!1;r.wrapS=v,d.set(e,{sky:r})}if(E=null,M(e),n)for(let[e,t]of d)e!==w&&(t.sky.dispose(),t.probe?.dispose(),d.delete(e));return!0}function P(t){++C,D||(D=yt(g.fogCol),e.add(D)),E=t,M(w)}function I(){!f||w<0||(m=!m,T&&k(T),M(w))}function L(e){if(!b)return;let t=e.position;b.visible=m&&(t.y>12||t.z>145)&&e.getWorldDirection(new U).z>-.1}return{change:N,center:j,bind:k,toggle:I,simulate:P,supported:f,realistic:h,reflect:L,get natural(){return m},get position(){return E}}}async function St(){let e=new V,t=await Promise.all([`brown_mud_leaves_01`,`grey_stone_path`,`stone_floor`,`mossy_rock`].map(async t=>{let n=await e.loadAsync(o(`/assets/`+t+`_diff_1k.jpg`));return n.wrapS=n.wrapT=v,n.colorSpace=T,n.anisotropy=4,n})),n=e=>new ne({map:t[e],vertexColors:!0,side:2}),r=e=>{let t=n(e);return t.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <map_fragment>`,`
        vec3 albedo=texture2D(map,vMapUv).rgb;
        float sat=dot(albedo,vec3(.29,.56,.15));
        vec2 uv=vMapUv*vec2(4.,8.);
        uv.x+=.5*mod(floor(uv.y),2.);
        float id=fract(sin(dot(floor(uv),vec2(6.299,97.223)))*42616.01);
        vec2 edge=min(fract(uv),1.-fract(uv))/max(.0005+fwidth(vMapUv)*vec2(4.,8.),vec2(.009,.018));
        float groove=1.-smoothstep(.03,1.02,min(edge.x,edge.y));
        float damp=texture2D(map,vMapUv*.33).g;
        vec3 stone=vec3(.887,.93,1.)*(.148+id*.094+sqrt(sat)*.36+.114*damp);
        diffuseColor.rgb*=stone*(1.-.48*groove);
      `)},t},i=new _({vertexColors:!0,side:2,shininess:30,specular:2169879});return i.userData.surface=!0,i.onBeforeCompile=e=>{e.uniforms.weathering={value:t[3]},e.vertexShader=`varying vec3 pWorld;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
 pWorld=position;`),e.fragmentShader=`uniform sampler2D weathering; varying vec3 pWorld;
`+e.fragmentShader.replace(`#include <color_fragment>`,`
      #include <color_fragment>
      vec2 plane=vec2(pWorld.x+.73*pWorld.z,pWorld.y+.67*pWorld.z-.42*pWorld.x);
      float t=texture2D(weathering,plane*.27).r;
      float u=texture2D(weathering,plane*1.53).b;
      diffuseColor.rgb*=.79+.49*sqrt(t)+.35*sqrt(u);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.37,.47,.16))),.061);
      // Reduce the value of shadowed roof undersides and courtyard skirting.
      diffuseColor.rgb*=.75+.25*smoothstep(-.5,1.8,pWorld.y);
    `)},{built:i,heritage:ut(t[3]),lake:dt(),earth:n(0),path:r(1),tile:r(2),rock:n(3),water:new _({color:5407114,shininess:62,specular:14477805,side:2}),isle:new ne({color:7435336,side:2})}}var Ct=new oe(-1,1,1,-1,0,1),wt=new class extends D{constructor(){super(),this.setAttribute(`position`,new x([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new x([0,2,0,0,2,0],2))}},Tt=class{constructor(e){this._mesh=new S(wt,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ct)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};function Et(e){if(!e.extensions.has(`EXT_color_buffer_float`)||e.capabilities.maxSamples<2)return(t,n)=>e.render(t,n);let t=new f(1,1,{type:L,depthTexture:new O(1,1,ee),samples:2}),n=new ce,r={frame:{value:t.texture},depthBuffer:{value:t.depthTexture},resolution:{value:n},cameraRange:{value:new ce},scale:{value:1}},i=new Tt(new A({uniforms:r,depthTest:!1,depthWrite:!1,vertexShader:`varying vec2 vUv;
    void main(){
      vUv=uv;
      gl_Position=vec4(position.xy,0.,1.);
    }`,fragmentShader:`varying vec2 vUv;
    uniform sampler2D frame, depthBuffer;
    uniform vec2 resolution, cameraRange;
    uniform float scale;
    float viewDepth(vec2 uv){
      float z=texture2D(depthBuffer,uv).r;
      return cameraRange.x*cameraRange.y/mix(cameraRange.y,cameraRange.x,z);
    }
    float nearSide(float diff,float len){
      return smoothstep(.025*len,.55*len,diff)*(1.-smoothstep(len*1.1,len*3.2,diff));
    }
    void main(){
      vec3 c=texture2D(frame,vUv).rgb;
      float z=viewDepth(vUv);
      float g=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float a=g*3.14159;
      vec2 dir=vec2(cos(a),sin(a));
      if(z<165.){
        float occ=0.;
        float px=clamp(scale/max(1.,z)*.6,2.6,31.);
        for(int i=0;i<7;i++){
          float k=.16+.155*float(i);
          vec2 offset=dir*(k*px)/resolution;
          float rad=k*px*z/scale+.003;
          float s=z-viewDepth(vUv+offset),t=z-viewDepth(vUv-offset);
          float w=smoothstep(.02,.78,(s+t)/rad);
          occ+=(nearSide(s,rad)+nearSide(t,rad))*w;
          dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
        }
        c*=1.-min(.43,occ*.073)*(1.-smoothstep(85.,165.,z));
      }
      float l=dot(c,vec3(.299,.587,.114));
      c=mix(vec3(l),c,.969);
      c+=vec3(.004,.008,.012)*(1.-smoothstep(.01,.25,l));
      c*=1.-.26*dot(vUv-.5,vUv-.5);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(g-.5)*.016;
    }`}));return(a,o)=>{e.getDrawingBufferSize(n),t.setSize(n.x,n.y),r.scale.value=o.projectionMatrix.elements[5]*n.y*.5,r.cameraRange.value.set(o.near,o.far),e.setRenderTarget(t),e.render(a,o),e.setRenderTarget(null),i.render(e)}}var Dt={9:[180,5],8:[180,14],1:[-.7,-5.8],2:[180,22],3:[180,23],7:[180,22],6:[180,23],13:[-109,5],14:[181,9],4:[179,9],5:[177,6]},Ot=Math.PI/180;function kt(e,t,n){let r=t-e;return e+Math.atan2(Math.sin(r),Math.cos(r))*n}var At=class{constructor(e,t=0,n=!1){this.route=e,this.playing=n,this.speed=1,this.visit(t)}get current(){return this.route.visits[this.index]}get next(){return this.route.visits[this.index+1]}get done(){return!this.next}get movingBetween(){return!this.done&&this.distance-this.current.d>7}get subject(){return this.movingBetween?this.next:this.current}get hint(){return this.movingBetween?c(this.current,this.next,this.distance):this.current.tip}visit(e){this.index=s(e,0,this.route.visits.length-1),this.distance=this.current.d,this.hold=this.index===0?1.8:4,this.offsetX=this.offsetY=0,this.done&&(this.playing=!1)}seek(e){this.distance=s(e,0,this.route.distance),this.index=this.route.visits.findLastIndex(e=>e.d<=this.distance+.001),this.hold=0,this.playing=!1,this.offsetX=this.offsetY=0}toggle(){this.done&&this.visit(0),this.playing=!this.playing,this.playing&&(this.hold=Math.min(this.hold,1))}step(e){if(!this.playing||this.done)return;if(this.offsetX*=Math.exp(-e*3),this.offsetY*=Math.exp(-e*3),this.hold>0){this.hold-=e;return}let t=this.next.d-this.distance,n=.46+.54*l(0,8,Math.min(t,this.distance-this.current.d));this.distance+=e*i[this.speed]*n,this.distance>=this.next.d&&this.visit(this.index+1)}pose(){let{sample:e}=this.route,n=this.distance,r=e(n),i=e(Math.min(n+6,this.next?.d??n)),a=e(Math.max(n-2,this.current.d)),o=Math.atan2(i.x-a.x,i.z-a.z),c=Math.atan2(i.y-a.y,Math.max(2,Math.hypot(i.x-a.x,i.z-a.z))),u=this.next&&this.next.d-n<n-this.current.d?this.next:this.current,d=Dt[u.spot]??(u.d===0?[u.spot===11?-90:90,4]:[u.spot===11?119:-93,11]),f=1-l(0,Math.min(11,(this.next?.d-this.current.d||24)*.44),Math.abs(n-u.d)),p=kt(o,d[0]*Ot,f)+this.offsetX,m=s(t(s(c*.6-.085,-.49,.35),d[1]*Ot,f)+this.offsetY,-1.25,1.25),h=(2*r.y+e(n-.65).y+e(n+.65).y)*.25+1.63;return{x:r.x,y:h,z:r.z,yaw:p,pitch:m,focus:u.spot===1?f:0,widen:[2,3,6,7,13].includes(u.spot)?f:0}}};function jt(e){let t=[],n=[],r=[],i=Math.ceil(e.distance/.36);for(let a=0;a<=i;a++){let o=e.distance*a/i,s=e.sample(o),c=e.sample(o-.6),l=e.sample(o+.6),u=Math.hypot(l.x-c.x,l.z-c.z)||1;for(let e of[-1,1])t.push(s.x+e*(l.z-c.z)*.245/u,s.y+.126,s.z-e*(l.x-c.x)*.245/u),n.push(e,o);if(a){let e=a*2;r.push(e-2,e-1,e,e,e-1,e+1)}}let a=new D;a.setAttribute(`position`,new x(t,3)),a.setAttribute(`uv`,new x(n,2)),a.setIndex(r);let o=new A({side:2,transparent:!0,depthWrite:!1,forceSinglePass:!0,uniforms:{progress:{value:0}},vertexShader:`varying vec2 coord;
      void main(){coord=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 coord; uniform float progress;
      void main(){
        float s=coord.y-progress;
        float edge=abs(coord.x);
        float chevron=abs(mod(coord.y+.23*edge,4.0)-2.);
        float arrow=(1.-smoothstep(.075,.106,chevron))*(1.-smoothstep(.77,.85,edge));
        float alpha=(1.-smoothstep(.85,1.,edge))*smoothstep(.5,1.8,s)*(1.-smoothstep(14.,30.,s));
        if(alpha<.01)discard;
        vec3 c=mix(vec3(1.,.46,.072),vec3(1.8,1.68,1.16),max(arrow,1.-smoothstep(.055,.15,edge)));
        gl_FragColor=vec4(c,alpha*(.41+arrow*.57));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),s=new S(a,o);return s.name=`游线标记`,s}var Mt=Math.PI/180,Nt=U;function Pt(e,r,a,o,c,l,u,d){let f=e.domElement,p=new Nt,m=new Nt,h=Et(e),g=matchMedia(`(prefers-reduced-motion: reduce)`).matches,_=`orbit`,v=0,y=0,b=0,x=0,S=0,C=46,w,T=!0,E=0,D=null,O=!1,k=new Set,A=0,j=0,M=null,N=null,P=-1,F=null,I=!1,L=new Nt(0,25,0),R=new Map,z={x:0,y:0},ee=()=>innerWidth<740;function B(){T=!0,w||=requestAnimationFrame(_e)}function te(){let t=Math.min(window.devicePixelRatio,1.8,Math.sqrt(246e4/(innerWidth*innerHeight)));e.setPixelRatio(t),e.setSize(innerWidth,innerHeight,!1),a.aspect=innerWidth/innerHeight,a.updateProjectionMatrix(),B()}function V(){return{idx:v,mode:_,tour:O,journey:M,excursion:F,sunView:I}}function ne(){M&&(r.remove(N),N.geometry.dispose(),N.material.dispose(),M=N=null,u.setRoute?.(null))}function H(){v=M.subject.spot,d.change(V()),d.progress?.(M),B()}function re(e,t=0,n=!1,i=null){ne(),O=!1,D=null,k.clear(),I=!1,A=j=z.x=z.y=0,_=`path`,S=0,C=ee()?79:69,M=i??new At(e,t,n),F=null,N=jt(e),r.add(N),u.setRoute?.(e),L.set(1e3,0,1e3),E=performance.now(),H()}function ie(e,t=!1){W(),M&&(F=M),fe(e,t)}function ae(e,t=!1){let n=e.yaw<-Math.PI/4?16:e.yaw>Math.PI/4?17:1;t&&!M?fe(n,!1,!0):(!I||v!==n)&&ie(n),I=!0;let r=n===16?-12.2:n===17?12.2:-.8,i=n===16?-6.2:n===17?-10.2:11.85;p.set(r,o.walkHeight(r,i)+1.76,i),b=e.yaw,x=s(e.elevation*.41-.034,-.035,.068),C=s(37+e.altitude*.51,37,54),d.change(V()),B()}function oe(){I&&(I=!1,d.change(V()))}function se(){F&&re(F.route,F.index,!1,F)}function ce(){F=null,d.change(V())}function le(e){M&&(M.playing=!1,M.visit(e),C=ee()?79:69,H())}function U(e){M&&(M.seek(e),H())}function ue(){M&&(M.toggle(),E=performance.now(),H())}function de(){M&&(M.speed=(M.speed+1)%i.length,H())}function fe(e,t=!1,r=!1){ne(),v=(e+n.length)%n.length;let i=n[v];if(_=t?`walk`:`orbit`,y=0,I=!1,k.clear(),z.x=z.y=0,t){let[e,t,n,r]=i.walk;b=n*Mt,x=r*Mt,S=0,C=ee()?77:65,p.set(e,o.walkHeight(e,t)+1.63,t)}else{let e=a.aspect<.86,t=new Nt(...e&&i.portrait?i.portrait:i.eye);p.set(...i.aim),e&&v===0&&(p.x=1.4,p.y=47.4);let n=p.clone().sub(t);b=Math.atan2(n.x,n.z),x=Math.asin(n.y/n.length()),S=n.length(),C=i.fov||46,i.pin?(p.copy(t),S=0,e&&(C+=5)):e&&i.portrait?C=s(28/a.aspect,48,69):e&&(S*=s((v===0?.76:1.01)/a.aspect,1,2.04))}D=!r&&!g?{eye:a.position.clone(),dir:a.getWorldDirection(new Nt),fov:a.fov,t:0}:null;let[l,u]=i.pin??[p.x,p.z];L.set(l,o.ground(l,u),u),c.center(...L.toArray()),d.change(V()),B()}function W(){O&&(O=!1,d.change(V())),M?.playing&&(M.playing=!1,H())}function pe(){M?ue():O?W():(O=!0,I=!1,_===`walk`&&fe(v),y=0,d.change(V()),B())}function G(e,t=!1){W(),fe(e,t)}function K(){M?(M.offsetX=M.offsetY=0,C=ee()?79:69,B()):G(v,_===`walk`)}function me(){G(v,_!==`walk`),_===`walk`&&d.notify(ee()||matchMedia(`(pointer:coarse)`).matches?`左侧摇杆行走 · 拖动画面转身`:`W A S D 行走 · 拖动转身 · Shift 加速 · Esc 返回`)}function he(e){W(),oe(),D=null,_!==`orbit`||n[v].pin?C=s(C+e*29,18,89):S=s(S*Math.exp(e),v===10?80:v===0?16:10,710),B()}function ge(e){let t=(e,t)=>Number(k.has(e))-Number(k.has(t)),n=t(`KeyW`,`KeyS`)+t(`ArrowUp`,`ArrowDown`)-z.y,r=t(`KeyD`,`KeyA`)+t(`ArrowRight`,`ArrowLeft`)+z.x;if(!n&&!r)return;let i=(k.has(`ShiftLeft`)||k.has(`ShiftRight`)?12:z.y||z.x?5.6:4.4)*e/Math.max(1,Math.hypot(n,r)),a=Math.max(1,Math.ceil(Math.abs(i)*Math.hypot(n,r)/.25));for(let e=0;e<a;e++){let e=p.x+(n*Math.sin(b)-r*Math.cos(b))*i/a,t=p.z+(n*Math.cos(b)+r*Math.sin(b))*i/a;o.canWalk(e,p.z)&&(p.x=e),o.canWalk(p.x,t)&&(p.z=t)}p.y=o.walkHeight(p.x,p.z)+1.63,p.distanceTo(L)>56&&(L.copy(p),c.center(...p.toArray()))}function _e(e){w=null;let i=Math.min(.16,(e-E)/1e3);E=e,O&&!D&&(y+=i,y>8.2?fe(v+1):g||(b+=i*(v===1?.014:.031))),_===`walk`&&!D&&ge(i);let f=0,F=0;if(M){let t=M.index;M.step(Math.max(0,i)),(t!==M.index||v!==M.subject.spot)&&H();let n=M.pose();b=n.yaw,x=n.pitch,p.set(n.x,n.y,n.z),f=n.focus,F=n.widen,N.material.uniforms.progress.value=M.distance,p.distanceTo(L)>46&&(L.copy(p),c.center(...L.toArray())),e-P>100&&(d.progress?.(M),P=e)}if(_===`orbit`&&(A||j)){let e=Math.min(S,180)*.00142;p.x=s(p.x+e*(Math.cos(b)*A+Math.sin(b)*j),-240,238),p.z=s(p.z+e*(-Math.sin(b)*A+Math.cos(b)*j),-385,400),A=j=0}m.set(Math.cos(x)*Math.sin(b),Math.sin(x),Math.cos(x)*Math.cos(b)),a.position.copy(p).addScaledVector(m,-S),a.position.y=Math.max(a.position.y,o.ground(a.position.x,a.position.z)+1.74);let R=s(C*t(1,.46,f)+F*(a.aspect<.78?7:0),16,93);if(D){D.t+=i;let e=D.eye.distanceTo(a.position),n=s(D.t/(.64+Math.min(e/200,.86))),r=n*n*(3-2*n);a.position.lerp(D.eye,1-r),a.position.y+=Math.sin(Math.PI*r)*Math.min(125,e*.37);let o=Math.atan2(D.dir.x,D.dir.z),c=o+Math.atan2(Math.sin(b-o),Math.cos(b-o))*r,l=t(Math.asin(D.dir.y),x,r)-Math.sin(Math.PI*r)*Math.min(.72,e/300);m.set(Math.sin(c)*Math.cos(l),Math.sin(l),Math.cos(c)*Math.cos(l)),R=t(D.fov,C,r),n===1&&(D=null)}a.fov=R,a.updateProjectionMatrix(),!D&&_===`orbit`&&S>0?a.lookAt(p):a.lookAt(m.clone().add(a.position)),l(a.position),c.reflect?.(a);let ee=r.fog.density;r.fog.density*=s(110/Math.max(110,a.position.y),.17,1),h(r,a),r.fog.density=ee;let te=_!==`orbit`||I?p:v===10?new Nt(0,0,-95):n[v].pin?new Nt(n[v].pin[0],0,n[v].pin[1]):p;u.refresh(v,te.x,te.z,b,M?.distance),T&&(T=!1,document.body.dataset.ready=`true`),(O||D||k.size||z.x||z.y||M?.playing)&&B()}f.addEventListener(`wheel`,e=>{e.preventDefault(),he(s(e.deltaY*.0015,-.45,.45))},{passive:!1}),f.oncontextmenu=e=>e.preventDefault(),f.onpointerdown=e=>{f.setPointerCapture(e.pointerId),R.set(e.pointerId,{x:e.clientX,y:e.clientY}),W()},f.onpointermove=e=>{let t=R.get(e.pointerId);if(!t)return;let n=e.clientX,r=e.clientY,i=n-t.x,a=r-t.y;if((i||a)&&oe(),R.size===2){let e=Array.from(R.values()).find(e=>e!==t);he(Math.log(Math.max(1,Math.hypot(e.x-t.x,e.y-t.y))/Math.max(1,Math.hypot(e.x-n,e.y-r))))}else e.buttons===2&&_===`orbit`&&S>0?(A+=i,j+=a):M?(M.offsetX+=i*.004,M.offsetY=s(M.offsetY+a*.004,-1.28,1.28)):(b+=i*.004,x=_===`walk`||S===0?s(x+a*.004,-1.36,1.36):s(x-a*.004,-1.51,.18));D=null,R.set(e.pointerId,{x:n,y:r}),B()},f.onpointercancel=f.onlostpointercapture=f.onpointerup=e=>R.delete(e.pointerId);let q=document.querySelector(`#stick`);function ve(e){let t=q.getBoundingClientRect(),n=e.clientX-t.x-t.width/2,r=e.clientY-t.y-t.height/2,i=Math.max(32,Math.hypot(n,r));z.x=n/i,z.y=r/i,q.firstChild.style.transform=`translate(`+z.x*30+`px,`+z.y*30+`px)`,B()}return q.onpointerdown=e=>{q.setPointerCapture(e.pointerId),ve(e)},q.onpointermove=e=>{q.hasPointerCapture(e.pointerId)&&ve(e)},q.onpointerup=q.onlostpointercapture=q.onpointercancel=()=>{z.x=z.y=0,q.firstChild.style.transform=``},window.addEventListener(`keydown`,e=>{if(!(e.metaKey||e.ctrlKey||e.altKey||document.querySelector(`dialog[open]`))&&!(e.code===`Escape`&&document.querySelector(`#sun-window:not([hidden]),#lights:not([hidden])`))&&(e.target?.tagName!==`INPUT`||e.code===`Escape`)){if(e.code===`KeyH`&&!e.repeat)d.clean();else if(e.code===`Escape`&&document.body.classList.contains(`clean`))d.clean();else if(M)e.code===`Escape`?G(v):e.code===`ArrowLeft`?le(M.index-+!M.movingBetween):e.code===`ArrowRight`?le(M.index+1):e.code===`Space`&&e.target?.tagName!==`BUTTON`?(e.preventDefault(),ue()):e.code===`KeyM`&&!e.repeat?d.openMap():e.code===`KeyR`&&!e.repeat&&K();else if(e.code===`Escape`&&_===`walk`)G(v);else if(e.code===`Escape`)W();else if(e.code===`KeyR`&&!e.repeat&&K(),e.code===`KeyM`&&!e.repeat&&d.openMap(),_===`orbit`&&e.code===`ArrowLeft`)G(v-1);else if(_===`orbit`&&e.code===`ArrowRight`)G(v+1);else if(/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)){if(_===`orbit`&&e.shiftKey&&e.code.startsWith(`Shift`))return;_===`orbit`&&(W(),fe(v,!0,!0)),k.add(e.code),e.preventDefault(),B()}}}),window.addEventListener(`keyup`,e=>k.delete(e.code)),window.addEventListener(`blur`,()=>{k.clear(),R.clear(),q.onpointerup()}),window.addEventListener(`resize`,te),te(),fe(0,!1,!0),{go:G,state:V,toggleWalk:me,toggleTour:pe,stop:W,reset:K,invalidate:B,follow:re,visit:le,seek:U,play:ue,pace:de,explore:ie,rejoin:se,dismiss:ce,lookAtSun:ae,releaseSun:oe}}async function Ft(e,t,n,r){let i=new u,a=new te(46,innerWidth/innerHeight,.12,7e3),o=new de({canvas:e,antialias:!0,powerPreference:`high-performance`});o.toneMapping=4,o.toneMappingExposure=1.05;let s=xt(i,o,innerWidth<680),[c]=await Promise.all([St(),s.change(0)]);$e(i,t,c),nt(i,t,c);let l=He(i,t,c),d=ot(i,t,c,s.realistic);s.bind(c,d);let f=Pt(o,i,a,t,s,l,n,r);return e.addEventListener(`webglcontextrestored`,()=>{o.shadowMap.needsUpdate=!0,f.invalidate()}),{renderer:o,scene:i,camera:a,nav:f,light:s,weathers:bt}}export{Ft as loadWorld};