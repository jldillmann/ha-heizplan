/* heizplan-card 1.6.0 – built from frontend/, do not edit */
var Qt=globalThis,en=Qt.ShadowRoot&&(Qt.ShadyCSS===void 0||Qt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,_r=Symbol(),Ws=new WeakMap,Rt=class{constructor(t,n,r){if(this._$cssResult$=!0,r!==_r)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(en&&t===void 0){let r=n!==void 0&&n.length===1;r&&(t=Ws.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&Ws.set(n,t))}return t}toString(){return this.cssText}},Ks=e=>new Rt(typeof e=="string"?e:e+"",void 0,_r),M=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((r,s,i)=>r+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[i+1],e[0]);return new Rt(n,e,_r)},js=(e,t)=>{if(en)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let r=document.createElement("style"),s=Qt.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=n.cssText,e.appendChild(r)}},kr=en?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let r of t.cssRules)n+=r.cssText;return Ks(n)})(e):e;var{is:Ml,defineProperty:zl,getOwnPropertyDescriptor:Ll,getOwnPropertyNames:Dl,getOwnPropertySymbols:Nl,getPrototypeOf:Ol}=Object,tn=globalThis,Fs=tn.trustedTypes,Vl=Fs?Fs.emptyScript:"",Ul=tn.reactiveElementPolyfillSupport,Tt=(e,t)=>e,Er={toAttribute(e,t){switch(t){case Boolean:e=e?Vl:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Gs=(e,t)=>!Ml(e,t),Ys={attribute:!0,type:String,converter:Er,reflect:!1,useDefault:!1,hasChanged:Gs};Symbol.metadata??=Symbol("metadata"),tn.litPropertyMetadata??=new WeakMap;var $e=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Ys){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,n);s!==void 0&&zl(this.prototype,t,s)}}static getPropertyDescriptor(t,n,r){let{get:s,set:i}=Ll(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:s,set(o){let a=s?.call(this);i?.call(this,o),this.requestUpdate(t,a,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Ys}static _$Ei(){if(this.hasOwnProperty(Tt("elementProperties")))return;let t=Ol(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Tt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Tt("properties"))){let n=this.properties,r=[...Dl(n),...Nl(n)];for(let s of r)this.createProperty(s,n[s])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[r,s]of n)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[n,r]of this.elementProperties){let s=this._$Eu(n,r);s!==void 0&&this._$Eh.set(s,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)n.unshift(kr(s))}else t!==void 0&&n.push(kr(t));return n}static _$Eu(t,n){let r=n.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let r of n.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return js(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,r){this._$AK(t,r)}_$ET(t,n){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let i=(r.converter?.toAttribute!==void 0?r.converter:Er).toAttribute(n,r.type);this._$Em=t,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(t,n){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let i=r.getPropertyOptions(s),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Er;this._$Em=s;let a=o.fromAttribute(n,i.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(t,n,r,s=!1,i){if(t!==void 0){let o=this.constructor;if(s===!1&&(i=this[t]),r??=o.getPropertyOptions(t),!((r.hasChanged??Gs)(i,n)||r.useDefault&&r.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,r))))return;this.C(t,n,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:r,reflect:s,wrapped:i},o){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(n=void 0),this._$AL.set(t,n)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,i]of r){let{wrapped:o}=i,a=this[s];o!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,i,a)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(n)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};$e.elementStyles=[],$e.shadowRootOptions={mode:"open"},$e[Tt("elementProperties")]=new Map,$e[Tt("finalized")]=new Map,Ul?.({ReactiveElement:$e}),(tn.reactiveElementVersions??=[]).push("2.1.2");var Ar=globalThis,qs=e=>e,nn=Ar.trustedTypes,Is=nn?nn.createPolicy("lit-html",{createHTML:e=>e}):void 0,Rr="$lit$",Se=`lit$${Math.random().toFixed(9).slice(2)}$`,Tr="?"+Se,Bl=`<${Tr}>`,Ge=document,Pt=()=>Ge.createComment(""),Mt=e=>e===null||typeof e!="object"&&typeof e!="function",Cr=Array.isArray,ti=e=>Cr(e)||typeof e?.[Symbol.iterator]=="function",Hr=`[ 	
\f\r]`,Ct=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Zs=/-->/g,Xs=/>/g,Fe=RegExp(`>|${Hr}(?:([^\\s"'>=/]+)(${Hr}*=${Hr}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Js=/'/g,Qs=/"/g,ni=/^(?:script|style|textarea|title)$/i,Pr=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),u=Pr(1),C=Pr(2),zc=Pr(3),J=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),ei=new WeakMap,Ye=Ge.createTreeWalker(Ge,129);function ri(e,t){if(!Cr(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Is!==void 0?Is.createHTML(t):t}var si=(e,t)=>{let n=e.length-1,r=[],s,i=t===2?"<svg>":t===3?"<math>":"",o=Ct;for(let a=0;a<n;a++){let l=e[a],p,c,d=-1,f=0;for(;f<l.length&&(o.lastIndex=f,c=o.exec(l),c!==null);)f=o.lastIndex,o===Ct?c[1]==="!--"?o=Zs:c[1]!==void 0?o=Xs:c[2]!==void 0?(ni.test(c[2])&&(s=RegExp("</"+c[2],"g")),o=Fe):c[3]!==void 0&&(o=Fe):o===Fe?c[0]===">"?(o=s??Ct,d=-1):c[1]===void 0?d=-2:(d=o.lastIndex-c[2].length,p=c[1],o=c[3]===void 0?Fe:c[3]==='"'?Qs:Js):o===Qs||o===Js?o=Fe:o===Zs||o===Xs?o=Ct:(o=Fe,s=void 0);let h=o===Fe&&e[a+1].startsWith("/>")?" ":"";i+=o===Ct?l+Bl:d>=0?(r.push(p),l.slice(0,d)+Rr+l.slice(d)+Se+h):l+Se+(d===-2?a:h)}return[ri(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},zt=class e{constructor({strings:t,_$litType$:n},r){let s;this.parts=[];let i=0,o=0,a=t.length-1,l=this.parts,[p,c]=si(t,n);if(this.el=e.createElement(p,r),Ye.currentNode=this.el.content,n===2||n===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=Ye.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(Rr)){let f=c[o++],h=s.getAttribute(d).split(Se),g=/([.?@])?(.*)/.exec(f);l.push({type:1,index:i,name:g[2],strings:h,ctor:g[1]==="."?sn:g[1]==="?"?on:g[1]==="@"?an:Ie}),s.removeAttribute(d)}else d.startsWith(Se)&&(l.push({type:6,index:i}),s.removeAttribute(d));if(ni.test(s.tagName)){let d=s.textContent.split(Se),f=d.length-1;if(f>0){s.textContent=nn?nn.emptyScript:"";for(let h=0;h<f;h++)s.append(d[h],Pt()),Ye.nextNode(),l.push({type:2,index:++i});s.append(d[f],Pt())}}}else if(s.nodeType===8)if(s.data===Tr)l.push({type:2,index:i});else{let d=-1;for(;(d=s.data.indexOf(Se,d+1))!==-1;)l.push({type:7,index:i}),d+=Se.length-1}i++}}static createElement(t,n){let r=Ge.createElement("template");return r.innerHTML=t,r}};function qe(e,t,n=e,r){if(t===J)return t;let s=r!==void 0?n._$Co?.[r]:n._$Cl,i=Mt(t)?void 0:t._$litDirective$;return s?.constructor!==i&&(s?._$AO?.(!1),i===void 0?s=void 0:(s=new i(e),s._$AT(e,n,r)),r!==void 0?(n._$Co??=[])[r]=s:n._$Cl=s),s!==void 0&&(t=qe(e,s._$AS(e,t.values),s,r)),t}var rn=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:r}=this._$AD,s=(t?.creationScope??Ge).importNode(n,!0);Ye.currentNode=s;let i=Ye.nextNode(),o=0,a=0,l=r[0];for(;l!==void 0;){if(o===l.index){let p;l.type===2?p=new ut(i,i.nextSibling,this,t):l.type===1?p=new l.ctor(i,l.name,l.strings,this,t):l.type===6&&(p=new ln(i,this,t)),this._$AV.push(p),l=r[++a]}o!==l?.index&&(i=Ye.nextNode(),o++)}return Ye.currentNode=Ge,s}p(t){let n=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,n),n+=r.strings.length-2):r._$AI(t[n])),n++}},ut=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,r,s){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=qe(this,t,n),Mt(t)?t===m||t==null||t===""?(this._$AH!==m&&this._$AR(),this._$AH=m):t!==this._$AH&&t!==J&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ti(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==m&&Mt(this._$AH)?this._$AA.nextSibling.data=t:this.T(Ge.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=zt.createElement(ri(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(n);else{let i=new rn(s,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=ei.get(t.strings);return n===void 0&&ei.set(t.strings,n=new zt(t)),n}k(t){Cr(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,s=0;for(let i of t)s===n.length?n.push(r=new e(this.O(Pt()),this.O(Pt()),this,this.options)):r=n[s],r._$AI(i),s++;s<n.length&&(this._$AR(r&&r._$AB.nextSibling,s),n.length=s)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let r=qs(t).nextSibling;qs(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Ie=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,r,s,i){this.type=1,this._$AH=m,this._$AN=void 0,this.element=t,this.name=n,this._$AM=s,this.options=i,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=m}_$AI(t,n=this,r,s){let i=this.strings,o=!1;if(i===void 0)t=qe(this,t,n,0),o=!Mt(t)||t!==this._$AH&&t!==J,o&&(this._$AH=t);else{let a=t,l,p;for(t=i[0],l=0;l<i.length-1;l++)p=qe(this,a[r+l],n,l),p===J&&(p=this._$AH[l]),o||=!Mt(p)||p!==this._$AH[l],p===m?t=m:t!==m&&(t+=(p??"")+i[l+1]),this._$AH[l]=p}o&&!s&&this.j(t)}j(t){t===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},sn=class extends Ie{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===m?void 0:t}},on=class extends Ie{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==m)}},an=class extends Ie{constructor(t,n,r,s,i){super(t,n,r,s,i),this.type=5}_$AI(t,n=this){if((t=qe(this,t,n,0)??m)===J)return;let r=this._$AH,s=t===m&&r!==m||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,i=t!==m&&(r===m||s);s&&this.element.removeEventListener(this.name,this,r),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},ln=class{constructor(t,n,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){qe(this,t)}},ii={M:Rr,P:Se,A:Tr,C:1,L:si,R:rn,D:ti,V:qe,I:ut,H:Ie,N:on,U:an,B:sn,F:ln},Wl=Ar.litHtmlPolyfillSupport;Wl?.(zt,ut),(Ar.litHtmlVersions??=[]).push("3.3.3");var un=(e,t,n)=>{let r=n?.renderBefore??t,s=r._$litPart$;if(s===void 0){let i=n?.renderBefore??null;r._$litPart$=s=new ut(t.insertBefore(Pt(),i),i,void 0,n??{})}return s._$AI(e),s};var Mr=globalThis,N=class extends $e{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=un(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return J}};N._$litElement$=!0,N.finalized=!0,Mr.litElementHydrateSupport?.({LitElement:N});var Kl=Mr.litElementPolyfillSupport;Kl?.({LitElement:N});(Mr.litElementVersions??=[]).push("4.2.2");var Ze={flow_min:{default:30,minimum:20,maximum:60,step:.5,unit:"°C"},flow_max:{default:60,minimum:30,maximum:80,step:.5,unit:"°C"},flow_base:{default:40,minimum:20,maximum:70,step:.5,unit:"°C"},curve_room:{default:20,minimum:15,maximum:25,step:.5,unit:"°C"},curve_slope:{default:1.2,minimum:.2,maximum:3,step:.1,unit:"K/K"},curve_exponent:{default:1.3,minimum:1,maximum:1.6,step:.05,unit:""},gain:{default:10,minimum:0,maximum:30,step:.5,unit:"K/K"},rise_lead:{default:0,minimum:0,maximum:180,step:5,unit:"min"},demand_min:{default:0,minimum:0,maximum:3,step:.1,unit:"K"},collect_time:{default:20,minimum:0,maximum:120,step:5,unit:"min"},block_min:{default:20,minimum:0,maximum:60,step:5,unit:"min"},min_burn:{default:10,minimum:0,maximum:30,step:1,unit:"min"},soft_start:{default:15,minimum:0,maximum:30,step:1,unit:"K"},run_pause:{default:0,minimum:0,maximum:120,step:5,unit:"min"},pause_below:{default:1,minimum:.1,maximum:5,step:.1,unit:"K"}},pt=["unavailable","unknown"];var _e=["flow_min","flow_max","flow_base","curve_room","curve_slope","curve_exponent","gain","rise_lead","demand_min","collect_time","block_min","min_burn","soft_start","run_pause","pause_below"],oi=[..._e,"curve_reference"],pn={mode:["off","observe","active"],curve_reference:["fixed","highest","average"],reason:["no_demand","demand","rise"],recommendation:["short_cycling","low_spread","pump_postrun"]};var ai="heizplan",zr=2e3,jl=3e4,Xe="Keine Verbindung zu Home Assistant";function Y(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function ue(e){return e.api_version===1}function li(e,t){let n=e.connection,r=!1,s=()=>r,i=!1,o=null,a,l=zr,p=0,c=()=>n.connected,d=()=>{p+=1;let w=o;o=null,w&&w().catch(()=>{})},f=()=>{clearTimeout(a),!s()&&(a=setTimeout(()=>{h()},l),l=Math.min(l*2,jl))},h=async()=>{if(s()||i||o)return;if(!c()){t.error(Xe);return}i=!0;let w=++p;try{let S=await n.subscribeMessage(v=>{if(w===p){if("stopped"in v){d(),t.error("Heizplan wird neu geladen …"),f();return}l=zr,t.update(v)}},{type:"heizplan/subscribe",partial:!0},{resubscribe:!1});s()||w!==p?await S().catch(()=>{}):o=S}catch(S){s()||(t.error(c()?Y(S):Xe),f())}finally{i=!1}},g=()=>{clearTimeout(a),d(),t.error(Xe)},b=()=>{clearTimeout(a),l=zr,h()};return n.addEventListener("disconnected",g),n.addEventListener("ready",b),h(),()=>{r=!0,clearTimeout(a),n.removeEventListener("disconnected",g),n.removeEventListener("ready",b),d()}}function ui(e){return e.callWS({type:"heizplan/state"})}var ct=class{constructor(t){this.hass=t}action(t,n,r){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:r})}call(t,n={}){return this.action(ai,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:ai,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}setHeatSourceMode(t,n){return this.action("select","select_option",{entity_id:t,option:n})}setHeatSourceParams(t){return this.call("set_heat_source_params",t)}addGasReading(t,n){return this.call("add_gas_reading",{value:t,...n===void 0?{}:{at:n}})}removeGasReading(t){return this.call("remove_gas_reading",{at:t})}setGasEnergy(t){return this.call("set_gas_energy",{energy:t})}async setBoilerParameter(t,n,r){let s=this.hass(),i=()=>s.connection.connected;if(!i())throw new Error(`${Xe}. Es wurde nichts gesendet.`);try{await s.callWS({type:"heizplan/set_boiler_parameter",parameter:t,value:n,expected:r})}catch(o){throw i()?o:new Error(`${Xe}. Ob der Wert übernommen wurde, ist unklar.`,{cause:o})}}setSwitch(t,n){return this.action("switch",n?"turn_on":"turn_off",{entity_id:t})}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var Fl={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},pi={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function E(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function dt(e){return`${Number.isInteger(e)?String(e):E(e)}°`}function ke(e){return e?Fl[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var G=e=>"preset"in e;function Z(e,t={}){if(!e)return"–";if(!G(e))return dt(e.temp);let n=t[e.preset];return n!==void 0?`${ke(e.preset)} ${dt(n)}`:ke(e.preset)}var Yl={sleep:"weather-night",eco:"leaf",away:"home-export-outline",boost:"rocket-launch",comfort:"sofa",home:"home-outline",activity:"run",baby:"baby-face-outline"};function ci(e,t){if(!e)return[];if(!G(e))return[{text:dt(e.temp)}];let n=t[e.preset],r=ke(e.preset),s=Yl[e.preset],i=n!==void 0?dt(n):void 0;return s?i?[{icon:s,text:i},{text:i},{icon:s,text:""}]:[{icon:s,text:r},{icon:s,text:""}]:i?[{text:`${r} ${i}`},{text:i},{text:r}]:[{text:r}]}var Dr=17,di=(e,t,n=6.6)=>t>=e.text.length*n+(e.icon?Dr:0)+8;var mi={stops:[[16,"#55769f"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#b5555f"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#62749a",activity:"#ebcb8b",baby:"#b48ead"}},hi={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#b93a44"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},dn={nord:{name:"Nordisch",...mi,active:hi},nord_kraeftig:{name:"Nordisch (kräftig)",...hi},nord_sanft:{name:"Nordisch (sanft)",...mi},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#dc3431",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#c93f52"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#c93f52",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},fi="nord",mn="var(--divider-color, #ccc)",Gl="#8d6e63";function fn(e){return dn[e??fi]??dn[fi]}var hn=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],xi=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function ql(e,t){if(e==null)return mn;let n=t.stops,r=n[0],s=n[n.length-1];if(!r||!s)return mn;if(e<=r[0])return r[1];if(e>=s[0])return s[1];for(let i=1;i<n.length;i++){let[o,a]=n[i];if(e<=o){let[l,p]=n[i-1],c=(e-l)/(o-l),d=hn(p),f=hn(a);return xi(d.map((h,g)=>h+((f[g]??h)-h)*c))}}return s[1]}function Je(e,t){return e?G(e)?t.presets[e.preset]??Gl:ql(e.temp,t):mn}function Il(e){if(!e.startsWith("#"))return e;let[t,n,r]=hn(e).map(g=>g/255),s=Math.max(t,n,r),i=Math.min(t,n,r),o=0,a=0,l=(s+i)/2;if(s!==i){let g=s-i;a=l>.5?g/(2-s-i):g/(s+i),o=s===t?(n-r)/g+(n<r?6:0):s===n?(r-t)/g+2:(t-n)/g+4,o/=6}let p=Math.min(1,a*1.45+.12),c=Math.max(.28,Math.min(.62,l*.94)),d=c<.5?c*(1+p):c+p-c*p,f=2*c-d,h=g=>{let b=(g+1)%1;return b<1/6?f+(d-f)*6*b:b<1/2?d:b<2/3?f+(d-f)*(2/3-b)*6:f};return xi([h(o+1/3),h(o),h(o-1/3)].map(g=>g*255))}function mt(e,t){return e?t.active?Je(e,t.active):Il(Je(e,t)):mn}var cn="#ffffff",gi="#000000";function bi(e){let[t,n,r]=hn(e).map(s=>{let i=s/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*r}function vi(e,t){let[n,r]=[bi(e),bi(t)].sort((s,i)=>i-s);return(n+.05)/(r+.05)}function Lt(e){return e.startsWith("#")?vi(e,cn)>=vi(e,gi)?cn:gi:cn}var Nr=e=>e===cn;var O=["Mo","Di","Mi","Do","Fr","Sa","So"],fe=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],wi=null,Or=null,yi=null;function $i(e){wi=e??null}function z(e,t=wi){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(yi!==t||!Or)&&(Or=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),yi=t);let r={};for(let s of Or.formatToParts(n))r[s.type]=Number(s.value);return new Date(r.year??1970,(r.month??1)-1,r.day??1,(r.hour??0)%24,r.minute??0,r.second??0)}catch{return new Date(n.getTime())}}var pe=()=>z(new Date(Date.now())),T=e=>String(e).padStart(2,"0");function re(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function Q(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${T(Math.floor(t/60))}:${T(t%60)}`}var Si=e=>e.getHours()*60+e.getMinutes(),H=e=>`${e.getFullYear()}-${T(e.getMonth()+1)}-${T(e.getDate())}`;function j(e){let[t,n,r]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,r??1)}var P=e=>(e.getDay()+6)%7;function K(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var se=(e,t)=>K(t,(e-P(t)+7)%7),ee=e=>`${T(e.getDate())}.${T(e.getMonth()+1)}.`,Vr=(e,t)=>Math.round((j(H(e)).getTime()-j(H(t)).getTime())/864e5);function Dt(e,t){let n=Vr(e,t);return`${n===0?"heute":n===1?"morgen":O[P(e)]}, ${ee(e)}`}var te=e=>`${H(e)}T${T(e.getHours())}:${T(e.getMinutes())}`;function Nt(e){let[t="1970-01-01",n="00:00"]=e.split("T"),r=j(t),[s,i]=n.split(":").map(Number);return r.setHours(s??0,i??0,0,0),r}function Ot(e){let t=Nt(e);return`${O[P(t)]} ${ee(t)} ${e.slice(11,16)}`}function he(e){let t=z(new Date(e));return Number.isNaN(t.getTime())?"":`${T(t.getHours())}:${T(t.getMinutes())}`}function ge(e,t){let n=z(new Date(e));return Number.isNaN(n.getTime())?"":H(n)===H(t)?he(e):`${O[P(n)]} ${ee(n)} ${he(e)}`}function Vt(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${T(t%60)} h`}function _i(e){let t,n=setTimeout(()=>{e(),t=setInterval(e,6e4)},6e4-Date.now()%6e4);return()=>{clearTimeout(n),clearInterval(t)}}var bn={dates:new Map,weekday:null},be=e=>structuredClone(e);function gn(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var vn=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function ki(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let r=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(r)&&(typeof n.preset=="string"&&n.preset?t.push({t:r,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:r,temp:Number(n.temp)}))}return vn(t)}function Ee(e,t){let n=e??gn(),r=Array.isArray(n.days)&&n.days.length===7?n.days:gn().days,s=H(t),i={};for(let[o,a]of Object.entries(n.exceptions).sort(([l],[p])=>l.localeCompare(p)))o>=s&&(i[o]=ki(a));return{enabled:n.enabled,days:r.map(ki),exceptions:i}}function Ur(e,t,n,r){let s=Ee(t,r);if(!n&&e.stored)return{plan:s,conflict:!0};let i=Ee(e.plan,r),o=n?Ee(n,r):i,a=!1,l=(g,b)=>JSON.stringify(g)===JSON.stringify(b),p=(g,b,w)=>l(b,g)?w:(!l(w,g)&&!l(w,b)&&(a=!0),b),c=p(i.enabled,s.enabled,o.enabled),d=s.days.map((g,b)=>p(i.days[b],g,o.days[b])??g),f={},h=Object.keys({...i.exceptions,...s.exceptions,...o.exceptions}).sort();for(let g of h){let b=p(i.exceptions[g],s.exceptions[g],o.exceptions[g]);b&&(f[g]=b)}return{plan:{enabled:c,days:d,exceptions:f},conflict:a}}function xn(e,t){return t.weekday!==null&&t.dates.has(H(e))}function ht(e,t){return xn(e,t)?t.dates.get(H(e))??null:null}function Qe(e,t,n){let r=xn(t,n)?n.weekday:P(t);return e.days[r]??[]}function Ei(e,t,n){return e.exceptions[H(t)]??Qe(e,t,n)}function Zl(e,t,n){for(let r=1;r<=7;r++){let s=Ei(e,K(t,-r),n),i=s[s.length-1];if(i)return i}return null}function et(e,t,n){let r=[],s=0,i=Zl(e,t,n);for(let o of Ei(e,t,n)){let a=re(o.t);a>s&&r.push({from:s,to:a,slot:i}),s=Math.max(s,a),i=o}return r.push({from:s,to:1440,slot:i}),r.filter(o=>o.to>o.from)}function ft(e,t){let n=te(t);return e.filter(r=>r.end>n).sort((r,s)=>r.start.localeCompare(s.start))}function Ut(e,t){let n=te(t);return e.find(r=>r.start<=n&&n<r.end)??null}var ze=(e,t)=>e.temps[t]??e.temp;function Hi(e,t){let n=`${H(t)}T00:00`,r=`${H(K(t,1))}T00:00`;if(!(e.start<r&&e.end>n))return null;let s=e.start>n?re(e.start.slice(11)):0,i=e.end<r?re(e.end.slice(11)):1440;return i>s?{from:s,to:i}:null}function yn(e,t,n){let r=s=>{let i=t.indexOf(s);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((s,i)=>r(s)-r(i)||n(s).localeCompare(n(i),"de"))}function Ai(e,t,n){let r=[...e],s=r.indexOf(t),i=n==="top"?0:s+n;return s<0||i<0||i>=r.length||s===i||(r.splice(s,1),r.splice(i,0,t)),r}function Ri(e,t,n){let r=[...e],s=r.indexOf(t),i=Math.max(0,Math.min(r.length-1,n));return s<0||s===i||(r.splice(s,1),r.splice(i,0,t)),r}var Xl="better_thermostat";function tt(e,t,n){return e.find(r=>r?.platform==="heizplan"&&r.translation_key===n&&r.entity_id.startsWith(`${t}.`))?.entity_id}function Pi(e,t){let n=e.entities[t]?.device_id;if(!n)return;let r=Object.values(e.entities).filter(a=>a?.device_id===n);if(r.filter(a=>a?.entity_id.startsWith("climate.")).length>1)return;let s=r.filter(a=>a?.platform==="heizplan"&&a.translation_key==="plan_enabled"&&a.entity_id.startsWith("switch.")),i=s.length===1?s[0]?.entity_id:void 0,o=i?e.states[i]?.state:void 0;return o==="on"||o==="off"?i:void 0}var Ti=new WeakMap;function Mi(e){let t=Ti.get(e);if(!t){t=new Map;for(let n of Object.values(e)){if(n?.platform!=="heizplan"||!n.translation_key)continue;let r=`${n.entity_id.split(".")[0]}.${n.translation_key}`;t.has(r)||t.set(r,n.entity_id)}Ti.set(e,t)}return t}function Br(e,t){if(Array.isArray(t.entities))return t.entities;let n=t.exclude??[];return Object.keys(t.all_climate?e.states:e.entities).filter(r=>{if(!r.startsWith("climate."))return!1;let s=e.entities[r];return!t.all_climate&&s?.platform!==Xl?!1:!n.includes(r)&&!s?.hidden})}function zi(e,t){return Br(e,t).filter(n=>e.states[n])}function ie(e,t){let n=e.entities[t],r=n?.area_id;return!r&&n?.device_id&&(r=e.devices[n.device_id]?.area_id),(r?e.areas[r]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function wn(e,t,n){let r=Object.keys(e.rooms).filter(s=>t(s)&&!e.orphaned.includes(s));return yn(r,e.order,n)}function $n(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var Jl={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]},Ql=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;function Li(e){let t;if(typeof e=="number")t=e;else if(typeof e=="string"&&Ql.test(e.trim()))t=Number(e.trim());else return null;return Number.isFinite(t)?t:null}function eu(e){let t=e;if(typeof t=="string")try{t=JSON.parse(t)}catch{return{}}if(typeof t!="object"||t===null||Array.isArray(t))return{};let n={};for(let[r,s]of Object.entries(t)){let i=Li(s);i!==null&&(n[r.toLowerCase()]=i)}return n}var tu=(e,t,n)=>`${e} ${t??""} ${n??""}`.toLowerCase();function nu(e){let t={};for(let[n,r]of e){if(!n.includes("preset")&&!n.includes("voreinstellung"))continue;let s=Li(r);if(s!==null)for(let[i,o]of Object.entries(Jl))t[i]===void 0&&o.some(a=>n.includes(a))&&(t[i]=s)}return t}var Ci=new WeakMap;function ru(e,t){let n=Ci.get(e.entities);if(!n){n=new Map;for(let[r,s]of Object.entries(e.entities)){let i=s?.device_id;if(!r.startsWith("number.")||!i)continue;let o=n.get(i)??[];o.push(r),n.set(i,o)}Ci.set(e.entities,n)}return n.get(t)??[]}function su(e,t){let n=eu(e.states[t]?.attributes.bt_preset_temperatures),r=e.entities[t]?.device_id;if(!r)return n;let s=[];for(let i of ru(e,r)){let o=e.states[i];o&&s.push([tu(i,e.entities[i]?.translation_key,o.attributes.friendly_name),o.state])}return{...nu(s),...n}}function gt(e,t,n){let r=t?.heat[n];return r?r.preset_temperatures:e?su(e,n):{}}var Sn=(e,t)=>e.states[t]?.attributes.friendly_name??t,iu=e=>e.includes("nearest")||e.includes("nachstgelegen");function Di(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let a=e.states[i]?.attributes;return a?.device_class==="distance"||["km","m","mi","ft"].includes(a?.unit_of_measurement??"")},r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));r.length||(r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let s=i=>t[i]?.translation_key==="nearest_dist_to_zone"||iu(i)?0:1;return r.sort((i,o)=>s(i)-s(o)||i.localeCompare(o))}function _n(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function Ni(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function ou(e){return e.replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function Oi(e,t,n){let r="notify.mobile_app_";if(!t.startsWith(r))return[];let s=t.slice(r.length);return n.filter(i=>{let o=e.entities[i]?.device_id,a=o?e.devices[o]?.name:void 0;return!!a&&ou(a)===s})}function Vi(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:Sn(e,t)}))}function Ui(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:Sn(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function Bi(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:Sn(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function Wi(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:Sn(e,t)}))}var Ki={away_delay_minutes:{min:0,max:240,step:5,unit:"min"},away_temperature:{min:5,max:22,step:.5,unit:"°C"},override_hours:{min:.5,max:48,step:.5,unit:"h"},preheat_km:{min:.5,max:50,step:.5,unit:"km"},window_minutes:{min:1,max:120,step:1,unit:"min"},window_snooze_minutes:{min:5,max:120,step:5,unit:"min"},window_outdoor_max:{min:-20,max:30,step:1,unit:"°C"},outage_minutes:{min:15,max:1440,step:15,unit:"min"},holiday_weekday:{min:0,max:6,step:1,unit:""},boost_minutes:{min:5,max:180,step:5,unit:"min"},boost_temperature:{min:15,max:30,step:.5,unit:"°C"}};var Wr=Ki;function ji(e,t,n){let{min:r,max:s,step:i}=Wr[e],o=Math.round((t+n*i)*10)/10;return Math.max(r,Math.min(s,o))}var kn="Ungültige Konfiguration: „Minimum“ darf nicht über „Maximum“ liegen.",En=(e,t)=>Number(e)>Number(t);var He={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Hn=e=>(...t)=>({_$litDirective$:e,values:t}),bt=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,r){this._$Ct=t,this._$AM=n,this._$Ci=r}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var{I:pd}=ii;var Fi=e=>e.strings===void 0;var lu={},Yi=(e,t=lu)=>e._$AH=t;var L=Hn(class extends bt{constructor(e){if(super(e),e.type!==He.PROPERTY&&e.type!==He.ATTRIBUTE&&e.type!==He.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Fi(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===J||t===m)return t;let n=e.element,r=e.name;if(e.type===He.PROPERTY){if(t===n[r])return J}else if(e.type===He.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return J}else if(e.type===He.ATTRIBUTE&&n.getAttribute(r)===t+"")return J;return Yi(e),t}});var Gi={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","alert-outline":"M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z","door-open":"M12 3C10.89 3 10 3.89 10 5H3V19H2V21H22V19H21V5C21 3.89 20.11 3 19 3H12M12 5H19V19H12V5M5 11H7V13H5V11Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","weather-night":"M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z","weather-sunny":"M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z","information-outline":"M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",leaf:"M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z",sofa:"M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",run:"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z","baby-face-outline":"M14.5,9.25A1.25,1.25 0 0,1 15.75,10.5A1.25,1.25 0 0,1 14.5,11.75A1.25,1.25 0 0,1 13.25,10.5A1.25,1.25 0 0,1 14.5,9.25M9.5,9.25A1.25,1.25 0 0,1 10.75,10.5A1.25,1.25 0 0,1 9.5,11.75A1.25,1.25 0 0,1 8.25,10.5A1.25,1.25 0 0,1 9.5,9.25M7.5,14H16.5C15.74,15.77 14,17 12,17C10,17 8.26,15.77 7.5,14M1,12C1,10.19 2.2,8.66 3.86,8.17C5.29,5.11 8.4,3 12,3C15.6,3 18.71,5.11 20.15,8.17C21.8,8.66 23,10.19 23,12C23,13.81 21.8,15.34 20.15,15.83C18.71,18.89 15.6,21 12,21C8.4,21 5.29,18.89 3.86,15.83C2.2,15.34 1,13.81 1,12M12,5C8.82,5 6.14,7.12 5.28,10H5A2,2 0 0,0 3,12A2,2 0 0,0 5,14H5.28C6.14,16.88 8.82,19 12,19C15.18,19 17.86,16.88 18.72,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H18.72C17.86,7.12 15.18,5 12,5Z","home-outline":"M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22","wifi-off":"M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z","home-export-outline":"M24 13L20 17V14H11V12H20V9L24 13M4 20V12H1L11 3L18 9.3V10H15.79L11 5.69L6 10.19V18H16V16H18V20H4Z","dots-horizontal":"M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z",reload:"M2 12C2 16.97 6.03 21 11 21C13.39 21 15.68 20.06 17.4 18.4L15.9 16.9C14.63 18.25 12.86 19 11 19C4.76 19 1.64 11.46 6.05 7.05C10.46 2.64 18 5.77 18 12H15L19 16H19.1L23 12H20C20 7.03 15.97 3 11 3C6.03 3 2 7.03 2 12Z","thermometer-lines":"M17 3H21V5H17V3M17 7H21V9H17V7M17 11H21V13H17.75L17 12.1V11M21 15V17H19C19 16.31 18.9 15.63 18.71 15H21M7 3V5H3V3H7M7 7V9H3V7H7M7 11V12.1L6.25 13H3V11H7M3 15H5.29C5.1 15.63 5 16.31 5 17H3V15M15 13V5C15 3.34 13.66 2 12 2S9 3.34 9 5V13C6.79 14.66 6.34 17.79 8 20S12.79 22.66 15 21 17.66 16.21 16 14C15.72 13.62 15.38 13.28 15 13M12 4C12.55 4 13 4.45 13 5V8H11V5C11 4.45 11.45 4 12 4Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};function vt(e,t){e.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}var qi=e=>customElements.get(e)!==void 0;function ve(e,[t,n]){return u`<button
      type="button"
      class="info"
      popovertarget="info-${e}"
      aria-label="Erklärung: ${t}"
    >
      ${x("information-outline")}
    </button>
    <div id="info-${e}" class="pop" popover role="note"><strong>${t}</strong>${n}</div>`}function An(e,t,n){return u`<div class="head">
    <h2 id=${e}>${t}</h2>
    <button type="button" class="icon" aria-label="Schließen" @click=${n}>
      ${x("close")}
    </button>
  </div>`}function x(e,t=""){if(qi("ha-icon"))return u`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=Gi[e];return n?u`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:u`<span class="ic ${t}"></span>`}function xt(e){return qi("ha-switch")?u`<span
      class="swwrap ${e.cls??""}"
      @click=${t=>{t.target===t.currentTarget&&!e.disabled&&e.onChange(!e.checked)}}
      ><ha-switch
        .checked=${L(e.checked)}
        ?disabled=${e.disabled}
        aria-label=${e.label}
        title=${e.title??m}
        @change=${t=>{e.onChange(t.target.checked)}}
      ></ha-switch
    ></span>`:u`<span class="swwrap ${e.cls??""}"
    ><button
      class="switch ${e.checked?"on":""}"
      role="switch"
      aria-checked=${e.checked?"true":"false"}
      aria-label=${e.label}
      title=${e.title??m}
      ?disabled=${e.disabled}
      @click=${()=>{e.onChange(!e.checked)}}
    >
      <span></span></button
  ></span>`}function oe(e,t,n,r=0){let s=e.shadowRoot;return s?new Promise(i=>{let o=document.createElement("dialog");o.className="hpdialog",o.setAttribute("aria-label","Bitte bestätigen");let a=document.createElement("p");a.textContent=t;let l=document.createElement("div");l.className="actions";let p=(f,h,g)=>{let b=document.createElement("button");return b.className=`btn ${g}`,b.textContent=f,b.addEventListener("click",()=>{o.close(String(h))}),b},c=p("Abbrechen",!1,""),d=p(n,!0,"danger");r&&(d.disabled=!0,setTimeout(()=>{d.disabled=!1},r)),l.append(c,d),o.append(a,l),o.addEventListener("close",()=>{o.remove(),i(o.returnValue==="true")}),o.addEventListener("click",f=>{f.target===o&&o.close("false")}),s.append(o),o.showModal(),c.focus()}):Promise.resolve(confirm(t))}function nt(e,t,n){return t?u`<button
    type="button"
    class="value"
    aria-haspopup="dialog"
    aria-label=${n?`${n}: ${e}`:e}
    @click=${r=>{vt(r.currentTarget,t)}}
  >
    ${e}
  </button>`:e}function rt(e,t,n=!1){e.pending.set(t,n)}var Bt=e=>!e.isAdmin;function ce(e,t,n){let r=e.settings?.[t]??!1;return xt({checked:r,label:n,disabled:Bt(e),onChange:s=>{rt(e,{[t]:s})}})}function Rn(e,t,n){let r=e.settings?.[t];return u`<div class="seg-ctl wrap">
    ${n.map(([s,i])=>u`<button
          class=${s===r?"on":""}
          aria-pressed=${s===r?"true":"false"}
          ?disabled=${Bt(e)}
          @click=${()=>{rt(e,{[t]:s})}}
        >
          ${i}
        </button>`)}
  </div>`}function de(e,t){let n=e.settings?.[t]??0,{step:r,unit:s}=Wr[t],i=o=>{let a=e.settings?.[t]??0;rt(e,{[t]:ji(t,a,o)},!0)};return u`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Bt(e)}
      @click=${()=>{i(-1)}}
    >
      ${x("minus")}
    </button>
    <span class="tnow">${Number.isInteger(r)?n.toFixed(0):E(n)} ${s}</span>
    <button
      aria-label="mehr"
      ?disabled=${Bt(e)}
      @click=${()=>{i(1)}}
    >
      ${x("plus")}
    </button>
  </div>`}function st(e,t,n,r){let s=e.settings?.[t]??"",i=[...n];return s&&!i.some(o=>o.value===s)&&i.unshift({value:s,label:`${s} (nicht gefunden)`}),u`<select
    class="wide"
    ?disabled=${Bt(e)}
    @change=${o=>{let a=o.target;a.blur(),rt(e,{[t]:a.value})}}
  >
    <option value="" .selected=${L(!s)}>${r}</option>
    ${i.map(o=>u`<option value=${o.value} .selected=${L(o.value===s)}>${o.label}</option>`)}
  </select>`}var uu=5,pu=25,Ii=.5,cu=400,Zi=e=>Math.max(uu,Math.min(pu,Math.round(e*10)/10));function du(e){let t=K(e.now,1);e.absenceDraft={id:"",name:"",start:`${H(t)}T08:00`,end:`${H(K(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function mu(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=te(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function Xi(e,t,n=!1){return u`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-Ii)}}
    >
      −
    </button>
    <span class="tnow">${E(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(Ii)}}
    >
      +
    </button>
  </span>`}function Ji(e,t,n){let[r="",s="00:00"]=t[n].split("T"),[i="00",o="00"]=s.split(":"),a=(c,d,f)=>{t[n]=`${c}T${d}:${f}`,e.absenceError=null,e.requestUpdate()},l=new Set(Array.from({length:cu},(c,d)=>H(K(e.now,d))));l.add(r);let p=new Set(Array.from({length:12},(c,d)=>T(d*5)));return p.add(o),u`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${c=>{a(c.target.value,i,o)}}
    >
      ${[...l].sort().map(c=>{let d=j(c);return u`<option value=${c} .selected=${L(c===r)}>
          ${O[P(d)]} ${ee(d)}${d.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${c=>{a(r,c.target.value,o)}}
    >
      ${Array.from({length:24},(c,d)=>u`<option .selected=${L(T(d)===i)}>${T(d)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${c=>{a(r,i,c.target.value)}}
    >
      ${[...p].sort().map(c=>u`<option .selected=${L(c===o)}>${c}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function hu(e,t){let n=e.entities.map(r=>{let s=t.temps[r]!==void 0,i=!!e.data?.rooms[r];return u`<div class="srow uroom">
      <span
        >${e.name(r)}${i?m:u` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${s?u`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([o])=>o!==r)),e.requestUpdate()}}
              >
                ↺
              </button>`:m}
        ${Xi(ze(t,r),o=>{t.temps={...t.temps,[r]:Zi(ze(t,r)+o)},e.requestUpdate()},!s)}
      </span>
    </div>`});return u`<div class="ueditor">
    <div class="shead">
      ${t.isNew?"Neue geplante Abwesenheit":"Geplante Abwesenheit bearbeiten"}
    </div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        .value=${L(t.name)}
        @input=${r=>{t.name=r.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${Ji(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${Ji(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${Xi(t.temp,r=>{t.temp=Zi(t.temp+r),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n}
    ${e.absenceError?u`<div class="alert" role="alert">${e.absenceError}</div>`:m}
    <div class="chips">
      <button class="primary" @click=${()=>{mu(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function Qi(e,t){let n=te(e.now),r=ft(t.absences,e.now),s=e.absenceDraft,i=r.map(o=>{let a=o.start<=n,l=Object.keys(o.temps).length;return u`<div class="urow ${a?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${x("bag-suitcase")} ${o.name||"Geplante Abwesenheit"}</b>
          <span class="badge ${a?"away":"muted"}">${a?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${Ot(o.start)} – ${Ot(o.end)} · ${E(o.temp)}
          °C${l?` · ${l} Raum${l>1?"e":""} abweichend`:""}
        </div>
      </div>
      <div class="ubtns">
        <button
          class="ghost"
          @click=${()=>{e.absenceDraft={...structuredClone(o),isNew:!1},e.absenceError=null,e.requestUpdate()}}
        >
          Bearbeiten
        </button>
        <button
          class="ghost danger"
          @click=${()=>{(a||confirm(`Geplante Abwesenheit ${o.name?`„${o.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===o.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(o.id)))}}
        >
          ${a?"Abwesenheit beenden":"Löschen"}
        </button>
      </div>
    </div>`});return u`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${s?m:u`<button
              class="primary small"
              @click=${()=>{du(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:s?m:u`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${s?hu(e,s):m}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${ce(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesend automatisch erkennen“.
    </div>
  </div>`}var xe="1.6.0";function eo(e){let t=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(e.trim());return t?{core:[Number(t[1]),Number(t[2]),Number(t[3])],pre:t[4]?t[4].split("."):[]}:null}function fu(e,t){let n=eo(e),r=eo(t);if(!n||!r)return null;for(let s=0;s<3;s++){let i=n.core[s]??0,o=r.core[s]??0;if(i!==o)return i<o?-1:1}if(n.pre.length===0||r.pre.length===0)return n.pre.length===r.pre.length?0:n.pre.length===0?1:-1;for(let s=0;s<Math.max(n.pre.length,r.pre.length);s++){let i=n.pre[s],o=r.pre[s];if(i===void 0)return-1;if(o===void 0)return 1;if(i===o)continue;return(/^\d+$/.test(i)&&/^\d+$/.test(o)?Number(i)<Number(o):i<o)?-1:1}return 0}function to(e,t=xe){if(t==="dev"||e==="")return null;let n=fu(t,e);return n===null||n===0?null:n<0?"reload":"restart"}var gu={reload:"Neue Version installiert – bitte Seite neu laden.",restart:"Neue Version installiert – bitte Home Assistant neu starten."},bu="In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.";function Cn(e,t){return u`<div class="alert banner ${e}" role="alert">
    ${x(e==="error"?"alert":"alert-outline")}<span>${t}</span>
  </div>`}function yt(e){return e?u`<div class="alert info offline-note" role="status">${e}</div>`:m}function Tn(e,t=!0){return u`<div class="alert" role="alert">
    <span>${e}</span>
    ${t?u`<button
            class="btn"
            @click=${()=>{location.reload()}}
          >
            ${x("reload")}Seite neu laden
          </button>`:m}
  </div>`}function Le(e,t=xe){let n=to(e.version,t),r=n==="restart";if(ue(e))return n?Tn(gu[n],!r):m;let s=r?"Bitte Home Assistant neu starten.":`Lade die Seite neu. ${bu}`;return Tn(`Die Karte passt nicht zur Version der Integration (Schnittstelle ${e.api_version}, erwartet ${1}). ${s}`,!r)}function ro(e){let t=e.data,n=e.now,r=t?ft(t.absences,n):[],s=t?Ut(t.absences,n):null,i=t?.entities.active,o=t?.entities.away,a=e.entities.length>0;return u`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?u`${a?u`<button
                      class="icon gear suit ${e.showAbsences?"on":""} ${s?"active":""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${s?" (läuft gerade)":r.length?` (${r.length} geplant)`:""}"
                      aria-expanded=${e.showAbsences?"true":"false"}
                      @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
                    >
                      ${x("bag-suitcase")}${s?u`<span class="dot" aria-hidden="true"></span>`:m}
                    </button>`:m}
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${x("cog")}
              </button>`:m}
      ${t&&o&&a?u`<button
              class="pill ${t.away?"on away":""}"
              title="Zuhause/Abwesend von Hand umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${x(t.away?"home-export-outline":"home-outline")}${t.away?"Abwesend":"Zuhause"}
            </button>`:m}
      ${t&&i&&a?xt({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(i))}}):m}
    </div>
  </div>`}function no(e,t,n=""){return u`<div class="alert ${n}" role=${n?"status":"alert"}>
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${x("close")}</button>
  </div>`}var vu={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function xu(e,t){let n=[e.away_source?vu[e.away_source]??e.away_source:"",e.away_since?`seit ${ge(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function so(e,t){let n=e.now,r=Object.keys(t.thermostats_offline),s=Ut(t.absences,n);return u`
    ${yt(e.connectionError)}
    ${e.info?no(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):m}
    ${e.error?no(e.error,()=>{e.error=null,e.requestUpdate()}):m}
    ${r.length>1||r.some(i=>!e.entities.includes(i))?u`<div class="alert">
            <span
              >${x("alert")} Thermostate offline:
              ${r.map((i,o)=>u`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${ge(t.thermostats_offline[i]??"",n)})`)}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`:m}
    ${t.orphaned.length?u`<div class="alert">
            ${x("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:m}
    ${t.active?m:u`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${s&&!e.showAbsences?u`<div class="alert info">
            <span
              >${x("bag-suitcase")} Geplante
              Abwesenheit${s.name?` „${s.name}“`:""} bis ${Ot(s.end)}
              – Räume mit aktivem Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(s.id))}}
            >
              Abwesenheit beenden
            </button>
          </div>`:m}
    ${t.away&&!s?u`<div class="alert info">
            ${xu(t,n)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:m}
    ${!t.away&&t.away_due?u`<div class="alert info">
            Niemand zu Hause – ab ${ge(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:m}
  `}var Kr=600,Pn=1e4,zn=(e,t)=>e.data?.decisions[t]?.can_boost??!1,Wt=e=>typeof e=="number"&&Number.isFinite(e)?e:void 0;function io(e,t){return{min:Wt(e.min_temp)??t.min_temp,max:Wt(e.max_temp)??t.max_temp}}function yu(e,t){let n=Wt(e.target_temp_step);return n!==void 0&&n>0?n:t.step}function wu(e,t,n,r){let s=Math.round((e+t*n)/n)*n,i=Math.round(s*100)/100;return Math.max(r.min,Math.min(r.max,i))}var Mn=class{constructor(t){this.host=t;this.pending=new Map;this.debounce=new Map;this.hold=new Map;this.presets=new Map;this.writing=new Map}count(t,n){let r=(this.writing.get(t)??0)+n;return this.writing.set(t,r),r}shownPreset(t){return this.presets.get(t)??this.attributes(t)?.preset_mode}setPreset(t,n){this.presets.set(t,n);let r=`preset:${t}`;this.count(r,1),this.host.run(()=>this.host.api.setPreset(t,n)).then(s=>{let i=this.count(r,-1);if(this.presets.get(t)!==n)return;let o=()=>{this.presets.get(t)===n&&(this.presets.delete(t),this.host.requestUpdate())};!s||!i&&this.attributes(t)?.preset_mode===n?o():setTimeout(o,Pn)})}attributes(t){return this.host.hass?.states[t]?.attributes}shown(t){return this.pending.get(t)??Wt(this.attributes(t)?.temperature)}step(t,n){let r=this.attributes(t),s=this.shown(t);if(!r||s===void 0)return;let{config:i}=this.host,o=wu(s,n,yu(r,i),io(r,i));this.pending.set(t,o),this.stopHold(t),clearTimeout(this.debounce.get(t)),this.debounce.set(t,setTimeout(()=>{this.send(t)},Kr)),this.host.requestUpdate()}send(t){this.debounce.delete(t);let n=this.pending.get(t);if(n===void 0)return;let r=`target:${t}`;this.count(r,1),this.host.run(()=>this.host.api.setTemperature(t,n)).then(s=>{let i=this.count(r,-1);this.pending.get(t)!==n||this.debounce.has(t)||(s?!i&&this.reported(t,n)?this.pending.delete(t):this.hold.set(t,setTimeout(()=>{this.hold.delete(t),this.pending.get(t)===n&&this.pending.delete(t),this.host.requestUpdate()},Pn)):this.pending.delete(t),this.host.requestUpdate())})}reported(t,n){return Wt(this.attributes(t)?.temperature)===n}stopHold(t){clearTimeout(this.hold.get(t)),this.hold.delete(t)}sync(){for(let[t,n]of this.presets)this.writing.get(`preset:${t}`)||this.attributes(t)?.preset_mode===n&&this.presets.delete(t);for(let[t,n]of this.pending)this.hold.has(t)&&!this.writing.get(`target:${t}`)&&this.reported(t,n)&&(this.stopHold(t),this.pending.delete(t))}sendWaiting(){for(let t of[...this.debounce.keys()])clearTimeout(this.debounce.get(t)),this.send(t)}flush(){this.sendWaiting();for(let t of[...this.hold.keys()])this.stopHold(t);this.pending.clear(),this.presets.clear()}};function Ln(e,t,n){let r=e.name(t),s=e.manual.shown(t),i=e.hass?.states[t]?.attributes??{},o=io(i,e.config),a=(l,p,c)=>u`<button
      class="qbtn"
      aria-label="${r} ${p}"
      title="Soll ${p}"
      ?disabled=${s===void 0||(l<0?s<=o.min:s>=o.max)}
      @click=${d=>{d.stopPropagation(),e.manual.step(t,l)}}
    >
      ${x(c)}
    </button>`;return u`<div class="qstep ${n}" role="group" aria-label="Soll ${r} jetzt">
    ${n==="top"?u`<span class="qlbl">Soll jetzt</span>`:m}
    ${a(-1,"kälter","minus")}
    ${n==="top"?u`<span class="tnow"
            ><span class="live-tgt" aria-live="polite">${E(s)}</span> °C</span
          >`:m}
    ${a(1,"wärmer","plus")}
  </div>`}function oo(e,t){let n=$n(e.hass,t),r=e.presetTemps(t),s=e.manual.shownPreset(t)??"none";return n.length?u`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${i=>{let o=i.target;o.blur(),e.manual.setPreset(t,o.value)}}
    >
      ${["none",...n].map(i=>u`<option value=${i} .selected=${L(s===i)}>
            ${i==="none"?ke(i):Z({t:"",preset:i},r)}
          </option>`)}
    </select>
  </div>`:u`<div class="nowctl"><span class="sub">Keine Presets</span></div>`}var $u=(e,t)=>JSON.stringify(e)===JSON.stringify(t),Dn=class{constructor(t){this.host=t;this.values=new Map;this.unsent=new Set;this.writing=new Map}apply(t){return this.values.size?{...t,...Object.fromEntries(this.values)}:t}set(t,n=!1){for(let[r,s]of Object.entries(t))this.values.set(r,s),this.unsent.add(r);clearTimeout(this.timer),n?this.timer=setTimeout(()=>{this.send()},Kr):this.send(),this.host.requestUpdate()}async send(){let t=[...this.unsent].map(o=>[o,this.values.get(o)]);if(this.unsent.clear(),!t.length)return;let n=o=>{for(let[a]of t)this.writing.set(a,(this.writing.get(a)??0)+o)};n(1);let r=await this.host.run(()=>this.host.api.setSettings(Object.fromEntries(t)));n(-1);let s=([o,a])=>!this.unsent.has(o)&&!this.writing.get(o)&&this.values.get(o)===a,i=o=>{for(let[a]of o.filter(s))this.values.delete(a);this.host.requestUpdate()};r?(this.sync(),setTimeout(()=>{i(t)},Pn)):i(t)}sync(){let t=this.host.data?.settings;for(let[n,r]of this.values)this.unsent.has(n)||this.writing.get(n)||$u(t?.[n],r)&&this.values.delete(n)}flush(){clearTimeout(this.timer),this.send()}};var Su=(e,t=15)=>Math.round(e/t)*t;function Nn(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function Kt(e,t,n=15){let r=e[t-1],s=e[t+1],i=r===void 0?n:Math.ceil((r+n)/n)*n,o=s===void 0?1440-n:Math.floor((s-n)/n)*n;return{min:i,max:o}}function jr(e,t,n){let{min:r,max:s}=Kt(e,t);return r>s?e[t]??0:Math.max(r,Math.min(s,Su(n)))}var ao=(e,t,n)=>jr(e,t,(e[t]??0)+n);function lo(e,t){let n=0;for(let r of t)e>r&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var uo="important",_u=" !"+uo,Fr=Hn(class extends bt{constructor(e){if(super(e),e.type!==He.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${r};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let r of this.ft)t[r]==null&&(this.ft.delete(r),r.includes("-")?n.removeProperty(r):n[r]=null);for(let r in t){let s=t[r];if(s!=null){this.ft.add(r);let i=typeof s=="string"&&s.endsWith(_u);r.includes("-")||i?n.setProperty(r,i?s.slice(0,-11):s,i?uo:""):n[r]=s}}return J}});var ku="9999-12-31T23:59",Yr=e=>`${e/1440*100}%`,Eu=e=>Math.max(200,e-(e<560?76:110));function Hu(e,t,n){let r=[],s=e;for(let i of n)i.to<=s||i.from>=t||(i.from>s&&r.push({from:s,to:i.from}),s=Math.max(s,i.to));return s<t&&r.push({from:s,to:t}),r}function Au(e){let t=[];for(let n of[...e].sort((r,s)=>r.from-s.from)){let r=t[t.length-1];r&&n.from<=r.to?r.to=Math.max(r.to,n.to):t.push({...n})}return t}function On(e,t,n){let r=e.override?.(t)??null,s=te(e.now),i=r?r.until?te(z(r.until)):ku:"";return ft(e.absences(t)??[],e.now).flatMap(o=>(r?[{...o,end:o.end<s?o.end:s},{...o,start:o.start>i?o.start:i}].filter(l=>l.start<l.end):[o]).flatMap(l=>{let p=Hi(l,n);return p?[{absence:l,part:p}]:[]}))}var Gr=e=>`${Number.isInteger(e)?e:E(e)} Grad`.replace(".",",");function po(e,t,n,r,s){let i=e.presetTemps(t),o=et(n,r,e.holidays),a=o.map((p,c)=>{let d=p.slot,f=d?G(d)?`${ke(d.preset)}${i[d.preset]!==void 0?` ${Gr(i[d.preset])}`:""}`:Gr(d.temp):"ohne Vorgabe";return c===o.length-1&&o.length>1?`ab ${Q(p.from)} ${f}`:`bis ${p.to===1440?"24:00":Q(p.to)} ${f}`}),l=On(e,t,r).map(({absence:p,part:c})=>`geplante Abwesenheit${p.name?` ${p.name}`:""} von ${Q(c.from)} bis ${c.to===1440?"24:00":Q(c.to)}, ${Gr(ze(p,t))}`);return`${s}: ${[...a,...l].join(", ")}.`}function Ru(e){return u`${e.icon?x(e.icon):m}${e.text?u`<b>${e.text}</b>`:m}`}function De(e,t,n,r,{live:s,big:i,labels:o=!0}){let a=e.now,l=Si(a),p=e.scheme,c=e.presetTemps(t),d=Eu(e.width),f=On(e,t,r),h=Au(f.map(v=>v.part)),g=te(a),b=s&&f.some(v=>v.absence.start<=g&&g<v.absence.end),w=et(n,r,e.holidays).map(v=>{let $=(v.to-v.from)/1440*100,A=Z(v.slot,c),R=s&&!b&&l>=v.from&&l<v.to,y=o?Hu(v.from,v.to,h).sort((we,at)=>at.to-at.from-(we.to-we.from))[0]:void 0,D=y?(y.to-y.from)/1440*d:0,V=y?ci(v.slot,c).find(we=>di(we,D)):void 0,_=y&&(y.from!==v.from||y.to!==v.to),U=R&&v.slot?mt(v.slot,p):Je(v.slot,p),me=Lt(U),Pe=["seg",v.slot?"":"none",Nr(me)?"":"dark",s?R?"cur":"rest":""].join(" "),le=v.to===1440?"24:00":Q(v.to),I=y&&_?`left:${(y.from-v.from)/(v.to-v.from)*100}%;width:${(y.to-y.from)/(v.to-v.from)*100}%`:"";return u`<div
      class=${Pe}
      style=${Fr({left:Yr(v.from),width:`${$}%`,background:U,color:me})}
      title="${Q(v.from)}–${le} · ${A}${R?" (jetzt)":""}"
    >
      ${V?u`<span class="sl ${_?"part":""}" style=${I||m}>${Ru(V)}</span>`:m}
    </div>`}),S=f.map(({absence:v,part:$})=>{let A=($.to-$.from)/1440*100,R=ze(v,t),y=s&&v.start<=g&&g<v.end,D=y?mt({t:"00:00",temp:R},p):Je({t:"00:00",temp:R},p),V=Lt(D),_=dt(R),U=o&&($.to-$.from)/1440*d>=_.length*6.6+Dr+12;return u`<div
      class="seg uov ${Nr(V)?"":"dark"} ${y?"cur":""}"
      style=${Fr({left:Yr($.from),width:`${A}%`,backgroundColor:D,color:V})}
      title="${v.name||"Geplante Abwesenheit"} · ${E(R)} °C"
    >
      ${U?u`<span class="sl">${x("bag-suitcase")}<b>${_}</b></span>`:m}
    </div>`});return u`<div class="bar ${s?"live":""} ${i?"big":""}">
    <div class="segs">${w}${S}</div>
    ${s?u`<div class="now" style="left:${Yr(l)}"></div>`:m}
  </div>`}function wt(){return u`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>u`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var Tu={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},co=e=>`${e/1440*100}%`;function Cu(e,t){return`${e.t} · ${Z(e,t)}`}function mo(e,t,n,r){let i=e.editSlots(t)[n];if(!i||re(i.t)===r)return;let o=e.dragHint[t]?.before??i.t;i.t=Q(r),e.dragHint[t]={t:i.t,before:o},e.requestUpdate()}function ho(e,t){return e.editSlots(t).map(n=>re(n.t))}function fo(e,t,n,r,s,i){let o=e.presetTemps(t),a=e.dragging?.entityId===t?e.dragging.index:-1,l=(f,h)=>{let g=f.currentTarget,b=g.parentElement?.getBoundingClientRect();if(!b||f.pointerType==="mouse"&&f.button!==0)return;f.preventDefault(),g.setPointerCapture(f.pointerId),g.focus(),e.dragging={entityId:t,index:h},e.requestUpdate();let w=v=>{let $=ho(e,t);mo(e,t,h,jr($,h,Nn(v.clientX,b.left,b.width)))},S=()=>{g.removeEventListener("pointermove",w),g.removeEventListener("pointerup",S),g.removeEventListener("pointercancel",S),g.removeEventListener("lostpointercapture",S),e.dragging&&(e.dragging=null,e.requestUpdate())};g.addEventListener("pointermove",w),g.addEventListener("pointerup",S),g.addEventListener("pointercancel",S),g.addEventListener("lostpointercapture",S)},p=(f,h)=>{let g=ho(e,t),b,w=Tu[f.key];w!==void 0?b=ao(g,h,w):f.key==="Home"?b=Kt(g,h).min:f.key==="End"&&(b=Kt(g,h).max),b!==void 0&&(f.preventDefault(),mo(e,t,h,b))},c=i[a],d=c?re(c.t):null;return u`<div class="daybar">
    <div class="track">
      ${De(r,t,n,s,{live:!1,big:!0})}
      ${d!==null?Array.from({length:9},(f,h)=>d-60+h*15).filter(f=>f>0&&f<1440).map(f=>u`<i class="snap" style="left:${co(f)}"></i>`):m}
      ${i.map((f,h)=>{let g=re(f.t);if(g<=0)return m;let{min:b,max:w}=Kt(i.map(v=>re(v.t)),h),S=Cu(f,o);return u`<div
          class="knob ${a===h?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${h+1}"
          aria-orientation="horizontal"
          aria-valuemin=${b}
          aria-valuemax=${w}
          aria-valuenow=${g}
          aria-valuetext="${f.t} Uhr"
          style="left:${co(g)}"
          @pointerdown=${v=>{l(v,h)}}
          @keydown=${v=>{p(v,h)}}
        >
          <span class="tip live" role="tooltip">${S}</span>
        </div>`})}
    </div>
    ${wt()}
  </div>`}var Pu={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},bo=20,go=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Mu(e){let t=new Set(Array.from({length:12},(n,r)=>T(r*5)));return t.add(e),[...t].sort()}function $t(e,t,n,r){let s=e.editSlots(t);r?s[n]=r:s.splice(n,1),vn(s),e.requestUpdate()}function zu(e,t,n,r){let s=$n(e.hass,t),i=e.presetTemps(t),o=e.edit[t],a=`${t}|${o?.day}|${o?.date}|${r}|${n.t}`,[l="00",p="00"]=n.t.split(":"),c=(g,b)=>{$t(e,t,r,{...n,t:`${g}:${b}`})},d=g=>{G(n)||$t(e,t,r,{t:n.t,temp:go(e,n.temp+g)})},f=e.dragHint[t],h=()=>{f&&($t(e,t,r,{...n,t:f.before}),delete e.dragHint[t],e.requestUpdate())};return u`<div class="slot ${G(n)?"preset":""}">
    <span class="dot" style="background:${Je(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${g=>{c(g.target.value,p)}}
      >
        ${Array.from({length:24},(g,b)=>u`<option .selected=${L(T(b)===l)}>${T(b)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${g=>{c(l,g.target.value)}}
      >
        ${Mu(p).map(g=>u`<option .selected=${L(g===p)}>${g}</option>`)}
      </select>
    </span>
    ${s.length?u`<select
            class="kind"
            aria-label="Art"
            @change=${g=>{let b=g.target.value;$t(e,t,r,b==="__temp"?{t:n.t,temp:G(n)?bo:n.temp}:{t:n.t,preset:b})}}
          >
            <option value="__temp" .selected=${L(!G(n))}>Temperatur</option>
            ${s.map(g=>u`<option value=${g} .selected=${L(G(n)&&n.preset===g)}>
                  ${Z({t:"",preset:g},i)}
                </option>`)}
          </select>`:m}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${l}:${p} löschen"
      @click=${()=>{$t(e,t,r,null)}}
    >
      ${x("close")}
    </button>
    ${G(n)?m:u`<span class="slbl">Temperatur</span>
            <div class="stepper">
              <button
                aria-label="kälter"
                @click=${()=>{d(-e.config.step)}}
              >
                ${x("minus")}
              </button>
              <input
                class="tval"
                inputmode="decimal"
                aria-label="Temperatur"
                .value=${L(e.typing?.key===a?e.typing.text:E(n.temp))}
                @input=${g=>{e.typing={key:a,text:g.target.value}}}
                @blur=${()=>{e.typing=null,e.requestUpdate()}}
                @change=${g=>{e.typing=null;let b=parseFloat(g.target.value.replace(",","."));Number.isNaN(b)?e.requestUpdate():$t(e,t,r,{t:n.t,temp:go(e,b)})}}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${()=>{d(e.config.step)}}
              >
                ${x("plus")}
              </button>
            </div>`}
    ${f?.t===n.t?u`<div class="dhint">
            ${x("pencil")}<span>gezogen, vorher ${f.before}</span>
            <button class="link small" @click=${h}>Rückgängig</button>
          </div>`:m}
  </div>`}function Lu(e,t){let n=e.editSlots(t),r=n[n.length-1],s=r?Q(Math.min(re(r.t)+60,1439)):"12:00";n.push(r&&G(r)?{t:s,preset:r.preset}:{t:s,temp:r&&!G(r)?r.temp:bo}),vn(n),e.requestUpdate()}function Du(e,t,n){let r=e.copyTargets[t]??=new Set;return u`<div class="copy">
    <span class="lbl">${O[n]} kopieren nach</span>
    <div class="chips">
      ${O.map((s,i)=>u`<button
            class="chip ${r.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{r.has(i)?r.delete(i):r.add(i),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Pu).map(([s,i])=>u`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!r.size}
        @click=${()=>{let s=e.draft(t),i=s.days[n]??[];for(let o of r)s.days[o]=be(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function qr(e,t,n){let r=e.edit[t];if(!r)return u``;let s=e.now,{day:i}=r,o=r.date!==null,a=r.date?j(r.date):se(i,s),l=H(se(i,s))===H(a),p=ht(a,e.holidays),c=o?n.exceptions[r.date??""]??Qe(n,a,e.holidays):n.days[i]??[],d=l?u`<div class="seg-ctl">
        <button
          class=${o?"":"on"}
          aria-pressed=${o?"false":"true"}
          @click=${()=>{e.edit[t]={day:i,date:null},e.requestUpdate()}}
        >
          Jeden ${fe[i]}
        </button>
        <button
          class=${o?"on":""}
          aria-pressed=${o?"true":"false"}
          @click=${()=>{e.openEdit(t,i,H(se(i,s)))}}
        >
          Nur ${Dt(a,s)}
        </button>
      </div>`:u`<div class="ed-title">
        Ausnahme ${fe[P(a)]}, ${ee(a)}${a.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${x("close")}
        </button>
      </div>`,f=o?u`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${fe[P(a)]},
          ${ee(a)}${p?` (Feiertag: ${p})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let h=r.date??"",g=e.draft(t).exceptions;delete g[h],e.edit[t]=H(se(i,s))===h?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Du(e,t,i);return u`<div class="editor ${o?"ex":""}">
    ${d}
    ${!o&&e.holidays.weekday===i?u`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:m}
    ${c.length?c.map((h,g)=>zu(e,t,h,g)):u`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{Lu(e,t)}}
    >
      ${x("plus")}Zeitfenster
    </button>
    ${f}
  </div>`}function vo(e,t,n){let r=e.edit[t],s=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(l,p)=>K(i,p)).filter(l=>!s.includes(H(l))),a=r?.date&&H(se(r.day,i))!==r.date;return u`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${s.length?s.map(l=>u`<button
                  class="chip exchip ${r?.date===l?"on":""}"
                  @click=${()=>{e.openEdit(t,P(j(l)),l)}}
                >
                  ${x("pencil")}${Dt(j(l),i)}
                </button>`):u`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${l=>{let p=l.target,c=p.value;p.value="",c&&e.openEdit(t,P(j(c)),c)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(l=>u`<option value=${H(l)}>
              ${O[P(l)]}, ${ee(l)}${xn(l,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${a?qr(e,t,n):m}`}function xo(e,t,n,r){let s=e.edit[t];if(!s)return u``;let i=e.now,o=e.data?.rooms[t],a=e.isDirty(t),l=e.busy[t]??!1,p=s.date?j(s.date):se(s.day,i),c=s.date?n.exceptions[s.date]??Qe(n,p,e.holidays):n.days[s.day]??[],d=s.date?P(p):s.day,f=s.date?n:{...n,exceptions:{}},h=s.date?e.timeline:{...e.timeline,holidays:bn},g=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()},b=()=>{if(!a){g();return}oe(e,`Änderungen am Plan für ${e.name(t)} verwerfen?`,"Änderungen verwerfen").then(w=>{w&&g()})};return u`<div class="week editing">
    <div class="tabs" role="group" aria-label="Wochentag">
      ${O.map((w,S)=>u`<button
            type="button"
            class="tab ${S===d?"on":""}"
            aria-pressed=${S===d?"true":"false"}
            aria-label=${fe[S]??w}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:S,date:null},e.requestUpdate()}}
          >
            ${w}
          </button>`)}
    </div>
    ${fo(e,t,f,h,p,c)}
    ${qr(e,t,n)} ${vo(e,t,n)}
    <details class="more">
      <summary>${x("dots-horizontal")}Mehr</summary>
      <div class="morebody">
        <select
          aria-label="Wochenplan übernehmen"
          @change=${w=>{let S=w.target;S.value&&(e.draft(t).days=structuredClone(e.plan(S.value).days)),S.value="",e.requestUpdate()}}
        >
          <option value="">Wochenplan übernehmen von …</option>
          ${r.filter(w=>w!==t).map(w=>u`<option value=${w}>${e.name(w)}</option>`)}
        </select>
        ${o&&e.isAdmin?u`<button
                class="btn danger"
                @click=${()=>{oe(e,`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,"Plan löschen").then(w=>{w&&(delete e.drafts[t],e.save(t,null))})}}
              >
                ${x("delete-outline")}Plan löschen
              </button>`:m}
      </div>
    </details>
    <div class="footbar">
      <button class="btn" @click=${b}>Abbrechen</button>
      <button
        class="btn primary savebtn"
        ?disabled=${!(a||!o)||l}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${l?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}var yo="Vorlage – nicht aktiv";function jt(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function Vn(e,t,n,r,s){return{hasPlan:!!e.rooms[n],offlineSince:e.thermostats_offline[n],unavailableSince:pt.includes(t.state)?t.last_changed:void 0,absenceEnd:Ut(e.absences,r)?.end,now:r,presetTemps:s}}function wo(e,t){let n=z(e);return`bis ${H(n)===H(t)?"":`${O[P(n)]} `}${he(e)}`}function $o(e,t){return{badge:{kind:"offline",icon:"alert",text:`offline seit ${ge(e,t)}`,hint:"Thermostat offline – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist."}}}function Nu(e,t){let n=Nt(e);return`bis ${H(n)===H(t)?"":`${O[P(n)]} `}${e.slice(11,16)}`}function So(e,t){if(t.absenceEnd)return e===null?"Geplante Abwesenheit gilt erst nach „Manuell beenden“":`danach geplante Abwesenheit ${Nu(t.absenceEnd,t.now)}`}function Un(e,t){let{now:n,presetTemps:r}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return $o(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:yo}};switch(e.status){case"offline":return $o(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:yo}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{note:So(e.until,t),badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${he(e.until??"")}`},reset:"Boost beenden"};case"manual":return{note:So(e.until,t),badge:{kind:"hand",icon:"hand-back-right",text:e.until===null?"Manuell, ohne Ende":`Manuell ${wo(e.until,n)}`},reset:"Manuell beenden"};case"absence":{let s=jt(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:e.until?wo(e.until,n):"Geplante Abwesenheit"},current:{slot:s,label:Z(s,r)}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let s=jt(e.target),i={current:{slot:s,label:Z(s,r)}};if(e.next_at){let o=z(e.next_at),a=Vr(o,n)>0?`${O[P(o)]} `:"ab ";i.next=`${a}${he(e.next_at)} ${Z(jt(e.next_target),r)}`}return i}}}var Ou={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Geplante Abwesenheit",away:"Abwesend",offline:"Offline",paused:"Pausiert",no_plan:"Kein Plan"},Ir=e=>Ou[e]??e;var Ft=864e5,_o=36e5,Vu=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function ae(e){let t=e-Vu(z(e));for(let n=0;n<2;n++){let r=z(t),s=r.getHours()*60+r.getMinutes();if(s===0&&r.getSeconds()===0)break;s>720&&(s-=1440),t-=s*6e4}return t}function Zr(e){return ae(ae(e)-6*Ft+2*_o)}var Bn=e=>ae(ae(e)+Ft+2*_o);function it(e,t){if(t>=1440)return Bn(e);let n=e+t*6e4;for(let r=0;r<2;r++){let s=z(n),i=t-(s.getHours()*60+s.getMinutes());if(i===0)break;n+=i*6e4}return n}var Yt=e=>e==="heating"||e==="preheating";function ko(e,t,n){let r={},s=(l,p)=>{let c=Math.max(l,t);for(;c<p;){let d=Math.min(p,Math.max(Bn(c),c+1e3)),f=H(z(c));r[f]=(r[f]??0)+(d-c),c=d}},i=null,o=!1,a=null;for(let l of e){let p=l.lu!==void 0?l.lu*1e3:Date.parse(l.last_updated??l.last_changed??""),c=l.a??l.attributes;c&&"hvac_action"in c&&(a=c.hvac_action);let d=l.s??l.state??"",f=Yt(a)&&!pt.includes(d)&&d!=="off";i!==null&&o&&s(i,p),i=p,o=f}return i!==null&&o&&s(i,n),{days:r,rows:e.length}}function Eo(e,t){return Array.from({length:7},(n,r)=>{let s=K(t,r-6);return{date:s,ms:e.days[H(s)]??0}})}var Uu=["temperature","current_temperature","hvac_action"];function Bu(e){return e.map(t=>{let n=t.a??t.attributes??{},r={};for(let i of Uu)i in n&&(r[i]=n[i]);return{lu:t.lu??Date.parse(t.last_updated??t.last_changed??"")/1e3,s:t.s??t.state??"",a:r}})}async function Ho(e,t,n,r){let s=r==="7d"?Zr(n):ae(n),i=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return{rows:Bu(i[t]??[]),start:s}}function Ro(e,t){return{from:e==="today"?ae(t):Zr(t),to:Bn(t)}}var Wu=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),Ao=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function Xr(e,t,n,r){let s=Math.max(e,n),i=Math.min(t,r);return i>s?[s,i]:null}function Ku(e,t,n,r){let s=Math.min(n,r),i=[],o=[],a=[],l=null,p=0,c=null,d=[],f=null,h=null,g=null,b=v=>{if(l===null)return;let $=Xr(p,v,t,s);$&&i.push({from:$[0],to:$[1],v:l})},w=v=>{if(c===null)return;let $=Xr(c,v,t,s);$&&a.push($),c=null},S=v=>{let $=d[d.length-1];$&&($.t<v&&d.push({t:v,v:$.v}),o.push(d)),d=[]};for(let v of e){let $=Wu(v);if(Number.isNaN($)||$>s)continue;let A=v.a??v.attributes??{};"temperature"in A&&(f=A.temperature),"current_temperature"in A&&(h=A.current_temperature),"hvac_action"in A&&(g=A.hvac_action);let R=v.s??v.state??"",y=pt.includes(R),D=y?null:Ao(f);D!==l&&(b($),l=D,p=$);let V=!y&&R!=="off"&&Yt(g);V&&c===null?c=$:V||w($);let _=y?null:Ao(h);_===null?S($):$>=t?d[d.length-1]?.v!==_&&d.push({t:$,v:_}):d=[{t,v:_}]}return b(s),w(s),S(s),{from:t,to:n,now:r,soll:i,ist:o,heating:a}}function To(e,t,n,r,s,i,o){if(!e)return[];let a=[];for(let l of et(e,t,r)){let p=l.slot;if(!p)continue;let c=G(p)?s[p.preset]:p.temp;if(c===void 0)continue;let d=Xr(it(n,l.from),it(n,l.to),i,o);d&&a.push({from:d[0],to:d[1],v:c})}return a}function Co(e,t,n,r,s=[]){let i=Ku(e,t,n,r),o=[...i.soll.map(a=>a.v),...s.map(a=>a.v),...i.ist.flatMap(a=>a.map(l=>l.v))];return{...i,planned:s,min:o.length?Math.min(...o):18,max:o.length?Math.max(...o):22}}function Wn(e,t){let n=Math.floor(e-.5),r=Math.ceil(t+.5);if(r-n<4){let o=4-(r-n);n-=Math.floor(o/2),r+=Math.ceil(o/2)}let s=r-n>8?2:1;n=Math.floor(n/s)*s,r=Math.ceil(r/s)*s;let i=[];for(let o=n;o<=r;o+=s)i.push(o);return{lo:n,hi:r,ticks:i}}function Po(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function Mo(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!r||!s||t<r.t||t>s.t)continue;let i=r.v;for(let o of n){if(o.t>t)break;i=o.v}return i}return null}var W=M`
  /*
   * Token layer: every colour of the card comes from a --hp-* token that
   * defaults to the Home Assistant theme, so light and dark follow the theme.
   * A dashboard can override single tokens with card_mod. The Nordisch scheme
   * (inactive soft, active saturated) stays in the segment colours (colors.ts).
   */
  :host {
    display: block;
    --hp-radius: var(--ha-card-border-radius, 12px);
    --hp-text: var(--primary-text-color, #212121);
    --hp-text-2: var(--secondary-text-color, #727272);
    --hp-surface: var(--ha-card-background, var(--card-background-color, #fff));
    --hp-surface-2: var(--secondary-background-color, #f4f5f7);
    --hp-divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --hp-primary: var(--primary-color, #03a9f4);
    --hp-on-primary: var(--text-primary-color, #fff);
    --hp-danger: var(--error-color, #db4437);
    --hp-disabled: var(--disabled-color, #bdbdbd);
    --hp-heat: #d9703c;
    --hp-soll: #e3b34a;
    --hp-boost: #c0434c;
    --hp-holiday: #c28a00;
    --hp-touch: 40px;
    /* height of a status chip (badge) and of the button next to it */
    --hp-chip-h: 22px;
    /* links and selected states stay readable in both themes: tinted, not the raw primary colour */
    --hp-link: color-mix(in srgb, var(--hp-primary) 62%, var(--hp-text));
    --hp-selected: color-mix(in srgb, var(--hp-primary) 24%, var(--hp-surface));
    /* type scale (Home Assistant: 12 / 14 / 16 / 22 px) and radii; the smallest text is 12 px */
    --hp-fs-s: var(--ha-font-size-s, 12px);
    --hp-fs-m: var(--ha-font-size-m, 14px);
    --hp-fs-l: var(--ha-font-size-l, 16px);
    --hp-fs-xl: var(--ha-font-size-xl, 22px);
    --hp-r-xs: 4px;
    --hp-r-s: var(--ha-border-radius-md, 8px);
    --hp-r-pill: var(--ha-border-radius-pill, 999px);
  }
  .settings .wide {
    grid-column: 1 / -1;
    margin: 0;
  }
  ha-card {
    padding: 12px 12px 4px;
    display: block;
    container-type: inline-size;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 4px 12px;
    gap: 8px;
  }
  .topctl {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .h1 {
    font-size: var(--hp-fs-xl);
    font-weight: 600;
  }
  .gear {
    font-size: var(--hp-fs-l);
  }
  .gear.on {
    background: color-mix(in srgb, var(--hp-primary) 15%, transparent);
    color: var(--hp-primary);
  }
  .pill {
    padding: 5px 12px;
    border-radius: var(--hp-r-pill);
    border: 1px solid var(--hp-divider);
    font-size: var(--hp-fs-m);
    background: var(--hp-surface);
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--hp-touch);
    box-sizing: border-box;
  }
  /* away: a tinted surface, not just another label */
  .pill.away {
    background: color-mix(in srgb, #78909c 30%, var(--hp-surface));
    border-color: #78909c;
    font-weight: 600;
  }
  .alert {
    background: color-mix(in srgb, var(--hp-danger) 12%, transparent);
    color: var(--hp-text);
    border-radius: var(--hp-r-s);
    padding: 8px 12px;
    margin: 0 4px 10px;
    font-size: var(--hp-fs-m);
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: space-between;
  }
  .alert.info {
    background: color-mix(in srgb, var(--hp-primary) 12%, transparent);
  }
  .alert.ok {
    background: rgba(67, 160, 71, 0.14);
  }
  .alert.banner {
    justify-content: flex-start;
    border: 1px solid var(--hp-danger);
  }
  .alert.banner.warn {
    background: color-mix(in srgb, #c98a00 14%, transparent);
    border-color: #c98a00;
  }
  .alert.banner .ic {
    --hp-ic: 20px;
    --mdc-icon-size: 20px;
    flex: none;
    color: var(--hp-danger);
    fill: currentcolor;
  }
  .alert.banner.warn .ic {
    color: #c98a00;
  }
  code {
    font-size: 0.85em;
  }
  /* one column, two on wide cards (never more: the groups differ in height) */
  .settings {
    display: grid;
    grid-template-columns: 1fr;
    align-items: start;
    gap: 10px;
    margin: 0 0 12px;
  }
  @container (min-width: 760px) {
    .settings {
      grid-template-columns: 1fr 1fr;
    }
  }
  .sdone {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .sgroup {
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-radius);
    padding: 10px 12px;
    background: var(--hp-surface-2);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .shead {
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    text-align: left;
    padding: 0;
    min-height: 28px;
  }
  .shead .sinfo {
    margin-left: auto;
    font-weight: 400;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .gchev {
    transition: transform 0.2s;
    color: var(--hp-text-2);
  }
  .sgroup.closed .gchev {
    transform: rotate(-90deg);
  }
  .sgroup.closed .sbody {
    display: none;
  }
  .sbody {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .srow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: var(--hp-fs-m);
  }
  .srow.col {
    flex-direction: column;
    align-items: flex-start;
  }
  .dim {
    opacity: 0.5;
  }
  .warnt {
    color: #e65100;
  }
  .room {
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-radius);
    margin-bottom: 10px;
    padding: 10px 12px;
    background: var(--hp-surface);
    transition: box-shadow 0.2s;
  }
  .room.open {
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  }
  .room.paused:not(.open) {
    opacity: 0.7;
  }
  /*
   * Head of a room. Wide: ring | name + status | temperatures | controls.
   * Narrow (see the container query below): row 1 ring, name (up to two
   * lines), temperatures; row 2 the badges (they wrap) and the controls.
   */
  .head {
    /*
     * Fixed columns on the right, the same in every row: the temperatures sit at
     * the same place whether a room has −/+, a boost button or a long target line.
     */
    --hp-temps-w: 116px;
    --hp-step-w: 68px;
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr) var(--hp-temps-w) var(--hp-step-w) auto;
    grid-template-areas:
      "ring tt temps step ctl"
      "ring status temps step ctl";
    column-gap: 10px;
    align-items: center;
  }
  .ringcell {
    grid-area: ring;
    cursor: pointer;
    display: flex;
  }
  .tt {
    grid-area: tt;
    min-width: 0;
    cursor: pointer;
    align-self: end;
  }
  .name {
    font-weight: 600;
    font-size: var(--hp-fs-l);
    line-height: 1.25;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .status {
    grid-area: status;
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 2px;
    min-width: 0;
    align-self: start;
  }
  .ctl {
    grid-area: ctl;
    display: flex;
    align-items: center;
    gap: 2px;
  }
  .sub {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .temps {
    grid-area: temps;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    min-width: 0;
    cursor: pointer;
    line-height: 1.15;
    text-align: right;
  }
  /* a long target line ("Soll 24,0° · Boost") wraps inside the column */
  .temps .sub {
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  .big {
    font-size: var(--hp-fs-xl);
    font-weight: 600;
  }
  /*
   * One icon box for every icon (ha-icon or the SVG fallback): a fixed square
   * that centres its content, with line-height 0 so that no line box or
   * baseline gap of the text around it shifts the glyph. A context only sets
   * the size (--hp-ic); containers centre the box with flex.
   */
  .ic {
    --mdc-icon-size: var(--hp-ic, 1.2em);
    width: var(--hp-ic, 1.2em);
    height: var(--hp-ic, 1.2em);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    line-height: 0;
    vertical-align: middle;
    fill: currentColor;
  }
  svg.ic {
    display: inline-block;
  }
  .badge .ic,
  .curpill .ic {
    --hp-ic: 1.05em;
    margin-right: 3px;
  }
  .ring {
    position: relative;
    width: 40px;
    height: 40px;
    flex: none;
    display: inline-block;
  }
  .ring svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .ring circle {
    fill: none;
    stroke-width: 3;
  }
  .ring .track {
    stroke: var(--hp-divider);
  }
  .ring .arc {
    stroke-linecap: round;
    transition:
      stroke-dasharray 0.6s ease,
      stroke 0.4s;
  }
  .ring .flame {
    position: absolute;
    inset: 0;
    color: var(--hp-text-2);
    transition: color 0.4s;
  }
  /* the symbol sits exactly in the centre of the ring, whatever the font around it */
  .ring .flame .ic {
    --hp-ic: 20px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
  /* unreachable: no target colour, no flame */
  .ring.off .flame {
    color: var(--hp-text-2);
    opacity: 0.7;
  }
  .room.offline .big {
    color: var(--hp-text-2);
  }
  .room.offline .mini {
    opacity: 0.45;
    filter: grayscale(0.7);
  }
  .badge {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    min-height: var(--hp-chip-h);
    font-size: var(--hp-fs-s);
    font-weight: 600;
    padding: 2px 8px;
    border-radius: var(--hp-r-pill);
    vertical-align: middle;
    /* a badge is never cut off: its text wraps instead */
    white-space: normal;
    max-width: 100%;
    line-height: 1.3;
  }
  .badge.warn {
    background: color-mix(in srgb, #ff9800 20%, transparent);
    color: color-mix(in srgb, #e65100 70%, var(--hp-text));
  }
  .badge.muted {
    background: var(--hp-surface-2);
    color: var(--hp-text-2);
  }
  .badge.hand {
    background: color-mix(in srgb, #9c27b0 20%, transparent);
    color: color-mix(in srgb, #8e24aa 70%, var(--hp-text));
  }
  .badge.away {
    background: color-mix(in srgb, #78909c 20%, transparent);
    color: color-mix(in srgb, #546e7a 70%, var(--hp-text));
  }
  .badge.ex {
    background: color-mix(in srgb, #fdd835 20%, transparent);
    color: color-mix(in srgb, #8d6e00 70%, var(--hp-text));
  }
  .badge.boost {
    background: color-mix(in srgb, #e53935 20%, transparent);
    color: color-mix(in srgb, #c62828 70%, var(--hp-text));
  }
  .badge.offline {
    background: color-mix(in srgb, #db4437 20%, transparent);
    color: color-mix(in srgb, #c62828 70%, var(--hp-text));
  }
  .sub2 {
    font-weight: 600;
    font-size: var(--hp-fs-m);
    margin-top: 6px;
  }
  .stats {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
    padding: 4px 8px 8px;
    flex-wrap: wrap;
  }
  .stxt {
    font-size: var(--hp-fs-m);
  }
  .badge.win {
    background: color-mix(in srgb, #03a9f4 20%, transparent);
    color: color-mix(in srgb, #0277bd 70%, var(--hp-text));
  }
  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
    border: none;
    background: none;
  }
  button:disabled {
    cursor: default;
    opacity: 0.4;
  }
  /* disabled buttons stay readable: an outline with grey text instead of a faded fill */
  .btn:disabled,
  .btn.primary:disabled,
  .primary:disabled,
  .chip:disabled {
    opacity: 1;
    background: transparent;
    border: 1px solid var(--hp-divider);
    color: var(--hp-text-2);
  }
  /* outlined action in the status line: a real 40 px target that does not make the line taller */
  .link {
    display: inline-flex;
    align-items: center;
    min-height: var(--hp-touch);
    margin: -8px 0;
    padding: 0 14px;
    border: 1px solid color-mix(in srgb, var(--hp-primary) 50%, transparent);
    border-radius: var(--hp-r-pill);
    color: var(--hp-link);
    font-size: var(--hp-fs-s);
    font-weight: 600;
    white-space: nowrap;
  }
  /* end a manual change or boost: drawn as high as the chip, a 40 px target around it */
  .endbtn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--hp-touch);
    min-height: var(--hp-touch);
    margin: calc((var(--hp-chip-h) - var(--hp-touch)) / 2) -4px;
    padding: 0;
    color: var(--hp-link);
    font-size: var(--hp-fs-s);
    font-weight: 600;
    white-space: nowrap;
  }
  .endbody {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    box-sizing: border-box;
    height: var(--hp-chip-h);
    padding: 0 8px 0 5px;
    border-radius: var(--hp-r-pill);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--hp-primary) 50%, transparent);
    line-height: 1;
  }
  .endbody .ic {
    --hp-ic: 14px;
  }
  .endbtn:hover .endbody,
  .endbtn:focus-visible .endbody {
    background: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  /* −/+ of the target: beside the temperatures (wide) or on top of the opened room (narrow) */
  .qstep {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .qstep.head {
    grid-area: step;
  }
  .qstep.top {
    display: none;
    padding: 0 0 8px;
    margin-bottom: 4px;
    border-bottom: 1px solid var(--hp-divider);
  }
  .qstep .qlbl {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-m);
    margin-right: auto;
  }
  .qbtn {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid var(--hp-divider);
    background: var(--hp-surface);
    color: var(--hp-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    padding: 0;
  }
  .qbtn .ic {
    --hp-ic: 18px;
  }
  .qbtn:hover:not(:disabled) {
    background: var(--hp-surface-2);
  }
  .qstep.top .qbtn {
    width: var(--hp-touch);
    height: var(--hp-touch);
  }
  @media (pointer: coarse) {
    .head {
      --hp-step-w: 84px;
    }
    .qbtn {
      width: var(--hp-touch);
      height: var(--hp-touch);
    }
  }
  /* a room without a stored plan shows the default template: visibly not active */
  .room.template .bar {
    opacity: 0.4;
    outline: 1px dashed var(--hp-text-2);
    outline-offset: 1px;
  }
  .link:hover {
    background: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  .icon {
    width: var(--hp-touch);
    height: var(--hp-touch);
    border-radius: 50%;
    font-size: var(--hp-fs-l);
    color: var(--hp-text-2);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
  }
  .icon .ic {
    --hp-ic: 22px;
  }
  .icon:hover {
    background: var(--hp-surface-2);
  }
  .slot-ph {
    visibility: hidden;
  }
  .boostbtn:hover {
    background: color-mix(in srgb, var(--hp-boost) 12%, transparent);
    color: var(--hp-boost);
  }
  .swwrap {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--hp-touch);
    min-height: var(--hp-touch);
    flex: none;
  }
  .swwrap ha-switch {
    --switch-checked-color: var(--hp-primary);
  }
  .switch {
    width: 40px;
    height: 22px;
    border-radius: var(--hp-r-pill);
    background: var(--hp-disabled);
    position: relative;
    flex: none;
    transition: background 0.2s;
  }
  .switch span {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fff;
    transition: left 0.2s;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }
  .switch.on {
    background: var(--hp-primary);
  }
  .switch.on span {
    left: 21px;
  }
  .swwrap .switch::after {
    content: "";
    position: absolute;
    inset: -10px -4px;
  }
  .big-switch {
    transform: scale(1.1);
  }
  .mini {
    margin-top: 10px;
    cursor: pointer;
  }
  .mini .ticks2 {
    margin-top: 3px;
    height: 12px;
  }
  .bar {
    position: relative;
    height: 24px;
    border-radius: var(--hp-r-xs);
    background: var(--hp-surface-2);
    flex: 1;
  }
  .segs {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    overflow: hidden;
  }
  .mini .bar {
    height: 10px;
    border-radius: var(--hp-r-xs);
  }
  .seg {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: var(--hp-fs-s);
    font-weight: 600;
    border-right: 1px solid rgba(255, 255, 255, 0.35);
    box-sizing: border-box;
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.25);
    white-space: nowrap;
    overflow: hidden;
    transition:
      background-color 0.5s ease,
      box-shadow 0.3s;
  }
  .seg.none {
    background: repeating-linear-gradient(
      45deg,
      var(--hp-divider),
      var(--hp-divider) 4px,
      transparent 4px,
      transparent 8px
    ) !important;
  }
  .seg.dark {
    text-shadow: none;
    border-right-color: rgba(0, 0, 0, 0.12);
  }
  /* the active segment is told by its saturated colour and the now line, not by a frame */
  .bar.live .seg.cur {
    z-index: 1;
    font-weight: 700;
  }
  .curpill {
    display: inline-flex;
    align-items: center;
    box-sizing: border-box;
    min-height: var(--hp-chip-h);
    font-size: var(--hp-fs-s);
    font-weight: 700;
    padding: 1px 8px;
    border-radius: var(--hp-r-pill);
    white-space: nowrap;
  }
  .mini .seg span {
    display: none;
  }
  .now {
    position: absolute;
    top: -2px;
    bottom: -2px;
    width: 2px;
    margin-left: -1px;
    border-radius: 1px;
    background: var(--hp-text);
    box-shadow: 0 0 0 1.5px var(--hp-surface);
    z-index: 4;
    transition: left 0.8s ease;
  }
  .week {
    margin-top: 12px;
  }
  .nowctl {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding: 6px 8px 10px;
    margin-bottom: 6px;
    border-bottom: 1px solid var(--hp-divider);
  }
  .tnow {
    min-width: 64px;
    text-align: center;
    font-weight: 600;
  }
  .ticks2 {
    flex: 1;
    position: relative;
    height: 14px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
    font-variant-numeric: tabular-nums;
  }
  .ticks2 span {
    position: absolute;
    top: 0;
    transform: translateX(-50%);
  }
  .ticks2 span:first-child {
    transform: none;
  }
  .ticks2 span:last-child {
    transform: translateX(-100%);
  }
  .bar.big {
    height: 32px;
  }
  .seg .sl {
    position: relative;
    z-index: 3;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    line-height: 1.05;
    overflow: hidden;
    max-width: 100%;
    padding: 0 2px;
    box-sizing: border-box;
    /* the grid line under the text is covered by the colour of the segment itself */
    background: inherit;
    border-radius: var(--hp-r-xs);
  }
  /* label of a segment that is partly under an absence: only the visible part */
  .seg .sl.part {
    position: absolute;
    top: 0;
    bottom: 0;
    max-width: none;
  }
  .seg .sl .ic {
    --hp-ic: 15px;
  }
  .seg .sl b {
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
  .editor {
    margin: 10px 0;
    padding: 10px 12px;
    border-left: 3px solid var(--hp-primary);
    background: var(--hp-surface-2);
    border-radius: 0 var(--hp-r-s) var(--hp-r-s) 0;
  }
  .editor.ex {
    border-left-color: #f9a825;
  }
  .ed-title {
    font-weight: 600;
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .seg-ctl {
    display: inline-flex;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    overflow: hidden;
    margin-bottom: 8px;
    background: var(--hp-surface);
  }
  .seg-ctl button {
    min-height: var(--hp-touch);
    padding: 5px 14px;
    font-size: var(--hp-fs-m);
  }
  .seg-ctl button.on {
    background: var(--hp-selected);
    color: var(--hp-text);
    font-weight: 700;
    box-shadow: inset 0 0 0 1.5px var(--hp-primary);
  }
  .editor.ex .seg-ctl button.on {
    background: #f9a825;
    color: #3e2723;
  }
  .seg-ctl.wrap {
    flex-wrap: wrap;
    margin: 0;
    border: none;
    background: none;
    gap: 6px;
    overflow: visible;
  }
  .seg-ctl.wrap button {
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-pill);
    background: var(--hp-surface);
  }
  .seg-ctl.wrap button.on {
    border-color: var(--hp-primary);
    background: var(--hp-selected);
    color: var(--hp-text);
  }
  /* a slot: fixed columns dot | time | kind | delete, so nothing moves while dragging or editing */
  .slot {
    display: grid;
    grid-template-columns: 12px max-content minmax(0, 1fr) var(--hp-touch);
    column-gap: 8px;
    row-gap: 4px;
    align-items: center;
    padding: 8px 0;
    max-width: 560px;
    border-bottom: 1px solid var(--hp-divider);
  }
  .slot > .dot {
    grid-column: 1;
    grid-row: 1;
  }
  .slot > .hhmm {
    grid-column: 2;
    grid-row: 1;
  }
  .slot > .kind {
    grid-column: 3;
    grid-row: 1;
  }
  .slot > .del {
    grid-column: 4;
    grid-row: 1;
    margin: 0;
  }
  .slot > .slbl {
    grid-column: 2;
    grid-row: 2;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
    text-align: right;
  }
  .slot > .stepper {
    grid-column: 3;
    grid-row: 2;
    justify-self: start;
  }
  .slot > .dhint {
    grid-column: 2 / 4;
    grid-row: 3;
  }
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex: none;
  }
  select,
  .tval {
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    padding: 6px 8px;
    min-height: var(--hp-touch);
    box-sizing: border-box;
  }
  select.wide {
    width: 100%;
    box-sizing: border-box;
  }
  .hhmm {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .hhmm select {
    padding: 6px 4px;
    min-width: 52px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .colon {
    font-weight: 600;
  }
  .uhr {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
    margin-left: 4px;
  }
  select.kind {
    width: 100%;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 2px;
  }
  .stepper button {
    width: var(--hp-touch);
    height: var(--hp-touch);
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    font-size: var(--hp-fs-l);
  }
  .tval {
    width: 56px;
    text-align: center;
    padding: 6px 2px;
  }
  .unit {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
    margin-right: 2px;
  }
  .del {
    margin-left: auto;
  }
  .ghost {
    min-height: var(--hp-touch);
    padding: 6px 12px;
    border-radius: var(--hp-r-s);
    color: var(--hp-link);
    font-weight: 500;
  }
  .ghost:hover {
    background: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  .ghost.danger {
    color: var(--hp-danger);
  }
  .primary {
    padding: 7px 16px;
    border-radius: var(--hp-r-s);
    background: var(--hp-primary);
    color: var(--hp-on-primary);
    font-weight: 600;
  }
  .primary.small {
    min-height: var(--hp-touch);
    padding: 4px 14px;
    font-size: var(--hp-fs-m);
  }
  .copy {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed var(--hp-divider);
  }
  .lbl {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
    align-items: center;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--hp-touch);
    padding: 4px 10px;
    border-radius: var(--hp-r-pill);
    border: 1px solid var(--hp-divider);
    background: var(--hp-surface);
    font-size: var(--hp-fs-s);
  }
  .chip.on {
    background: var(--hp-selected);
    color: var(--hp-text);
    border-color: var(--hp-primary);
    font-weight: 600;
  }
  .chip.missing {
    border-style: dashed;
    color: var(--hp-text-2);
  }
  .chip.person {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .pdot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--hp-disabled);
  }
  .pdot.home {
    background: #43a047;
  }
  .chip.on .pdot.home {
    background: #b9f6ca;
  }
  .exlist {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    margin: 10px 4px 4px;
  }
  .exchip {
    border-color: #f9a825;
  }
  .exchip.on {
    background: #f9a825;
    border-color: #f9a825;
    color: #3e2723;
  }
  select.newdate {
    padding: 4px 8px;
    font-size: var(--hp-fs-s);
  }
  .filebtn {
    cursor: pointer;
  }
  .olist {
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .orow {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 48px;
    padding: 0 4px;
    border-bottom: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    transition:
      box-shadow 0.15s,
      background 0.15s;
  }
  .orow:last-child {
    border-bottom: none;
  }
  .orow.lift {
    background: var(--hp-surface-2);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
    border-bottom-color: transparent;
    position: relative;
    z-index: 1;
  }
  .ohandle {
    width: var(--hp-touch);
    height: var(--hp-touch);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--hp-text-2);
    cursor: grab;
    touch-action: none;
    border-radius: var(--hp-r-s);
    flex: none;
  }
  .orow.lift .ohandle {
    cursor: grabbing;
  }
  .ohandle .ic {
    --hp-ic: 22px;
  }
  .orow .oname {
    flex: 1;
    font-size: var(--hp-fs-l);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* up/down buttons stay reachable by keyboard and screen reader, shown on focus */
  .oact {
    display: inline-flex;
  }
  .oact:not(:focus-within) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  /* the backup guide is folded: a quiet line until it is needed */
  .setup {
    background: var(--hp-surface);
    border: 1px dashed var(--hp-divider);
    border-radius: var(--hp-r-s);
    padding: 0 10px;
    font-size: var(--hp-fs-m);
  }
  .setup summary {
    display: block;
    padding: 10px 0;
    min-height: 20px;
    color: var(--hp-text-2);
  }
  .setup[open] {
    padding-bottom: 8px;
  }
  .setup[open] > :not(summary) {
    margin-top: 6px;
  }
  .setup ol {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .setup code {
    font-size: var(--hp-fs-s);
    overflow-wrap: anywhere;
  }
  textarea.paste {
    width: 100%;
    box-sizing: border-box;
    font: 0.8rem monospace;
    margin-top: 6px;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    padding: 6px;
    background: var(--hp-surface);
    color: var(--hp-text);
  }
  details summary {
    cursor: pointer;
  }
  .imp {
    border: 1px solid var(--hp-primary);
    border-radius: var(--hp-r-s);
    padding: 8px 10px;
    background: var(--hp-surface);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
    flex-wrap: wrap;
  }
  .hint {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-m);
    padding: 4px 0;
  }
  /* nothing to show yet: say what to do */
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
    padding: 24px 16px 20px;
  }
  .empty p {
    margin: 0;
    max-width: 38ch;
    line-height: 1.45;
    color: var(--hp-text-2);
  }
  .empty .etitle {
    font-weight: 600;
    font-size: var(--hp-fs-l);
  }
  .empty .sub {
    max-width: 46ch;
  }
  .eicon {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--hp-primary) 14%, transparent);
    color: var(--hp-primary);
  }
  .eicon .ic {
    --hp-ic: 28px;
  }
  /* placeholder rows while loading */
  .room.skel {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 62px;
  }
  .sk {
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    animation: pulse 1.4s ease-in-out infinite;
  }
  .sk.ring {
    width: 40px;
    height: 40px;
    border-radius: 50%;
  }
  .sk.line {
    flex: 1;
    height: 14px;
  }
  .sk.temp {
    width: 48px;
    height: 24px;
  }
  @keyframes pulse {
    50% {
      opacity: 0.45;
    }
  }

  /* ---------- week view (read-only) ---------- */
  .wk {
    position: relative;
    display: grid;
    grid-template-columns: 52px 1fr;
    column-gap: 10px;
    row-gap: 0;
    align-items: center;
    margin-top: 4px;
  }
  /* a row is one touch target: label and bar share the handlers on this wrapper */
  .wk .wrow {
    display: contents;
  }
  .wk .d {
    grid-column: 1;
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: var(--hp-fs-m);
    font-weight: 500;
    color: var(--hp-text-2);
    min-height: var(--hp-touch);
    white-space: nowrap;
    cursor: default;
    outline-offset: 2px;
  }
  .wk .d.today {
    color: var(--hp-link);
    font-weight: 700;
  }
  .wk .mk {
    display: inline-flex;
    font-size: var(--hp-fs-s);
  }
  .wk .mk .ic {
    --hp-ic: 14px;
  }
  .wk .mk.hol {
    color: var(--hp-holiday);
  }
  .wk .mk.exc {
    color: var(--hp-primary);
  }
  .wk .mk.away {
    color: var(--hp-text-2);
  }
  .wk .b {
    grid-column: 2;
    position: relative;
  }
  .wk .b.today .bar {
    outline: 2px solid var(--hp-primary);
    outline-offset: 1px;
  }
  .gridlines {
    grid-column: 2;
    align-self: stretch;
    position: relative;
    pointer-events: none;
    /* above the segments, below their labels (.seg .sl) and the now line */
    z-index: 2;
  }
  .gridlines .gl {
    position: absolute;
    top: 0;
    bottom: 0;
    border-left: 1px dashed var(--hp-text);
    opacity: 0.3;
  }
  .tickrow {
    grid-column: 2;
    margin-top: -2px;
  }
  .tip {
    position: absolute;
    z-index: 20;
    left: 0;
    top: calc(100% + 4px);
    width: max-content;
    max-width: min(300px, 78vw);
    white-space: normal;
    padding: 5px 10px;
    border-radius: var(--hp-r-s);
    background: var(--hp-text);
    color: var(--hp-surface);
    font-size: var(--hp-fs-s);
    font-weight: 500;
    line-height: 1.3;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    display: none;
    pointer-events: none;
  }
  /* details of a week row: above the bar, aligned to the pointer */
  .tip.rowtip {
    display: block;
    top: auto;
    bottom: calc(100% + 4px);
    max-width: min(300px, 90%);
    z-index: 30;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--hp-touch);
    padding: 0 16px;
    border-radius: var(--hp-r-pill);
    border: 1px solid var(--hp-divider);
    background: var(--hp-surface);
    color: var(--hp-text);
    font-weight: 500;
    white-space: nowrap;
  }
  .btn:hover:not(:disabled) {
    background: var(--hp-surface-2);
  }
  .btn .ic {
    --hp-ic: 18px;
  }
  .btn.primary {
    background: var(--hp-primary);
    border-color: var(--hp-primary);
    color: var(--hp-on-primary);
    font-weight: 600;
  }
  .btn.primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--hp-primary) 88%, var(--hp-text));
  }
  .btn.danger {
    color: var(--hp-danger);
  }
  .week .actions {
    margin-top: 14px;
  }
  .fold {
    margin-top: 10px;
    border-top: 1px solid var(--hp-divider);
  }
  .fold summary {
    list-style: none;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--hp-touch);
    cursor: pointer;
    color: var(--hp-text-2);
    font-weight: 500;
  }
  .fold summary::-webkit-details-marker {
    display: none;
  }
  .fold summary .fchev {
    margin-left: auto;
    transition: transform 0.2s;
  }
  .fold[open] summary .fchev {
    transform: rotate(180deg);
  }
  .fold .nowctl {
    border-bottom: none;
  }

  /* ---------- Soll/Ist chart ---------- */
  .chart {
    padding: 4px 0 6px;
  }
  .chead {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 4px;
  }
  .chead .seg-ctl {
    margin: 0;
  }
  .chead .seg-ctl button {
    white-space: nowrap;
    min-height: 36px;
    padding: 0 14px;
  }
  .csvg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
    touch-action: pan-y;
  }
  .csvg .cg {
    stroke: var(--hp-text);
    stroke-opacity: 0.2;
    stroke-dasharray: 3 3;
  }
  .csvg .cx,
  .csvg .cy {
    fill: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .csvg .soll {
    fill: none;
    stroke: var(--hp-soll);
    stroke-width: 2.5;
    stroke-linejoin: round;
  }
  .csvg .soll.plan {
    stroke-dasharray: 5 4;
    stroke-opacity: 0.75;
  }
  .csvg .ist {
    fill: none;
    stroke: var(--hp-primary);
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .csvg .heat {
    fill: var(--hp-heat);
  }
  .csvg .cnow {
    stroke: var(--hp-text);
    stroke-width: 2;
  }
  .csvg .chover {
    stroke: var(--hp-text-2);
    stroke-width: 1;
  }
  .csvg .ctip rect {
    fill: var(--hp-text);
  }
  .csvg .ctip text {
    fill: var(--hp-surface);
    font-size: var(--hp-fs-s);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
    margin-top: 2px;
  }
  .legend i {
    display: inline-block;
    width: 14px;
    height: 3px;
    border-radius: 2px;
    margin-right: 5px;
    vertical-align: middle;
  }
  .legend .lsoll {
    background: var(--hp-soll);
  }
  .legend .list {
    background: var(--hp-primary);
  }
  .legend .lheat {
    background: var(--hp-heat);
    height: 6px;
    border-radius: 3px;
  }
  .legend .lplan {
    background: repeating-linear-gradient(90deg, var(--hp-soll) 0 5px, transparent 5px 8px);
  }

  dialog.hpdialog {
    max-width: min(420px, 92vw);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-radius);
    background: var(--hp-surface);
    color: var(--hp-text);
    padding: 16px 20px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
  }
  dialog.hpdialog::backdrop {
    background: rgba(0, 0, 0, 0.45);
  }
  dialog.hpdialog p {
    white-space: pre-line;
    margin: 0 0 4px;
    line-height: 1.4;
  }
  dialog.hpdialog .actions {
    justify-content: flex-end;
  }

  /* ---------- edit mode ---------- */
  .tabs {
    display: flex;
    width: 100%;
    max-width: 420px;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    overflow: hidden;
    background: var(--hp-surface);
    margin: 4px 0 16px;
  }
  .tab {
    flex: 1 1 0;
    min-width: 0;
    min-height: var(--hp-touch);
    padding: 0 4px;
    font-weight: 500;
  }
  .tab.on {
    background: var(--hp-selected);
    color: var(--hp-text);
    font-weight: 700;
    box-shadow: inset 0 -3px 0 var(--hp-primary);
  }
  .daybar {
    margin: 22px 0 8px;
  }
  .daybar .track {
    position: relative;
  }
  .daybar .ticks2 {
    margin-top: 4px;
  }
  .knob {
    position: absolute;
    top: -8px;
    bottom: -8px;
    width: var(--hp-touch);
    margin-left: calc(var(--hp-touch) / -2);
    cursor: ew-resize;
    touch-action: none;
    z-index: 5;
    outline: none;
  }
  .knob::before {
    content: "";
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 8px;
    margin-left: -4px;
    border-radius: var(--hp-r-xs);
    background: var(--hp-surface);
    border: 2px solid var(--hp-text);
    box-sizing: border-box;
    transition: transform 0.15s;
  }
  .knob:hover::before,
  .knob.drag::before {
    transform: scaleX(1.25);
  }
  .knob:focus-visible::before {
    outline: 2px solid var(--hp-primary);
    outline-offset: 2px;
  }
  .knob.drag {
    z-index: 6;
  }
  .tip.live {
    top: auto;
    bottom: calc(100% + 2px);
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    padding: 3px 8px;
  }
  .knob:hover .tip.live,
  .knob:focus-visible .tip.live,
  .knob.drag .tip.live {
    display: block;
  }
  .snap {
    position: absolute;
    top: 100%;
    margin-top: 2px;
    width: 1px;
    height: 6px;
    background: var(--hp-text-2);
    opacity: 0.7;
    z-index: 2;
  }
  .dhint {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .dhint .link {
    margin: 0;
    min-height: var(--hp-touch);
    border: none;
    padding: 0 8px;
  }
  /* rare editor actions behind "Mehr", Cancel | Save always at the bottom */
  .more {
    margin-top: 10px;
    border-top: 1px solid var(--hp-divider);
  }
  .more summary {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--hp-touch);
    color: var(--hp-text-2);
    font-weight: 500;
    cursor: pointer;
  }
  .morebody {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding-bottom: 8px;
  }
  .footbar {
    position: sticky;
    bottom: 0;
    z-index: 10;
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin: 6px -12px 0;
    padding: 8px 12px;
    background: var(--hp-surface);
    border-top: 1px solid var(--hp-divider);
  }
  .footbar .btn {
    flex: 0 1 auto;
    min-width: 120px;
    justify-content: center;
  }
  .dhint .ic {
    --hp-ic: 14px;
  }

  /* ---------- schmale Karten / Handy ---------- */
  @container (max-width: 340px) {
    /* too narrow for time and kind side by side: the kind gets its own row */
    .slot > .kind {
      grid-column: 2 / 4;
      grid-row: 2;
    }
    .slot > .slbl {
      display: none;
    }
    .slot > .stepper {
      grid-column: 2 / 4;
      grid-row: 3;
    }
    .slot > .dhint {
      grid-row: 4;
    }
  }
  /* medium: −/+ is not in the head, so no column (and no gap) for it */
  @container (min-width: 441px) and (max-width: 560px) {
    .head {
      grid-template-columns: 40px minmax(0, 1fr) var(--hp-temps-w) auto;
      grid-template-areas:
        "ring tt temps ctl"
        "ring status temps ctl";
    }
  }
  @container (max-width: 440px) {
    .head {
      --hp-temps-w: 96px;
      grid-template-columns: 40px minmax(0, 1fr) var(--hp-temps-w);
      /* no column for −/+: it moves on top of the opened room */
      grid-template-areas:
        "ring tt temps"
        "status status ctl";
      row-gap: 4px;
      align-items: start;
    }
    .tt {
      align-self: center;
    }
    .temps {
      align-self: center;
    }
    .status {
      align-self: center;
      margin-top: 0;
      min-height: var(--hp-touch);
    }
    .ctl {
      align-self: center;
    }
    .top {
      flex-wrap: wrap;
    }
    .topctl {
      gap: 4px;
      margin-left: auto;
    }
  }
  @container (max-width: 560px) {
    ha-card {
      padding: 10px 8px 4px;
    }
    .room {
      padding: 10px;
    }
    .head-only,
    .qstep.head {
      display: none;
    }
    .qstep.top {
      display: flex;
    }
    .big {
      font-size: var(--hp-fs-xl);
    }
    .temps .sub {
      font-size: var(--hp-fs-s);
    }
    .status .sub {
      font-size: var(--hp-fs-s);
    }
    .bar {
      height: 28px;
    }
    .bar.big {
      height: 34px;
    }
    .ticks2 .minor {
      display: none;
    }
    .editor {
      margin: 10px 0;
      padding: 8px 10px;
      border-radius: 0 var(--hp-r-s) var(--hp-r-s) 0;
    }
    .seg-ctl {
      display: flex;
    }
    .seg-ctl:not(.wrap) button {
      flex: 1;
      padding: 8px 6px;
    }
    select.kind {
      font-size: var(--hp-fs-m);
      padding: 6px 2px 6px 6px;
    }
    .hhmm select {
      min-width: 52px;
      padding: 6px 2px;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: var(--hp-touch);
      padding: 7px 12px;
    }
    .nowctl {
      padding: 6px 2px 10px;
    }
    .actions {
      gap: 6px;
    }
    .footbar .btn {
      flex: 1 1 0;
    }
    .morebody select {
      flex: 1 1 100%;
    }
    .exlist {
      margin: 10px 2px 4px;
    }
    .upanel {
      padding: 10px 8px;
    }
    .ubtns {
      width: 100%;
      justify-content: flex-end;
    }
    .uroom {
      flex-wrap: wrap;
    }
  }
  .suit {
    position: relative;
    font-size: var(--hp-fs-l);
  }
  .suit.active {
    background: rgba(120, 144, 156, 0.22);
  }
  /* an absence is running right now (no counter: that looked like an unread message) */
  .suit .dot {
    position: absolute;
    top: 7px;
    right: 7px;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--hp-primary);
    box-shadow: 0 0 0 2px var(--hp-surface);
  }
  .upanel {
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-radius);
    padding: 10px 12px;
    margin: 0 0 12px;
    background: var(--hp-surface-2);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .uhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .h2 {
    font-weight: 600;
    font-size: var(--hp-fs-l);
  }
  .urow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    flex-wrap: wrap;
  }
  .urow.aktiv {
    border-color: #78909c;
    box-shadow: inset 3px 0 0 #78909c;
  }
  .ubtns {
    display: flex;
    gap: 2px;
    margin-left: auto;
  }
  .ueditor {
    border: 1px solid var(--hp-primary);
    border-radius: var(--hp-r-s);
    padding: 10px 12px;
    background: var(--hp-surface);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .utext {
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    padding: 7px 8px;
    width: 100%;
    box-sizing: border-box;
  }
  .dtsel {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
  }
  .dtsel input[type="date"] {
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    padding: 5px 8px;
    color-scheme: light dark;
  }
  .dtsel select {
    padding: 6px 4px;
    min-width: 52px;
  }
  .uroom {
    padding: 2px 0;
  }
  .uval {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .stepper.inherit .tnow {
    color: var(--hp-text-2);
    font-weight: 500;
  }
  .seg.uov {
    background-image: repeating-linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.28) 0 4px,
      transparent 4px 9px
    );
    border-left: 2px solid rgba(0, 0, 0, 0.25);
    border-right: 2px solid rgba(0, 0, 0, 0.25);
    z-index: 1;
  }
  .seg.uov.dark {
    background-image: repeating-linear-gradient(
      135deg,
      rgba(0, 0, 0, 0.08) 0 4px,
      transparent 4px 9px
    );
  }
  /* all cards: no movement for those who asked for less of it */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      transition: none !important;
      animation: none !important;
    }
  }
`,Oe=M`
  h3 {
    font-size: var(--hp-fs-l);
    margin: 16px 0 6px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 8px 12px;
    margin: 0;
  }
  dt {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  dd {
    margin: 0;
    font-weight: 600;
  }
  .info {
    /* a larger target that does not make its label taller */
    padding: 4px;
    margin: -6px 0;
    vertical-align: middle;
    color: var(--hp-text-2);
    line-height: 0;
  }
  .info .ic {
    --hp-ic: 18px;
    --mdc-icon-size: 18px;
  }
  .pop {
    max-width: min(320px, calc(100vw - 48px));
    padding: 12px 16px;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    color: var(--hp-text);
    font-size: var(--hp-fs-m);
    font-weight: 400;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  }
  .pop strong {
    display: block;
    margin-bottom: 4px;
  }
`,Kn=M`
  dialog.formdialog {
    box-sizing: border-box;
    width: min(420px, calc(100vw - 16px));
    max-width: none;
    padding: 12px 16px 16px;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  h2 {
    font-size: var(--hp-fs-l);
    margin: 0;
  }
  input:not([type="radio"]) {
    box-sizing: border-box;
    width: 100%;
    min-height: var(--hp-touch);
    padding: 6px 8px;
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
  }
  dialog.hpdialog p.hint {
    white-space: normal;
    margin: 6px 0;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .alert {
    margin: 8px 0;
  }
`;var Jr=36e5,ju=6e4,X={left:34,right:12,top:12,bottom:46},Fu=[{id:"today",label:"Heute"},{id:"7d",label:"7 Tage"}],Qr=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function zo(e,t,n){let r="",s=null;for(let i of e){let o=s!==null&&Math.abs(s-i.from)<1e3;r+=`${o?"L":r?" M":"M"}${t(i.from).toFixed(1)},${n(i.v).toFixed(1)} L${t(i.to).toFixed(1)},${n(i.v).toFixed(1)}`,s=i.to}return r}function Yu(e){let t=z(e);return`${O[P(t)]} ${T(t.getHours())}:${T(t.getMinutes())}`}var jn=class extends N{constructor(){super(...arguments);this.history=[];this.range="today";this.planned=[];this.width=300;this.hover=null;this.memoKey="";this.data=null;this.memoNow=0;this.frame=0;this.pending=null;this.current={from:0,to:1}}static{this.styles=W}static get properties(){return{history:{attribute:!1},range:{attribute:!1},planned:{attribute:!1},width:{type:Number},hover:{state:!0}}}willUpdate(n){let s=`${Math.floor(Date.now()/ju)}|${this.range}|${JSON.stringify(this.planned)}`;if(n.has("history")||s!==this.memoKey||!this.data){let i=Date.now(),{from:o,to:a}=Ro(this.range,i);this.current={from:o,to:a},this.memoNow=i,this.memoKey=s,this.data=Co(this.history,o,a,i,this.planned)}}disconnectedCallback(){super.disconnectedCallback(),cancelAnimationFrame(this.frame)}moveHover(n){this.pending=n,!this.frame&&(this.frame=requestAnimationFrame(()=>{this.frame=0,this.hover=this.pending}))}render(){let n=this.data;if(!n)return u``;let{from:r,to:s}=this.current,i=this.memoNow,o=this.range,a=Math.max(260,this.width),l=a<420?190:210,p=a-X.left-X.right,c=l-X.top-X.bottom,d=Wn(n.min,n.max),f=y=>X.left+(y-r)/(s-r)*p,h=y=>X.top+(1-(y-d.lo)/(d.hi-d.lo))*c,g=this.hover,b=[];if(o==="today")for(let y=0;y<=8;y++){let D=y*3,V=it(r,D*60);b.push(C`<line class="cg" x1=${f(V)} x2=${f(V)} y1=${X.top} y2=${X.top+c} />
        <text class="cx" x=${f(V)} y=${l-26} text-anchor="middle">${D}</text>`)}else for(let y=0;y<=7;y++){let D=y===7?s:it(ae(r+y*Ft+2*Jr),0);if(b.push(C`<line class="cg" x1=${f(D)} x2=${f(D)} y1=${X.top} y2=${X.top+c} />`),y<7){let V=y===6?s:it(ae(r+(y+1)*Ft+2*Jr),0),_=O[P(z(D+12*Jr))];b.push(C`<text class="cx" x=${f((D+V)/2)} y=${l-26} text-anchor="middle">${_}</text>`)}}let w=d.ticks.map(y=>C`<text class="cy" x=${X.left-6} y=${h(y)+3.5} text-anchor="end">${y}°</text>`),S=n.ist.map(y=>C`<path class="ist" d=${Qr(y.map(D=>({x:f(D.t),y:h(D.v)})))} />`),v=l-16,$=n.heating.map(([y,D])=>C`<rect class="heat" x=${f(y)} y=${v} width=${Math.max(2,f(D)-f(y))} height="4" rx="2"><title>Thermostat heizt</title></rect>`),A=i>=r&&i<=s,R=`Soll und Ist ${o==="today"?"heute":"der letzten 7 Tage"}`;return u`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${Fu.map(y=>u`<button
                class=${o===y.id?"on":""}
                aria-pressed=${o===y.id?"true":"false"}
                @click=${()=>{this.dispatchEvent(new CustomEvent("range-change",{detail:y.id}))}}
              >
                ${y.label}
              </button>`)}
        </div>
      </div>
      <svg
        class="csvg"
        viewBox="0 0 ${a} ${l}"
        width=${a}
        height=${l}
        role="img"
        aria-label=${R}
        @pointermove=${y=>{let D=y.currentTarget.getBoundingClientRect(),V=(y.clientX-D.left)/D.width*a,_=r+(V-X.left)/p*(s-r);this.moveHover(_>=r&&_<=Math.min(s,i)?_:null)}}
        @pointerleave=${()=>{this.moveHover(null)}}
      >
        ${b}${w}
        <path class="soll plan" d=${zo(n.planned,f,h)} />
        <path class="soll" d=${zo(n.soll,f,h)} />
        ${S}${$}
        ${A?C`<line class="cnow" x1=${f(i)} x2=${f(i)} y1=${X.top} y2=${X.top+c} />`:m}
        ${g!==null?Gu(n,g,f,a,X.top,c):m}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${n.planned.length?u`<span><i class="lplan"></i>Plan (noch kommend)</span>`:m}
      </div>
      ${this.history.length?m:u`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`}
    </div>`}};function Gu(e,t,n,r,s,i){let o=Po(e.soll,t),a=Mo(e.ist,t),l=`${Yu(t)} · Soll ${E(o)}° · Ist ${E(a)}°`,p=l.length*7+14,c=Math.max(2,Math.min(r-p-2,n(t)-p/2));return C`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${s} y2=${s+i} />
    <g class="ctip"><rect x=${c} y="0" width=${p} height="20" rx="6" />
    <text x=${c+7} y="14">${l}</text></g>`}var qu=600*1e3;function Lo(e,t){let n=e.stats[t],r=e.chartRange[t]??"today",s=n?.range==="7d"||n?.range===r;if(!e.hass||n&&(n.loading||s&&Date.now()-n.at<qu))return;e.stats[t]={...n,loading:!0,at:n?.at??0};let i=Date.now();Ho(e.hass,t,i,r).then(({rows:o,start:a})=>{e.stats[t]={loading:!1,at:Date.now(),range:r,history:o,stats:ko(o,a,i)},e.requestUpdate()},o=>{e.stats[t]={loading:!1,at:Date.now(),range:r,error:Y(o)},e.requestUpdate()})}function Do(e,t){let n=e.stats[t];if(n?.error)return u`<div class="stats sub">
      ${x("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let r=n?.stats,s=e.chartRange[t]??"today";if(!r||s==="7d"&&n.range!=="7d")return u`<div class="stats sub">${x("fire")} Heizdauer wird geladen …</div>`;if(!r.rows)return u`<div class="stats sub">
      ${x("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let i=Eo(r,e.now);if(s==="today")return u`<div class="stats">
      <div class="stxt">
        ${x("fire")} Heizdauer heute <b>${Vt(i[i.length-1]?.ms??0)}</b>
      </div>
    </div>`;let o=i.reduce((l,p)=>l+p.ms,0),a=i[i.length-1]?.ms??0;return u`<div class="stats">
    <div class="stxt">
      ${x("fire")} Heizdauer heute <b>${Vt(a)}</b> · 7 Tage <b>${Vt(o)}</b>
      <span class="sub">(Ø ${Vt(o/7)}/Tag)</span>
    </div>
  </div>`}function No(e,t){let n=e.stats[t],r=Date.now(),s=u`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;if(n?.error)s=m;else if(n?.stats&&n.history){let i=To(e.stored(t),e.now,ae(r),e.holidays,e.presetTemps(t),r,Number.MAX_SAFE_INTEGER);s=u`<heizplan-chart
      .history=${n.history}
      .range=${e.chartRange[t]??"today"}
      .planned=${i}
      .width=${e.width-52}
      @range-change=${o=>{e.chartRange[t]=o.detail,e.requestUpdate()}}
    ></heizplan-chart>`}return u`${s}${Do(e,t)}`}function Oo(e,t,n){let r=P(e);return O.map((s,i)=>{let o=se(i,e),a=H(o);return{day:i,date:o,key:a,isToday:i===r,holiday:ht(o,n),exception:t.exceptions[a]!==void 0}})}function Vo(e,t){let n=[`${O[e.day]} ${ee(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${fe[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}function Uo(e,t,n,r,s,i,o){for(let{absence:p,part:c}of s)if(o>=c.from&&o<c.to){let d=`${E(ze(p,i))} °C`;return p.name?`${p.name} · ${d} (geplante Abwesenheit)`:`Geplante Abwesenheit · ${d}`}let a=et(t,e.date,n).find(p=>o>=p.from&&o<p.to);if(!a)return null;let l=a.to===1440?"24:00":Q(a.to);return`${Q(a.from)}–${l} · ${Z(a.slot,r)}`}var Iu=(e,t)=>`tip-${e.replace(/\W/g,"_")}-${t}`,Zu=[3,6,9,12,15,18,21];function Bo(e,t,n,r){let s=e.folds[t]??!1;return u`<details
    class="fold"
    ?open=${s}
    @toggle=${i=>{let o=i.currentTarget.open;o!==(e.folds[t]??!1)&&(e.folds[t]=o,e.requestUpdate())}}
  >
    <summary>${n}${x("chevron-down","fchev")}</summary>
    ${s?r():m}
  </details>`}function Wo(e,t,n,r){let s=e.now,i=e.data?.rooms[t],o=Oo(s,n,e.holidays),a=K(s,1),l=e.data?.settings.boost_minutes??30;return u`<div class="week">
    ${r?Ln(e,t,"top"):m}
    <div class="wk">
      ${o.map((p,c)=>{let d=Vo(p,e.holidays),f=On(e.timeline,t,p.date),h=f.length>0,g=e.weekPick?.entityId===t&&e.weekPick.day===p.day?e.weekPick:null,b=p.isToday?"Heute":fe[p.day]??"",w=g&&g.minute!==null?Uo(p,n,e.holidays,e.presetTemps(t),f,t,g.minute):null,S=g&&g.minute!==null?g.minute/1440:0,v=()=>e.weekPick?.entityId===t&&e.weekPick.day===p.day,$=y=>{e.weekPick={entityId:t,day:p.day,minute:y},e.requestUpdate()},A=()=>{e.weekPick=null,e.requestUpdate()},R=y=>{let V=y.currentTarget.querySelector(".b")?.getBoundingClientRect(),_=V&&y.clientX>=V.left&&y.clientX<=V.right?Math.floor(Nn(y.clientX,V.left,V.width)/15)*15:null;y.type==="pointerdown"&&y.pointerType!=="mouse"&&v()&&_===null?A():v()&&e.weekPick?.minute===_||$(_)};return u`<div
          class="wrow"
          @pointerdown=${R}
          @pointermove=${y=>{y.pointerType==="mouse"&&R(y)}}
          @pointerleave=${y=>{y.pointerType==="mouse"&&v()&&A()}}
        >
          <span
            class="d ${p.isToday?"today":""}"
            style="grid-row:${c+1}"
            tabindex="0"
            role="button"
            aria-label="${b}, ${d}"
            aria-expanded=${g?"true":"false"}
            @focus=${()=>{v()||$(null)}}
            @blur=${()=>{v()&&A()}}
            @keydown=${y=>{y.key==="Escape"&&e.weekPick?A():(y.key==="Enter"||y.key===" ")&&(y.preventDefault(),v()?A():$(null))}}
            >${O[p.day]}${p.holiday?u`<span class="mk hol">${x("calendar-star")}</span>`:m}${p.exception?u`<span class="mk exc">${x("pencil")}</span>`:m}${h?u`<span class="mk away">${x("bag-suitcase")}</span>`:m}</span
          >
          <div
            class="b ${p.isToday?"today":""}"
            style="grid-row:${c+1}"
            role="img"
            aria-label=${po(e.timeline,t,n,p.date,b)}
          >
            ${De(e.timeline,t,n,p.date,{live:p.isToday,big:!0})}
            ${g?u`<span
                    class="tip rowtip"
                    id=${Iu(t,p.day)}
                    role="tooltip"
                    style="left:${S*100}%;transform:translateX(-${S*100}%)"
                    >${d}${w?u`<br /><b>${w}</b>`:m}</span
                  >`:m}
          </div>
        </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${Zu.map(p=>u`<i class="gl" style="left:${p/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${wt()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,P(s),null)}}
      >
        ${x("pencil")}${i?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,P(s),H(s))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,P(a),H(a))}}
      >
        Morgen ändern
      </button>
      ${zn(e,t)?u`<button
              class="btn"
              title="Boost für ${l.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${x("rocket-launch")}Boost
            </button>`:m}
    </div>
    ${Bo(e,`${t}|history`,u`${x("chart-line")}Verlauf Soll/Ist`,()=>No(e,t))}
    ${Bo(e,`${t}|manual`,u`${x("thermometer")}Preset jetzt wählen`,()=>oo(e,t))}
  </div>`}var es=17,Ko=2*Math.PI*es,Fo=3;function Xu(e,t){let n=Number(e),r=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(r)?0:Math.max(0,Math.min(1,(r-n)/Fo))}var jo="no_call_for_heat";function Yo(e,t,n=!1){if(e)return{demand:Math.max(0,Math.min(1,e.demand/Fo)),flame:e.heating,target:e.target_temperature??t.temperature??null,summer:e.blocked_by===jo};let r=t.temperature??null,s=t.heating_blocked_by,i=t.call_for_heat===!1||s===jo,o=!i&&!t.window_open&&!n&&!s;return{demand:o?Xu(t.current_temperature,r):0,flame:o&&Yt(t.hvac_action),target:r,summer:i}}function Go(e,t,n,r=!1){return u`<span
    class="ring ${n?"heating":""} ${r?"off":""}"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${es} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${es}
        stroke=${t}
        opacity=${e>0&&!r?1:0}
        stroke-dasharray="${Ko*e} ${Ko}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${n?`color:${t}`:""}
      >${x(r?"wifi-off":"fire")}</span
    >
  </span>`}function Ju(e,t){return u`<span class="curpill" style="background:${t};color:${Lt(t)}">${e}</span>`}function Qu(e,t,n,r){let s=n.reset?u`<button
        class="endbtn"
        title=${n.reset}
        aria-label="${n.reset}: ${e.name(t)}"
        @click=${i=>{i.stopPropagation(),e.run(()=>e.api.resetOverride(t),t)}}
      >
        <span class="endbody">${x("close")}Beenden</span>
      </button>`:m;return u`${r}${n.badge?u`<span class="badge ${n.badge.kind}" title=${n.badge.hint??m}
          >${n.badge.icon?x(n.badge.icon):m}${n.badge.text}</span
        >`:m}${s}${n.note?u`<span class="sub">${n.note}</span>`:m}${n.current?Ju(n.current.label,mt(n.current.slot,e.scheme)):m}${n.next?u`<span class="sub">→ ${n.next}</span>`:m}`}async function ep(e,t){let n=e.drafts[t],r=n?.enabled,s={...be(e.plan(t)),enabled:!0};n&&(n.enabled=!0),await e.save(t,s,!e.edit[t])?(e.info=n?`Plan für ${e.name(t)} übernommen und aktiviert.`:`Standardplan für ${e.name(t)} übernommen und aktiviert. Anpassen mit „Wochenplan bearbeiten“.`,e.requestUpdate()):(n&&r!==void 0&&(n.enabled=r),e.requestUpdate())}async function tp(e,t){let n=e.stored(t);if(!n)return;let r=!n.enabled,s=e.hass&&Pi(e.hass,t),i=await e.run(()=>s?e.api.setSwitch(s,r):e.api.setPlan(t,{...n,enabled:r}),t),o=e.drafts[t],a=e.bases[t];!i||!o||(o.enabled=r,a&&(a.plan.enabled=r),e.requestUpdate())}function qo(e,t,n){let r=e.hass?.states[t];if(!r||!e.data)return u``;let s=e.data.rooms[t],i=e.plan(t),o=e.isDirty(t),a=!!e.expanded[t],l=e.now,p=s?.enabled??!1,c=Yo(e.data.heat[t],r.attributes,r.state==="off"),d=e.manual.shownPreset(t)??"none",f=i.exceptions[H(l)]!==void 0,h=ht(l,e.holidays),g=e.data.settings.boost_minutes,b=()=>{e.expanded[t]=!a,e.requestUpdate()},w=Un(e.data.decisions[t],Vn(e.data,r,t,e.now,e.presetTemps(t))),S=w.badge?.kind==="offline",v=!S&&e.manual.shown(t)!==void 0,$=u`${o?u`<span class="badge warn">ungespeichert</span>`:m}${f?u`<span class="badge ex">${x("pencil")}heute geändert</span>`:h&&s?u`<span class="badge ex">${x("calendar-star")}${h}</span>`:m}${r.attributes.window_open?u`<span class="badge win">${x("window-open-variant")}Fenster offen</span>`:m}${r.attributes.door_open?u`<span class="badge win">${x("door-open")}Tür offen</span>`:m}${e.data.deviations[t]&&!S?u`<span
          class="badge warn"
          title="Das Thermostat steht nicht auf der Vorgabe des Plans. Plan aus- und wieder einschalten setzt sie erneut."
          >Thermostat weicht ab</span
        >`:m}${c.summer?u`<span class="badge muted" title="Better Thermostat heizt nicht: draußen zu warm"
          >${x("weather-sunny")}Sommerbetrieb</span
        >`:m}`,A=e.name(t);return u`<div
    class="room ${a?"open":""} ${s&&!p?"paused":""} ${S?"offline":""} ${s?"":"template"}"
    data-room=${t}
  >
    <div class="head">
      <div class="ringcell" @click=${b}>
        ${Go(c.demand,mt({t:"00:00",temp:c.target??20},e.scheme),c.flame&&!S,S)}
      </div>
      <div class="tt" @click=${b}>
        <div class="name" title=${A}>${A}</div>
      </div>
      <div class="temps" @click=${b}>
        <span class="big">${E(r.attributes.current_temperature)}°</span>
        <span class="sub"
          >${S?"zuletzt ":"Soll "}${E(S?r.attributes.temperature:e.manual.shown(t))}°${d!=="none"&&!S?` · ${ke(d)}`:""}</span
        >
      </div>
      <div class="status" @click=${b}>${Qu(e,t,w,$)}</div>
      ${v?Ln(e,t,"head"):m}
      <div class="ctl">
        ${zn(e,t)?u`<button
                class="icon boostbtn head-only"
                title="Boost für ${g.toFixed(0)} min"
                aria-label="Boost für ${A}"
                @click=${()=>{e.run(()=>e.api.boost(t),t)}}
              >
                ${x("rocket-launch")}
              </button>`:u`<span class="icon head-only slot-ph" aria-hidden="true"></span>`}
        ${xt({checked:p,label:`Plan aktiv: ${A}`,title:s?p?"Plan pausieren":"Plan aktivieren":"Vorlage als Plan übernehmen und aktivieren",disabled:!!e.busy[t],onChange:()=>{e.stored(t)?tp(e,t):ep(e,t)}})}
        <button
          class="icon chev"
          aria-label="${A} ${a?"zuklappen":"aufklappen"}"
          aria-expanded=${a?"true":"false"}
          @click=${b}
        >
          ${x(a?"chevron-up":"chevron-down")}
        </button>
      </div>
    </div>
    ${a?e.edit[t]?xo(e,t,i,n):Wo(e,t,i,v):u`<div class="mini" @click=${b}>
            ${De(e.timeline,t,i,l,{live:!0,big:!1,labels:!1})}
            ${wt()}
          </div>`}
  </div>`}function ts(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:bn}function Fn(e,t,n,r){return{now:pe(),scheme:n,width:r,holidays:ts(t),presetTemps:s=>gt(e,t,s),absences:s=>t?.rooms[s]?.enabled?t.absences:null,override:s=>{let i=t?.decisions[s];return i?.status==="boost"||i?.status==="manual"?{until:i.until}:null}}}var ns=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function np(e){let t="version"in e&&ns(e.data)?e.data:e;return ns(t.rooms)?Object.keys(t.rooms):null}function Io(e){try{let t=JSON.parse(e);return ns(t)?t:null}catch{return null}}function Zo(e){let t=e?np(e):null;return e&&t?{rooms:t,data:e}:null}function rp(e){let t=Zo(Io(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let r=n.indexOf("{");if(r<0)continue;let s=Zo(Io(n.slice(r)));if(s)return s}return null}async function Xo(e,t){try{let n=await e.api.exportData(),r=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(r),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=r,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([r],{type:"application/json"})),s.download=`heizplan-sicherung-${H(e.now)}.json`,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${Y(n)}`}e.requestUpdate()}function Jo(e,t){e.importPreview=rp(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function sp(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${Y(n)}`}e.importing=!1,e.requestUpdate()}}var Qo="/config/heizplan_backup",rs=`${Qo}/heizplan_sicherung.log`;async function ip(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${Y(t)}`}e.requestUpdate()}async function op(e){try{await navigator.clipboard.writeText(rs),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${rs}`}e.requestUpdate()}function ap(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function lp(e){return u`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${Qo}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${rs}</code>
        <button class="link" @click=${()=>{op(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?u`<button class="primary small" @click=${ap}>
            File-Integration hinzufügen
          </button>`:m}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </details>`}function up(e){if(!e)return"noch keine seit dem Start";let t=z(e);return Number.isNaN(t.getTime())?e:`${ee(t)}${t.getFullYear()} ${he(e)}`}function ea(e,t,n){let r=e.importPreview,s=new Set(e.entities),i=e.hass?Wi(e.hass):[];return u`
    <div class="chips">
      <button class="chip" @click=${()=>{Xo(e,!1)}}>
        ${x("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{Xo(e,!0)}}>
        ${x("content-copy")}Kopieren
      </button>
      ${e.isAdmin?u`<label class="chip filebtn"
              >${x("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${o=>{let a=o.target,l=a.files?.[0];a.value="",l&&l.text().then(p=>{Jo(e,p)})}}
            /></label>`:m}
    </div>
    ${e.isAdmin?u`<details ?open=${e.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export oder Inhalt der Sicherungsdatei"
              .value=${L(e.pasteText)}
              @input=${o=>{e.pasteText=o.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Jo(e,e.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:m}
    ${r?u`<div class="imp">
            <div><b>${r.rooms.length} Pläne</b></div>
            <div class="chips">
              ${r.rooms.map(o=>u`<span
                    class="chip ${s.has(o)?"":"missing"}"
                    title=${s.has(o)?"":"Thermostat aktuell nicht gefunden – wird trotzdem übernommen"}
                    >${s.has(o)?e.name(o):o}</span
                  >`)}
            </div>
            <div class="sub">
              Ersetzt alle Pläne, Ausnahmen und geplanten
              Abwesenheiten${e.importSettings?" und die Einstellungen":""} durch die
              Sicherung.
            </div>
            <label class="srow">
              <span>Einstellungen ebenfalls übernehmen</span>
              <button
                class="switch ${e.importSettings?"on":""}"
                role="switch"
                aria-checked=${e.importSettings?"true":"false"}
                aria-label="Einstellungen ebenfalls übernehmen"
                @click=${()=>{e.importSettings=!e.importSettings,e.requestUpdate()}}
              >
                <span></span>
              </button>
            </label>
            <div class="chips">
              <button
                class="primary small"
                ?disabled=${e.importing}
                @click=${()=>{sp(e)}}
              >
                ${e.importing?"Stelle wieder her …":"Wiederherstellen"}
              </button>
              <button
                class="ghost"
                @click=${()=>{e.importPreview=null,e.requestUpdate()}}
              >
                Abbrechen
              </button>
            </div>
          </div>`:m}
    <div class="srow">
      <span>Automatisch in Datei sichern</span
      >${ce(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?u`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${st(e,"backup_target",i,"– bitte wählen –")}
          </div>`:lp(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${up(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{ip(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var pp={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function cp(e,t,n){let r=n.order,s=i=>i?"an":"aus";switch(e){case"abw":return`${s(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return pp[t.override_mode]??`${E(t.override_hours)} h`;case"pre":return t.preheat?`an · ${E(t.preheat_km)} km`:"aus";case"win":{let i=[t.window_notice?"Fenster/Türen":"",t.outage_notice?"Ausfall":"",n.heat_source&&t.boiler_notice?"Therme":""].filter(Boolean);return i.length?i.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${O[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return r.length?"eigene":"alphabetisch";default:return""}}function dp(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function Ve(e,t,n,r,s){let i=dp(e,n);return u`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${r}</span
      ><span class="sinfo">${cp(n,e.settings??t.settings,t)}</span
      >${x("chevron-down","gchev")}
    </button>
    <div class="sbody">${s}</div>
  </div>`}function mp(e,t){let n=e.hass,r=n?_n(n):[],s=t.persons.filter(a=>r.includes(a)),i=s.length?s:r,o=a=>{let l=(e.settings?.persons??[]).filter(d=>r.includes(d)),p=l.length?l:r,c=p.includes(a)?p.filter(d=>d!==a):[...p,a];c.length&&rt(e,{persons:c.length===r.length?[]:c},!0)};return u`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${ce(e,"presence_auto","Abwesend automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${r.length?r.map(a=>{let l=i.includes(a);return u`<button
                  class="chip person ${l?"on":""}"
                  title=${l?"zählt für „Abwesend“":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(a)}}
                >
                  <span class="pdot ${n?.states[a]?.state==="home"?"home":""}"></span>${n?.states[a]?.attributes.friendly_name??a}
                </button>`}):u`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${s.length?m:u`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${de(e,"away_delay_minutes")}
    </div>
    <div class="srow col">
      <span>Wenn abwesend</span>${Rn(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?u`<div class="srow">
            <span>Absenktemperatur</span>${de(e,"away_temperature")}
          </div>`:m}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function hp(e,t){return u`
    <div class="srow col">
      <span>Gilt</span>${Rn(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?u`<div class="srow"><span>Dauer</span>${de(e,"override_hours")}</div>`:m}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function fp(e,t){let n=e.hass,r=n?Di(n):[],s=r.map(l=>({value:l,label:n?.states[l]?.attributes.friendly_name??l})),i=n?.states[t.preheat_sensor],o=e.data?.preheat_direction_sensor??"",a=n?.states[o]?.state;return u`
    <div class="srow">
      <span>Aktiv</span>${ce(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?m:u`<div class="sub warnt">Wirkt nur mit „Abwesend automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${st(e,"preheat_sensor",s,"– bitte wählen –")}
      ${i?u`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${pi[a??""]??a??"–"}</span
            >`:r.length?m:u`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?u`<span class="sub">Richtung: <code>${o}</code></span>`:m}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${de(e,"preheat_km")}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function gp(e,t,n){let r=e.hass,s=r?Vi(r):[],i=r?Ui(r):[],o=r?.states[t.outdoor_sensor],a=o?t.outdoor_sensor.startsWith("weather.")?o.attributes.temperature:o.state:void 0,l=r?Oi(r,t.notify_action,t.notify_entities):[];return u`
    <div class="sub">
      Aktion: Nachricht mit Tasten, wird zurückgezogen. Entitäten: einfache Nachricht, z. B. für
      Telegram/E-Mail.
    </div>
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${st(e,"notify_action",r?Ni(r):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(p=>{let c=t.notify_entities.includes(p.value);return u`<button
                  class="chip ${c?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{let d=e.settings?.notify_entities??[],f=d.includes(p.value)?d.filter(h=>h!==p.value):[...d,p.value];rt(e,{notify_entities:f},!0)}}
                >
                  ${p.label}
                </button>`}):u`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
      ${l.length?u`<span class="sub warnt" role="alert"
              >${x("alert")}
              ${s.filter(p=>l.includes(p.value)).map(p=>p.label).join(", ")}
              gehört zum selben Telefon wie die Aktion. Dorthin sendet Heizplan nur die Aktion,
              damit nichts doppelt ankommt.</span
            >`:m}
    </div>
    <div class="sub2">${x("window-open-variant")} Fenster und Türen offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster oder offener Tür</span
      >${ce(e,"window_notice","Hinweis bei offenem Fenster oder offener Tür")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${de(e,"window_minutes")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span>${de(e,"window_snooze_minutes")}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${st(e,"outdoor_sensor",i,"keine – immer melden")}
      ${a!==void 0?u`<span class="sub">aktuell ${E(Number(a))} °C</span>`:m}
    </div>
    ${t.outdoor_sensor?u`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span>${de(e,"window_outdoor_max")}
          </div>`:m}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster oder die Tür zu ist.
    </div>
    <div class="sub2">${x("alert")} Thermostat offline</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${ce(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${de(e,"outage_minutes")}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
    ${n&&t.boiler_notice!==void 0?u`<div class="sub2">${x("fire")} Therme</div>
            <div class="srow">
              <span>Warnungen der Therme</span
              >${ce(e,"boiler_notice","Warnungen der Therme")}
            </div>
            <div class="sub">
              Meldet eine Störung, zu niedrigen Wasserdruck, eine Überhitzung und wenn Heizplan im
              Modus „Aktiv“ nichts senden kann.
            </div>`:m}
  `}function bp(e,t){let n=e.settings??t.settings,r=e.hass?Bi(e.hass):[],s=H(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=s).sort(([o],[a])=>o.localeCompare(a)).slice(0,4).map(([o,a])=>`${Dt(j(o),e.now)} ${a}`).join(" · ");return u`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${ce(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${st(e,"holiday_calendar",r,"– bitte wählen –")}
      ${r.length?m:u`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${Rn(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?u`<div class="sub">Nächste: ${i}</div>`:m}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function vp(e){return u`
    <div class="srow"><span>Dauer</span>${de(e,"boost_minutes")}</div>
    <div class="srow"><span>Temperatur</span>${de(e,"boost_temperature")}</div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function xp(e,t){if(Array.isArray(e.config.entities))return u`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,r=n?.list??e.entities,s=(o,a)=>{e.setOrder(Ai(r,o,a))},i=(o,a)=>{let l=o.currentTarget,p=l.closest(".olist");if(!p||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault(),l.setPointerCapture(o.pointerId);let c=[...r];e.orderDrag={entityId:a,list:c},e.requestUpdate();let d=h=>{let b=[...p.querySelectorAll(".orow")].map(S=>{let v=S.getBoundingClientRect();return v.top+v.height/2}),w=Ri(e.orderDrag?.list??c,a,lo(h.clientY,b));e.orderDrag&&w.some((S,v)=>S!==e.orderDrag?.list[v])&&(e.orderDrag={entityId:a,list:w},e.requestUpdate())},f=()=>{if(l.removeEventListener("pointermove",d),l.removeEventListener("pointerup",f),l.removeEventListener("pointercancel",f),l.removeEventListener("lostpointercapture",f),!e.orderDrag)return;let h=e.orderDrag.list;e.orderDrag=null,h.some((g,b)=>g!==c[b])?e.setOrder(h):e.requestUpdate()};l.addEventListener("pointermove",d),l.addEventListener("pointerup",f),l.addEventListener("pointercancel",f),l.addEventListener("lostpointercapture",f)};return u`<div class="olist" role="list">
      ${r.map((o,a)=>u`<div
            class="orow ${n?.entityId===o?"lift":""}"
            role="listitem"
            data-entity=${o}
          >
            <button
              class="ohandle"
              aria-label="${e.name(o)} verschieben (Pfeiltasten oder ziehen)"
              aria-keyshortcuts="ArrowUp ArrowDown"
              @pointerdown=${l=>{i(l,o)}}
              @keydown=${l=>{let p=l.key==="ArrowUp"?-1:l.key==="ArrowDown"?1:0;p&&(l.preventDefault(),s(o,p))}}
            >
              ${x("drag")}
            </button>
            <span class="oname">${e.name(o)}</span>
            ${n?.entityId===o?u`<span class="sub">wird verschoben …</span>`:m}
            <span class="oact">
              <button
                class="icon"
                title="nach oben"
                aria-label="nach oben"
                ?disabled=${a===0}
                @click=${()=>{s(o,-1)}}
              >
                ${x("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${a===r.length-1}
                @click=${()=>{s(o,1)}}
              >
                ${x("arrow-down")}
              </button>
            </span>
          </div>`)}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!t.order.length} @click=${()=>{e.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function ta(e,t){let n=e.settings??t.settings;return u`<div class="settings">
    ${e.isAdmin?m:u`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${Ve(e,t,"abw","Abwesend",mp(e,n))}
    ${Ve(e,t,"man","Manuelle Änderungen",hp(e,n))}
    ${Ve(e,t,"pre","Vorheizen bei Heimkehr",fp(e,n))}
    ${Ve(e,t,"win","Benachrichtigungen",gp(e,n,!!t.heat_source))}
    ${Ve(e,t,"ft","Feiertage",bp(e,t))}
    ${Ve(e,t,"boost","Boost",vp(e))}
    ${Ve(e,t,"ord","Reihenfolge der Räume",xp(e,t))}
    ${Ve(e,t,"bak","Sicherung",ea(e,t,n))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${xe} · Integration ${t.version}</span>
      <button
        class="btn primary"
        @click=${()=>{e.showSettings=!1,e.requestUpdate()}}
      >
        ${x("check")}Fertig
      </button>
    </div>
  </div>`}function yp(e,t){return"state"in t?t.state:e?{...e,...t.patch}:void 0}var ss=class{constructor(t,n=li){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Map;this.close=null;this.lostAt=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t,n=!1){return this.listeners.set(t,n),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{let n=yp(this.snapshot.state,t);this.lostAt=null,n&&this.publish({state:n,error:null},t.kinds.join()==="heat_source")},error:t=>{let n=this.snapshot.state;this.lostAt??=new Date().toISOString();let s=n?`${t===Xe?"Keine Verbindung":"Heizplan wird neu geladen"} – Stand von ${ge(this.lostAt,pe())}`:t;this.publish({state:n,error:s})}}))}disconnect(){this.close?.(),this.close=null,this.snapshot.state&&(this.lostAt??=new Date().toISOString())}publish(t,n=!1){this.snapshot=t;for(let[r,s]of[...this.listeners])(s||!n)&&r(t)}},na=new WeakMap;function Gt(e){let t=na.get(e.connection);return t||(t=new ss(e),na.set(e.connection,t)),t.hass=e,t}var ye=class{constructor(t,n){this.host=t;this.options=n;this.unsubscribe=null;t.addController(this)}hostConnected(){this.options.clock&&(this.stopClock=_i(()=>{this.host.requestUpdate()}));let t=this.options.onResize;t&&(this.resizeObserver=new ResizeObserver(n=>{t(n)}),this.resizeObserver.observe(this.host)),this.subscribe()}hostDisconnected(){this.stopClock?.(),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}observe(t){this.resizeObserver?.observe(t)}hassUpdate(t){let n=this.host.hass;return!t.has("hass")||!n?!1:($i(n.config.time_zone),Gt(n),this.subscribe())}subscribe(){let t=this.host.hass;return this.unsubscribe||!t||!this.host.isConnected?!1:(this.unsubscribe=Gt(t).subscribe(n=>{this.options.onSnapshot(n)},this.options.heatSource),!0)}};var wp="Der Plan wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät. Soll deine Änderung gelten?",ra={title:"Heizplan",min_temp:5,max_temp:30,step:.5},Yn=class extends N{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...ra};this.width=800;this.drafts={};this.typing=null;this.bases={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.manual=new Mn(this);this.pending=new Dn(this);this.orderDrag=null;this.dragging=null;this.weekPick=null;this.dragHint={};this.api=new ct(()=>this.hass);this.store=new ye(this,{clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&$p(this.localOrder,n.state.order)&&(this.localOrder=null),this.pending.sync()),this.requestUpdate()}});this.signature=[];this.writeWaiting=n=>{n.type==="visibilitychange"&&document.visibilityState!=="hidden"||(this.manual.sendWaiting(),this.pending.flush())};this.closeWeekPick=n=>{!this.weekPick||n.composedPath().some(s=>s instanceof Element&&s.classList.contains("wrow"))||(this.weekPick=null,this.requestUpdate())}}static{this.styles=W}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");let r={...ra,...n};if(En(r.min_temp,r.max_temp))throw new Error(kn);this.config=r}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.closeWeekPick,!0),document.addEventListener("visibilitychange",this.writeWaiting),window.addEventListener("pagehide",this.writeWaiting)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("pointerdown",this.closeWeekPick,!0),document.removeEventListener("visibilitychange",this.writeWaiting),window.removeEventListener("pagehide",this.writeWaiting),this.manual.flush(),this.pending.flush()}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.hass)return!0;let r=this.currentSignature();return!(r.length===this.signature.length&&r.every((s,i)=>s===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&this.manual.sync()}currentSignature(){let n=this.hass;return[n?.entities,n?.areas,n?.devices,...this.watchedEntities().map(r=>n?.states[r])]}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&this.folds[`${n}|history`]&&Lo(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),r=[...this.entities,...n],s=this.data?.settings;return this.showSettings&&this.hass&&s&&(r.push(..._n(this.hass),s.preheat_sensor,this.data?.preheat_direction_sensor??""),r.push(s.outdoor_sensor)),r.filter(Boolean)}get scheme(){return fn(this.config.farbschema)}get now(){return pe()}get isAdmin(){return this.hass?.user?.is_admin??!1}get settings(){return this.data&&this.pending.apply(this.data.settings)}get holidays(){return ts(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){let n=this.hass;if(!n)return[];let r=this.thermostatCandidates(n).filter(i=>n.states[i]);if(Array.isArray(this.config.entities))return r;let s=[this.candidates,this.order.join(),r.join()];return(!this.sorted||s.some((i,o)=>i!==this.sorted?.keys[o]))&&(this.sorted={keys:s,list:yn(r,this.order,i=>this.name(i))}),this.sorted.list}thermostatCandidates(n){let r=[this.config,n.entities,n.areas,n.devices],s=!this.candidates||r.some((i,o)=>i!==this.candidates?.keys[o]);if(this.config.all_climate&&!Array.isArray(this.config.entities)){let i=zi(n,this.config);(s||i.join()!==this.candidates?.list.join())&&(this.candidates={keys:r,list:i})}else s&&(this.candidates={keys:r,list:Br(n,this.config)});return this.candidates?.list??[]}name(n){return this.hass?ie(this.hass,n):n}presetTemps(n){return gt(this.hass,this.data,n)}get timeline(){return Fn(this.hass,this.data,this.scheme,this.width)}stored(n){let r=this.data?.rooms[n];return r?Ee(r,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??gn()}draft(n){if(!this.drafts[n]){let r=this.plan(n);this.bases[n]={plan:be(r),stored:!!this.stored(n)},this.drafts[n]=be(r)}return this.drafts[n]}merge(n,r){let s=this.bases[n];return s?Ur(s,r,this.stored(n),this.now):{plan:Ee(r,this.now),conflict:!1}}isDirty(n){let r=this.drafts[n];if(!r)return!1;let s=this.stored(n);return!s||JSON.stringify(this.merge(n,r).plan)!==JSON.stringify(s)}editSlots(n){let r=this.edit[n],s=this.draft(n);return r?r.date?(s.exceptions[r.date]??=be(Qe(s,j(r.date),this.holidays)),s.exceptions[r.date]??[]):s.days[r.day]??[]:[]}openEdit(n,r,s){this.expanded[n]=!0,this.edit[n]={day:r,date:s},this.copyTargets[n]=new Set,delete this.dragHint[n],s&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return H(se(n,this.now))}async run(n,r){r&&(this.busy[r]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(s){return this.error=`Fehlgeschlagen: ${Y(s)}`,!1}finally{r&&(this.busy[r]=!1),this.requestUpdate()}}async save(n,r,s=!0){let i=r;if(r&&this.drafts[n]){if(this.merge(n,r).conflict&&!await oe(this,wp,"Meine Änderung speichern"))return!1;i=this.merge(n,r).plan}let o=i&&Ee(i,this.now),a=be(this.drafts[n]??this.plan(n));if(!await this.run(()=>o?this.api.setPlan(n,o):this.api.deletePlan(n),n))return!1;let p=this.drafts[n],c=!!p&&JSON.stringify(p)!==JSON.stringify(a);if(o&&p&&(c||!s)){let d={plan:a,stored:!0};this.drafts[n]=Ur(d,p,o,this.now).plan,this.bases[n]={plan:be(o),stored:!0}}else s&&(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null);return this.requestUpdate(),!0}async setOrder(n){this.localOrder=n,this.requestUpdate(),!await this.run(()=>this.api.setOrder(n))&&this.localOrder===n&&(this.localOrder=null,this.requestUpdate())}render(){let n=this.data,r=n?u`${Le(n)}${ue(n)?this.renderBody(n):m}`:this.connectionError?Tn(this.connectionError):this.renderLoading();return u`<ha-card> ${ro(this)} ${r} </ha-card>`}renderLoading(){return u`<div
      class="loading"
      role="status"
      aria-busy="true"
      aria-label="Heizplan wird geladen"
    >
      ${[0,1,2].map(()=>u`<div class="room skel" aria-hidden="true">
            <span class="sk ring"></span>
            <span class="sk line"></span>
            <span class="sk temp"></span>
          </div>`)}
    </div>`}renderEmpty(){return u`<div class="empty">
      <span class="eicon">${x("fire")}</span>
      <div class="etitle">Noch keine Thermostate</div>
      <p>
        Der Heizplan steuert Thermostate von Better Thermostat. Richte dort mindestens einen Raum
        ein, dann erscheint er hier automatisch.
      </p>
      ${this.isAdmin?u`<button
              class="btn primary"
              @click=${()=>{history.pushState(null,"","/config/integrations/dashboard/add?domain=better_thermostat"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}}
            >
              Better Thermostat einrichten
            </button>`:m}
      <div class="sub">
        Andere Thermostate zeigen: in der Kartenkonfiguration „Alle Klima-Entitäten statt nur Better
        Thermostat“ einschalten.
      </div>
    </div>`}renderBody(n){let r=this.entities;return u`
      ${this.showAbsences?Qi(this,n):m}
      ${this.showSettings?ta(this,n):m} ${so(this,n)}
      ${r.length?r.map(s=>qo(this,s,r)):this.renderEmpty()}
    `}};function $p(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}var Sp=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(dn).map(([e,t])=>({value:e,label:t.name}))}}}],_p={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},Gn=class extends N{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return m;let{min_temp:t=5,max_temp:n=30}=this.config;return u`${En(t,n)?u`<ha-alert alert-type="error" role="alert">${kn}</ha-alert>`:m}<ha-form
        .hass=${this.hass}
        .data=${this.config}
        .schema=${Sp}
        .computeLabel=${r=>_p[r.name]??r.name}
        @value-changed=${r=>{let s={...r.detail.value};for(let[i,o]of Object.entries(s))(o===""||Array.isArray(o)&&!o.length)&&delete s[i];this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}}
      ></ha-form>`}};var ot="heizplan-timeline";function sa(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let s=Gt(e).current.state;return s?n in s.rooms:!0}function St(e,t){let n=Math.min(t.to-t.from,Math.max(6e5,e.to-e.from)),r=Math.max(t.from,Math.min(t.to-n,e.from));return{from:r,to:r+n}}function is(e,t,n,r){let s=e.to-e.from,i=Math.min(n.to-n.from,Math.max(6e5,s*t)),o=r===void 0&&e.to>=n.to-6e4,a=o?n.to:r??e.from+s/2,l=o?1:(a-e.from)/s;return St({from:a-l*i,to:a+(1-l)*i},n)}var ia=(e,t,n)=>St({from:e.from+t,to:e.to+t},n);function oa(e,t,n){let r=Math.max(6e5,Math.abs(t-e)),s=(e+t)/2;return St({from:s-r/2,to:s+r/2},n)}function aa(e,t,n,r){let s=([p,c])=>Math.max(.1,Math.abs(c-p)),i=e.to-e.from,o=Math.min(r.to-r.from,Math.max(6e5,i*s(t)/s(n))),l=e.from+(t[0]+t[1])/2*i-(n[0]+n[1])/2*o;return St({from:l,to:l+o},r)}function la(e){return(e<=72e5?1:e<=144e5?2:e<=432e5?5:10)*6e4}var kp=[1,2,5,10,15,30,60,120,240,360],Ep=[[12,2],[30,5],[75,10],[150,30],[300,60],[900,120]],ua=36;function Hp(e,t){let n=e/6e4,r=Ep.find(([i])=>n<=i)?.[1]??240,s=i=>i/n*t>=ua;return kp.find(i=>i>=r&&s(i))??360}function pa({from:e,to:t},n,r){let s=Hp(t-e,n),i=(s<15?1:15)*6e4,o=.99*(ua/n)*(t-e),a=[];for(let l=Math.ceil(e/i)*i;l<=t;l+=i){let p=r(l);(p.getHours()*60+p.getMinutes())%s===0&&l-(a.at(-1)??-1/0)>=o&&a.push(l)}return a}function os(e,{from:t,to:n}){let r=1/0,s=-1/0;for(let i of e)i.forEach((o,a)=>{let l=i[a+1]?.t??o.t;o.t>n||l<t||l===t&&a+1<i.length||(r=Math.min(r,o.v),s=Math.max(s,o.v))});return r<=s?[r,s]:null}var qn=36e5,as=12*qn;function In(e,t,n){let r=[],s=(a,l,p)=>{if(l<=a)return;let c=r[r.length-1];c?.on===p?c.to=l:r.push({from:a,to:l,on:p})},i=t,o=null;for(let a of e){let l=Math.min(n,Math.max(t,(a.lu??0)*1e3));s(i,l,o),i=Math.max(i,l),o=a.s==="on"?!0:a.s==="off"?!1:null}return s(i,n,o),r}function Zn(e,t){if(!t)return e;let n=Date.parse(t.last_changed)/1e3;return n>(e[e.length-1]?.lu??0)?[...e,{s:t.state,lu:n}]:e}function Ap(e){let t=0,n=[];e.forEach((s,i)=>{!s.on||e[i-1]?.on!==!1||(t+=1,e[i+1]?.on===!1&&n.push(s.to-s.from))});let r=n.reduce((s,i)=>s+i,0);return{starts:t,averageMinutes:n.length?r/n.length/6e4:null}}function ma(e){let{starts:t,averageMinutes:n}=Ap(e),r=n===null?"":` · Ø ${Math.round(n)} min`;return`${t} ${t===1?"Start":"Starts"}${r}`}function ha(e,t){let n=[];for(let r=Math.ceil(e/qn)*qn;r<=t;r+=qn){let s=z(r).getHours();s%3===0&&n.push({at:r,label:`${String(s).padStart(2,"0")}:00`})}return n}var Rp={hvac_off:"Ausgeschaltet",window:"Fenster offen",door:"Tür offen",no_call_for_heat:"Sommerbetrieb",devices_released:"Geräte freigegeben",valve_maintenance:"Ventilwartung",startup:"Startet"};function ca(e,t){let n=Math.max(0,Math.floor((t-Date.parse(e))/6e4));if(n<60)return`seit ${n} min`;if(n>=2880)return`seit ${Math.floor(n/1440)} Tagen`;let r=n%60;return`seit ${Math.floor(n/60)} h${r?` ${r} min`:""}`}function fa(e,t,n){let r=e.thermostats_offline[t];if(r)return{tone:"offline",text:`offline seit ${ge(r,z(n))}`};let s=e.windows_open[t];if(s)return{tone:"open",text:`Fenster offen · ${ca(s,n)}`};let i=e.doors_open[t];if(i)return{tone:"open",text:`Tür offen · ${ca(i,n)}`};let o=e.heat[t];return o?o.heating?{tone:"heat",text:o.demand>0?`heizt · ${E(o.demand)} K`:"heizt"}:o.blocked_by?{tone:"idle",text:Rp[o.blocked_by]??o.blocked_by}:o.demand>0?{tone:"idle",text:`ruht · ${E(o.demand)} K unter Soll`}:o.target_temperature===null?{tone:"idle",text:"ruht"}:{tone:"ok",text:"Soll erreicht"}:{tone:"idle",text:"–"}}function ls(e,t){return t?t.values.pump??t.values.flame===!0:e}var da=(e,t)=>(n,r,s)=>({bus:{supply:`M${e.supplyX} ${e.supplyY}V${r}`,ret:`M${e.returnX} ${e.returnY}V${s}`,before:t},branch:{supply:`M${e.supplyX} ${r}H${n.left}`,ret:`M${e.returnX} ${s}H${n.left}`,before:[t[0]+Math.abs(r-e.supplyY),t[1]+Math.abs(s-e.returnY)]}});function ga(e,t){let n=t[0];if(!n)return null;let r=e.top+e.height,s=n.top>=r,i=(h,g)=>Math.round(h.top+h.height*g);if(s){let[h,g]=[e.left+14,e.left+28],b=i(n,.38),w=i(n,.62),S=da({supplyX:h,supplyY:b,returnX:g,returnY:w},[b-r,w-r]);return{stacked:s,main:{supply:`M${h} ${r}V${b}`,ret:`M${g} ${r}V${w}`},rooms:t.map(v=>S(v,i(v,.38),i(v,.62))),pump:{x:h,y:r+16},labels:null}}let o=e.left+e.width,a=n.left-o,l=Math.round(o+a*.74),p=Math.round(o+a*.86),c=Math.round(e.top+e.height*.35),d=Math.round(e.top+e.height-30),f=da({supplyX:l,supplyY:c,returnX:p,returnY:d},[l-o,p-o]);return{stacked:s,main:{supply:`M${o} ${c}H${l}`,ret:`M${o} ${d}H${p}`},rooms:t.map(h=>f(h,i(h,.38),i(h,.66))),pump:{x:Math.round(o+a*.4),y:c},labels:{x:o+10,supplyY:c-22,returnY:d+10}}}var xa=[1,2,4,8,12,24],Jn={off:"Aus",observe:"Beobachten",active:"Aktiv"},ya=["Heizplan sendet dann Vorgaben an die Therme.","","Voraussetzungen:","• Der Raumregler (VRT) ist vom Bus abgeklemmt.","• ebusd läuft mit „--accesslevel=*“.","","Fällt Heizplan aus, folgt die Therme nach 9–16 Minuten ihrem Drehknopf. Stelle ihn so ein, dass das Haus dann warm bleibt (z. B. auf den normalen Vorlauf).","Der Drehknopf begrenzt auch, solange Heizplan sendet: Die Therme nimmt den kleineren Wert."].join(`
`),us=e=>e.length<2?e[0]??"":`${e.slice(0,-1).join(", ")} und ${e.at(-1)??""}`;function Xn(e,t,n=!1){let[r]=e;if(n&&r!==void 0)return`Vorheizen für den nächsten geplanten Anstieg: ${us(e)}.`;if(r===void 0)return"Die Räume brauchen Wärme.";let s=t===void 0?"":` (${E(t)} K)`;return e.length===1?`${r} braucht Wärme${s}.`:`${us(e)} brauchen Wärme. ${r} bestimmt den Vorlauf${s}.`}function Tp({status:e,why:t},n,r,s,i){let o=s.length?`: ${us(s)}`:"",a=`${s.length>1?"Räume":"Raum"} nicht erreichbar${o}`;if(e==="fault")return"Nach einer Störung oder einem Fühlertest gibt Heizplan die Therme noch nicht frei.";if(e==="silent")return t==="frost"?"Der Frostschutz der Therme läuft.":t==="room_offline"||t==="wait_rooms"?`${a}.`:`${Pp[t]??t}.`;switch(t){case"min_burn":return"Kein Bedarf mehr, der Brenner läuft noch seine Mindest-Brenndauer.";case"ending":return"Der Bedarf ist eben erst zu Ende und kann gleich wiederkommen.";case"wait_rooms":return`${a} – so lange wird weiter geheizt.`;case"dwell":return"Gerade erst umgeschaltet, ein paar Minuten bleibt es dabei.";case"run_pause":return`Die Heizkörper sind noch warm. ${Xn(n,r,i)}`;case"collect":return"Der Bedarf ist noch klein und wird erst gesammelt.";case"block_min":return"Nach dem Heizen bleibt die Therme eine Mindestzeit gesperrt.";case"no_demand":return"Kein Raum braucht Wärme.";default:return Xn(n,r,i)}}var Cp="Wartet";function wa(e,t,n=[],r,s=[],i=!1){let{status:o,why:a,flow:l}=e,p=B(l,"°C"),c=a==="run_pause",[d,f]={heating:[`Heizt mit ${p}`,`mit ${p} heizen`],waiting:c?["Brennerpause","eine Brennerpause machen"]:[Cp,"warten"],blocked:["Gesperrt","die Therme sperren"],silent:["Sendet nichts","nichts senden"],fault:["Störung","nicht freigeben"]}[o];return{what:t?`Heizplan würde ${f}`:d,why:Tp(e,n,r,s,i)}}var $a=({status:e,why:t})=>e==="silent"&&t!=="frost"?"Therme folgt erst nach 9–16 Minuten wieder ihrem Drehknopf":null,Pp={disconnected:"Keine Verbindung zur Therme",stale:"Die Werte der Therme sind veraltet",no_rooms:"Keine Raumdaten",starting:"Home Assistant startet"},Mp=.8,zp={53:{level:"error",text:"S.53 Wartezeit wegen Wassermangel (Vorlauf-Rücklauf-Differenz zu groß)",short:"Wassermangel (S.53)"},54:{level:"error",text:"S.54 Wartezeit wegen Wassermangel (Temperatur steigt zu schnell)",short:"Wassermangel (S.54)"},96:{level:"warn",text:"S.96 Test des Rücklauffühlers läuft",short:"Fühlertest (S.96)"},98:{level:"warn",text:"S.98 Test von Vorlauf- und Rücklauffühler läuft",short:"Fühlertest (S.98)"}};function Qn({mode:e,connected:t,values:n,control:r}){if(e==="off"||!t)return[];let s=[],i=n.state_number===null?void 0:zp[n.state_number],o=e==="active"&&r?.status==="fault";if(i){let p=o?". Heizplan gibt frühestens 30 Minuten nach Ende wieder frei.":"";s.push({...i,text:i.text+p})}else o&&s.push({level:"warn",text:"Wartezeit nach Störung oder Fühlertest – Heizplan gibt noch nicht frei",short:"Wartezeit, noch keine Freigabe",inStatus:!0});let{pressure:a,error:l}=n;if(l){let p=`Störung F.${String(l).padStart(2,"0")}`;s.push({level:"error",text:`${p} – die Therme meldet einen Fehler. Sieh in ihrer Anleitung nach oder frag den Heizungsbauer.`,short:p})}if(a!==null&&a<Mp){let p=`Wasserdruck niedrig (${B(a,"bar")})`;s.push({level:"warn",text:`${p} – Wasser nachfüllen`,short:p})}return s.sort((p,c)=>+(p.level==="warn")-+(c.level==="warn"))}var er={flow_min:"Vorlauf mindestens",flow_max:"Vorlauf höchstens",flow_base:"Grundwert des Vorlaufs (ohne Außentemperatur)",curve_reference:"Raumtemperatur der Heizkurve",curve_room:"Feste Raumtemperatur der Heizkurve",curve_slope:"Steigung der Heizkurve (mit Außentemperatur)",curve_exponent:"Krümmung der Heizkurve",gain:"Zuschlag je Kelvin Raumbedarf",rise_lead:"Vorheizen vor geplantem Anstieg",demand_min:"Mindestbedarf",collect_time:"Sammelzeit",block_min:"Mindest-Sperrzeit nach dem Heizen",min_burn:"Mindest-Brenndauer",soft_start:"Sanfter Start: Vorgabe über dem Wasser",run_pause:"Brennerpause nach einem Lauf",pause_below:"Keine Brennerpause ab Bedarf"},ps={highest:"Solltemperatur jedes Raums für sich",average:"Mittlere Solltemperatur der heizenden Räume",fixed:"Feste Raumtemperatur"};function Sa(e,t,n,r){let s=B(n,"°C");if(e!=="fixed"&&t===null)return`Zurzeit ${r?"keine Solltemperatur bekannt":"heizt kein Raum"} – die Vorschau rechnet mit ${s}.`;if(t===null||t===n)return`Zurzeit ${s}.`;let i=t>n?"höchstens":"mindestens";return`Zurzeit ${B(t,"°C")}, gerechnet wird mit ${i} ${s}.`}var _a={curve_slope:"Richtwerte zum Start: gut gedämmt 0,8 bis 1,0, teilsaniert 1,2, unsaniert 1,4 bis 1,5.",curve_exponent:"1,3 für Heizkörper, 1,1 für Fußbodenheizung, 1,0 = Gerade."};function cs(e,t){return e==="flow_base"&&t!==null?"Wirkt nur ohne Außentemperatur – zurzeit zählt die Heizkurve.":e.startsWith("curve_")&&t===null?"Wirkt nur mit Außentemperatur – zurzeit zählt der Grundwert.":null}var ka={rise_lead:"So viele Minuten vor einem geplanten Temperaturanstieg gibt Heizplan die Therme schon frei; auch der Vorschlag rechnet den Anstieg dann schon ein. 0 = aus.",demand_min:"Summe der Kelvin aller heizenden Räume, ab der die Therme freigegeben wird. 0: Better Thermostat entscheidet allein.",collect_time:"Fordert ein Raum so lange Wärme an, wird auch unter dem Mindestbedarf geheizt.",block_min:"So lange bleibt die Therme nach dem Heizen mindestens gesperrt (gegen Takten).",min_burn:"So lange darf ein Brennerlauf mindestens dauern, bevor gesperrt wird. 0 = aus.",soft_start:"Ein Lauf beginnt so viel über dem Wasser, danach steigt die Vorgabe mit dem Wasser. So heizt die Therme mit kleiner Leistung und länger am Stück. Unter 12 K kann sie zu früh abschalten. 0 = aus.",run_pause:"So lange bleibt der Brenner nach einem Lauf aus, auch wenn ein Raum noch Wärme anfordert (gegen Takten): höchstens viermal so lang wie der Lauf. Sinnvoll nur mit warmem Vorlauf, z. B. 45 min bei „Vorlauf mindestens“ 50 °C. 0 = aus.",pause_below:"Liegt ein Raum mindestens so weit unter seinem Soll, entfällt die Brennerpause. Ein geplanter Anstieg beendet sie auch."},qt=e=>({...Object.fromEntries(_e.map(t=>[t,String(e[t]??"")])),curve_reference:e.curve_reference??""});function Ea(e,t){let n=qt(e.initial),r=qt(t);for(let s of oi)e.draft[s]===n[s]&&Object.assign(e.draft,{[s]:r[s]});e.initial=t}function Ha(e,t,n){let r={},s=n.curve_reference;s!==""&&s!==e.curve_reference&&(r.curve_reference=s);for(let o of _e){let a=n[o].trim().replace(",","."),l=Number(a);if(e[o]===void 0&&a===""||a!==""&&l===e[o])continue;let p=Ra(o,a===""?NaN:l);if(p!==null)return{error:p};r[o]=l}let i={...t,...r};return i.flow_min>i.flow_max?{error:Aa}:{values:r}}var Aa="„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen.";function Ra(e,t){let n=er[e];if(!Number.isFinite(t))return`„${n}“: Bitte eine Zahl eingeben.`;let{minimum:r,maximum:s}=Ze[e];return t<r||t>s?`„${n}“ muss zwischen ${r.toLocaleString("de-DE")} und ${s.toLocaleString("de-DE")} liegen.`:null}function Ta(e,t,n){let r=[],s=null,i={};for(let l of _e){let p=n[l].trim().replace(",","."),c=Number(p);if(p===""||c===e[l])continue;let d=Ra(l,c);d===null?i[l]=c:(r.push(l),s??=d)}let o={...t,...i},a=o.flow_min>o.flow_max;return a&&(r.push("flow_min","flow_max"),s??=Aa),{invalid:r,message:s,crossed:a}}var It={gas:["Geschätzter Gasverbrauch","Die Therme zählt, wie viel Energie ihr Brenner umsetzt. Aus deinen Ablesungen des Gaszählers errechnet Heizplan, wie viel Gas dazu gehört; weitere Ablesungen machen die Schätzung genauer. Hängt noch ein anderes Gasgerät am selben Zähler (z. B. Herd oder Durchlauferhitzer), verfälscht es das Ergebnis. Im Energie-Dashboard von Home Assistant lässt sich der Sensor „Gasverbrauch (geschätzt)“ oder der in kWh als Gasquelle auswählen, nur einer von beiden."],proposal:["Vorschlag","Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Nur im Modus „Aktiv“ wird er an die Therme geschickt, dort mit sanftem Start; solange der Brenner läuft, wird nicht gesenkt."],curve:["Heizkurve","Je kälter es draußen ist, desto höher ist der Ausgangswert des Vorlaufs; die Steigung legt fest, wie stark. Gerechnet wird ab der Raumtemperatur: der Solltemperatur des Raums, der den höchsten Vorlauf braucht, der mittleren aller heizenden Räume oder einer festen (wählbar in den Vorlauf-Parametern). Heizkörper brauchen bei mildem Wetter etwas mehr, als eine Gerade ergibt; dafür sorgt die Krümmung."],base:["Grundwert","Ohne Außentemperatur beginnt die Rechnung mit diesem festen Vorlauf."],bonus:["Zuschlag","Je weiter der maßgebliche Raum unter seinem Ziel liegt, desto mehr wird aufgeschlagen."],limits:["Grenzen","Der Vorlauf bleibt zwischen Mindest- und Höchstwert und nie über dem Maximum der Therme (d.71)."],adjust:["Anpassung der Steuerung","Die Steuerung weicht hier vom berechneten Vorlauf ab, um die Therme zu schonen. „Sanfter Start“: Die Vorgabe steigt mit dem Wasser, so bleibt die Leistung klein und der Lauf wird länger. „Vorlauf bleibt“: Bei brennendem Brenner wird nicht gesenkt, sonst ginge er aus. „Anheben wartet“: Nach einem Lauf macht die Therme von selbst eine Pause. Ein höherer Vorlauf könnte sie abbrechen und einen weiteren kurzen Lauf auslösen, deshalb gilt so lange der bisherige Wert, höchstens 30 Minuten. Beim Beobachten nur im Probelauf."],result:["Ergebnis","Der Vorlauf, den Heizplan im Modus „Aktiv“ sendet, beim Beobachten senden würde."],foreign:["Raumregler","Lila Linie im Verlauf: der Vorlauf-Sollwert, den der Raumregler am eBUS (z. B. calorMATIC/VRT 350) per SetMode an die Therme schickt. Lücken bedeuten: der Raumregler sperrt das Heizen."],modulation:["Modulation","Angeforderte Brennerleistung in Prozent; 100 % ist die volle Heizleistung bis d.00. Unbekannt (–) bei ausgeschaltetem Brenner und bis zum ersten sicheren Wert kurz nach dem Start."],spread:["Spreizung","Vorlauf minus Rücklauf. Ist sie klein, nehmen die Heizkörper wenig Wärme ab: ein niedrigerer Vorlauf reicht."],block_time:["Sperrzeit d.02","Nach dem Abschalten wartet die Therme bis zu dieser Zeit, bevor der Brenner wieder zünden darf – ein Schutz gegen Takten. Die tatsächliche Dauer hängt vom Vorlauf-Sollwert ab."],postrun:["Pumpennachlauf","Nach Ende der Wärmeanforderung läuft die Pumpe so lange weiter und verteilt die Restwärme."],pump_mode:["Betriebsart der Pumpe","Bei „Nachlauf“ läuft die Pumpe nur, wenn Wärme angefordert wird, und danach noch den Nachlauf."],knob:["Drehknopf","Vorlauf am Drehknopf der Therme. Wirksam ist der kleinere Wert aus Drehknopf und eBUS-Vorgabe."],flowset_max:["Max. Vorlauf d.71","Der höchste Vorlauf, der sich für den Heizbetrieb einstellen lässt."],partload:["Teillast d.00","Die maximale Leistung der Therme im Heizbetrieb."],starts:["Brennerstarts und kurze Läufe","Zündet der Brenner oft und läuft jeweils nur wenige Minuten, nennt man das Takten. Es kostet Gas und belastet die Therme."]};function B(e,t){return e==null?"–":`${E(e)} ${t}`}function Ca(e){if(!e)return"Noch kein Vorschlag";if(e.flow===null)return"Vorschlag: Therme sperren (kein Bedarf)";let t=e.reason==="rise"?" (vor geplantem Anstieg)":"";return`Vorschlag: Vorlauf ${B(e.flow,"°C")}${t}`}function Pa(e){return e?`Raumregler: ${e.blocked?"gesperrt":B(e.flow,"°C")}`:"Kein Raumregler am Bus"}function Ma(e,t){switch(e){case"short_cycling":return"Der Brenner taktet: viele kurze Läufe. Meist braucht das Haus gerade weniger, als die Therme mindestens liefert. Im Modus „Aktiv“ helfen ein höherer Mindest-Vorlauf (z. B. 50 °C bei Heizkörpern) und eine Brennerpause nach jedem Lauf. Eine kleinere Teillast (d.00) begrenzt nur die Höchstleistung und hilft dagegen nicht.";case"low_spread":return`Vor- und Rücklauf liegen nah beieinander (${E(t.spread)} K): Vielleicht fließt warmes Wasser über ein Überströmventil gleich zurück, oder die Heizkörper nehmen gerade wenig Wärme ab. Beim nächsten Termin den Heizungsbauer fragen.`;case"pump_postrun":return"Die Pumpe läuft nach dem Brenner nur kurz nach. Mit einem längeren Nachlauf (d.01, 15 bis 20 Minuten) kommt mehr Restwärme aus Therme und Rohren in die Heizkörper. Umstellen von Hand oder durch den Heizungsbauer."}}var ds=[{id:"flow",label:"Vorlauf",smooth:!0},{id:"return",label:"Rücklauf",smooth:!0},{id:"control",label:"Vorlauf der Steuerung",smooth:!1},{id:"proposal",label:"Vorschlag",smooth:!1},{id:"foreign",label:"Raumregler",smooth:!1},{id:"outdoor",label:"Außen",smooth:!0}],tr={flow:["sensor","boiler_flow"],return:["sensor","boiler_return"],proposal:["sensor","flow_proposal"],foreign:["sensor","controller_flow"],control:["sensor","control_flow"],outdoor:["sensor","outdoor_temperature"],flame:["binary_sensor","burner"],state:["sensor","heat_source_control"],mode:["select","heat_source_mode"]},nr={heating:["heizt","würde heizen","Heizen"],waiting:["wartet","würde warten","Warten"],blocked:["gesperrt","würde sperren","Gesperrt"],silent:["sendet nichts","würde nichts senden","Sendet nichts"],fault:["Wartezeit nach Störung","würde nicht freigeben","Störung"]};function Lp(e,t,n,r){let s=[];return e.forEach((i,o)=>{let a=Math.max(t,(i.lu??0)*1e3),l=Math.min(n,(e[o+1]?.lu??n/1e3)*1e3),p=r.find(d=>d===i.s);if(p===void 0||l<=a)return;let c=s.at(-1);c?.state===p&&c.to>=a?c.to=l:s.push({from:a,to:l,state:p})}),s}function za(e,t){let n=l=>[...l].reverse().find(p=>p.from<=t&&t<=p.to)?.state,r=n(e.states);if(r===void 0)return null;let s=n(e.modes),[i,o,a]=nr[r];return`Steuerung: ${s==="active"?i:s==="observe"?o:a}`}var Dp={"°C":e=>e,"°F":e=>(e-32)*5/9};function La(e,t,n,r,s){let i=d=>Zn(t[d]??[],n[d]),o=d=>{let f=e[d],h=f?n[f]?.attributes.unit_of_measurement:void 0,g=Dp[h??"°C"],b=[],w=null,S=0;for(let v of f&&g?i(f):[]){let $=Math.min(s,Math.max(r,(v.lu??0)*1e3));w?.push({t:$,v:S});let A=g?.(Number.parseFloat(v.s??""))??NaN;if(!Number.isFinite(A)||d==="foreign"&&A===0){w=null;continue}w||b.push(w=[]),w.push({t:$,v:A}),S=A}return w?.push({t:s,v:S}),b},a={flow:o("flow"),return:o("return"),proposal:o("proposal"),foreign:o("foreign"),control:o("control"),outdoor:o("outdoor")},l=e.flame?In(i(e.flame),r,s).filter(d=>d.on!==null):[],p=l.filter(d=>d.on).map(d=>[d.from,d.to]),c=(d,f)=>d?Lp(i(d),r,s,f):[];return{from:r,to:s,lines:a,flame:p,burner:l,states:c(e.state,Object.keys(nr)),modes:c(e.mode,pn.mode)}}function ba([e,t]){let{lo:n,hi:r,ticks:s}=Wn(e,t),i=r-n>24?10:r-n>8?4:2;return{lo:n,hi:r,ticks:s.filter(o=>o%i===0)}}function Da(e,t,n){let r=t.filter(o=>o!=="outdoor"),s=os(r.flatMap(o=>e.lines[o]),n),i=t.includes("outdoor")?os(e.lines.outdoor,n):null;return{left:r.length?ba(s??[30,50]):null,right:i&&ba(i)}}var Na="heizplan-heat-chart-hidden";function Oa(){try{let e=JSON.parse(localStorage.getItem(Na)??"[]"),t=Object.keys(tr).filter(n=>n!=="mode");return new Set(Array.isArray(e)?t.filter(n=>e.includes(n)):[])}catch{return new Set}}function Va(e){try{localStorage.setItem(Na,JSON.stringify([...e]))}catch{}}function Ua(e,t,n,r){let s=new Map;for(let a of e)a.forEach((l,p)=>{let c=a[p+1]?.t??l.t;for(let d=Math.floor(l.t/r)*r;d<c;d+=r){let f=Math.min(c,d+r)-Math.max(l.t,d),h=s.get(d)??{area:0,time:0};s.set(d,{area:h.area+l.v*f,time:h.time+f})}});let i=[],o=null;for(let a=Math.floor(t/r)*r;a<n;a+=r){let l=Math.max(a,t),p=Math.min(a+r,n),c=s.get(a);if(!c||c.time<(p-l)/2){o=null;continue}o||i.push(o=[]);let d=l===t?t:p===n?n:(l+p)/2;o.push({b:a,t:d,v:c.area/c.time})}return i}function Ba(e,t,n){let r=Math.floor(t/n)*n;for(let s of e){let i=s.find(o=>o.b===r);if(i)return i.v}}function Wa(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!(!r||!s||t<r.t||t>s.t))for(let i=n.length-1;i>=0;i--){let o=n[i];if(o&&o.t<=t)return o.v}}}function Ka(e,t){for(let n=e.length-1;n>=0;n--){let r=e[n];if(r&&r.from<=t&&t<=r.to)return r.on}return null}function rr(e){let t=e.slice(1).map((i,o)=>{let a=e[o]??i;return{h:i.x-a.x,s:i.x===a.x?0:(i.y-a.y)/(i.x-a.x)}}),n=e.map((i,o)=>{let a=t[o-1],l=t[o];if(!a||!l||a.s*l.s<=0)return 0;let p=(a.s*l.h+l.s*a.h)/(a.h+l.h);return Math.sign(a.s)*Math.min(2*Math.abs(a.s),2*Math.abs(l.s),Math.abs(p))}),r=i=>{let o=i===0?t[0]:i===e.length-1?t[i-1]:void 0;return o?e.length===2?o.s:(3*o.s-(n[i===0?1:i-1]??0))/2:n[i]??0},s=i=>i.toFixed(1);return e.map((i,o)=>{let a=e[o-1];if(!a)return`M${s(i.x)},${s(i.y)}`;let l=(i.x-a.x)/3;return`C${s(a.x+l)},${s(a.y+l*r(o-1))} ${s(i.x-l)},${s(i.y-l*r(o))} ${s(i.x)},${s(i.y)}`}).join(" ")}var va={post_run:"Nachlauf",permanent:"Dauerlauf",continuous:"Dauerlauf",winter:"Winterbetrieb",intermittent:"Intervall",interval:"Intervall"},Zt=e=>Object.hasOwn(va,e)?va[e]??e:e,ja=e=>e!==null&&e>0?`Die Therme hat ${e.toLocaleString("de-DE")} ${e===1?"Brennerstart":"Brennerstarts"} mehr gezählt, als Heizplan gesehen hat.`:null;function Fa(e,t){if(!e||e.slope===t)return null;let n=s=>s.toLocaleString("de-DE",{maximumFractionDigits:1}),r=e.slope>t;return{title:`Heizkurve etwas ${r?"steiler":"flacher"}: ${n(e.slope)} statt ${n(t)}`,reason:r?`Der maßgebende Raum lag an ${e.days} Tagen im Mittel ${n(e.lack??0)} K unter dem Soll, obwohl er schon lange geheizt wurde.`:`Obwohl es draußen kalt war, brauchten die Räume an ${e.days} Tagen nur ${Math.round(e.duty*100)} % der Zeit Wärme. Weniger warmes Wasser dürfte reichen.`}}var sr=M`
  .plot {
    position: relative;
  }
  .htip {
    position: absolute;
    top: 0;
    margin: 0 8px;
    padding: 6px 8px;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    background: var(--hp-surface);
    color: var(--hp-text);
    font-size: var(--hp-fs-s);
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    pointer-events: none;
  }
`,Ya=e=>e>.5?`right: ${(1-e)*100}%`:`left: ${e*100}%`,_t=class{constructor(t){this.host=t;this.value=null;this.show=t=>{t!==this.value&&(this.value=t,this.host.requestUpdate())};this.leave=t=>{t.pointerType!=="touch"&&this.show(null)};this.cancel=()=>{this.show(null)};this.outside=t=>{let n=this.host.renderRoot.querySelector(".plot svg");n&&!t.composedPath().includes(n)&&this.show(null)};t.addController(this)}pointer(t){return n=>{let r=n.currentTarget.getBoundingClientRect();this.show(t((n.clientX-r.left)/r.width))}}hostConnected(){window.addEventListener("pointerdown",this.outside)}hostDisconnected(){window.removeEventListener("pointerdown",this.outside)}hostUpdated(){let t=this.host.renderRoot.querySelector(".htip");if(!t)return;t.style.translate="";let n=t.parentElement?.getBoundingClientRect();if(!n)return;let r=t.getBoundingClientRect(),s=Math.max(0,n.left-r.left)-Math.max(0,r.right-n.right);s&&(t.style.translate=`${s}px`)}};var q={left:34,right:8,top:8,bottom:22},Op=32,Ga=190,ms=8,Vp=ms+4,qa=8,Up=M`
  :host {
    display: block;
  }
  .csvg {
    -webkit-user-select: none;
    user-select: none;
  }
  .csvg path {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .hflow {
    stroke: var(--hp-heat);
    background: var(--hp-heat);
  }
  .hreturn {
    stroke: var(--hp-primary);
    background: var(--hp-primary);
  }
  .hproposal {
    stroke: #43a047;
    background: #43a047;
    stroke-dasharray: 6 3;
  }
  .hforeign {
    stroke: #8e24aa;
    background: #8e24aa;
    stroke-dasharray: 2 3;
  }
  .hcontrol {
    stroke: var(--hp-text-2);
    background: var(--hp-text-2);
  }
  .csvg path.hcontrol {
    stroke-width: 1.5;
  }
  .houtdoor {
    stroke: #e91e63;
    background: #e91e63;
  }
  .csvg .cy.cright {
    fill: color-mix(in srgb, #e91e63 80%, var(--hp-text));
  }
  .hflame {
    fill: var(--hp-soll);
    background: color-mix(in srgb, var(--hp-soll) 35%, transparent);
    fill-opacity: 0.2;
  }
  .hsel {
    fill: var(--hp-primary);
    fill-opacity: 0.2;
    stroke: var(--hp-primary);
  }
  /* Okabe-Ito and a red: told apart without colour vision, named in the key and tip */
  .s-heating {
    fill: #e69f00;
    background: #e69f00;
  }
  .s-waiting {
    fill: #56b4e9;
    background: #56b4e9;
  }
  .s-blocked {
    fill: #0072b2;
    background: #0072b2;
  }
  .s-silent {
    fill: #a0a0a0;
    background: #a0a0a0;
  }
  .s-fault {
    fill: #cc3333;
    background: #cc3333;
  }
  .legend i.hstate {
    height: 8px;
    background: linear-gradient(90deg, #e69f00 33%, #56b4e9 33% 66%, #0072b2 66%);
  }
  .states {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    padding: 0 6px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .states i {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 4px;
    border-radius: 2px;
  }
  .tools {
    display: flex;
    justify-content: flex-end;
    gap: 4px;
    margin-bottom: 2px;
  }
  .tools button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 32px;
    padding: 0;
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
    color: var(--hp-text-2);
    --hp-ic: 18px;
    --mdc-icon-size: 18px;
  }
  .tools button[aria-disabled="true"] {
    cursor: default;
    opacity: 0.4;
  }
  .legend {
    gap: 0 4px;
  }
  .legend button {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
    padding: 0 6px;
    border-radius: var(--hp-r-s);
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .legend button[aria-pressed="false"] i {
    opacity: 0.25;
  }
  .legend i {
    display: inline-block;
    width: 14px;
    height: 3px;
    margin-right: 4px;
    vertical-align: middle;
  }
  .legend i.hflame {
    height: 10px;
  }
`,or=class extends N{constructor(){super(...arguments);this.curve={};this.off=new Set;this.range=4;this.width=300;this.zoom=null;this.selection=null;this.pointed=new _t(this);this.fingers=new Map;this.pinch=null;this.pinched=!1;this.touched=!1;this.drag=null;this.point=n=>{this.pointed.show(this.timeAt(this.share(n)))};this.down=n=>{if(this.touched=n.pointerType==="touch",n.pointerType!=="touch"){if(n.button!==0||n.ctrlKey)return;n.preventDefault(),this.drag={id:n.pointerId,x:n.clientX},Ia(n),this.point(n);return}n.isPrimary&&(this.fingers.clear(),this.pinched=!1),this.fingers.set(n.pointerId,this.share(n)),Ia(n);let[r,s]=[...this.fingers];r&&s&&this.view?(this.pinch={window:this.view.window,ids:[r[0],s[0]],at:[r[1],s[1]]},this.pinched=!0,this.pointed.show(null)):this.point(n)};this.move=n=>{if(n.pointerType==="touch"){this.fingers.has(n.pointerId)&&this.fingers.set(n.pointerId,this.share(n));let s=this.pinch;if(s&&this.data){let i=s.ids.map(o=>this.fingers.get(o)??0);this.setZoom(aa(s.window,s.at,i,this.data))}else this.pinched||this.point(n);return}n.buttons===0&&(this.drag=this.selection=null);let r=this.drag;if(r?.id===n.pointerId&&(this.selection||Math.abs(n.clientX-r.x)>=qa)){let s=n.currentTarget.getBoundingClientRect(),i=this.share({clientX:r.x,currentTarget:n.currentTarget}),o=Math.max(s.left,Math.min(s.right,n.clientX));this.selection=[this.timeAt(i),this.timeAt(this.share({clientX:o,currentTarget:n.currentTarget}))],this.pointed.show(null)}else this.point(n)};this.up=n=>{this.fingers.delete(n.pointerId),this.pinch?.ids.includes(n.pointerId)&&(this.pinch=null);let r=this.drag;if(r?.id!==n.pointerId)return;let s=this.selection;this.drag=this.selection=null,s&&this.data&&Math.abs(n.clientX-r.x)>=qa&&this.setZoom(oa(...s,this.data))};this.cancel=n=>{this.fingers.delete(n.pointerId),this.pinch=this.drag=this.selection=null,this.pointed.cancel()};this.wheel={handleEvent:n=>{let r=this.view;if(!n.ctrlKey||!r||!this.data)return;n.preventDefault();let s=Math.exp(Math.max(-100,Math.min(100,n.deltaY))*.004);this.setZoom(is(r.window,s,this.data,this.timeAt(this.share(n))))},passive:!1};this.touchMove={handleEvent:n=>{n.touches.length>1&&n.preventDefault()},passive:!1}}static{this.styles=[W,Up,sr]}static get properties(){return{data:{attribute:!1},curve:{attribute:!1},off:{attribute:!1},range:{attribute:!1},width:{type:Number},zoom:{state:!0},selection:{state:!0}}}shown(){return ds.filter(n=>this.curve[n.id]&&!this.off.has(n.id))}willUpdate(n){let r=this.data;if(!r||(n.has("range")?this.zoom=null:this.zoom&&n.has("data")&&(this.zoom=St(this.zoom,r)),!["data","curve","off","zoom","width"].some(p=>n.has(p))))return;let s=this.zoom??{from:r.from,to:r.to},i=la(s.to-s.from),o=this.shown(),a=Da(r,o.map(p=>p.id),s),l=this.width-q.left-(a.right?Op:q.right);this.view={window:s,size:i,lines:Object.fromEntries(o.map(p=>[p.id,p.id==="control"?r.lines.control:Ua(r.lines[p.id],s.from,s.to,i)])),...a,plotW:l,ticks:pa(s,l,z)}}setZoom(n){let r=this.data;if(!r)return;n.to-n.from>=r.to-r.from-1e3?this.reset():this.zoom=n}reset(){let n=this.shadowRoot?.activeElement?.closest(".tools");this.zoom=null,n&&this.updateComplete.then(()=>{this.renderRoot.querySelector(".zoom-in")?.focus()})}share(n){let r=n.currentTarget.getBoundingClientRect();return((n.clientX-r.left)/r.width*this.width-q.left)/(this.view?.plotW??1)}timeAt(n){let{from:r,to:s}=this.view?.window??{from:0,to:0};return r+Math.max(0,Math.min(1,n))*(s-r)}toggle(n){this.off.delete(n)||this.off.add(n),Va(this.off),this.requestUpdate("off")}render(){let n=this.data,r=this.view;if(!n||!r)return u``;let{from:s,to:i}=r.window,{left:o,right:a,plotW:l}=r,p=this.width,c=Ga-q.top-q.bottom,d=_=>q.left+(_-s)/(i-s)*l,f=_=>{let{lo:U,hi:me}=_??{lo:0,hi:1};return Pe=>q.top+(1-(Pe-U)/(me-U))*c},h=f(o),g=f(a),b=this.curve.flame&&!this.off.has("flame"),w=n.states.length>0&&!this.off.has("state"),S=Ga+(w?Vp:0),v=q.top+c+4,$=w?Object.entries(nr).filter(([_])=>n.states.some(U=>U.state===_&&U.to>s&&U.from<i)):[],A=[...this.shown().map(_=>_.label),...b?["Brenner"]:[],...$.length?[`Steuerung (${$.map(([,_])=>_[2]).join(", ")})`]:[]],R=this.pointed.value,y=R===null||R<s?null:Math.min(i,R),D=this.range===1?"der letzten Stunde":`der letzten ${this.range} Stunden`,V=this.zoom?`, Ausschnitt ${ir(s)} bis ${ir(i)}`:"";return u`<div class="chart">
      ${this.renderTools(n,r.window)}
      <div class="plot">
        <svg
          class="csvg"
          viewBox="0 0 ${p} ${S}"
          width=${p}
          height=${S}
          role="img"
          aria-label="Verlauf ${D}${V}: ${A.join(", ")||"alle Linien ausgeblendet"}"
          @pointerdown=${this.down}
          @pointermove=${this.move}
          @pointerup=${this.up}
          @pointerleave=${this.pointed.leave}
          @pointercancel=${this.cancel}
          @touchmove=${this.touchMove}
          @wheel=${this.wheel}
          @dblclick=${()=>{this.touched||this.reset()}}
        >
          <clipPath id="plot">
            <rect x=${q.left} y="0" width=${l} height=${S} />
          </clipPath>
          ${r.ticks.map(_=>{let U=Math.max(17,Math.min(p-17,d(_)));return C`<line class="cg" x1=${d(_)} x2=${d(_)} y1=${q.top} y2=${q.top+c} />
              <text class="cx" x=${U} y=${S-6} text-anchor="middle">${ir(_)}</text>`})}
          ${o?.ticks.map(_=>C`<text class="cy" x=${q.left-6} y=${h(_)+3.5} text-anchor="end">${_}°</text>`)}
          ${a?.ticks.map(_=>C`<text class="cy cright" x=${q.left+l+6} y=${g(_)+3.5}>${_}°</text>`)}
          <g clip-path="url(#plot)">
            ${b?n.flame.map(([_,U])=>C`<rect class="hflame" x=${d(_)} y=${q.top} width=${d(U)-d(_)} height=${c} />`):m}
            ${this.shown().map(_=>(r.lines[_.id]??[]).map(U=>{let me=_.id==="outdoor"?g:h,Pe=U.map(le=>({x:d(le.t),y:me(le.v)}));return C`<path class="h${_.id}" d=${_.smooth?rr(Pe):Qr(Pe)} />`}))}
            ${w?n.states.map(_=>C`<rect class="hband s-${_.state}" x=${d(_.from)} y=${v} width=${d(_.to)-d(_.from)} height=${ms} />`):m}
          </g>
          ${this.selection?C`<rect class="hsel" x=${d(Math.min(...this.selection))} y=${q.top} width=${Math.abs(d(this.selection[1])-d(this.selection[0]))} height=${c} />`:m}
          ${y===null?m:C`<line class="chover" x1=${d(y)} x2=${d(y)} y1=${q.top} y2=${w?v+ms:q.top+c} />`}
        </svg>
        ${y===null?m:this.renderTip(n,r,y,d(y)/p)}
      </div>
      <div class="legend" role="group" aria-label="Linien ein- und ausblenden">
        ${ds.filter(_=>this.curve[_.id]).map(_=>this.renderToggle(_.id,_.label))}
        ${this.curve.flame?this.renderToggle("flame","Brenner an"):m}
        ${n.states.length?this.renderToggle("state","Steuerung"):m}
      </div>
      ${$.length?u`<div class="states">
              ${$.map(([_,U])=>u`<span><i class="s-${_}"></i>${U[2]}</span>`)}
            </div>`:m}
    </div>`}renderToggle(n,r){return u`<button
      type="button"
      aria-pressed=${this.off.has(n)?"false":"true"}
      @click=${()=>{this.toggle(n)}}
    >
      <i class="h${n}"></i>${r}
    </button>`}renderTools(n,r){let s=r.to-r.from,i=(l,p,c,d,f="")=>u`<button
        type="button"
        class=${f}
        title=${l}
        aria-label=${l}
        aria-disabled=${c?"false":"true"}
        @click=${()=>{c&&d()}}
      >
        ${x(p)}
      </button>`,o=l=>()=>{this.setZoom(is(r,l,n))},a=l=>()=>{this.setZoom(ia(r,l,n))};return u`<div class="tools">
      ${this.zoom?u`${i("Zoom zurücksetzen","close",!0,()=>{this.reset()})}
            ${i("Früher","arrow-left",r.from>n.from,a(-s/2))}
            ${i("Später","arrow-right",r.to<n.to-1e3,a(s/2))}
            ${i("Verkleinern","minus",!0,o(2))}`:m}
      ${i("Vergrößern","plus",s>6e5,o(.5),"zoom-in")}
    </div>`}renderTip(n,r,s,i){let o=Math.min(s,r.window.to-1),a=this.off.has("flame")?null:Ka(n.burner,s);return u`<div class="htip" role="tooltip" style=${Ya(i)}>
      <strong>${ir(s)}</strong>
      ${this.shown().map(l=>{let p=l.id==="control"?Wa(n.lines.control,s):Ba(r.lines[l.id]??[],o,r.size);return p===void 0?m:u`<div>${l.label} ${B(p,"°C")}</div>`})}
      ${a===null?m:u`<div>Brenner ${a?"an":"aus"}</div>`}
      ${this.off.has("state")?m:u`<div>${za(n,s)??m}</div>`}
    </div>`}};function ir(e){let t=z(e);return`${T(t.getHours())}:${T(t.getMinutes())}`}function Ia(e){try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}function Bp(e){let t=Math.round(e);return t-e===.5&&t%2!==0?t-1:t}function Ja(e,t){let n=Math.min(e.flow_max,t??e.flow_max);return[Math.min(e.flow_min,n),n]}var Qa=20;function Ae(e,t){let{device:n,proposal:r}=e,s=r?.parts?.average??null,i={target:r?.parts?.highest??null,kelvin:r?.kelvin??0},o=r?.needs??[],a=({target:p,kelvin:c})=>t.curve_reference==="highest"?hs(t,e.outdoor,c,{targets:{highest:p,average:s}}):c,l=o.map(([p,c])=>({target:p,kelvin:c})).sort((p,c)=>a(c)-a(p)||c.kelvin-p.kelvin)[0]??i;return{flowsetMax:n.flowset_max,targets:{highest:l.target,average:s},demand:r&&r.flow!==null?l.kelvin:null}}function ar(e,{targets:t}={}){let n=e.curve_reference;if(n===void 0)return Qa;let r=n==="fixed"?null:t?.[n]??null;if(r===null)return e.curve_room;let{minimum:s,maximum:i}=Ze.curve_room;return Math.min(i,Math.max(s,r))}function Wp(e,t,n){if(t===null)return e.flow_base;let r=e.curve_exponent??1,s=ar(e,n);return s+e.curve_slope*30*(Math.max(0,s-t)/30)**(1/r)}function hs(e,t,n,r){return Wp(e,t,r)+e.gain*Math.max(0,n)}function Xt(e,t,n,r={}){let[s,i]=Ja(e,r.flowsetMax),o=hs(e,t,n,r);return{y:Math.min(i,Math.max(s,o)),capped:o>i+1e-9||o<s-1e-9}}function kt(e,t,n,r={}){let[s,i]=Ja(e,r.flowsetMax),o=e.gain*Math.max(0,n),{y:a}=Xt(e,t,n,r);return{base:hs(e,t,0,r),outdoor:t,bonus:o,low:s,high:i,flow:Bp(a*2)/2,room:ar(e,r),highest:r.targets?.highest??null,average:r.targets?.average??null}}var Ue=e=>`${E(e)} °C`,Be=e=>e.toLocaleString("de-DE",{maximumFractionDigits:1}),Kp=e=>e<0?`(−${E(-e)})`:E(e);function jp(e,t){let{control:n}=e;if(n?.flow==null)return null;let{flow:r,adjusted:s}=n,i=(o,a)=>({id:"adjust",name:o,formula:a,value:`→ ${Ue(r)}`,from:Math.min(t,r),to:Math.max(t,r)});switch(s){case"soft":return i("Sanfter Start","steigt mit dem Wasser");case"hold":return i("Vorlauf bleibt","bis der Brenner ausgeht");case"lockout":return i("Anheben wartet",`Therme macht Pause · bleibt bei ${Ue(r)}`);case"limit":return i("Grenze der Therme","halbe Grad unter der Grenze");default:return null}}function Fp({curve_slope:e,curve_exponent:t},n,r){return(t??1)===1?`${Be(r)} + ${E(e)} × (${Be(r)} − ${Kp(n)})`:[`Raum ${Be(r)} °C`,`außen ${E(n)} °C`,`Steigung ${Be(e)}`,`Krümmung ${t.toLocaleString("de-DE")}`].map(s=>s.replaceAll(" "," ")).join(" · ")}function el(e,t){let{proposal:n,params:r,device:s,control:i}=e,o=n?.parts;if(!n||!o)return null;let{base:a,outdoor:l,bonus:p,low:c,high:d,flow:f}=o,h=a+p,g=e.mode==="active",b=i?i.flow:g?null:f,w=jp(e,f),S=s.flowset_max,v=h>d?`begrenzt auf ${Ue(f)}`:h<c?`angehoben auf ${Ue(f)}`:`innerhalb – ${Math.abs(h-f)<.05?"bleibt":"gerundet"} ${Ue(f)}`,$=[a,h,c,d,b??f,w?.from??f,w?.to??f],A=Math.min(20,Math.floor(Math.min(...$)/10)*10),R=Math.max(70,Math.ceil(Math.max(...$)/10)*10);return{rows:[{...l===null?{id:"base",name:"Grundwert",formula:"ohne Außentemperatur"}:{id:"curve",name:"Heizkurve",formula:Fp(r,l,o.room??Qa)},value:Ue(a),from:A,to:a},{id:"bonus",name:"+ Zuschlag",formula:`${Be(r.gain)} K/K × ${E(n.kelvin)} K${t?` · ${t}`:""}`,value:`+${E(p)} K → ${Ue(h)}`,from:a,to:h},{id:"limits",name:"Grenzen",formula:`${Be(r.flow_min)}–${Be(r.flow_max)} °C${S===void 0?"":` · d.71 ${Be(S)} °C`}`,value:v,from:c,to:d,mark:f},...w?[w]:[],{id:"result",name:g?"Gesendet":i?"Würde senden":"Vorschlag",formula:"",value:b===null?"nichts":Ue(b),from:A,to:b??A}],lo:A,hi:R}}function tl({mode:e,control:t}){return`Kein Bedarf${e==="active"&&t?.status==="blocked"?" – Therme gesperrt":""}`}var fs=["flow_min","flow_max","flow_base","curve_reference","curve_room","curve_slope","curve_exponent","gain"];function nl(e,t,n){let r={...t},s=[],i=n.curve_reference;i!==""&&i!==e.curve_reference&&(r.curve_reference=i,i!==t.curve_reference&&s.push("curve_reference"));for(let o of _e){let a=n[o].trim().replace(",","."),l=Number(a),{minimum:p,maximum:c}=Ze[o];a===""||l===e[o]||!(l>=p&&l<=c)||(r[o]=l,l!==t[o]&&s.push(o))}return{params:r,changed:s}}var gs=[0,1,2,3],Jt=1,bs=e=>gs.filter(t=>Math.abs(t-e)>=.5),rl=e=>[...new Set([...gs,...e===null?[]:[e]])].sort((t,n)=>t-n),Za=e=>e.toLocaleString("de-DE",{maximumFractionDigits:1});function sl(e,t=13){let n=[];for(let r of[...e].sort((s,i)=>s.y-i.y)){let s=n[n.length-1],i=s?.[s.length-1];s&&i&&r.y-i.y<t?s.push(r):n.push([r])}return n.map(r=>{let s=r.map(a=>a.kelvin),[i,o]=[Math.min(...s),Math.max(...s)];return{text:`${i===o?"":`${Za(i)}–`}${Za(o)} K`,y:r.reduce((a,l)=>a+l.y,0)/r.length,highlighted:r.some(a=>a.highlighted)}})}function il(e,t,n){let r=Ae(e,t),s=r.demand;if(s===null)return"Zurzeit kein Bedarf";if(!n)return"";let{outdoor:i}=e,o=r.flowsetMax,a=Ae(e,e.params),l=kt(e.params,i,a.demand??0,a).flow,p=kt(t,i,s,r);if(l!==p.flow)return`Jetzt: ${E(l)} → ${E(p.flow)} °C`;let{y:c,capped:d}=Xt(t,i,s,r),f="";return d&&c>=p.high?f=o!=null&&o<t.flow_max?" – begrenzt durch die Therme (d.71)":" – begrenzt durch „Vorlauf höchstens“":d&&(f=" – begrenzt durch „Vorlauf mindestens“"),`Jetzt unverändert ${E(p.flow)} °C${f}`}var Xa=120;function vs(e,t,n,[r,s],i={}){return Array.from({length:Xa+1},(o,a)=>{let l=r+(s-r)*a/Xa,{y:p}=t==="outdoor"?Xt(e,l,n,i):Xt(e,null,l,i);return{x:l,y:p}})}function xs(e,t,n,r={},s=gs){let i=t==="outdoor"?n:null;return(t==="outdoor"?s:[n]).map(o=>({kelvin:o,...Xt(e,i,o,r),flow:kt(e,i,o,r).flow}))}var Yp=M`
  :host {
    display: block;
  }
  .params {
    container-type: inline-size;
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 12px;
    margin-bottom: 10px;
  }
  .params h3 {
    margin-top: 0;
  }
  .params label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
    font-size: var(--hp-fs-m);
  }
  .params label > span:first-child {
    flex: 1;
  }
  .params h4 {
    margin: 16px 0 8px;
    font-size: var(--hp-fs-m);
  }
  .params .changed > span:first-child {
    color: var(--hp-text);
    font-weight: 600;
  }
  .params .changed :is(input, select) {
    border-color: var(--hp-heat);
    background: color-mix(in srgb, var(--hp-heat) 12%, var(--hp-surface));
  }
  .params .was {
    color: var(--hp-text-2);
    font-weight: 400;
  }
  /* narrow: the preview above the fields of the formula, staying while they are edited */
  .pgrid {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 8px;
  }
  .pgrid heizplan-flow-preview {
    order: -1;
    position: sticky;
    top: calc(var(--header-height, 56px) + 8px);
    z-index: 2;
    background: var(--hp-surface-2);
  }
  /* a focused field is scrolled clear of the preview */
  .formula :is(input, select) {
    scroll-margin: calc(var(--header-height, 56px) + 300px) 0 16px;
  }
  @container (min-width: 640px) {
    .pgrid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: start;
    }
    .pgrid heizplan-flow-preview {
      order: 0;
      --hp-preview-height: 280px;
    }
    .formula :is(input, select) {
      scroll-margin: 0;
    }
  }
  /* too low to keep the preview and a field visible */
  @media (max-height: 440px) {
    .pgrid heizplan-flow-preview {
      /* not static: the tooltip stays anchored to the preview */
      position: relative;
      top: auto;
      /* lower, so that the values under it fit on the screen, too */
      --hp-preview-height: 190px;
    }
    .formula :is(input, select) {
      scroll-margin: 0;
    }
  }
  .params .help {
    margin: -4px 0 10px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  /* the choices are long: below their label */
  .params label.choice {
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
  }
  .params input {
    width: 84px;
  }
  .params :is(input, select) {
    min-height: var(--hp-touch);
    box-sizing: border-box;
    padding: 6px 8px;
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
  }
  /* the longest choice fits a phone */
  .params select {
    width: 100%;
    padding: 6px 4px;
    font-size: var(--hp-fs-m);
  }
  .params input[aria-invalid="true"] {
    border: 2px solid var(--hp-danger);
  }
  .params .unit {
    width: 34px;
    color: var(--hp-text-2);
  }
  .params .alert {
    margin: 0 0 8px;
  }
  .params .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
`,lr=class extends N{constructor(){super(...arguments);this.onSave=()=>{};this.onCancel=()=>{}}static{this.styles=[W,Yp]}static get properties(){return{source:{attribute:!1},form:{attribute:!1}}}willUpdate(n){n.has("source")&&this.source&&this.form&&Ea(this.form,this.source.params)}render(){let{source:n,form:r}=this;if(!n||!r)return m;let s=nl(r.initial,n.params,r.draft),i=Ta(r.initial,n.params,r.draft),o=i.crossed?n.params:s.params,a=i.crossed?[]:s.changed,l=h=>this.renderParam(h,s.changed.includes(h)?n.params[h]:null,i.invalid.includes(h),n.outdoor),p=h=>fs.includes(h),c=r.draft.curve_reference,d=_e.filter(h=>n.params[h]!==void 0),f=h=>h!=="curve_room"||c===""?l(h):u`${this.renderReference(c,n,o)}
      ${c==="fixed"?l(h):m}`;return u`<form
      class="params"
      novalidate
      aria-label="Vorlauf-Parameter"
      @submit=${h=>{h.preventDefault(),this.onSave()}}
    >
      <h3>Vorlauf-Parameter</h3>
      <div class="pgrid">
        <div class="formula">${d.filter(p).map(f)}</div>
        <heizplan-flow-preview
          .source=${n}
          .edited=${o}
          .changed=${fs.some(h=>a.includes(h))}
          .problem=${i.message}
        ></heizplan-flow-preview>
      </div>
      <h4>Steuerung (beim Beobachten im Probelauf)</h4>
      ${d.filter(h=>!p(h)).map(l)}
      <span id="problem" hidden>${i.message}</span>
      ${r.error?u`<div class="alert" role="alert">${r.error}</div>`:m}
      <div class="actions">
        <button
          type="button"
          class="btn"
          @click=${()=>{this.onCancel()}}
        >
          Abbrechen
        </button>
        <button type="submit" class="btn primary" ?disabled=${r.saving}>Speichern</button>
      </div>
    </form>`}renderReference(n,r,s){let i={...s,curve_reference:n},o=Ae(r,i),a=n==="fixed"?null:o.targets?.[n]??null,l=ar(i,o),p=cs("curve_reference",r.outdoor)??Sa(n,a,l,o.demand!==null),c=r.params.curve_reference,d=n===c?null:ps[c];return u`<label class="choice ${d===null?"":"changed"}">
        <span
          >${er.curve_reference}
          ${d===null?m:u`<span class="was">bisher ${d}</span>`}</span
        >
        <select
          name="curve_reference"
          aria-describedby="help-curve_reference"
          @change=${f=>{let h=this.form;h&&(h.draft.curve_reference=f.target.value,h.draft.curve_reference!=="fixed"&&(h.draft.curve_room=String(h.initial.curve_room)),this.requestUpdate())}}
        >
          ${Object.entries(ps).map(([f,h])=>u`<option value=${f} .selected=${L(f===n)}>${h}</option>`)}
        </select>
      </label>
      <div class="help" id="help-curve_reference">${p}</div>`}renderParam(n,r,s,i){let{minimum:o,maximum:a,step:l,unit:p}=Ze[n],c=ka[n]??[_a[n],cs(n,i)].filter(Boolean).join(" ");return u`<label class=${r===null?"":"changed"}>
        <span
          >${er[n]}
          ${r===null?m:u`<span class="was">bisher ${r.toLocaleString("de-DE")}</span>`}</span
        >
        <input
          type="number"
          inputmode="decimal"
          name=${n}
          min=${o}
          max=${a}
          step=${l}
          aria-invalid=${s?"true":"false"}
          aria-describedby=${[c?`help-${n}`:"",s?"problem":""].filter(Boolean).join(" ")||m}
          .value=${L(this.form?.draft[n]??"")}
          @input=${d=>{this.form&&(this.form.draft[n]=d.target.value,this.requestUpdate())}}
        />
        <span class="unit">${p}</span>
      </label>
      ${c?u`<div class="help" id="help-${n}">${c}</div>`:m}`}};var F={left:30,right:44,top:18,bottom:34},Gp=M`
  :host {
    display: block;
    min-width: 0;
    --hp-old: color-mix(in srgb, var(--hp-danger) 70%, var(--hp-text));
    --hp-other: color-mix(in srgb, var(--hp-text-2) 70%, var(--hp-surface-2));
  }
  h4 {
    margin: 0;
    padding: 4px 0;
    font-size: var(--hp-fs-m);
  }
  svg {
    display: block;
    width: 100%;
    height: var(--hp-preview-height, 190px);
    /* a finger drags along the curves, up and down still scrolls the page */
    touch-action: pan-y;
    font-size: 12px;
  }
  text {
    fill: var(--hp-text-2);
    /* readable where a line runs through it */
    stroke: var(--hp-surface-2);
    stroke-width: 3;
    paint-order: stroke;
  }
  text.strong {
    fill: var(--hp-text);
    font-weight: 700;
  }
  text.old {
    fill: var(--hp-old);
  }
  .grid {
    stroke: var(--hp-divider);
  }
  .band {
    fill: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  path {
    fill: none;
    stroke-linejoin: round;
  }
  .pother {
    stroke: var(--hp-other);
    stroke-width: 1;
  }
  .pcurve {
    stroke: var(--hp-heat);
    stroke-width: 2.5;
  }
  .psaved {
    stroke: var(--hp-old);
    stroke-width: 1.5;
    stroke-dasharray: 6 4;
  }
  .pnow,
  .pguide {
    stroke: var(--hp-text-2);
    stroke-width: 1;
  }
  .pguide {
    stroke: var(--hp-text);
  }
  .dot-new {
    fill: var(--hp-heat);
  }
  .dot-old {
    fill: var(--hp-surface);
    stroke: var(--hp-old);
    stroke-width: 2;
  }
  .pdot {
    stroke: var(--hp-surface);
    stroke-width: 1.5;
  }
  .pdot.current {
    fill: var(--hp-heat);
  }
  .pdot.other {
    fill: var(--hp-text-2);
  }
  .pdot.old {
    fill: var(--hp-old);
  }
  /* under chart and status: over no curve, dot or text of the preview */
  .plot {
    position: static;
  }
  .htip {
    top: 100%;
    left: 0;
    right: 0;
    margin: 0;
    white-space: normal;
  }
  .htip div.current {
    font-weight: 700;
  }
  .htip i {
    display: inline-block;
    width: 12px;
    margin-right: 6px;
    vertical-align: middle;
    border-top: 1px solid var(--hp-other);
  }
  .htip .current i {
    border-top: 3px solid var(--hp-heat);
  }
  .htip .old i {
    border-top: 2px dashed var(--hp-old);
  }
  .status {
    min-height: 1.4em;
    line-height: 1.4;
    font-size: var(--hp-fs-m);
    font-weight: 600;
  }
  .status.problem {
    color: var(--hp-danger);
  }
  .note {
    padding-bottom: 4px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`,Re=e=>e.toLocaleString("de-DE",{maximumFractionDigits:1}).replace("-","−"),ur=class extends N{constructor(){super(...arguments);this.changed=!1;this.problem=null;this.size={width:320,height:190};this.pointed=new _t(this);this.keys=!1}static{this.styles=[W,sr,Gp]}static get properties(){return{source:{attribute:!1},edited:{attribute:!1},changed:{attribute:!1},problem:{attribute:!1},size:{state:!0}}}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),this.resize=void 0}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.observe()}firstUpdated(){this.observe()}observe(){let n=this.renderRoot.querySelector("svg");!n||this.resize||(this.resize=new ResizeObserver(r=>{let s=r[0]?.contentRect;if(!s?.width||!s.height)return;let i=Math.round(s.width),o=Math.round(s.height);(i!==this.size.width||o!==this.size.height)&&(this.size={width:i,height:o})}),this.resize.observe(n))}render(){let{source:n,edited:r}=this;return n&&r?this.renderChart(n,r):m}renderChart(n,r){let s=n.params,{outdoor:i}=n,o=Ae(n,r),a=Ae(n,s),l=o.flowsetMax,p=i===null?"kelvin":"outdoor",c=o.demand,d=c??Jt,f=i??d,h=p==="kelvin"?[0,Math.max(3,Math.ceil(c??0))]:[Math.min(-10,Math.floor(f)),Math.max(20,Math.ceil(f))],g=kt(s,i,a.demand??0,a),b=kt(r,i,c??0,o),w=Math.max(70,Math.ceil(Math.max(g.high,b.high)/10)*10),{width:S,height:v}=this.size,$=S-F.right,A=k=>F.left+(k-h[0])/(h[1]-h[0])*($-F.left),R=k=>F.top+(1-(k-20)/(w-20))*(v-F.top-F.bottom),y=k=>k.map((ne,Pl)=>`${Pl?"L":"M"}${A(ne.x).toFixed(1)},${R(ne.y).toFixed(1)}`).join(" "),D=k=>vs(r,p,k,h,o),V=p==="outdoor"?bs(d):[],_=D(d),U=vs(s,p,a.demand??Jt,h,a),me=y(_)!==y(U),Pe=p==="kelvin"?[]:sl([...V,d].map(k=>({kelvin:k,y:R(D(k).at(-1)?.y??0),highlighted:k===d}))),le=A(f),I=c===null?null:b.flow,we=I!==null&&g.flow!==I,at=le>S*.6?"end":"start",Ts=le+(at==="end"?-8:8),Cs=I!==null&&I>=g.flow&&R(I)-R(b.high)>16,yr=I===null?0:R(I)+(Cs?-8:16),wr=R(g.flow)+(Cs||g.flow<(I??0)?16:-8);Math.abs(wr-yr)<14&&(wr=yr+15);let Ps=U.map((k,ne)=>Math.abs(k.y-(_[ne]?.y??k.y))),$r=U[Ps.indexOf(Math.max(...Ps))],Rl=l!=null&&l<r.flow_max?`Therme begrenzt auf ${Re(b.high)} °C (d.71)`:`höchstens ${Re(b.high)} °C`,lt=p==="outdoor"?1:.1,Me=k=>Math.min(h[1],Math.max(h[0],Math.round(k/lt)/Math.round(1/lt))),Ke=this.pointed.value===null?null:Me(this.pointed.value),Ms=k=>p==="outdoor"?`Außen ${Re(k)} °C`:`Bedarf ${E(k)} K`,zs=k=>`${k.label}: ${E(k.flow)} °C${k.capped?" · begrenzt":""}`,je=Ke??Me(f),Ls=this.rows(r,p,je,c,me),Ds=Ke===null?[]:Ls,Ns=this.pointed.pointer(k=>{this.keys=!1;let ne=(k*S-F.left)/($-F.left);return Me(h[0]+ne*(h[1]-h[0]))}),Tl=k=>{let ne={ArrowLeft:Me(je-lt),ArrowDown:Me(je-lt),ArrowRight:Me(je+lt),ArrowUp:Me(je+lt),Home:h[0],End:h[1],Escape:null}[k.key];ne!==void 0&&(k.preventDefault(),this.keys=!0,this.pointed.show(ne))},Os=`Vorlauf-Vorschlag nach ${p==="outdoor"?"Außentemperatur":"Raumbedarf"}`,Cl=[I===null?"Zurzeit kein Bedarf":`Jetzt ${E(I)} °C bei ${i===null?"":`${Re(i)} °C außen und `}${Re(d)} K Bedarf${we?`, bisher ${E(g.flow)} °C`:""}`,`Grenzen ${Re(b.low)} bis ${Re(b.high)} °C`,"Pfeiltasten zeigen Werte."].join(". "),Vs=[],Sr=p==="kelvin"?1:10;for(let k=Math.ceil(h[0]/Sr)*Sr;k<=h[1];k+=Sr)Vs.push(k);let Us=[];for(let k=20;k<=w;k+=10)Us.push(k);let Bs=(k,ne)=>C`<line class=${k} x1=${A(ne)} x2=${A(ne)} y1=${F.top} y2=${v-F.bottom} />`;return u`<h4>${Os}</h4>
      <div class="plot">
        <svg
          viewBox="0 0 ${S} ${v}"
          role="slider"
          tabindex="0"
          aria-label="Vorschau: ${Os}"
          aria-describedby="description"
          aria-valuemin=${h[0]}
          aria-valuemax=${h[1]}
          aria-valuenow=${je}
          aria-valuetext="${Ms(je)}. ${Ls.map(zs).join(". ")}"
          @pointerdown=${Ns}
          @pointermove=${Ns}
          @pointerleave=${this.pointed.leave}
          @pointercancel=${this.pointed.cancel}
          @keydown=${Tl}
          @focus=${()=>{this.pointed.value===null&&(this.keys=!0,this.pointed.show(Me(f)))}}
          @blur=${()=>{this.keys&&this.pointed.show(null)}}
        >
          <rect
            class="band"
            x=${F.left}
            y=${R(b.high)}
            width=${Math.max(0,$-F.left)}
            height=${Math.max(0,R(b.low)-R(b.high))}
          />
          ${Us.map(k=>C`<line class="grid" x1=${F.left} x2=${$} y1=${R(k)} y2=${R(k)} />
                <text class="tick" x=${F.left-5} y=${R(k)+4} text-anchor="end">${k}°</text>`)}
          ${Vs.map(k=>C`<text class="tick" x=${A(k)} y=${v-19} text-anchor="middle">${Re(k)}</text>`)}
          <text x=${(F.left+$)/2} y=${v-3} text-anchor="middle">
            ${p==="outdoor"?"Außentemperatur in °C":"Raumbedarf in K"}
          </text>
          ${I===null?m:Bs("pnow",f)}
          ${V.map(k=>C`<path class="pother" d=${y(D(k))} />`)}
          <path class="pcurve" d=${y(_)} />
          ${me?C`<path class="psaved" d=${y(U)} />`:m}
          ${Pe.map(k=>C`<text class="kname ${k.highlighted?"strong":""}" x=${$+4} y=${k.y+4}>${k.text}</text>`)}
          <text
            class="limit"
            x=${le>(F.left+$)/2?F.left+4:$-4}
            y=${R(b.high)-5}
            text-anchor=${le>(F.left+$)/2?"start":"end"}
          >
            ${Rl}
          </text>
          ${I===null?m:C`${we?C`<circle class="dot-old" cx=${le} cy=${R(g.flow)} r="4" />`:m}
                <circle class="dot-new" cx=${le} cy=${R(I)} r="4.5" />
                <text class="strong now" x=${Ts} y=${yr} text-anchor=${at}>jetzt ${E(I)} °C</text>
                ${we?C`<text class="old" x=${Ts} y=${wr} text-anchor=${at}>bisher ${E(g.flow)} °C</text>`:m}`}
          ${me&&!we&&$r?C`<text class="old" x=${Math.min($-4,Math.max(F.left+44,A($r.x)))} y=${R($r.y)+16} text-anchor="end">bisher</text>`:m}
          ${Ke===null?m:C`${Bs("pguide",Ke)}
                ${Ds.filter(k=>k.drawn).map(k=>C`<circle class="pdot ${k.kind}" cx=${A(Ke)} cy=${R(k.y)} r="4" />`)}`}
        </svg>
        ${Ke===null?m:u`<div class="htip" role="tooltip">
                <strong>${Ms(Ke)}</strong>
                ${Ds.map(k=>u`<div class=${k.kind}><i></i>${zs(k)}</div>`)}
              </div>`}
      </div>
      <div class="sr" id="description">${Cl}</div>
      <div class="status ${this.problem?"problem":""}" role="status">
        ${this.problem??il(n,r,this.changed)}
      </div>
      <div class="note">K = so viel Grad fehlen dem maßgeblichen Raum bis zum Ziel.</div>`}rows(n,r,s,i,o){let a=this.source,l=Ae(a,n),p=i??Jt,c=bs(p),d=xs(n,r,s,l,rl(i)).map(f=>{let h=r==="kelvin"||f.kelvin===p,g=r==="kelvin"?"Vorlauf":`${h&&i!==null?"jetzt ":""}${Re(f.kelvin)} K`;return{...f,kind:h?"current":"other",label:g,drawn:h||c.includes(f.kelvin)}});if(o){let f=Ae(a,a.params),[h]=xs(a.params,r,s,f,[f.demand??Jt]);h&&d.push({...h,kind:"old",label:"bisher",drawn:!0})}return d}};var ys=[{id:"starts",label:"Brennerstarts"},{id:"minutes",label:"Laufzeit"},{id:"gas",label:"Gas",gas:!0},{id:"per_degree",label:"Gas je Grad",gas:!0}],qp=[7,14,30],ul=22.5,ol=5,al=["Gas je Grad","Das Gas eines Tages, geteilt durch die Zahl der Grad, um die es draußen im Mittel kälter als 20 °C war. So lassen sich milde und kalte Tage vergleichen. Gezählt werden nur vollständige Tage, an denen es im Mittel kälter als 15 °C war. Angegeben in m³, dahinter in kWh."],We=(e,t=1)=>e===null?"–":e.toLocaleString("de-DE",{maximumFractionDigits:t}),Et=(e,t,n=1)=>e===null?"–":`${We(e,n)} ${t}`;function $s(e,t,n){if(e===null)return"–";let r=t===null?"":` (${We(e*t,n-1)} kWh)`;return`${We(e,n)} m³${r}`}function Ip(e,t,n){return Array.from({length:n},(r,s)=>{let i=H(K(t,s-n+1));return{date:i,day:e.find(o=>o.day===i)??null}})}function ws(e){let t=j(e);return`${O[P(t)]??""} ${T(t.getDate())}.${T(t.getMonth()+1)}.`}function Zp(e){return e==="active"?"Heizplan":e==="observe"?"ohne Heizplan":"gemischt"}function ll(e,t){return[["Gesteuert von",Zp(e.mode)],["Brennerstarts",We(e.starts)],["Mittlere Laufzeit",Et(e.minutes,"min")],["Anteil kleine Leistung",Et(e.low,"%",0)],["Gas",$s(e.gas,t,2)],["Gas je Grad",$s(e.per_degree,t,3)],["Außen im Mittel",Et(e.outdoor,"°C")],...e.hours<ul?[["Unvollständig",`${We(e.hours)} Std. gelesen`]]:[]]}function Xp(e,t){let{observe:n,active:r}=e,s=(i,o)=>({label:i,observe:n?o(n):"–",active:r?o(r):"–"});return[s("Tage",i=>We(i.days)),s("Starts je Tag",i=>We(i.starts)),s("Laufzeit",i=>Et(i.minutes,"min")),s("Kleine Leistung",i=>Et(i.low,"%",0)),s("Gas je Grad",i=>$s(i.per_degree,t,3)),s("Außen im Mittel",i=>Et(i.outdoor,"°C"))]}var Jp=({observe:e,active:t})=>(e?.days??0)<ol||(t?.days??0)<ol,Qp=M`
  :host {
    display: block;
  }
  .seg-ctl {
    margin: 0 0 6px;
  }
  .seg-ctl.wrap button {
    padding: 5px 10px;
  }
  .seg-ctl.wrap button[aria-disabled="true"] {
    opacity: 0.45;
    cursor: default;
  }
  .plot {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr);
    margin-top: 6px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .scale {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: flex-end;
    padding-right: 4px;
    line-height: 1;
  }
  .bars {
    display: flex;
    height: 120px;
    border-bottom: 1px solid var(--hp-divider);
    border-top: 1px solid var(--hp-divider);
  }
  .bars button {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: flex-end;
    justify-content: center;
    padding: 0 1px;
    border-radius: 0;
  }
  .bars button[aria-pressed="true"] {
    background: color-mix(in srgb, var(--hp-text-2) 16%, transparent);
  }
  .bars i,
  .key i {
    border-radius: 4px 4px 0 0;
  }
  .bars i {
    width: 100%;
    max-width: 24px;
  }
  .active {
    background-color: var(--hp-primary);
  }
  .observe {
    background-color: color-mix(in srgb, var(--hp-text-2) 70%, var(--hp-surface));
  }
  .mixed {
    background-color: color-mix(in srgb, var(--hp-primary) 40%, var(--hp-surface));
  }
  .partial {
    background-image: repeating-linear-gradient(
      45deg,
      transparent 0 3px,
      var(--hp-surface) 3px 5px
    );
  }
  .outdoor {
    height: 34px;
    margin-top: 6px;
    width: 100%;
    overflow: visible;
  }
  .outdoor path {
    fill: none;
    stroke: #e91e63;
    stroke-width: 1.5;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }
  .outscale {
    margin-top: 6px;
    height: 34px;
  }
  .dates {
    grid-column: 2;
    display: flex;
    justify-content: space-between;
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    margin: 6px 0;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .key i {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-right: 4px;
    border-radius: 2px;
  }
  .key i.line {
    height: 2px;
    vertical-align: middle;
    background: #e91e63;
  }
  .detail {
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 8px 12px;
    font-size: var(--hp-fs-m);
  }
  .detail .grid {
    margin-top: 4px;
  }
  h4 {
    margin: 14px 0 4px;
    font-size: var(--hp-fs-m);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--hp-fs-s);
  }
  th,
  td {
    padding: 4px 2px;
    border-bottom: 1px solid var(--hp-divider);
    text-align: right;
    vertical-align: top;
  }
  th:first-child {
    text-align: left;
    font-weight: 400;
    color: var(--hp-text-2);
  }
  thead th {
    font-weight: 600;
    color: var(--hp-text);
  }
  td {
    font-weight: 600;
  }
`,Ss={range:14,measure:"starts",selected:null},pr=class extends N{constructor(){super(...arguments);this.energy=null;this.calibrated=!1;this.today="";this.view={...Ss}}static{this.styles=[W,Oe,Qp]}static get properties(){return{data:{attribute:!1},energy:{attribute:!1},calibrated:{attribute:!1},today:{attribute:!1},view:{attribute:!1}}}show(n){Object.assign(this.view,n),this.requestUpdate()}render(){let n=this.data;return n?n.days.length?u`${this.renderChart(n.days)}${this.renderCompare(n.compare)}`:u`<div class="sub">
        Noch keine Daten. Die Statistik beginnt, sobald Heizplan die Therme liest.
      </div>`:m}renderChart(n){let r=!this.calibrated&&n.every(h=>h.gas===null),s=r&&ys.find(h=>h.id===this.view.measure)?.gas?"starts":this.view.measure,i=ys.find(h=>h.id===s)?.label??"",o=Ip(n,j(this.today),this.view.range),a=o.map(({day:h})=>h?.[s]??null),l=Math.max(0,...a.map(h=>h??0))||1,p=[...o].reverse().find(h=>h.day)?.date,c=o.find(h=>h.date===this.view.selected)?.date??p??this.today,d=o.find(h=>h.date===c)?.day??null,f=s==="per_degree"?3:1;return u`<div class="seg-ctl wrap" role="group" aria-label="Messwert">
        ${ys.map(h=>{let g=r&&h.gas===!0;return u`<button
            type="button"
            class=${s===h.id?"on":""}
            aria-pressed=${s===h.id?"true":"false"}
            aria-disabled=${g?"true":"false"}
            aria-describedby=${g?"nogas":m}
            @click=${()=>{g||this.show({measure:h.id})}}
          >
            ${h.label}
          </button>`})}
      </div>
      ${r?u`<div class="sub" id="nogas">
              Gas: erst nach zwei Zählerständen (unter „Gasverbrauch“).
            </div>`:m}
      <div class="seg-ctl" role="group" aria-label="Zeitraum der Tage">
        ${qp.map(h=>u`<button
              type="button"
              class=${this.view.range===h?"on":""}
              aria-pressed=${this.view.range===h?"true":"false"}
              @click=${()=>{this.show({range:h})}}
            >
              ${h} Tage
            </button>`)}
      </div>
      ${s==="per_degree"?u`<div class="sub">
              m³ je Grad unter 20 °C ${ve("per_degree",al)}
            </div>`:m}
      <div class="plot">
        <div class="scale" aria-hidden="true"><span>${We(l,f)}</span><span>0</span></div>
        <div
          class="bars"
          role="group"
          aria-label="${i} je Tag, Pfeiltasten wechseln den Tag"
          @keydown=${h=>{this.step(h,o.map(g=>g.date),c)}}
        >
          ${o.map(({date:h,day:g},b)=>{let w=a[b]??null,S=()=>{this.show({selected:h})},v=g?`${g.mode??"mixed"} ${g.hours<ul?"partial":""}`:"",$=g?ll(g,this.energy).map(([A,R])=>`${A} ${R}`).join(", "):"keine Daten";return u`<button
              type="button"
              data-day=${h}
              tabindex=${h===c?0:-1}
              aria-pressed=${h===c?"true":"false"}
              aria-label="${ws(h)}: ${$}"
              @click=${S}
              @focus=${S}
              @pointerenter=${S}
            >
              ${w===null?m:u`<i class=${v} style="height:${(w/l*100).toFixed(1)}%"></i>`}
            </button>`})}
        </div>
        ${this.renderOutdoor(o.map(({day:h})=>h?.outdoor??null))}
        <div class="dates" aria-hidden="true">
          <span>${ws(o[0]?.date??this.today)}</span><span>heute</span>
        </div>
      </div>
      <div class="key">
        <span><i class="active"></i>Heizplan</span>
        <span><i class="observe"></i>ohne Heizplan</span>
        <span><i class="mixed"></i>gemischt</span>
        <span><i class="observe partial"></i>unvollständig</span>
        <span><i class="line"></i>Außen im Mittel</span>
      </div>
      <div class="detail">
        <strong>${ws(c)}${c===this.today?" (heute)":""}</strong>
        ${d?u`<dl class="grid">
                ${ll(d,this.energy).map(([h,g])=>u`<div>
                      <dt>${h}</dt>
                      <dd>${g}</dd>
                    </div>`)}
              </dl>`:u`<div class="sub">Keine Daten</div>`}
      </div>`}renderOutdoor(n){let r=n.filter(l=>l!==null);if(!r.length)return m;let s=Math.floor(Math.min(...r)),i=Math.max(s+4,Math.ceil(Math.max(...r))),o=[],a=null;return n.forEach((l,p)=>{if(l===null){a=null;return}a||o.push(a=[]),a.push({x:p*10+5,y:34-(l-s)/(i-s)*34})}),u`<div class="scale outscale" aria-hidden="true">
        <span>${i}°</span><span>${s}°</span>
      </div>
      <svg
        class="outdoor"
        viewBox="0 0 ${n.length*10} 34"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        ${o.map(l=>{let[p]=l,c=l.length===1&&p?[p,p]:l;return C`<path d=${rr(c)} />`})}
      </svg>`}step(n,r,s){let i=r.indexOf(s),o={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:r.length-1}[n.key];if(o===void 0)return;n.preventDefault();let a=r[Math.max(0,Math.min(r.length-1,o))];a!==void 0&&this.renderRoot.querySelector(`[data-day="${a}"]`)?.focus()}renderCompare(n){return!n.observe&&!n.active?m:u`<h4>Vergleich ${ve("compare_per_degree",al)}</h4>
      <table>
        <thead>
          <tr>
            <td></td>
            <th scope="col">Ohne Heizplan</th>
            <th scope="col">Heizplan</th>
          </tr>
        </thead>
        <tbody>
          ${Xp(n,this.energy).map(r=>u`<tr>
                <th scope="row">${r.label}</th>
                <td>${r.observe}</td>
                <td>${r.active}</td>
              </tr>`)}
        </tbody>
      </table>
      <div class="sub">
        ${Jp(n)?"Noch wenig Daten. ":""}Mittel der vollständigen Tage der letzten 60
        Tage.
      </div>`}};var pl=M`
  .steps {
    display: grid;
    grid-template-columns: minmax(0, min(40%, 260px)) minmax(0, 1fr);
    gap: 10px 12px;
    align-items: center;
  }
  .sname {
    font-size: var(--hp-fs-m);
  }
  .sname small {
    display: block;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .sbar svg {
    display: block;
    width: 100%;
    height: 14px;
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-xs);
  }
  .sbar span {
    display: block;
    font-size: var(--hp-fs-s);
  }
  .result {
    font-weight: 700;
  }
  .sbar .result {
    font-size: var(--hp-fs-m);
  }
  .fill {
    fill: color-mix(in srgb, var(--hp-heat) 45%, var(--hp-surface));
  }
  .fill.bonus,
  .fill.result,
  .smark {
    fill: var(--hp-heat);
  }
  .sband {
    fill: color-mix(in srgb, var(--hp-primary) 14%, transparent);
    stroke: var(--hp-text-2);
    stroke-dasharray: 4 3;
  }
  .sadjust {
    fill: color-mix(in srgb, var(--hp-soll) 20%, transparent);
    stroke: var(--hp-soll);
    stroke-width: 2;
  }
  .sbar rect {
    vector-effect: non-scaling-stroke;
  }
  .saxis {
    grid-column: 2;
    position: relative;
    height: 1.2em;
    margin-top: -8px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .saxis span {
    position: absolute;
    transform: translateX(-50%);
  }
  .saxis span:first-child {
    transform: none;
  }
  .saxis span:last-child {
    transform: translateX(-100%);
  }
`;function cl({rows:e,lo:t,hi:n},r){let s=a=>(Math.min(n,Math.max(t,a))-t)/(n-t)*100,i=(a,l,p)=>C`<rect class=${a} x=${s(l)} y="1" width=${Math.max(0,s(p)-s(l))} height="12" />`,o=[];for(let a=t;a<=n;a+=n-t>60?20:10)o.push(a);return u`<div class="steps">
    ${e.map(a=>{let l=a.id==="result"?"result":"";return u`<div class="sname ${l}" data-step=${a.id}>
          ${a.name} ${r(a.id)}<small>${a.formula}</small>
        </div>
        <div class="sbar" data-step=${a.id}>
          <svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true">
            ${a.mark===void 0?i(a.id==="adjust"?"sadjust":`fill ${a.id}`,Math.min(a.from,a.to),Math.max(a.from,a.to)):C`${i("sband",a.from,a.to)}
                    <rect class="smark" x=${s(a.mark)-.75} y="0" width="1.5" height="14" />`}
          </svg>
          <span class=${l}>${a.value}</span>
        </div>`})}
    <div class="saxis" aria-hidden="true">
      ${o.map(a=>u`<span style="left: ${s(a)}%">${a}°</span>`)}
    </div>
  </div>`}var dl=M`
  .tstat {
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 10px 12px;
    margin-bottom: 4px;
    font-size: var(--hp-fs-m);
    overflow-wrap: anywhere;
  }
  .tstat .what {
    font-size: var(--hp-fs-xl);
    font-weight: 700;
    line-height: 1.25;
  }
  .tstat .cap,
  .tstat .until,
  .tstat .aside {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .tstat .why {
    margin: 2px 0;
  }
  .tstat .value {
    padding: 4px 0;
    margin: -2px 0;
  }
  .tstat .aside {
    margin-top: 6px;
  }
  /* what Heizplan would do only: set apart and quiet */
  .tstat .would {
    margin-top: 10px;
    padding: 8px 0 0;
    border-top: 1px solid var(--hp-divider);
    color: var(--hp-text-2);
  }
  .tstat .would .what {
    font-size: var(--hp-fs-l);
    font-weight: 600;
  }
`;function ec(e){if(!e||Number.isNaN(Date.parse(e)))return null;let t=z(e);return`bis spätestens ${T(t.getHours())}:${T(t.getMinutes())}`}function tc({connected:e,values:t}){return e?`${t.flame===null?"Brenner unbekannt":`Brenner ${t.flame?"an":"aus"}`} · Vorlauf ${B(t.flow,"°C")}`:"Keine Werte von der Therme"}function ml(e,t,n){let{control:r,proposal:s,foreign:i,mode:o}=e,a=r?r.dry_run??o!=="active":o!=="active",l=(s?.rooms??[]).map(t),p=s?.reason==="rise",c=r?wa(r,a,l,s?.kelvin,(r.offline??[]).map(t),p):null,d=r&&!a?$a(r):null,f=ec(r?.until),g=!r||s?.flow!==r.flow||p?u`<div class="aside">
        ${nt(Ca(s),n("sensor","flow_proposal"))}
        ${ve("proposal",It.proposal)}
      </div>`:m,b=u`<div class="aside">
    ${nt(Pa(i),n("sensor","controller_flow"))}
    ${ve("foreign",It.foreign)}
  </div>`,w=c?u`<div class="what">
          ${nt(c.what,n("sensor","heat_source_control"))}
        </div>
        <div class="why">${c.why}</div>
        ${f?u`<div class="until">${f}</div>`:m}
        ${d?u`<div class="aside">${d}</div>`:m}`:l.length?u`<div class="why">${Xn(l,s?.kelvin,p)}</div>`:m;return a?u`<div class="tstat" role="group" aria-label="Status">
    <div class="actual">
      <div class="cap">
        Nur Beobachten –
        ${i?"der Raumregler steuert die Therme":"Heizplan sendet nichts an die Therme"}
      </div>
      <div class="what">${nt(tc(e),n("sensor","boiler_flow"))}</div>
      ${b}
    </div>
    <div class="would">${w}${g}</div>
  </div>`:u`<div class="tstat" role="group" aria-label="Status">
      ${w}${g}${i?b:m}
    </div>`}function nc(e,t,n,r){let s={};for(let i of new Set([...Object.keys(e),...Object.keys(t)])){let o=t[i],a=e[i]??[],l=a;if(o?.length){let c=a.filter(f=>(f.lu??0)*1e3<n),d=c.length&&o[0]?.s===c[c.length-1]?.s;l=[...c,...d?o.slice(1):o]}let p=0;for(;(l[p+1]?.lu??1/0)*1e3<=r;)p+=1;s[i]=l.slice(p)}return s}var Ht=class{constructor(t){this.host=t;this.request=null}ensure(t,n,r,s,i=3e5){let o=`${r} ${n.join()}`,a=this.request;a?.scope===o&&Date.now()-a.at<i&&(a.failed||a.trigger===s)||this.load(t,n,r,{scope:o,trigger:s,at:Date.now(),failed:!1})}async load(t,n,r,s){this.request=s;let{scope:i,at:o}=s,a=o-r,l=this.data?.scope===i&&this.data.rows?this.data:void 0,p=l?Math.max(a,l.end-6e4):a,c;try{let d=await t.callWS({type:"history/history_during_period",start_time:new Date(p).toISOString(),end_time:new Date(o).toISOString(),entity_ids:n,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),f=l?.rows?nc(l.rows,d,p,a):d;c={windowMs:r,scope:i,end:o,rows:f}}catch(d){s.failed=!0,console.warn("Heizplan: history not available",d),c=l??{windowMs:r,scope:i,end:o,rows:null}}this.request===s&&(this.data=c,this.host.requestUpdate())}};var rc={flow:!1,values:!0,chart:!0,gas:!0,days:!1,stats:!1,device:!1},hl="heizplan-heat-sections";function fl(){let e={...rc};try{let t=JSON.parse(localStorage.getItem(hl)??"null");if(typeof t=="object"&&t!==null)for(let n of Object.keys(e)){let r=t[n];typeof r=="boolean"&&(e[n]=r)}}catch{}return e}function gl(e){try{localStorage.setItem(hl,JSON.stringify(e))}catch{}}var bl=M`
  .section {
    border-top: 1px solid var(--hp-divider);
    margin-top: 8px;
  }
  .shd {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .shd h3 {
    flex: 1;
    min-width: 0;
    margin: 0;
  }
  .shd h3 button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 0;
    text-align: left;
    font-weight: inherit;
  }
  .shd .chev {
    --hp-ic: 22px;
    --mdc-icon-size: 22px;
    color: var(--hp-text-2);
    transition: transform 0.2s;
  }
  @media (prefers-reduced-motion: reduce) {
    .shd .chev {
      transition: none;
    }
  }
  .shd [aria-expanded="true"] .chev {
    transform: rotate(180deg);
  }
  .secbody {
    padding-bottom: 4px;
  }
`;function vl(e){return u`<section class="section" data-section=${e.id}>
    <div class="shd">
      <h3>
        <button
          type="button"
          aria-expanded=${e.open?"true":"false"}
          aria-controls="sec-${e.id}"
          @click=${()=>{e.toggle(e.id)}}
        >
          <span>${e.title}</span>${x("chevron-down","chev")}
        </button>
      </h3>
      ${e.extra??m}
    </div>
    <div class="secbody" id="sec-${e.id}" ?hidden=${!e.open}>${e.open?e.body():m}</div>
  </section>`}var _s=36e5,sc=M`
  ha-card {
    padding: 12px 16px 16px;
  }
  .top {
    flex-wrap: wrap;
    padding: 0 0 8px;
  }
  .alert {
    margin: 0 0 10px;
  }
  .value {
    /* a larger target that does not move the value */
    padding: 6px 0;
    margin: -6px 0;
    min-width: var(--hp-touch);
    text-align: left;
    font-weight: inherit;
  }
  .value:focus-visible {
    outline: 2px solid var(--hp-primary);
  }
  /* the badge and the mode do not always fit side by side on a small phone */
  .topctl {
    flex-wrap: wrap;
    justify-content: flex-end;
    row-gap: 4px;
  }
  .vhead {
    display: flex;
    justify-content: flex-end;
  }
  .vhead .seg-ctl {
    margin: 0 0 4px;
  }
  .vhead .seg-ctl button {
    white-space: nowrap;
    /* six ranges fit a phone, whatever its font */
    padding: 5px 4px;
    min-width: var(--hp-touch);
  }
  ul {
    margin: 0;
    padding-left: 20px;
  }
  .advice .btn {
    display: block;
    margin: 4px 0;
  }
`,cr=class extends N{constructor(){super(...arguments);this.heading="Therme";this.width=360;this.connectionError=null;this.error=null;this.range=4;this.hiddenLines=Oa();this.history=new Ht(this);this.open=fl();this.signature=[];this.form=null;this.api=new ct(()=>this.hass);this.store=new ye(this,{heatSource:!0,clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.entityOf=(n,r)=>this.hass&&Mi(this.hass.entities).get(`${n}.${r}`);this.toggle=n=>{this.open={...this.open,[n]:!this.open[n]},gl(this.open)};this.daysView={...Ss}}static{this.styles=[W,Oe,sc,dl,bl,pl]}static get properties(){return{hass:{attribute:!1},heading:{state:!0},data:{state:!0},width:{state:!0},connectionError:{state:!0},error:{state:!0},form:{state:!0},range:{state:!0},open:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.heading=n.title??"Therme"}static getStubConfig(){return{}}getCardSize(){return 10}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}shouldUpdate(n){return this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.data?!0:this.currentSignature().some((r,s)=>r!==this.signature[s])}currentSignature(){let n=this.curveEntities();return[this.hass?.entities,...Object.keys(tr).map(r=>{let s=n[r];return s?this.hass?.states[s]:void 0})]}updated(){this.signature=this.currentSignature();let n=this.hass,r=this.data&&ue(this.data)?this.data.heat_source:void 0;if(!n||!r||r.mode==="off"||!this.open.chart)return;let s=this.curveEntities(),i=Object.values(s);i.length&&this.history.ensure(n,i,this.range*_s,s.flame?n.states[s.flame]?.state:void 0,6e4)}curveEntities(){let n={};for(let[r,[s,i]]of Object.entries(tr)){let o=this.entityOf(s,i);o&&(n[r]=o)}return n}render(){let n=this.data,r=!n||ue(n),s=r?n?.heat_source:void 0;return u`<ha-card>
      <div class="top">
        <div class="h1">${this.heading}</div>
        ${s?this.renderControls(s):m}
      </div>
      ${this.error?u`<div class="alert" role="alert">${this.error}</div>`:m}
      ${yt(this.connectionError)}
      ${s&&this.isAdmin?this.renderForm(s):m}
      ${r&&this.data?Le(this.data):m}
      ${this.renderBody(r,s)}
    </ha-card>`}get isAdmin(){return this.hass?.user?.is_admin??!1}renderForm(n){let r=this.form;return r?u`<heizplan-flow-form
      .source=${n}
      .form=${r}
      .onSave=${()=>{this.saveParams(n.params)}}
      .onCancel=${()=>{this.form=null}}
    ></heizplan-flow-form>`:m}async saveParams(n){let r=this.form;if(!r)return;let s=Ha(r.initial,n,r.draft);if("error"in s){this.form={...r,error:s.error};return}if(!Object.keys(s.values).length){this.form=null;return}let i={...r,error:null,saving:!0};this.form=i;try{await this.api.setHeatSourceParams(s.values),this.form===i&&(this.form=null)}catch(o){this.form===i&&(this.form={...i,saving:!1,error:`Fehlgeschlagen: ${Y(o)}`})}}renderBody(n,r){if(!this.data)return u`<div class="sub">Lädt …</div>`;if(!n)return Le(this.data);if(!r)return u`<div class="sub">
        Keine Therme eingerichtet – unter Einstellungen → Geräte &amp; Dienste → Heizplan → „Therme
        hinzufügen“.
      </div>`;if(r.mode==="off")return u`<div class="sub">Heizplan liest und steuert die Therme nicht.</div>`;let s=this.hass,i=c=>s?ie(s,c):c,o=Qn(r).filter(c=>!c.inStatus),a=(c,d,f,h)=>vl({id:c,title:d,body:f,open:this.open[c],toggle:this.toggle,...h?{extra:h}:{}}),{gas:l,days:p}=r;return u`${o.map(c=>Cn(c.level,c.text))}
    ${ml(r,i,this.entityOf)}${this.renderRecommendations(r)}
    ${r.proposal?a("flow","So entsteht der Vorlauf",()=>this.renderFlowSteps(r)):m}
    ${a("values","Aktuelle Werte",()=>ic(r,this.entityOf))}
    ${a("chart","Verlauf",()=>this.renderChart())}
    ${l&&(l.available||l.readings.length)?a("gas","Gasverbrauch",()=>u`<heizplan-gas
                .gas=${l}
                .api=${this.api}
                .admin=${this.isAdmin}
                .burning=${r.values.flame===!0}
              ></heizplan-gas>`,ks("gas")):m}
    ${p?a("days","Tage",()=>u`<heizplan-days
                .data=${p}
                .energy=${l?.energy??null}
                .calibrated=${typeof l?.meter=="number"}
                .today=${H(pe())}
                .view=${this.daysView}
              ></heizplan-days>`):m}
    ${a("stats","Statistik",()=>oc(r,this.entityOf))}
    ${a("device","Einstellungen der Therme",()=>ac(r,this.entityOf,this.renderBoilerParams(r)))}`}renderRecommendations(n){let r=Fa(n.days?.slope_advice,n.params.curve_slope);return!n.recommendations.length&&!r?m:u`<h3>Empfehlungen</h3>
      <ul>
        ${r?u`<li class="advice">
                <strong>${r.title}</strong><br />${r.reason}
                ${this.isAdmin?u`<button
                        type="button"
                        class="btn"
                        @click=${()=>{this.showAdvice(n)}}
                      >
                        Ansehen
                      </button>`:m}
              </li>`:m}
        ${n.recommendations.map(s=>u`<li>${Ma(s,n)}</li>`)}
      </ul>`}async showAdvice({params:n,days:r}){let s=r?.slope_advice?.slope;if(s===void 0||this.form?.saving)return;let i=this.form??{initial:n,draft:qt(n),error:null,saving:!1};this.form={...i,draft:{...i.draft,curve_slope:String(s)}},await this.updateComplete;let o=this.renderRoot.querySelector("heizplan-flow-form");await o?.updateComplete;let a=o?.renderRoot.querySelector('input[name="curve_slope"]');a?.focus({preventScroll:!0}),a?.scrollIntoView({block:"center"})}renderBoilerParams({boiler_params:n}){return!this.isAdmin||!n?m:u`<heizplan-boiler-params
      .params=${n}
      .api=${this.api}
    ></heizplan-boiler-params>`}renderControls(n){let r=this.entityOf("select","heat_source_mode");return u`<div class="topctl">
      ${n.mode==="off"?m:u`<span class="badge ${n.connected?"muted":"offline"}"
              >${n.connected?"Verbunden":"Keine Verbindung"}</span
            >`}
      ${this.isAdmin?u`<button
              class="icon gear ${this.form?"on":""}"
              title="Vorlauf-Parameter ändern"
              aria-label="Vorlauf-Parameter ändern"
              aria-expanded=${this.form?"true":"false"}
              @click=${()=>{this.form=this.form?null:{initial:n.params,draft:qt(n.params),error:null,saving:!1}}}
            >
              ${x("cog")}
            </button>`:m}
      <div class="seg-ctl" role="group" aria-label="Thermensteuerung">
        ${pn.mode.filter(s=>s!=="active"||this.isAdmin||n.mode==="active").map(s=>u`<button
                class=${n.mode===s?"on":""}
                aria-pressed=${n.mode===s?"true":"false"}
                ?disabled=${!r}
                @click=${()=>{r&&n.mode!==s&&this.setMode(r,s)}}
              >
                ${Jn[s]}
              </button>`)}
      </div>
    </div>`}async setMode(n,r){if(this.error=null,!(r==="active"&&!await oe(this,ya,"Aktiv schalten")))try{await this.api.setHeatSourceMode(n,r)}catch(s){this.error=`Fehlgeschlagen: ${Y(s)}`}}renderFlowSteps(n){let{proposal:r}=n;if(!r)return m;let s=r.rooms[0],i=el(n,s&&this.hass?ie(this.hass,s):void 0);return i?u`${cl(i,ks)}`:u`<div class="sub">${tl(n)}</div>`}renderChart(){let n=this.curveEntities(),r=u`<div class="vhead">
      <div class="seg-ctl" role="group" aria-label="Zeitraum des Verlaufs">
        ${xa.map(l=>u`<button
            type="button"
            class=${this.range===l?"on":""}
            aria-pressed=${this.range===l?"true":"false"}
            @click=${()=>{this.range=l}}
          >
            ${l} h
          </button>`)}
      </div>
    </div>`,s=this.history.data,i=Object.keys(n).some(l=>l!=="mode")?s?.windowMs!==this.range*_s?"Lädt …":s.rows?null:"Verlauf nicht verfügbar":"Kein Verlauf verfügbar";if(i!==null||!s?.rows)return u`${r}
        <div class="sub">${i}</div>`;let o=Date.now(),a=La(n,s.rows,this.hass?.states??{},o-this.range*_s,o);return u`${r}<heizplan-heat-chart
        .data=${a}
        .curve=${n}
        .off=${this.hiddenLines}
        .range=${this.range}
        .width=${Math.max(260,this.width-34)}
      ></heizplan-heat-chart>`}},ks=e=>ve(e,It[e]),Es=e=>u`<dl class="grid">
    ${e.map(([t,n,r,s])=>u`<div>
          <dt>${t} ${r?ks(r):m}</dt>
          <dd>${nt(n,s,t)}</dd>
        </div>`)}
  </dl>`,Te=(e,t="")=>e==null?"–":`${e.toLocaleString("de-DE",{maximumFractionDigits:1})} ${t}`.trim();function ic({values:e,knob:t},n){let r=e.flow!==null&&e.return!==null?e.flow-e.return:null,s=a=>n("sensor",a),i=a=>n("binary_sensor",a),o=a=>a===null?"–":a?"an":"aus";return u`${Es([["Vorlauf",B(e.flow,"°C"),void 0,s("boiler_flow")],["Rücklauf",B(e.return,"°C"),void 0,s("boiler_return")],["Spreizung",B(r,"K"),"spread",s("boiler_spread")],["Brenner",o(e.flame),void 0,i("burner")],["Heizungspumpe",o(e.pump),void 0,i("heat_source_pump")],["Modulation",Te(e.modulation,"%"),"modulation",s("boiler_modulation")],["Wasserdruck",B(e.pressure,"bar"),void 0,s("boiler_pressure")],["Status",e.state_number===null?"–":`S.${e.state_number}`,void 0,s("boiler_state")],["Vorlauf-Soll der Therme",B(e.flow_desired,"°C"),void 0,s("boiler_flow_desired")],...t===null?[]:[["Drehknopf",B(t,"°C"),"knob"]]])}`}function oc({stats:e},t){let n=s=>t("sensor",s),r=ja(e.missed);return u`${Es([["Brennerstarts (24 h)",Te(e.starts),"starts",n("burner_starts")],["Mittlere Laufzeit (24 h)",B(e.average_minutes,"min"),void 0,n("burner_run_time")],["Kurze Läufe (24 h, < 5 min)",Te(e.short)],["Beobachtungsdauer",B(e.hours_observed,"Std.")]])}
  ${r?u`<div class="sub">${r}</div>`:m}
  ${e.hours_observed<24?u`<div class="sub">Noch keine 24 Stunden beobachtet.</div>`:m}`}function ac({device:e,boiler_params:t},n,r){let s=i=>n("sensor",i);return u`<div class="sub">
      ${t?"Heizplan ändert diese Einstellungen nie von selbst.":"Nur gelesen – Heizplan ändert keine Einstellungen der Therme."}
    </div>
    ${Es([["Teillast d.00",Te(e.partload_kw,"kW"),"partload",s("boiler_partload")],["Sperrzeit d.02",Te(e.block_time,"min"),"block_time",s("boiler_block_time")],["Max. Vorlauf d.71",Te(e.flowset_max,"°C"),"flowset_max",s("boiler_flow_max")],["Pumpe",e.pump_mode===void 0?"–":Zt(e.pump_mode),"pump_mode"],["Pumpennachlauf",Te(e.postrun,"min"),"postrun"],["Brennerstunden",Te(e.burner_hours,"h"),void 0,s("boiler_burner_hours")],["Brennerstarts gesamt",Te(e.starts_total),void 0,s("boiler_starts_total")]])}
    ${r}`}var Hs=14,dr=[7,13],lc=9999999,xl=5;function uc(e){let t=e.trim();if(!t)return{error:"Gib den Zählerstand ein."};if(/^[1-9]\d{0,2}\.\d{3}$/.test(t)||/^0\d+\.\d{3}$/.test(t))return{error:`„${t}“ ist nicht eindeutig. Trenne die Nachkommastellen mit einem Komma und lass den Tausenderpunkt weg.`};let n=/^\d+([.,]\d+)?$/.test(t)?t.replace(",","."):/^[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(t)?t.replaceAll(".","").replace(",","."):/^[1-9]\d{0,2}(,\d{3})+\.\d+$/.test(t)?t.replaceAll(",",""):null;if(n===null)return{error:"Gib eine Zahl ein, z. B. 1234,567."};let r=Number(n);return r>lc?{error:"Dieser Zählerstand ist zu groß."}:{value:r}}function pc(e){let t=e.trim().replace(",","."),n=/^\d+(\.\d+)?$/.test(t)?Number(t):NaN;return n>=dr[0]&&n<=dr[1]?{value:n}:{error:`Gib einen Wert zwischen ${dr[0]} und ${dr[1]} ein.`}}function cc(e,t){if(!e)return"Gib Datum und Uhrzeit vollständig ein.";let n=Nt(e);return n>t?"Der Zeitpunkt liegt in der Zukunft.":n<K(t,-Hs)?`Möglich sind nur die letzten ${Hs} Tage.`:null}var Ce=(e,t,n=t)=>e.toLocaleString("de-DE",{minimumFractionDigits:t,maximumFractionDigits:n});function yl(e){let t=z(e);return`${T(t.getDate())}.${T(t.getMonth()+1)}.${t.getFullYear()}, ${T(t.getHours())}:${T(t.getMinutes())}`}function dc(e){let t=e.week_days;return[["Heute",e.today],["Gestern",e.yesterday],[t===7?"Letzte 7 Tage":`${t} erfasste Tage`,t>1?e.week:null]].flatMap(([r,s])=>s===null?[]:[[r,`${Ce(s,1)} m³`,`${Ce(s*e.energy,0)} kWh`]])}function mc(e){return e.available?e.meter!==null?null:e.readings.length?"Noch eine Ablesung nötig, wenn mindestens 1 m³ mehr verbraucht ist.":"Trage einen Stand deines Gaszählers ein, in ein paar Tagen einen zweiten. Daraus berechnet Heizplan den Verbrauch.":"Die Energiezähler der Therme werden gerade nicht gelesen."}function hc(e){let t=e.readings.at(-1)?.value??0,n=((e.meter??0)-t)*(e.accuracy??0)/100;return Ce(e.meter??0,n<.05?2:n<.5?1:0)}function fc(e,t){let n=e.readings.at(-1);if(e.expected===null||!n||t<n.value)return null;let r=Math.abs(t-e.expected),[s,i]=[t-n.value,e.expected-n.value];return(e.meter===null?r>2&&(s>3*i||i>3*s):r>1&&r>.2*i)?`Erwartet waren etwa ${Ce(e.expected,e.meter===null?0:1)} m³. Trotzdem ${Ce(t,0,3)} m³ eintragen?`:null}var gc=M`
  :host {
    display: block;
  }
  .grid {
    grid-template-columns: repeat(3, minmax(0, 180px));
  }
  .kwh {
    display: block;
    font-weight: 400;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .est {
    margin: 6px 0 0;
  }
  .open {
    margin-top: 8px;
  }
  label {
    display: block;
    margin: 8px 0 4px;
    font-size: var(--hp-fs-m);
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 0 20px;
    margin: 8px 0 0;
    padding: 0;
    border: none;
  }
  legend {
    padding: 0;
    font-size: var(--hp-fs-m);
  }
  fieldset label {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: var(--hp-touch);
    margin: 0;
  }
  dialog.hpdialog p.burning {
    color: var(--hp-text);
    font-weight: 600;
  }
  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
  }
  .part {
    border-top: 1px solid var(--hp-divider);
    margin-top: 16px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: var(--hp-fs-m);
  }
  li span {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 12px;
    flex: 1;
  }
  .row {
    display: flex;
    gap: 8px;
  }
  .row input {
    flex: 1;
    min-width: 0;
  }
`,mr=class extends N{constructor(){super(...arguments);this.admin=!1;this.burning=!1;this.form=null;this.energy=null;this.energyNote=null;this.listError=null;this.busy=!1;this.all=!1;this.open=()=>{let n=pe();this.form={value:"",earlier:!1,at:"",error:null,saving:!1,min:te(K(n,-Hs)),max:te(K(n,1))},this.energy=this.energyNote=this.listError=null,this.all=!1}}static{this.styles=[W,Oe,Kn,gc]}static get properties(){return{gas:{attribute:!1},admin:{attribute:!1},burning:{attribute:!1},form:{state:!0},energy:{state:!0},energyNote:{state:!0},listError:{state:!0},busy:{state:!0},all:{state:!0}}}updated(){let n=this.dialog;n&&!n.open&&n.showModal()}disconnectedCallback(){super.disconnectedCallback();for(let n of[...this.renderRoot.querySelectorAll("dialog")].reverse())n.close("false")}get dialog(){return this.renderRoot.querySelector("dialog.formdialog")}render(){let n=this.gas;if(!n)return m;let r=dc(n),s=mc(n);return u`${s?u`<div class="sub note">${s}</div>`:m}
    ${r.length?u`<dl class="grid">
              ${r.map(([i,o,a])=>u`<div>
                    <dt>${i}</dt>
                    <dd>${o}<span class="kwh">${a}</span></dd>
                  </div>`)}
            </dl>
            <div class="sub est">
              Geschätzt${n.accuracy===null?m:`, Genauigkeit ± ${Ce(Math.max(1,n.accuracy),0)} %`}
            </div>
            ${n.available&&n.meter!==null?u`<div class="sub">
                    Gaszähler müsste jetzt etwa ${hc(n)} m³ zeigen
                  </div>`:m}`:m}
    ${this.admin?u`<button type="button" class="btn open" aria-haspopup="dialog" @click=${this.open}>
            Zählerstand eintragen
          </button>`:m}
    ${this.admin&&this.form?this.renderDialog(n,this.form):m}`}close(){this.dialog?.close()}edit(n){this.form&&(this.form={...this.form,error:null,...n})}renderDialog(n,r){let s=(i,o)=>u`<label>
        <input
          type="radio"
          name="when"
          ?disabled=${r.saving}
          .checked=${L(r.earlier===i)}
          @change=${()=>{this.edit({earlier:i})}}
        />
        ${o}
      </label>`;return u`<dialog
      class="hpdialog formdialog"
      aria-labelledby="gas-title"
      @close=${i=>{i.target===i.currentTarget&&(this.form=null)}}
    >
      ${An("gas-title","Zählerstand eintragen",()=>{this.close()})}
      <form
        class="add"
        novalidate
        @submit=${i=>{i.preventDefault(),this.add()}}
      >
        <label for="value">Zählerstand (m³)</label>
        <input
          id="value"
          inputmode="decimal"
          autocomplete="off"
          autofocus
          aria-describedby="value-hint"
          ?disabled=${r.saving}
          .value=${L(r.value)}
          @input=${i=>{this.edit({value:i.target.value})}}
        />
        <fieldset>
          <legend>Zeitpunkt</legend>
          ${s(!1,"jetzt")}${s(!0,"früher")}
        </fieldset>
        ${r.earlier?u`<input
                type="datetime-local"
                aria-label="Datum und Uhrzeit der Ablesung"
                min=${r.min}
                max=${r.max}
                ?disabled=${r.saving}
                .value=${L(r.at)}
                @input=${i=>{this.edit({at:i.target.value})}}
              />`:m}
        <p class="hint" id="value-hint">
          Mit allen Nachkommastellen. Am genauesten, wenn der Brenner gerade aus ist.
        </p>
        ${this.burning&&!r.earlier?u`<p class="hint burning" role="status">
                Der Brenner läuft gerade: Warte am besten, bis er aus ist.
              </p>`:m}
        ${r.error?u`<div class="alert" role="alert">${r.error}</div>`:m}
        <div class="actions">
          <button
            type="button"
            class="btn"
            @click=${()=>{this.close()}}
          >
            Abbrechen
          </button>
          <button type="submit" class="btn primary" ?disabled=${r.saving}>
            ${r.saving?"Wird eingetragen …":"Eintragen"}
          </button>
        </div>
      </form>
      ${n.readings.length||this.listError?this.renderReadings(n.readings):m}
      ${this.renderEnergy(n.energy)}
    </dialog>`}unlock(n){this.form=n,this.updateComplete.then(()=>{this.renderRoot.querySelector("#value")?.focus()})}async add(){let{form:n,gas:r,api:s}=this;if(!n||!r||!s||n.saving)return;let i=uc(n.value);if("error"in i){this.edit({error:i.error});return}let o=n.earlier?cc(n.at,pe()):null;if(o){this.edit({error:o});return}let a={...n,error:null,saving:!0};this.form=a;let l=n.earlier?null:fc(r,i.value);if(l&&!await oe(this,l,"Trotzdem eintragen")){this.form===a&&this.unlock(n);return}try{await s.addGasReading(i.value,n.earlier?n.at:void 0),this.form===a&&this.close()}catch(p){this.form===a&&this.unlock({...n,error:`Fehlgeschlagen: ${Y(p)}`})}}renderReadings(n){let r=[...n].reverse();return u`<div class="part">
      <h3 id="readings" tabindex="-1">Ablesungen</h3>
      <ul aria-labelledby="readings">
        ${(this.all?r:r.slice(0,xl)).map(s=>{let i=yl(s.at);return u`<li>
            <span><time datetime=${s.at}>${i}</time><b>${Ce(s.value,2,3)} m³</b></span>
            <button
              type="button"
              class="icon"
              aria-label="Ablesung vom ${i} löschen"
              title="Löschen"
              ?disabled=${this.busy}
              @click=${()=>{this.deleteReading(s)}}
            >
              ${x("delete-outline")}
            </button>
          </li>`})}
      </ul>
      ${!this.all&&r.length>xl?u`<button
              type="button"
              class="btn"
              @click=${()=>{this.all=!0}}
            >
              alle anzeigen (${r.length})
            </button>`:m}
      ${this.listError?u`<div class="alert" role="alert">${this.listError}</div>`:m}
    </div>`}async deleteReading({at:n,value:r}){let s=`Ablesung vom ${yl(n)} (${Ce(r,2,3)} m³) löschen?`;if(await oe(this,s,"Löschen")){this.busy=!0,this.listError=null;try{await this.api?.removeGasReading(n),this.renderRoot.querySelector("#readings")?.focus()}catch(i){this.listError=`Fehlgeschlagen: ${Y(i)}`}finally{this.busy=!1}}}renderEnergy(n){let r=this.energyNote;return u`<form
      class="part"
      novalidate
      @submit=${s=>{s.preventDefault(),this.saveEnergy()}}
    >
      <label for="energy">Energiegehalt (kWh/m³)</label>
      <div class="row">
        <input
          id="energy"
          inputmode="decimal"
          autocomplete="off"
          aria-describedby="energy-hint"
          .value=${L(this.energy??Ce(n,0,3))}
          @input=${s=>{this.energy=s.target.value,this.energyNote=null}}
        />
        <button type="submit" class="btn" ?disabled=${this.busy||this.energy===null}>
          Speichern
        </button>
      </div>
      <p class="hint" id="energy-hint">Brennwert × Zustandszahl, steht auf der Gasrechnung.</p>
      ${r?u`<div class=${r.error?"alert":"sub"} role=${r.error?"alert":"status"}>
              ${r.text}
            </div>`:m}
    </form>`}async saveEnergy(){if(this.energy===null||this.busy)return;let n=pc(this.energy);if("error"in n){this.energyNote={error:!0,text:n.error};return}this.busy=!0;try{await this.api?.setGasEnergy(n.value),this.energy=null,this.energyNote={error:!1,text:"Gespeichert."}}catch(r){this.energyNote={error:!0,text:`Fehlgeschlagen: ${Y(r)}`}}finally{this.busy=!1}}};var As={postrun:["Pumpennachlauf (d.01)","So lange läuft die Pumpe nach dem Brenner weiter. Länger verteilt mehr Restwärme im Haus und kostet etwas Strom."],block_time:["Sperrzeit (d.02)","So lange pausiert der Brenner nach einem Lauf höchstens. Je wärmer der Vorlauf, desto kürzer ist die Pause."],partload_kw:["Teillast (d.00)","Die höchste Heizleistung der Therme. Hier lässt sie sich nur verringern. Ist sie zu niedrig, wird das Haus bei großer Kälte langsamer warm."],pump_mode:["Betriebsart der Pumpe (d.18)","Nachlauf: Die Pumpe läuft mit dem Brenner und im Nachlauf. Dauerlauf: Sie läuft immer. Winterbetrieb: Sie läuft während der Heizperiode."]};function At({options:e,unit:t},n){return e.length?Zt(String(n)):`${Number(n).toLocaleString("de-DE",{maximumFractionDigits:1})} ${t}`}function bc(e,t){let{options:n,value:r,original:s,minimum:i,maximum:o}=e;if(n.length)return n.includes(t)&&t!==r?t:null;let a=t.trim();if(!/^\d+$/.test(a))return null;let l=Number(a);return(l>=i&&l<=o||s!==null&&l===Number(s))&&l!==Number(r)?l:null}function vc({value:e,original:t}){return t!==null&&String(t)!==String(e)?t:null}function xc(e,t){return`${As[e.key][0]} in der Therme von ${At(e,e.value)} auf ${At(e,t)} ändern?`}var yc=M`
  :host {
    display: block;
  }
  .open {
    margin-top: 8px;
  }
  .intro {
    margin: 4px 0 8px;
    font-size: var(--hp-fs-m);
  }
  .param {
    border-top: 1px solid var(--hp-divider);
    padding: 10px 0;
  }
  .param:last-of-type {
    padding-bottom: 0;
  }
  h3 {
    margin: 0 0 2px;
    font-size: var(--hp-fs-m);
  }
  .current {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0 12px;
    font-size: var(--hp-fs-m);
  }
  .edit {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
  }
  .edit input,
  .edit select {
    flex: 1 1 5em;
    width: 0;
    min-width: 0;
  }
  .edit .btn {
    margin-left: auto;
  }
  .range {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  input[aria-invalid="true"] {
    border-color: var(--hp-danger);
  }
  .reset {
    margin-top: 8px;
  }
  .result:focus {
    outline: none;
  }
  .result > div {
    margin: 8px 0 0;
  }
  .result .ok,
  .result .wait {
    font-size: var(--hp-fs-m);
    font-weight: 600;
  }
`,hr=class extends N{constructor(){super(...arguments);this.params=[];this.open=!1;this.drafts={};this.writing=null;this.results={}}static{this.styles=[W,Oe,Kn,yc]}static get properties(){return{params:{attribute:!1},open:{state:!0},drafts:{state:!0},writing:{state:!0},results:{state:!0}}}updated(){let n=this.dialog;n&&!n.open&&n.showModal()}disconnectedCallback(){super.disconnectedCallback();for(let n of[...this.renderRoot.querySelectorAll("dialog")].reverse())n.close("false")}get dialog(){return this.renderRoot.querySelector("dialog.formdialog")}render(){let n=this.params.filter(r=>Object.hasOwn(As,r.key));return!n.length&&!this.open?m:u`<button
        type="button"
        class="btn open"
        aria-haspopup="dialog"
        @click=${()=>{this.open=!0}}
      >
        Thermenwerte ändern
      </button>
      ${this.open?this.renderDialog(n):m}`}renderDialog(n){return u`<dialog
      class="hpdialog formdialog"
      aria-labelledby="params-title"
      @close=${r=>{r.target===r.currentTarget&&(this.open=!1,this.drafts={},this.results={})}}
    >
      ${An("params-title","Thermenwerte ändern",()=>{this.dialog?.close()})}
      <p class="hint intro">
        Diese Werte werden dauerhaft in der Therme gespeichert, auch ohne Heizplan. Heizplan ändert
        sie nie von selbst.
      </p>
      ${n.map(r=>this.renderParam(r))}
    </dialog>`}renderParam(n){let{key:r,options:s,unit:i}=n,[o,a]=As[r],l=this.drafts[r]??String(n.value),p=bc(n,l),c=vc(n),d=this.writing!==null,f=!s.length&&p===null&&l!==String(n.value),h=b=>{this.drafts={...this.drafts,[r]:b.target.value},this.results={...this.results,[r]:void 0}},g=this.results[r];return u`<div class="param" role="group" aria-labelledby="name-${r}">
      <h3><span id="name-${r}">${o}</span> ${ve(`param-${r}`,[o,a])}</h3>
      <div class="current">
        <span>Aktuell: <b>${At(n,n.value)}</b></span>
        ${c===null?m:u`<span class="range">Ursprünglich ${At(n,c)}</span>`}
      </div>
      <div class="edit">
        ${s.length?u`<select aria-label="${o}, neuer Wert" ?disabled=${d} @change=${h}>
                ${s.map(b=>u`<option value=${b} .selected=${L(b===l)}>
                      ${Zt(b)}
                    </option>`)}
              </select>`:u`<input
                  inputmode="numeric"
                  autocomplete="off"
                  aria-label="${o}, neuer Wert in ${i}"
                  aria-describedby="range-${r}"
                  aria-invalid=${f?"true":"false"}
                  .value=${L(l)}
                  ?disabled=${d}
                  @input=${h}
                />
                <span>${i}</span>
                <span class="range" id="range-${r}"
                  >${n.minimum} bis ${n.maximum} ${i}</span
                >`}
        <button
          type="button"
          class="btn"
          aria-label="${o} ändern"
          ?disabled=${d||p===null}
          @click=${()=>{p!==null&&this.write(n,p)}}
        >
          Ändern
        </button>
      </div>
      ${c===null?m:u`<button
              type="button"
              class="btn reset"
              aria-label="${o} zurücksetzen auf ${At(n,c)}"
              ?disabled=${d}
              @click=${()=>{this.write(n,c)}}
            >
              Zurücksetzen
            </button>`}
      <div class="result" role="status" tabindex="-1" data-key=${r}>
        ${this.writing===r?u`<div class="wait">Wird geschrieben und zurückgelesen …</div>`:g?u`<div class=${g.error?"alert":"ok"}>${g.text}</div>`:m}
      </div>
    </div>`}async write(n,r){let{key:s}=n;if(!await oe(this,xc(n,r),"In die Therme schreiben",700)||this.writing||!this.api)return;this.writing=s,this.results={},await this.updateComplete,this.renderRoot.querySelector(`.result[data-key="${s}"]`)?.focus();let i;try{await this.api.setBoilerParameter(s,r,n.value),i={error:!1,text:`Übernommen: ${At(n,r)}`},this.drafts={...this.drafts,[s]:void 0}}catch(o){i={error:!0,text:`Fehlgeschlagen: ${Y(o)}`}}this.writing=null,this.results={[s]:i}}};var fr="better-thermostat-normal-climate-card",wl=(e,t,n)=>{let r=document.createElement("button");return r.type="button",r.className=e,r.textContent=t,r.addEventListener("click",n),r};function $l(e,t,n,r,s){if(!customElements.get(fr))return;let i;try{i=document.createElement(fr),i.setConfig({type:`custom:${fr}`,entity:n})}catch($){console.warn(`Heizplan: <${fr}> not usable`,$);return}i.hass=t;let o=document.createElement("dialog");o.className="hpdialog roomdialog",o.setAttribute("aria-label",r);let a=!0,l=`${n} ${Date.now()} ${Math.random()}`,p=()=>history.state?.heizplanRoom===l,c=()=>{p()||d()},d=$=>{if(a){if(a=!1,window.removeEventListener("popstate",c),o.close(),o.remove(),s(),!p()){$?.();return}$&&window.addEventListener("popstate",$,{once:!0}),history.back()}},f=()=>{d()},h=document.createElement("div");h.className="rhead";let g=document.createElement("h2");g.textContent=r;let b=wl("icon rclose","",f);b.setAttribute("aria-label","Schließen"),un(x("close"),b),h.append(g,b);let w=wl("btn rmore","Weitere Infos",()=>{d(()=>{vt(e.host,n)})}),S=document.createElement("div");S.className="rbox",S.append(h,i,w),o.append(S),o.addEventListener("hass-more-info",$=>{$.stopPropagation();let{detail:A}=$;d(()=>{e.host.dispatchEvent(new CustomEvent("hass-more-info",{detail:A,bubbles:!0,composed:!0}))})}),o.addEventListener("cancel",$=>{$.preventDefault(),f()});let v=!1;return o.addEventListener("pointerdown",$=>{v=$.target===o}),o.addEventListener("click",$=>{v&&$.target===o&&f()}),o.addEventListener("close",f),e.append(o),o.showModal(),history.pushState({heizplanRoom:l},""),window.addEventListener("popstate",c),{update:$=>{i.hass=$},close:f}}var wc=M`
  :host {
    --hp-supply: #ff7a59;
    --hp-return: #5aa9ff;
    --hp-ok: #43a047;
    --hp-warn: #c98a00;
    --hp-off: color-mix(in srgb, var(--hp-text-2) 35%, var(--hp-surface));
  }
  ha-card {
    padding: 16px;
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .alert {
    margin: 0;
  }
  .ovchips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    font-size: var(--hp-fs-m);
  }
  .ovchip {
    padding: 6px 12px;
    border-radius: var(--hp-r-pill);
    background: var(--hp-surface-2);
    border: 1px solid var(--hp-divider);
  }
  .ovchip.ok {
    color: color-mix(in srgb, var(--hp-ok) 75%, var(--hp-text));
  }
  .ovchip.warn {
    color: color-mix(in srgb, var(--hp-warn) 70%, var(--hp-text));
  }
  .burner,
  .plant {
    border: 1px solid var(--hp-divider);
    border-radius: 18px;
    background: color-mix(in srgb, var(--hp-surface-2) 55%, var(--hp-surface));
  }
  .burner {
    padding: 12px 18px;
  }
  .bhead {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
    font-size: var(--hp-fs-m);
    font-weight: 600;
  }
  .bhead span + span,
  .dim-text {
    color: var(--hp-text-2);
    font-weight: 400;
  }
  .timeline {
    position: relative;
    height: 16px;
    margin-top: 10px;
    border-radius: var(--hp-r-xs);
    overflow: hidden;
    background: color-mix(in srgb, var(--hp-text-2) 14%, transparent);
  }
  .timeline i {
    position: absolute;
    top: 0;
    bottom: 0;
  }
  .timeline i.on {
    background: var(--hp-supply);
  }
  .timeline i.gap {
    background: color-mix(in srgb, var(--hp-text-2) 45%, transparent);
  }
  .axis {
    position: relative;
    height: 16px;
    margin-top: 4px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .axis span {
    position: absolute;
    transform: translateX(-50%);
  }
  .plant {
    position: relative;
    display: grid;
    gap: 12px;
    padding: 24px;
    grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
  }
  .plant.piped {
    grid-template-columns: minmax(180px, 270px) minmax(90px, 310px) minmax(220px, 1fr);
    align-items: center;
    row-gap: 0;
    padding: 24px 16px 24px 36px;
  }
  .rooms {
    display: contents;
  }
  .piped .rooms {
    display: flex;
    flex-direction: column;
    gap: 12px;
    grid-column: 3;
  }
  .pipes {
    position: absolute;
    left: 0;
    top: 0;
    overflow: visible;
    fill: none;
    stroke-width: 4;
    stroke-linecap: round;
    stroke-dasharray: 10 4;
    pointer-events: none;
  }
  .pipes path {
    stroke: var(--hp-off);
    stroke-dashoffset: var(--o, 0px);
  }
  .pipes path.supply {
    stroke: var(--hp-supply);
  }
  .pipes path.return {
    stroke: var(--hp-return);
  }
  /* steps: the dashes cannot be composited, so repaint them only 14 or 10 times a second */
  .pipes .flows {
    animation: flow 1s steps(14) infinite;
  }
  .pipes .ret.flows {
    animation-duration: 1.4s;
    animation-direction: reverse;
  }
  .pipes circle {
    fill: var(--hp-surface);
    stroke: var(--hp-supply);
    stroke-width: 3;
    stroke-dasharray: none;
  }
  .pipes .rotor {
    fill: var(--hp-supply);
    stroke: none;
  }
  .pipes .rotor.spin {
    animation: spin 2s steps(24) infinite;
  }
  .ptemp {
    position: absolute;
    font-size: var(--hp-fs-m);
    font-weight: 700;
    white-space: nowrap;
  }
  .supply-text {
    color: color-mix(in srgb, var(--hp-supply) 75%, var(--hp-text));
  }
  .return-text {
    color: color-mix(in srgb, var(--hp-return) 70%, var(--hp-text));
  }
  .boiler,
  .tile {
    box-sizing: border-box;
    position: relative;
    border: 1.5px solid var(--hp-divider);
    background: var(--hp-surface);
  }
  .boiler {
    grid-column: 1;
    border-radius: 22px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    text-align: left;
  }
  .boiler:focus-visible {
    outline: 2px solid var(--hp-primary);
    outline-offset: 2px;
  }
  .boiler.burning,
  .tile.heat {
    border-color: color-mix(in srgb, var(--hp-supply) 45%, var(--hp-surface));
  }
  .boiler.lost {
    opacity: 0.6;
  }
  .bname {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: var(--hp-fs-l);
    font-weight: 700;
  }
  .bname > span,
  .temps2 > span,
  .bfacts {
    display: block;
  }
  .bname small {
    display: block;
    font-size: var(--hp-fs-s);
    font-weight: 400;
    color: var(--hp-text-2);
  }
  .fire {
    flex: none;
    fill: var(--hp-off);
    transform-origin: 50% 100%;
  }
  .burning .fire {
    fill: var(--hp-supply);
    animation: flicker 0.9s ease-in-out infinite;
  }
  .burning .fire .core {
    fill: #ffd166;
  }
  .fire .core {
    fill: var(--hp-surface);
  }
  .temps2 {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .temps2 b {
    display: block;
    font-size: 30px;
    white-space: nowrap;
  }
  .bfacts {
    font-size: var(--hp-fs-m);
  }
  .tile {
    display: flex;
    align-items: center;
    gap: 16px;
    width: 100%;
    height: 84px;
    padding: 12px 18px;
    border-radius: 16px;
    text-align: left;
  }
  .tile.open {
    border-color: color-mix(in srgb, var(--hp-return) 45%, var(--hp-surface));
  }
  .tile.offline {
    border-color: color-mix(in srgb, var(--hp-danger) 55%, var(--hp-surface));
  }
  .tile:focus-visible {
    outline: 2px solid var(--hp-primary);
    outline-offset: 2px;
  }
  .radiator {
    flex: none;
    fill: none;
    stroke: var(--hp-off);
    stroke-width: 2.2;
  }
  .heat .radiator {
    stroke: var(--hp-supply);
  }
  .open .radiator {
    stroke: var(--hp-return);
  }
  .tmain {
    flex: 1;
    min-width: 0;
  }
  .tname,
  .tline {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .tname {
    font-size: var(--hp-fs-l);
    font-weight: 600;
  }
  .tline {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .heat .tline {
    color: color-mix(in srgb, var(--hp-supply) 70%, var(--hp-text));
  }
  .ok .tline {
    color: color-mix(in srgb, var(--hp-ok) 75%, var(--hp-text));
  }
  .open .tline {
    color: color-mix(in srgb, var(--hp-return) 65%, var(--hp-text));
  }
  .offline .tline {
    color: var(--hp-danger);
  }
  .tvals {
    text-align: right;
    white-space: nowrap;
  }
  .tvals b {
    display: block;
    font-size: 24px;
  }
  .tvals span {
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .key {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 18px;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
  }
  .key b.supply-text,
  .key b.return-text {
    margin-right: 4px;
  }
  @container (max-width: 599px) {
    ha-card {
      padding: 12px;
    }
    .ovchips {
      justify-content: flex-start;
      gap: 6px;
      font-size: var(--hp-fs-s);
    }
    .plant.piped {
      grid-template-columns: minmax(0, 1fr);
      padding: 12px;
      row-gap: 26px;
    }
    .piped .rooms {
      grid-column: 1;
      padding-left: 46px;
      gap: 10px;
    }
    .piped .boiler {
      padding: 16px;
    }
    .pipes {
      stroke-width: 3;
      /* the same period as the wide layout: the offset of the animation is a multiple */
      stroke-dasharray: 9 5;
    }
    .tile {
      gap: 10px;
      padding: 10px 12px;
    }
    .radiator {
      display: none;
    }
  }
  dialog.roomdialog {
    box-sizing: border-box;
    width: min(440px, 100vw - 16px);
    max-width: none;
    max-height: calc(100dvh - 16px);
    padding: 0;
    overflow: auto;
  }
  .rbox {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
  }
  .rhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .rhead h2 {
    margin: 0;
    padding-left: 4px;
    font-size: var(--hp-fs-l);
  }
  .rclose {
    flex: none;
    width: var(--hp-touch);
    height: var(--hp-touch);
  }
  .rmore {
    align-self: flex-end;
  }
  :host([offscreen]) * {
    animation-play-state: paused !important;
  }
  /* --o: the length of the pipe before this one, so that its dashes continue */
  @keyframes flow {
    from {
      stroke-dashoffset: var(--o, 0px);
    }
    to {
      stroke-dashoffset: calc(var(--o, 0px) - 28px);
    }
  }
  @keyframes flicker {
    50% {
      transform: scaleY(0.86);
    }
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`,$c=u`<svg class="fire" width="28" height="35" viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 6-1-5 0-10 2-14z" />
  <path class="core" d="M12 14c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" />
</svg>`,Sc=u`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="2" y="4" width="26" height="18" rx="3" />
  <path d="M9 4v18M15 4v18M21 4v18" />
</svg>`,_c=u`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="3" y="2" width="24" height="22" rx="2" />
  <path d="M15 2v22M3 13h24" />
</svg>`,gr=class extends N{constructor(){super(...arguments);this.connectionError=null;this.pipes=null;this.store=new ye(this,{heatSource:!0,clock:!0,onResize:()=>{this.measure()},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.layout="";this.signature=[];this.history=new Ht(this)}static{this.styles=[W,wc]}static get properties(){return{hass:{attribute:!1},data:{state:!0},connectionError:{state:!0},pipes:{state:!0}}}connectedCallback(){super.connectedCallback(),this.visibility=new IntersectionObserver(n=>{this.toggleAttribute("offscreen",!n[n.length-1]?.isIntersecting)}),this.visibility.observe(this)}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config=n}static getConfigForm(){return{schema:[{name:"room_dialog",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Better-Thermostat-Karte, falls installiert"},{value:"more-info",label:"Dialog von Home Assistant"}]}}}],computeLabel:()=>"Dialog beim Antippen eines Raums"}}static getStubConfig(){return{}}getCardSize(){return 12}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}disconnectedCallback(){super.disconnectedCallback(),this.roomDialog?.close(),this.visibility?.disconnect(),this.layout=""}get lookup(){let n=this.hass,r=this.data;if(!n||!r)return{burner:void 0,flow:void 0,rooms:[]};let s=[r,n.entities,n.areas,n.devices];return(!this.cache||s.some((i,o)=>i!==this.cache?.keys[o]))&&(this.cache={keys:s,burner:r.heat_source?tt(Object.values(n.entities),"binary_sensor","burner"):void 0,flow:r.heat_source?tt(Object.values(n.entities),"sensor","boiler_flow"):void 0,rooms:wn(r,()=>!0,i=>ie(n,i))}),this.cache}get burnerEntity(){return this.lookup.burner}get rooms(){return this.lookup.rooms.filter(n=>this.hass?.states[n]!==void 0)}currentSignature(){return[this.data?.settings.outdoor_sensor,this.burnerEntity,...this.rooms].map(r=>r?this.hass?.states[r]:void 0)}shouldUpdate(n){if(n.has("hass")&&this.hass&&this.roomDialog?.update(this.hass),this.store.hassUpdate(n)||n.size!==1||!n.has("hass"))return!0;let r=this.currentSignature();return r.length!==this.signature.length||r.some((s,i)=>s!==this.signature[i])}updated(){this.signature=this.currentSignature();let n=this.burnerEntity;this.hass&&n&&this.history.ensure(this.hass,[n],as,this.hass.states[n]?.state),this.followLayout()}followLayout(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=n?`boiler ${r.map(i=>i.dataset.room).join()}`:"";s!==this.layout&&(this.layout=s,n&&this.store.observe(n),this.measure())}measure(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=o=>({left:o.offsetLeft,top:o.offsetTop,width:o.offsetWidth,height:o.offsetHeight}),i=n?.offsetWidth?ga(s(n),r.map(s)):null;JSON.stringify(i)!==JSON.stringify(this.pipes)&&(this.pipes=i)}render(){return u`<ha-card>${this.renderContent()}</ha-card>`}renderContent(){let n=this.data,r=yt(this.connectionError);if(!n)return u`${r}
        <div class="dim-text">Lädt …</div>`;if(!ue(n))return u`${Le(n)}`;let s=n.heat_source;return u`${r}${Le(n)}${kc(s)}${this.renderChips(n)}${s?this.renderBurner():m}
    ${this.renderPlant(n,s)}`}renderChips(n){let r=n.settings.outdoor_sensor,s=r?this.hass?.states[r]:void 0,i=Number.parseFloat(String(r.startsWith("weather.")?s?.attributes.temperature:s?.state)),o=n.heat_source,a=(l,p="")=>u`<span class="ovchip ${p}">${l}</span>`;return u`<div class="ovchips">
      ${Number.isFinite(i)?a(`Außen ${E(i)} °C`):m}
      ${n.active?a("Heizplan aktiv","ok"):a("Heizplan aus","warn")}
      ${n.away?a("Abwesend","warn"):m}
      ${o?a(`Therme · ${Jn[o.mode]}`,o.mode==="off"||!o.connected?"warn":""):m}
      ${n.next_change?a(this.nextText(n.next_change)):m}
    </div>`}nextText(n){let r=z(n.at),s=H(r)===H(z(Date.now()))?"":`${O[P(r)]} `,i=n.entity_id,o=i?gt(this.hass,this.data,i):{},a=Z(jt(n.target),o),l=i&&this.hass?`${ie(this.hass,i)} `:"";return`Nächster Wechsel ${s}${he(n.at)} · ${l}${a}`}renderBurner(){let n=this.history.data,r=Date.now(),s=r-as,i=this.burnerEntity,o=i?this.hass?.states[i]:void 0,a=n?.rows&&i?n.rows[i]??[]:null,l=a?In(Zn(a,o),s,r):null,p=d=>`${((d-s)/(r-s)*100).toFixed(2)}%`,c=l?ma(l):n?"Verlauf nicht verfügbar":i?"Lädt …":"Brenner-Sensor nicht gefunden";return u`<section class="burner">
      <div class="bhead"><span>Brenner · letzte 12 Stunden</span><span>${c}</span></div>
      <div class="timeline" role="img" aria-label="Brennerläufe der letzten 12 Stunden: ${c}">
        ${l?.map(d=>d.on===!1?m:u`<i
                class=${d.on?"on":"gap"}
                style="left:${p(d.from)};width:${p(s+d.to-d.from)}"
              ></i>`)}
      </div>
      <div class="axis" aria-hidden="true">
        ${ha(s,r).map(d=>{let f=(d.at-s)/(r-s);return f<.02||f>.98?m:u`<span style="left:${p(d.at)}">${d.label}</span>`})}
      </div>
    </section>`}renderPlant(n,r){let s=this.rooms,i=s.map(o=>n.heat[o]?.heating===!0);return u`<section class="plant ${r?"piped":""}">
      ${r?this.renderPipes(r,i):m}
      ${r?Ec(r,this.lookup.flow):m}
      <div class="rooms">${s.map(o=>this.renderRoom(n,o))}</div>
      ${s.length?m:u`<div class="dim-text">Noch kein Raum mit Heizplan.</div>`}
      ${r?u`<div class="key">
              <span><b class="supply-text">╍</b>Vorlauf</span>
              <span><b class="return-text">╍</b>Rücklauf</span>
              <span>bewegt sich, solange Wasser fließt</span>
            </div>`:m}
    </section>`}renderPipes(n,r){let s=this.pipes;if(!s)return m;let i=r.includes(!0),o=(d,f,h,g)=>{let b=`${h?"flows":""} ${g}`,[w,S]=d.before??[0,0];return C`<path class="${f?"supply":""} ${b}" style="--o:${w}px" d=${d.supply} />
        <path class="ret ${f?"return":""} ${b}" style="--o:${S}px" d=${d.ret} />`},a=r.map((d,f)=>f).sort((d,f)=>Number(r[d])-Number(r[f])),{labels:l,pump:p}=s,c=n.values;return u`<svg class="pipes" width="1" height="1" aria-hidden="true">
        ${a.map(d=>{let f=s.rooms[d];if(!f)return m;let h=!!r[d],g=ls(h,n);return[o(f.bus,h,g,"bus"),o(f.branch,h,h&&g,"branch")]})}
        ${o(s.main,i,ls(i,n),"main")}
        <g transform="translate(${p.x} ${p.y})">
          <circle r=${s.stacked?10:15} />
          <path
            class="rotor ${c.pump===!0?"spin":""}"
            d=${s.stacked?"M0 -6L5 3H-5Z":"M0 -10L9 5H-9Z"}
          />
        </g>
      </svg>
      ${l?u`<span class="ptemp supply-text" style="left:${l.x}px;top:${l.supplyY}px"
                >${B(c.flow,"°C")}</span
              ><span class="ptemp return-text" style="left:${l.x}px;top:${l.returnY}px"
                >${B(c.return,"°C")}</span
              >`:m}`}openRoom(n,r){let s=this.hass,i=this.shadowRoot;if(s&&i&&this.config?.room_dialog!=="more-info"){this.roomDialog?.close();let o=$l(i,s,n,ie(s,n),()=>{this.roomDialog===o&&(this.roomDialog=void 0),r.focus()});if(this.roomDialog=o,o)return}vt(this,n)}renderRoom(n,r){let s=this.hass,i=s.states[r]?.attributes,o=n.heat[r],a=fa(n,r,Date.now()),l=a.tone==="offline"?null:o?.current_temperature??i?.current_temperature,p=o?.target_temperature??i?.temperature;return u`<button
      type="button"
      class="tile ${a.tone}"
      data-room=${r}
      aria-haspopup="dialog"
      @click=${c=>{this.openRoom(r,c.currentTarget)}}
    >
      ${n.windows_open[r]?_c:Sc}
      <span class="tmain">
        <span class="tname">${ie(s,r)}</span>
        <span class="tline">${a.text}</span>
      </span>
      <span class="tvals">
        <b>${typeof l=="number"?`${E(l)}°`:"–"}</b>
        <span>${typeof p=="number"?`Soll ${E(p)}°`:"Soll –"}</span>
      </span>
    </button>`}};function kc(e){let t=e?Qn(e):[],n=t[0];return n?Cn(n.level,`Therme: ${t.map(r=>r.short).join(" · ")}`):m}function Ec({mode:e,connected:t,values:n},r){let s=e==="off",i=!s&&!t,o=!s&&!i&&n.flame===!0,a=n.flow!==null&&n.return!==null?n.flow-n.return:null,l=s?"wird nicht gelesen":i?"Keine Verbindung":n.flame===null?"Brenner unbekannt":`Brenner ${n.flame?"an":"aus"}`,p=u`<span class="bname">
      ${$c}
      <span>Therme<small>${l}</small></span>
    </span>
    ${s||i?m:u`<span class="temps2">
              <span>
                Vorlauf<b class="supply-text">${n.flow===null?"–":`${E(n.flow)}°`}</b>
              </span>
              <span>
                Rücklauf<b class="return-text">${n.return===null?"–":`${E(n.return)}°`}</b>
              </span>
            </span>
            <span class="bfacts">
              ${o&&n.modulation!==null?`Modulation ${Math.round(n.modulation)} % · `:""}Spreizung
              ${B(a,"K")}
            </span>`}`,c=`boiler ${o?"burning":""} ${s||i?"lost":""}`;return r?u`<button
    type="button"
    class=${c}
    @click=${d=>{vt(d.currentTarget,r)}}
  >
    ${p}
  </button>`:u`<div class=${c}>${p}</div>`}function Sl(e,t){let n=0;for(let[r,s]of t)try{if(e.get(r))continue;try{e.define(r,s)}catch{e.define(r,class extends s{})}n+=1}catch(i){console.warn(`Heizplan: could not register <${r}>`,i)}return n}function _l(e,t,n=globalThis){Sl(t(),e);let r=0,s=n.setInterval(()=>{r+=250,Sl(t(),e),r>=6e4&&n.clearInterval(s)},250);return()=>{n.clearInterval(s)}}function kl(e,t){let n=e.__heizplanVersion??"unbekannt";n===t||e.__heizplanWarned||(e.__heizplanWarned=!0,console.warn(`Heizplan: Die Karte ist doppelt eingebunden (Version ${n} ist aktiv, ${t} wird ignoriert). Prüfe die Dashboard-Ressourcen.`))}var br="heizplan",Hl=`ll-strategy-dashboard-${br}`,El=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,tap_action:{action:"toggle"}}),Rs=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,visibility:[{condition:"numeric_state",entity:e,above:0}]}),Hc=()=>({title:"Übersicht",path:"uebersicht",icon:"mdi:home-thermometer",type:"panel",cards:[{type:"custom:heizplan-overview-card"}]}),Ac=()=>({title:"Therme",path:"therme",icon:"mdi:water-boiler",type:"sections",max_columns:2,sections:[{type:"grid",column_span:2,cards:[{type:"custom:heizplan-heat-source-card",grid_options:{columns:"full"}}]}]});function Rc(){return{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:[{type:"grid",cards:[{type:"markdown",content:`## Heizplan ist nicht eingerichtet oder nicht geladen

Dieses Dashboard braucht die Integration **Heizplan**. Prüfe unter **Einstellungen → Geräte & Dienste → Heizplan**, ob sie eingerichtet und geladen ist ([Integration öffnen](/config/integrations/integration/heizplan)), und lade diese Seite danach neu.`}]}]}}function Al(e,t,n,r={}){if(!e)return{title:"Heizung",views:[Rc()]};let s=[];e.entities.active&&s.push(El(e.entities.active,"Aktiv","green")),e.entities.away&&s.push(El(e.entities.away,"Abwesend","blue-grey"));let i=tt(t,"sensor","window_open");i&&s.push(Rs(i,"Fenster offen","light-blue"));let o=tt(t,"sensor","doors_open");o&&s.push(Rs(o,"Türen offen","cyan"));let a=tt(t,"sensor","thermostats_offline");a&&s.push(Rs(a,"Offline","red"));let l=[{type:"grid",column_span:2,cards:[{type:"heading",heading:"Heizung",heading_style:"title",icon:"mdi:radiator",grid_options:{columns:"full"},badges:s},{type:"custom:heizplan-card",title:"Wochenplan",grid_options:{columns:"full"}}]}],p=wn(e,c=>n.exists(c),c=>n.name(c));return(r.show_rooms??!0)&&p.length&&l.push({type:"grid",cards:[{type:"heading",heading:"Räume",heading_style:"subtitle"},...p.map(c=>({type:"tile",entity:c,grid_options:{columns:6},features:[{type:"target-temperature"},{type:"custom:heizplan-timeline"},...n.hasPresets(c)?[{type:"climate-preset-modes",style:"dropdown"}]:[]]}))]}),{title:"Heizung",views:[Hc(),{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:l},...e.heat_source?[Ac()]:[]]}}var vr=class extends HTMLElement{static{this.noEditor=!0}static getCreateSuggestions(){return{title:"Heizung",icon:"mdi:radiator"}}static async generate(t,n){let r=await ui(n).catch(()=>null),s=Object.values(n.entities).filter(i=>i!==void 0);return Al(r,s,{exists:i=>n.states[i]!==void 0,name:i=>ie(n,i),hasPresets:i=>(n.states[i]?.attributes.preset_modes??[]).length>0},t)}};var xr=class extends N{constructor(){super(...arguments);this.config={type:`custom:${ot}`};this.store=new ye(this,{clock:!0,onSnapshot:n=>{this.data=n.state}});this.shown=!1}static{this.styles=[W,M`
      /* a tile feature has the height --feature-height (42 px): a thin bar and one line of text */
      :host {
        display: flex;
        flex-direction: column;
        justify-content: center;
        box-sizing: border-box;
        height: var(--feature-height, 42px);
        padding: 0;
      }
      :host([empty]) {
        display: none;
      }
      .tf {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .tf .mini {
        margin: 0;
        cursor: default;
      }
      .tf .bar {
        height: 8px;
        border-radius: var(--hp-r-xs);
      }
      .tf .meta {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        font-size: var(--hp-fs-s);
        line-height: 1.2;
        color: var(--hp-text-2);
        white-space: nowrap;
      }
      .tf .meta span {
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${ot}`}}setConfig(n){this.config=n}shouldUpdate(n){if(this.store.hassUpdate(n))return!0;if(n.size===1&&n.has("hass")){let r=this.context?.entity_id;if((r?this.hass?.states[r]:void 0)===this.seenState)return!1}return!0}updated(){this.toggleAttribute("empty",!this.shown)}render(){this.shown=!1;let n=this.context?.entity_id,r=this.data,s=this.hass,i=n?r?.rooms[n]:void 0,o=n?s?.states[n]:void 0;if(this.seenState=o,!n||!r||!ue(r)||!s||!i||!o)return m;this.shown=!0;let a=Fn(s,r,fn(this.config.farbschema),400),l=Ee(i,a.now),p=r.decisions[n],c=Un(p,Vn(r,o,n,a.now,a.presetTemps(n))),d=p?.status??"plan",f=d==="absence",h=d==="plan"?c.next?`Plan · ${c.next}`:"Plan":f?`${Ir("absence")}${p?.until?` ${c.badge?.text??""}`:""}`.trim():c.badge?.text??Ir(d);return u`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${T(a.now.getHours())}:${T(a.now.getMinutes())}"
      >
        ${De(a,n,l,a.now,{live:!0,big:!1,labels:!1})}
      </div>
      <div class="meta">
        <span>${f?x("bag-suitcase"):m}${h}</span>
      </div>
    </div>`}};if(window.__heizplanRegistered)kl(window,xe);else{window.__heizplanRegistered=!0,window.__heizplanVersion=xe,_l([[Hl,vr],["heizplan-card",Yn],["heizplan-heat-source-card",cr],["heizplan-overview-card",gr],[ot,xr],["heizplan-card-editor",Gn],["heizplan-chart",jn],["heizplan-heat-chart",or],["heizplan-flow-form",lr],["heizplan-gas",mr],["heizplan-days",pr],["heizplan-boiler-params",hr],["heizplan-flow-preview",ur]],()=>window.customElements),window.customStrategies=window.customStrategies??[],window.customStrategies.some(e=>e.type===br)||window.customStrategies.push({type:br,strategyType:"dashboard",name:"Heizplan",description:"Heizung mit Wochenplan und allen Räumen",documentationURL:"https://github.com/jldillmann/ha-heizplan"}),window.customCards=window.customCards??[];for(let[e,t,n]of[["heizplan-card","Heizplan","Wochenplan-Editor für Better Thermostat"],["heizplan-heat-source-card","Heizplan Therme","Vorlauf-Vorschlag und Werte der Therme"],["heizplan-overview-card","Heizplan Übersicht","Therme und Räume: was gerade passiert"]])window.customCards.some(r=>r.type===e)||window.customCards.push({type:e,name:t,description:n,preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"});window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.some(e=>e.type===ot)||window.customCardFeatures.push({type:ot,name:"Heizplan-Zeitstrahl",supported:sa,configurable:!1}),console.info(`%c HEIZPLAN-CARD %c ${xe} `,"background:#ff6f00;color:#fff;font-weight:700","")}
