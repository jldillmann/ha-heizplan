/* heizplan-card 1.3.0 – built from frontend/, do not edit */
var Tt=globalThis,Pt=Tt.ShadowRoot&&(Tt.ShadyCSS===void 0||Tt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Un=Symbol(),Rr=new WeakMap,lt=class{constructor(t,n,r){if(this._$cssResult$=!0,r!==Un)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Pt&&t===void 0){let r=n!==void 0&&n.length===1;r&&(t=Rr.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&Rr.set(n,t))}return t}toString(){return this.cssText}},Tr=e=>new lt(typeof e=="string"?e:e+"",void 0,Un),j=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((r,s,o)=>r+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[o+1],e[0]);return new lt(n,e,Un)},Pr=(e,t)=>{if(Pt)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let r=document.createElement("style"),s=Tt.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=n.cssText,e.appendChild(r)}},Bn=Pt?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let r of t.cssRules)n+=r.cssText;return Tr(n)})(e):e;var{is:Mi,defineProperty:zi,getOwnPropertyDescriptor:Li,getOwnPropertyNames:Di,getOwnPropertySymbols:Oi,getPrototypeOf:Vi}=Object,Mt=globalThis,Mr=Mt.trustedTypes,Ni=Mr?Mr.emptyScript:"",Ui=Mt.reactiveElementPolyfillSupport,pt=(e,t)=>e,Kn={toAttribute(e,t){switch(t){case Boolean:e=e?Ni:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Lr=(e,t)=>!Mi(e,t),zr={attribute:!0,type:String,converter:Kn,reflect:!1,useDefault:!1,hasChanged:Lr};Symbol.metadata??=Symbol("metadata"),Mt.litPropertyMetadata??=new WeakMap;var de=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=zr){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,n);s!==void 0&&zi(this.prototype,t,s)}}static getPropertyDescriptor(t,n,r){let{get:s,set:o}=Li(this.prototype,t)??{get(){return this[n]},set(i){this[n]=i}};return{get:s,set(i){let a=s?.call(this);o?.call(this,i),this.requestUpdate(t,a,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??zr}static _$Ei(){if(this.hasOwnProperty(pt("elementProperties")))return;let t=Vi(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(pt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(pt("properties"))){let n=this.properties,r=[...Di(n),...Oi(n)];for(let s of r)this.createProperty(s,n[s])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[r,s]of n)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[n,r]of this.elementProperties){let s=this._$Eu(n,r);s!==void 0&&this._$Eh.set(s,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)n.unshift(Bn(s))}else t!==void 0&&n.push(Bn(t));return n}static _$Eu(t,n){let r=n.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let r of n.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Pr(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,r){this._$AK(t,r)}_$ET(t,n){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let o=(r.converter?.toAttribute!==void 0?r.converter:Kn).toAttribute(n,r.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,n){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=r.getPropertyOptions(s),i=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:Kn;this._$Em=s;let a=i.fromAttribute(n,o.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(t,n,r,s=!1,o){if(t!==void 0){let i=this.constructor;if(s===!1&&(o=this[t]),r??=i.getPropertyOptions(t),!((r.hasChanged??Lr)(o,n)||r.useDefault&&r.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(i._$Eu(t,r))))return;this.C(t,n,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:r,reflect:s,wrapped:o},i){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,i??n??this[t]),o!==!0||i!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(n=void 0),this._$AL.set(t,n)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,o]of r){let{wrapped:i}=o,a=this[s];i!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,o,a)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(n)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};de.elementStyles=[],de.shadowRootOptions={mode:"open"},de[pt("elementProperties")]=new Map,de[pt("finalized")]=new Map,Ui?.({ReactiveElement:de}),(Mt.reactiveElementVersions??=[]).push("2.1.2");var Fn=globalThis,Dr=e=>e,zt=Fn.trustedTypes,Or=zt?zt.createPolicy("lit-html",{createHTML:e=>e}):void 0,Wn="$lit$",me=`lit$${Math.random().toFixed(9).slice(2)}$`,Yn="?"+me,Bi=`<${Yn}>`,Te=document,ct=()=>Te.createComment(""),dt=e=>e===null||typeof e!="object"&&typeof e!="function",qn=Array.isArray,jr=e=>qn(e)||typeof e?.[Symbol.iterator]=="function",jn=`[ 	
\f\r]`,ut=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Vr=/-->/g,Nr=/>/g,Ce=RegExp(`>|${jn}(?:([^\\s"'>=/]+)(${jn}*=${jn}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ur=/'/g,Br=/"/g,Fr=/^(?:script|style|textarea|title)$/i,Zn=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),p=Zn(1),z=Zn(2),Ql=Zn(3),Y=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),Kr=new WeakMap,Re=Te.createTreeWalker(Te,129);function Wr(e,t){if(!qn(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Or!==void 0?Or.createHTML(t):t}var Yr=(e,t)=>{let n=e.length-1,r=[],s,o=t===2?"<svg>":t===3?"<math>":"",i=ut;for(let a=0;a<n;a++){let l=e[a],u,c,d=-1,m=0;for(;m<l.length&&(i.lastIndex=m,c=i.exec(l),c!==null);)m=i.lastIndex,i===ut?c[1]==="!--"?i=Vr:c[1]!==void 0?i=Nr:c[2]!==void 0?(Fr.test(c[2])&&(s=RegExp("</"+c[2],"g")),i=Ce):c[3]!==void 0&&(i=Ce):i===Ce?c[0]===">"?(i=s??ut,d=-1):c[1]===void 0?d=-2:(d=i.lastIndex-c[2].length,u=c[1],i=c[3]===void 0?Ce:c[3]==='"'?Br:Ur):i===Br||i===Ur?i=Ce:i===Vr||i===Nr?i=ut:(i=Ce,s=void 0);let f=i===Ce&&e[a+1].startsWith("/>")?" ":"";o+=i===ut?l+Bi:d>=0?(r.push(u),l.slice(0,d)+Wn+l.slice(d)+me+f):l+me+(d===-2?a:f)}return[Wr(e,o+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},mt=class e{constructor({strings:t,_$litType$:n},r){let s;this.parts=[];let o=0,i=0,a=t.length-1,l=this.parts,[u,c]=Yr(t,n);if(this.el=e.createElement(u,r),Re.currentNode=this.el.content,n===2||n===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=Re.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(Wn)){let m=c[i++],f=s.getAttribute(d).split(me),b=/([.?@])?(.*)/.exec(m);l.push({type:1,index:o,name:b[2],strings:f,ctor:b[1]==="."?Dt:b[1]==="?"?Ot:b[1]==="@"?Vt:Me}),s.removeAttribute(d)}else d.startsWith(me)&&(l.push({type:6,index:o}),s.removeAttribute(d));if(Fr.test(s.tagName)){let d=s.textContent.split(me),m=d.length-1;if(m>0){s.textContent=zt?zt.emptyScript:"";for(let f=0;f<m;f++)s.append(d[f],ct()),Re.nextNode(),l.push({type:2,index:++o});s.append(d[m],ct())}}}else if(s.nodeType===8)if(s.data===Yn)l.push({type:2,index:o});else{let d=-1;for(;(d=s.data.indexOf(me,d+1))!==-1;)l.push({type:7,index:o}),d+=me.length-1}o++}}static createElement(t,n){let r=Te.createElement("template");return r.innerHTML=t,r}};function Pe(e,t,n=e,r){if(t===Y)return t;let s=r!==void 0?n._$Co?.[r]:n._$Cl,o=dt(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(e),s._$AT(e,n,r)),r!==void 0?(n._$Co??=[])[r]=s:n._$Cl=s),s!==void 0&&(t=Pe(e,s._$AS(e,t.values),s,r)),t}var Lt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:r}=this._$AD,s=(t?.creationScope??Te).importNode(n,!0);Re.currentNode=s;let o=Re.nextNode(),i=0,a=0,l=r[0];for(;l!==void 0;){if(i===l.index){let u;l.type===2?u=new Fe(o,o.nextSibling,this,t):l.type===1?u=new l.ctor(o,l.name,l.strings,this,t):l.type===6&&(u=new Nt(o,this,t)),this._$AV.push(u),l=r[++a]}i!==l?.index&&(o=Re.nextNode(),i++)}return Re.currentNode=Te,s}p(t){let n=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,n),n+=r.strings.length-2):r._$AI(t[n])),n++}},Fe=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,r,s){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=Pe(this,t,n),dt(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==Y&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):jr(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&dt(this._$AH)?this._$AA.nextSibling.data=t:this.T(Te.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=mt.createElement(Wr(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(n);else{let o=new Lt(s,this),i=o.u(this.options);o.p(n),this.T(i),this._$AH=o}}_$AC(t){let n=Kr.get(t.strings);return n===void 0&&Kr.set(t.strings,n=new mt(t)),n}k(t){qn(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,s=0;for(let o of t)s===n.length?n.push(r=new e(this.O(ct()),this.O(ct()),this,this.options)):r=n[s],r._$AI(o),s++;s<n.length&&(this._$AR(r&&r._$AB.nextSibling,s),n.length=s)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let r=Dr(t).nextSibling;Dr(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Me=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,r,s,o){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=n,this._$AM=s,this.options=o,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=h}_$AI(t,n=this,r,s){let o=this.strings,i=!1;if(o===void 0)t=Pe(this,t,n,0),i=!dt(t)||t!==this._$AH&&t!==Y,i&&(this._$AH=t);else{let a=t,l,u;for(t=o[0],l=0;l<o.length-1;l++)u=Pe(this,a[r+l],n,l),u===Y&&(u=this._$AH[l]),i||=!dt(u)||u!==this._$AH[l],u===h?t=h:t!==h&&(t+=(u??"")+o[l+1]),this._$AH[l]=u}i&&!s&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Dt=class extends Me{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},Ot=class extends Me{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},Vt=class extends Me{constructor(t,n,r,s,o){super(t,n,r,s,o),this.type=5}_$AI(t,n=this){if((t=Pe(this,t,n,0)??h)===Y)return;let r=this._$AH,s=t===h&&r!==h||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,o=t!==h&&(r===h||s);s&&this.element.removeEventListener(this.name,this,r),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Nt=class{constructor(t,n,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){Pe(this,t)}},qr={M:Wn,P:me,A:Yn,C:1,L:Yr,R:Lt,D:jr,V:Pe,I:Fe,H:Me,N:Ot,U:Vt,B:Dt,F:Nt},Ki=Fn.litHtmlPolyfillSupport;Ki?.(mt,Fe),(Fn.litHtmlVersions??=[]).push("3.3.3");var Zr=(e,t,n)=>{let r=n?.renderBefore??t,s=r._$litPart$;if(s===void 0){let o=n?.renderBefore??null;r._$litPart$=s=new Fe(t.insertBefore(ct(),o),o,void 0,n??{})}return s._$AI(e),s};var Gn=globalThis,O=class extends de{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Zr(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Y}};O._$litElement$=!0,O.finalized=!0,Gn.litElementHydrateSupport?.({LitElement:O});var ji=Gn.litElementPolyfillSupport;ji?.({LitElement:O});(Gn.litElementVersions??=[]).push("4.2.2");var We={flow_min:{default:30,minimum:20,maximum:60,step:.5,unit:"°C"},flow_max:{default:60,minimum:30,maximum:80,step:.5,unit:"°C"},flow_base:{default:40,minimum:20,maximum:70,step:.5,unit:"°C"},curve_slope:{default:1,minimum:.2,maximum:3,step:.1,unit:"K/K"},gain:{default:10,minimum:0,maximum:30,step:.5,unit:"K/K"},rise_lead:{default:0,minimum:0,maximum:180,step:5,unit:"min"},demand_min:{default:0,minimum:0,maximum:3,step:.1,unit:"K"},collect_time:{default:20,minimum:0,maximum:120,step:5,unit:"min"},block_min:{default:20,minimum:0,maximum:60,step:5,unit:"min"},min_burn:{default:10,minimum:0,maximum:30,step:1,unit:"min"},hold_flow:{default:0,minimum:0,maximum:30,step:1,unit:"min"},lower_below:{default:0,minimum:0,maximum:2,step:.1,unit:"K"},lower_max:{default:15,minimum:0,maximum:60,step:5,unit:"min"},ramp_step:{default:5,minimum:0,maximum:20,step:.5,unit:"K"},ramp_every:{default:10,minimum:1,maximum:60,step:1,unit:"min"}},Ye=["unavailable","unknown"];var $e=["flow_min","flow_max","flow_base","curve_slope","gain","rise_lead","demand_min","collect_time","block_min","min_burn","hold_flow","lower_below","lower_max","ramp_step","ramp_every"],Gr={mode:["off","observe","active"],reason:["no_demand","demand","rise"],recommendation:["short_cycling","low_spread","pump_postrun"]};var Ir="heizplan",In=2e3,Fi=3e4,Xn="Keine Verbindung zu Home Assistant";function J(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function re(e){return e.api_version===1}function Xr(e,t){let n=e.connection,r=!1,s=()=>r,o=!1,i=null,a,l=In,u=0,c=()=>n.connected,d=()=>{u+=1;let y=i;i=null,y&&y().catch(()=>{})},m=()=>{clearTimeout(a),!s()&&(a=setTimeout(()=>{f()},l),l=Math.min(l*2,Fi))},f=async()=>{if(s()||o||i)return;if(!c()){t.error(Xn);return}o=!0;let y=++u;try{let _=await n.subscribeMessage(g=>{if(y===u){if("stopped"in g){d(),t.error("Heizplan wird neu geladen …"),m();return}l=In,t.update(g)}},{type:"heizplan/subscribe",partial:!0},{resubscribe:!1});s()||y!==u?await _().catch(()=>{}):i=_}catch(_){s()||(t.error(c()?J(_):Xn),m())}finally{o=!1}},b=()=>{clearTimeout(a),d(),t.error(Xn)},v=()=>{clearTimeout(a),l=In,f()};return n.addEventListener("disconnected",b),n.addEventListener("ready",v),f(),()=>{r=!0,clearTimeout(a),n.removeEventListener("disconnected",b),n.removeEventListener("ready",v),d()}}function Jr(e){return e.callWS({type:"heizplan/state"})}var qe=class{constructor(t){this.hass=t}action(t,n,r){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:r})}call(t,n={}){return this.action(Ir,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Ir,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}setHeatSourceMode(t,n){return this.action("select","select_option",{entity_id:t,option:n})}setHeatSourceParams(t){return this.call("set_heat_source_params",t)}setSwitch(t,n){return this.action("switch",n?"turn_on":"turn_off",{entity_id:t})}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var Wi={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Qr={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function $(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function Ze(e){return`${Number.isInteger(e)?String(e):$(e)}°`}function he(e){return e?Wi[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var U=e=>"preset"in e;function B(e,t={}){if(!e)return"–";if(!U(e))return Ze(e.temp);let n=t[e.preset];return n!==void 0?`${he(e.preset)} ${Ze(n)}`:he(e.preset)}var Yi={sleep:"weather-night",eco:"leaf",away:"home-export-outline",boost:"rocket-launch",comfort:"sofa",home:"home-outline",activity:"run",baby:"baby-face-outline"};function es(e,t){if(!e)return[];if(!U(e))return[{text:Ze(e.temp)}];let n=t[e.preset],r=he(e.preset),s=Yi[e.preset],o=n!==void 0?Ze(n):void 0;return s?o?[{icon:s,text:o},{text:o},{icon:s,text:""}]:[{icon:s,text:r},{icon:s,text:""}]:o?[{text:`${r} ${o}`},{text:o},{text:r}]:[{text:r}]}var Qn=17,ts=(e,t,n=6.6)=>t>=e.text.length*n+(e.icon?Qn:0)+8;var ns={stops:[[16,"#55769f"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#b5555f"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#62749a",activity:"#ebcb8b",baby:"#b48ead"}},rs={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#b93a44"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Bt={nord:{name:"Nordisch",...ns,active:rs},nord_kraeftig:{name:"Nordisch (kräftig)",...rs},nord_sanft:{name:"Nordisch (sanft)",...ns},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#dc3431",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#c93f52"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#c93f52",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},ss="nord",Kt="var(--divider-color, #ccc)",qi="#8d6e63";function Ft(e){return Bt[e??ss]??Bt[ss]}var jt=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],ls=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function Zi(e,t){if(e==null)return Kt;let n=t.stops,r=n[0],s=n[n.length-1];if(!r||!s)return Kt;if(e<=r[0])return r[1];if(e>=s[0])return s[1];for(let o=1;o<n.length;o++){let[i,a]=n[o];if(e<=i){let[l,u]=n[o-1],c=(e-l)/(i-l),d=jt(u),m=jt(a);return ls(d.map((f,b)=>f+((m[b]??f)-f)*c))}}return s[1]}function ze(e,t){return e?U(e)?t.presets[e.preset]??qi:Zi(e.temp,t):Kt}function Gi(e){if(!e.startsWith("#"))return e;let[t,n,r]=jt(e).map(b=>b/255),s=Math.max(t,n,r),o=Math.min(t,n,r),i=0,a=0,l=(s+o)/2;if(s!==o){let b=s-o;a=l>.5?b/(2-s-o):b/(s+o),i=s===t?(n-r)/b+(n<r?6:0):s===n?(r-t)/b+2:(t-n)/b+4,i/=6}let u=Math.min(1,a*1.45+.12),c=Math.max(.28,Math.min(.62,l*.94)),d=c<.5?c*(1+u):c+u-c*u,m=2*c-d,f=b=>{let v=(b+1)%1;return v<1/6?m+(d-m)*6*v:v<1/2?d:v<2/3?m+(d-m)*(2/3-v)*6:m};return ls([f(i+1/3),f(i),f(i-1/3)].map(b=>b*255))}function Ge(e,t){return e?t.active?ze(e,t.active):Gi(ze(e,t)):Kt}var Ut="#ffffff",os="#000000";function is(e){let[t,n,r]=jt(e).map(s=>{let o=s/255;return o<=.03928?o/12.92:Math.pow((o+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*r}function as(e,t){let[n,r]=[is(e),is(t)].sort((s,o)=>o-s);return(n+.05)/(r+.05)}function ht(e){return e.startsWith("#")?as(e,Ut)>=as(e,os)?Ut:os:Ut}var er=e=>e===Ut;var M=["Mo","Di","Mi","Do","Fr","Sa","So"],ie=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],us=null,tr=null,ps=null;function cs(e){us=e??null}function T(e,t=us){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(ps!==t||!tr)&&(tr=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),ps=t);let r={};for(let s of tr.formatToParts(n))r[s.type]=Number(s.value);return new Date(r.year??1970,(r.month??1)-1,r.day??1,(r.hour??0)%24,r.minute??0,r.second??0)}catch{return new Date(n.getTime())}}var Wt=()=>T(new Date(Date.now())),R=e=>String(e).padStart(2,"0");function ee(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function q(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${R(Math.floor(t/60))}:${R(t%60)}`}var ds=e=>e.getHours()*60+e.getMinutes(),k=e=>`${e.getFullYear()}-${R(e.getMonth()+1)}-${R(e.getDate())}`;function K(e){let[t,n,r]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,r??1)}var E=e=>(e.getDay()+6)%7;function Z(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var te=(e,t)=>Z(t,(e-E(t)+7)%7),I=e=>`${R(e.getDate())}.${R(e.getMonth()+1)}.`,nr=(e,t)=>Math.round((K(k(e)).getTime()-K(k(t)).getTime())/864e5);function ft(e,t){let n=nr(e,t);return`${n===0?"heute":n===1?"morgen":M[E(e)]}, ${I(e)}`}var ae=e=>`${k(e)}T${R(e.getHours())}:${R(e.getMinutes())}`;function rr(e){let[t="1970-01-01",n="00:00"]=e.split("T"),r=K(t),[s,o]=n.split(":").map(Number);return r.setHours(s??0,o??0,0,0),r}function gt(e){let t=rr(e);return`${M[E(t)]} ${I(t)} ${e.slice(11,16)}`}function Q(e){let t=T(new Date(e));return Number.isNaN(t.getTime())?"":`${R(t.getHours())}:${R(t.getMinutes())}`}function _e(e,t){let n=T(new Date(e));return Number.isNaN(n.getTime())?"":k(n)===k(t)?Q(e):`${M[E(n)]} ${I(n)} ${Q(e)}`}function bt(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${R(t%60)} h`}function ms(e){let t,n=setTimeout(()=>{e(),t=setInterval(e,6e4)},6e4-Date.now()%6e4);return()=>{clearTimeout(n),clearInterval(t)}}var qt={dates:new Map,weekday:null},le=e=>structuredClone(e);function Yt(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Zt=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function hs(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let r=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(r)&&(typeof n.preset=="string"&&n.preset?t.push({t:r,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:r,temp:Number(n.temp)}))}return Zt(t)}function fe(e,t){let n=e??Yt(),r=Array.isArray(n.days)&&n.days.length===7?n.days:Yt().days,s=k(t),o={};for(let[i,a]of Object.entries(n.exceptions).sort(([l],[u])=>l.localeCompare(u)))i>=s&&(o[i]=hs(a));return{enabled:n.enabled,days:r.map(hs),exceptions:o}}function fs(e,t,n,r){let s=fe(t,r);if(!n&&e.stored)return{plan:s,conflict:!0};let o=fe(e.plan,r),i=n?fe(n,r):o,a=!1,l=(b,v)=>JSON.stringify(b)===JSON.stringify(v),u=(b,v,y)=>l(v,b)?y:(!l(y,b)&&!l(y,v)&&(a=!0),v),c=u(o.enabled,s.enabled,i.enabled),d=s.days.map((b,v)=>u(o.days[v],b,i.days[v])??b),m={},f=Object.keys({...o.exceptions,...s.exceptions,...i.exceptions}).sort();for(let b of f){let v=u(o.exceptions[b],s.exceptions[b],i.exceptions[b]);v&&(m[b]=v)}return{plan:{enabled:c,days:d,exceptions:m},conflict:a}}function Gt(e,t){return t.weekday!==null&&t.dates.has(k(e))}function Ie(e,t){return Gt(e,t)?t.dates.get(k(e))??null:null}function Le(e,t,n){let r=Gt(t,n)?n.weekday:E(t);return e.days[r]??[]}function gs(e,t,n){return e.exceptions[k(t)]??Le(e,t,n)}function Ii(e,t,n){for(let r=1;r<=7;r++){let s=gs(e,Z(t,-r),n),o=s[s.length-1];if(o)return o}return null}function De(e,t,n){let r=[],s=0,o=Ii(e,t,n);for(let i of gs(e,t,n)){let a=ee(i.t);a>s&&r.push({from:s,to:a,slot:o}),s=Math.max(s,a),o=i}return r.push({from:s,to:1440,slot:o}),r.filter(i=>i.to>i.from)}function Xe(e,t){let n=ae(t);return e.filter(r=>r.end>n).sort((r,s)=>r.start.localeCompare(s.start))}function vt(e,t){let n=ae(t);return e.find(r=>r.start<=n&&n<r.end)??null}var Se=(e,t)=>e.temps[t]??e.temp;function bs(e,t){let n=`${k(t)}T00:00`,r=`${k(Z(t,1))}T00:00`;if(!(e.start<r&&e.end>n))return null;let s=e.start>n?ee(e.start.slice(11)):0,o=e.end<r?ee(e.end.slice(11)):1440;return o>s?{from:s,to:o}:null}function It(e,t,n){let r=s=>{let o=t.indexOf(s);return o<0?Number.MAX_SAFE_INTEGER:o};return[...e].sort((s,o)=>r(s)-r(o)||n(s).localeCompare(n(o),"de"))}function vs(e,t,n){let r=[...e],s=r.indexOf(t),o=n==="top"?0:s+n;return s<0||o<0||o>=r.length||s===o||(r.splice(s,1),r.splice(o,0,t)),r}function xs(e,t,n){let r=[...e],s=r.indexOf(t),o=Math.max(0,Math.min(r.length-1,n));return s<0||s===o||(r.splice(s,1),r.splice(o,0,t)),r}var Xi="better_thermostat";function Oe(e,t,n){return e.find(r=>r?.platform==="heizplan"&&r.translation_key===n&&r.entity_id.startsWith(`${t}.`))?.entity_id}function $s(e,t){let n=e.entities[t]?.device_id;if(!n)return;let s=Object.values(e.entities).filter(a=>a?.device_id===n).filter(a=>a?.platform==="heizplan"&&a.translation_key==="plan_enabled"&&a.entity_id.startsWith("switch.")),o=s.length===1?s[0]?.entity_id:void 0,i=o?e.states[o]?.state:void 0;return i==="on"||i==="off"?o:void 0}var ys=new WeakMap;function _s(e){let t=ys.get(e);if(!t){t=new Map;for(let n of Object.values(e)){if(n?.platform!=="heizplan"||!n.translation_key)continue;let r=`${n.entity_id.split(".")[0]}.${n.translation_key}`;t.has(r)||t.set(r,n.entity_id)}ys.set(e,t)}return t}function sr(e,t){if(Array.isArray(t.entities))return t.entities;let n=t.exclude??[];return Object.keys(t.all_climate?e.states:e.entities).filter(r=>{if(!r.startsWith("climate."))return!1;let s=e.entities[r];return!t.all_climate&&s?.platform!==Xi?!1:!n.includes(r)&&!s?.hidden})}function Ss(e,t){return sr(e,t).filter(n=>e.states[n])}function se(e,t){let n=e.entities[t],r=n?.area_id;return!r&&n?.device_id&&(r=e.devices[n.device_id]?.area_id),(r?e.areas[r]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function Xt(e,t,n){let r=Object.keys(e.rooms).filter(s=>t(s)&&!e.orphaned.includes(s));return It(r,e.order,n)}function Jt(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var Ji={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]},Qi=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;function ks(e){let t;if(typeof e=="number")t=e;else if(typeof e=="string"&&Qi.test(e.trim()))t=Number(e.trim());else return null;return Number.isFinite(t)?t:null}function ea(e){let t=e;if(typeof t=="string")try{t=JSON.parse(t)}catch{return{}}if(typeof t!="object"||t===null||Array.isArray(t))return{};let n={};for(let[r,s]of Object.entries(t)){let o=ks(s);o!==null&&(n[r.toLowerCase()]=o)}return n}var ta=(e,t,n)=>`${e} ${t??""} ${n??""}`.toLowerCase();function na(e){let t={};for(let[n,r]of e){if(!n.includes("preset")&&!n.includes("voreinstellung"))continue;let s=ks(r);if(s!==null)for(let[o,i]of Object.entries(Ji))t[o]===void 0&&i.some(a=>n.includes(a))&&(t[o]=s)}return t}var ws=new WeakMap;function ra(e,t){let n=ws.get(e.entities);if(!n){n=new Map;for(let[r,s]of Object.entries(e.entities)){let o=s?.device_id;if(!r.startsWith("number.")||!o)continue;let i=n.get(o)??[];i.push(r),n.set(o,i)}ws.set(e.entities,n)}return n.get(t)??[]}function sa(e,t){let n=ea(e.states[t]?.attributes.bt_preset_temperatures),r=e.entities[t]?.device_id;if(!r)return n;let s=[];for(let o of ra(e,r)){let i=e.states[o];i&&s.push([ta(o,e.entities[o]?.translation_key,i.attributes.friendly_name),i.state])}return{...na(s),...n}}function Je(e,t,n){let r=t?.heat[n];return r?r.preset_temperatures:e?sa(e,n):{}}var Qt=(e,t)=>e.states[t]?.attributes.friendly_name??t,oa=e=>e.includes("nearest")||e.includes("nachstgelegen");function As(e){let t=e.entities,n=o=>{let i=t[o]?.translation_key;if(i)return i==="nearest_dist_to_zone"||i==="dist_to_zone";let a=e.states[o]?.attributes;return a?.device_class==="distance"||["km","m","mi","ft"].includes(a?.unit_of_measurement??"")},r=Object.keys(e.states).filter(o=>o.startsWith("sensor.")&&t[o]?.platform==="proximity"&&n(o));r.length||(r=Object.keys(e.states).filter(o=>o.startsWith("sensor.")&&o.endsWith("_distance")&&o.includes("nearest")));let s=o=>t[o]?.translation_key==="nearest_dist_to_zone"||oa(o)?0:1;return r.sort((o,i)=>s(o)-s(i)||o.localeCompare(i))}function en(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function Hs(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function ia(e){return e.replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function Es(e,t,n){let r="notify.mobile_app_";if(!t.startsWith(r))return[];let s=t.slice(r.length);return n.filter(o=>{let i=e.entities[o]?.device_id,a=i?e.devices[i]?.name:void 0;return!!a&&ia(a)===s})}function Cs(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:Qt(e,t)}))}function Rs(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:Qt(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function Ts(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:Qt(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function Ps(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:Qt(e,t)}))}var Ms={away_delay_minutes:{min:0,max:240,step:5,unit:"min"},away_temperature:{min:5,max:22,step:.5,unit:"°C"},override_hours:{min:.5,max:48,step:.5,unit:"h"},preheat_km:{min:.5,max:50,step:.5,unit:"km"},window_minutes:{min:1,max:120,step:1,unit:"min"},window_snooze_minutes:{min:5,max:120,step:5,unit:"min"},window_outdoor_max:{min:-20,max:30,step:1,unit:"°C"},outage_minutes:{min:15,max:1440,step:15,unit:"min"},holiday_weekday:{min:0,max:6,step:1,unit:""},boost_minutes:{min:5,max:180,step:5,unit:"min"},boost_temperature:{min:15,max:30,step:.5,unit:"°C"}};var or=Ms;function zs(e,t,n){let{min:r,max:s,step:o}=or[e],i=Math.round((t+n*o)*10)/10;return Math.max(r,Math.min(s,i))}var tn="Ungültige Konfiguration: „Minimum“ darf nicht über „Maximum“ liegen.",nn=(e,t)=>Number(e)>Number(t);var ge={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},rn=e=>(...t)=>({_$litDirective$:e,values:t}),Qe=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,r){this._$Ct=t,this._$AM=n,this._$Ci=r}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var{I:Cp}=qr;var Ls=e=>e.strings===void 0;var la={},Ds=(e,t=la)=>e._$AH=t;var V=rn(class extends Qe{constructor(e){if(super(e),e.type!==ge.PROPERTY&&e.type!==ge.ATTRIBUTE&&e.type!==ge.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Ls(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===Y||t===h)return t;let n=e.element,r=e.name;if(e.type===ge.PROPERTY){if(t===n[r])return Y}else if(e.type===ge.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return Y}else if(e.type===ge.ATTRIBUTE&&n.getAttribute(r)===t+"")return Y;return Ds(e),t}});var Os={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z","door-open":"M12 3C10.89 3 10 3.89 10 5H3V19H2V21H22V19H21V5C21 3.89 20.11 3 19 3H12M12 5H19V19H12V5M5 11H7V13H5V11Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","weather-night":"M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z","weather-sunny":"M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z","information-outline":"M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",leaf:"M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z",sofa:"M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",run:"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z","baby-face-outline":"M14.5,9.25A1.25,1.25 0 0,1 15.75,10.5A1.25,1.25 0 0,1 14.5,11.75A1.25,1.25 0 0,1 13.25,10.5A1.25,1.25 0 0,1 14.5,9.25M9.5,9.25A1.25,1.25 0 0,1 10.75,10.5A1.25,1.25 0 0,1 9.5,11.75A1.25,1.25 0 0,1 8.25,10.5A1.25,1.25 0 0,1 9.5,9.25M7.5,14H16.5C15.74,15.77 14,17 12,17C10,17 8.26,15.77 7.5,14M1,12C1,10.19 2.2,8.66 3.86,8.17C5.29,5.11 8.4,3 12,3C15.6,3 18.71,5.11 20.15,8.17C21.8,8.66 23,10.19 23,12C23,13.81 21.8,15.34 20.15,15.83C18.71,18.89 15.6,21 12,21C8.4,21 5.29,18.89 3.86,15.83C2.2,15.34 1,13.81 1,12M12,5C8.82,5 6.14,7.12 5.28,10H5A2,2 0 0,0 3,12A2,2 0 0,0 5,14H5.28C6.14,16.88 8.82,19 12,19C15.18,19 17.86,16.88 18.72,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H18.72C17.86,7.12 15.18,5 12,5Z","home-outline":"M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22","wifi-off":"M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z","home-export-outline":"M24 13L20 17V14H11V12H20V9L24 13M4 20V12H1L11 3L18 9.3V10H15.79L11 5.69L6 10.19V18H16V16H18V20H4Z","dots-horizontal":"M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z",reload:"M2 12C2 16.97 6.03 21 11 21C13.39 21 15.68 20.06 17.4 18.4L15.9 16.9C14.63 18.25 12.86 19 11 19C4.76 19 1.64 11.46 6.05 7.05C10.46 2.64 18 5.77 18 12H15L19 16H19.1L23 12H20C20 7.03 15.97 3 11 3C6.03 3 2 7.03 2 12Z","thermometer-lines":"M17 3H21V5H17V3M17 7H21V9H17V7M17 11H21V13H17.75L17 12.1V11M21 15V17H19C19 16.31 18.9 15.63 18.71 15H21M7 3V5H3V3H7M7 7V9H3V7H7M7 11V12.1L6.25 13H3V11H7M3 15H5.29C5.1 15.63 5 16.31 5 17H3V15M15 13V5C15 3.34 13.66 2 12 2S9 3.34 9 5V13C6.79 14.66 6.34 17.79 8 20S12.79 22.66 15 21 17.66 16.21 16 14C15.72 13.62 15.38 13.28 15 13M12 4C12.55 4 13 4.45 13 5V8H11V5C11 4.45 11.45 4 12 4Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};function xt(e,t){e.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}var Vs=e=>customElements.get(e)!==void 0;function x(e,t=""){if(Vs("ha-icon"))return p`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=Os[e];return n?p`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:p`<span class="ic ${t}"></span>`}function et(e){return Vs("ha-switch")?p`<span
      class="swwrap ${e.cls??""}"
      @click=${t=>{t.target===t.currentTarget&&!e.disabled&&e.onChange(!e.checked)}}
      ><ha-switch
        .checked=${V(e.checked)}
        ?disabled=${e.disabled}
        aria-label=${e.label}
        title=${e.title??h}
        @change=${t=>{e.onChange(t.target.checked)}}
      ></ha-switch
    ></span>`:p`<span class="swwrap ${e.cls??""}"
    ><button
      class="switch ${e.checked?"on":""}"
      role="switch"
      aria-checked=${e.checked?"true":"false"}
      aria-label=${e.label}
      title=${e.title??h}
      ?disabled=${e.disabled}
      @click=${()=>{e.onChange(!e.checked)}}
    >
      <span></span></button
  ></span>`}function Ve(e,t,n){let r=e.shadowRoot;return r?new Promise(s=>{let o=document.createElement("dialog");o.className="hpdialog",o.setAttribute("aria-label","Bitte bestätigen");let i=document.createElement("p");i.textContent=t;let a=document.createElement("div");a.className="actions";let l=(c,d,m)=>{let f=document.createElement("button");return f.className=`btn ${m}`,f.textContent=c,f.addEventListener("click",()=>{o.close(String(d))}),f},u=l("Abbrechen",!1,"");a.append(u,l(n,!0,"danger")),o.append(i,a),o.addEventListener("close",()=>{o.remove(),s(o.returnValue==="true")}),o.addEventListener("click",c=>{c.target===o&&o.close("false")}),r.append(o),o.showModal(),u.focus()}):Promise.resolve(confirm(t))}function Ne(e,t,n=!1){e.pending.set(t,n)}var yt=e=>!e.isAdmin;function pe(e,t,n){let r=e.settings?.[t]??!1;return et({checked:r,label:n,disabled:yt(e),onChange:s=>{Ne(e,{[t]:s})}})}function sn(e,t,n){let r=e.settings?.[t];return p`<div class="seg-ctl wrap">
    ${n.map(([s,o])=>p`<button
          class=${s===r?"on":""}
          aria-pressed=${s===r?"true":"false"}
          ?disabled=${yt(e)}
          @click=${()=>{Ne(e,{[t]:s})}}
        >
          ${o}
        </button>`)}
  </div>`}function oe(e,t){let n=e.settings?.[t]??0,{step:r,unit:s}=or[t],o=i=>{let a=e.settings?.[t]??0;Ne(e,{[t]:zs(t,a,i)},!0)};return p`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${yt(e)}
      @click=${()=>{o(-1)}}
    >
      ${x("minus")}
    </button>
    <span class="tnow">${Number.isInteger(r)?n.toFixed(0):$(n)} ${s}</span>
    <button
      aria-label="mehr"
      ?disabled=${yt(e)}
      @click=${()=>{o(1)}}
    >
      ${x("plus")}
    </button>
  </div>`}function Ue(e,t,n,r){let s=e.settings?.[t]??"",o=[...n];return s&&!o.some(i=>i.value===s)&&o.unshift({value:s,label:`${s} (nicht gefunden)`}),p`<select
    class="wide"
    ?disabled=${yt(e)}
    @change=${i=>{let a=i.target;a.blur(),Ne(e,{[t]:a.value})}}
  >
    <option value="" .selected=${V(!s)}>${r}</option>
    ${o.map(i=>p`<option value=${i.value} .selected=${V(i.value===s)}>${i.label}</option>`)}
  </select>`}var pa=5,ua=25,Ns=.5,ca=400,Us=e=>Math.max(pa,Math.min(ua,Math.round(e*10)/10));function da(e){let t=Z(e.now,1);e.absenceDraft={id:"",name:"",start:`${k(t)}T08:00`,end:`${k(Z(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function ma(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=ae(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function Bs(e,t,n=!1){return p`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-Ns)}}
    >
      −
    </button>
    <span class="tnow">${$(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(Ns)}}
    >
      +
    </button>
  </span>`}function Ks(e,t,n){let[r="",s="00:00"]=t[n].split("T"),[o="00",i="00"]=s.split(":"),a=(c,d,m)=>{t[n]=`${c}T${d}:${m}`,e.absenceError=null,e.requestUpdate()},l=new Set(Array.from({length:ca},(c,d)=>k(Z(e.now,d))));l.add(r);let u=new Set(Array.from({length:12},(c,d)=>R(d*5)));return u.add(i),p`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${c=>{a(c.target.value,o,i)}}
    >
      ${[...l].sort().map(c=>{let d=K(c);return p`<option value=${c} .selected=${V(c===r)}>
          ${M[E(d)]} ${I(d)}${d.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${c=>{a(r,c.target.value,i)}}
    >
      ${Array.from({length:24},(c,d)=>p`<option .selected=${V(R(d)===o)}>${R(d)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${c=>{a(r,o,c.target.value)}}
    >
      ${[...u].sort().map(c=>p`<option .selected=${V(c===i)}>${c}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function ha(e,t){let n=e.entities.map(r=>{let s=t.temps[r]!==void 0,o=!!e.data?.rooms[r];return p`<div class="srow uroom">
      <span
        >${e.name(r)}${o?h:p` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${s?p`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([i])=>i!==r)),e.requestUpdate()}}
              >
                ↺
              </button>`:h}
        ${Bs(Se(t,r),i=>{t.temps={...t.temps,[r]:Us(Se(t,r)+i)},e.requestUpdate()},!s)}
      </span>
    </div>`});return p`<div class="ueditor">
    <div class="shead">
      ${t.isNew?"Neue geplante Abwesenheit":"Geplante Abwesenheit bearbeiten"}
    </div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        .value=${V(t.name)}
        @input=${r=>{t.name=r.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${Ks(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${Ks(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${Bs(t.temp,r=>{t.temp=Us(t.temp+r),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n}
    ${e.absenceError?p`<div class="alert" role="alert">${e.absenceError}</div>`:h}
    <div class="chips">
      <button class="primary" @click=${()=>{ma(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function js(e,t){let n=ae(e.now),r=Xe(t.absences,e.now),s=e.absenceDraft,o=r.map(i=>{let a=i.start<=n,l=Object.keys(i.temps).length;return p`<div class="urow ${a?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${x("bag-suitcase")} ${i.name||"Geplante Abwesenheit"}</b>
          <span class="badge ${a?"away":"muted"}">${a?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${gt(i.start)} – ${gt(i.end)} · ${$(i.temp)}
          °C${l?` · ${l} Raum${l>1?"e":""} abweichend`:""}
        </div>
      </div>
      <div class="ubtns">
        <button
          class="ghost"
          @click=${()=>{e.absenceDraft={...structuredClone(i),isNew:!1},e.absenceError=null,e.requestUpdate()}}
        >
          Bearbeiten
        </button>
        <button
          class="ghost danger"
          @click=${()=>{(a||confirm(`Geplante Abwesenheit ${i.name?`„${i.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===i.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(i.id)))}}
        >
          ${a?"Abwesenheit beenden":"Löschen"}
        </button>
      </div>
    </div>`});return p`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${s?h:p`<button
              class="primary small"
              @click=${()=>{da(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${o.length?o:s?h:p`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${s?ha(e,s):h}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${pe(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesend automatisch erkennen“.
    </div>
  </div>`}var ue="1.3.0";function Fs(e){let t=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(e.trim());return t?{core:[Number(t[1]),Number(t[2]),Number(t[3])],pre:t[4]?t[4].split("."):[]}:null}function fa(e,t){let n=Fs(e),r=Fs(t);if(!n||!r)return null;for(let s=0;s<3;s++){let o=n.core[s]??0,i=r.core[s]??0;if(o!==i)return o<i?-1:1}if(n.pre.length===0||r.pre.length===0)return n.pre.length===r.pre.length?0:n.pre.length===0?1:-1;for(let s=0;s<Math.max(n.pre.length,r.pre.length);s++){let o=n.pre[s],i=r.pre[s];if(o===void 0)return-1;if(i===void 0)return 1;if(o===i)continue;return(/^\d+$/.test(o)&&/^\d+$/.test(i)?Number(o)<Number(i):o<i)?-1:1}return 0}function Ws(e,t=ue){if(t==="dev"||e==="")return null;let n=fa(t,e);return n===null||n===0?null:n<0?"reload":"restart"}var ga={reload:"Neue Version installiert – bitte Seite neu laden.",restart:"Neue Version installiert – bitte Home Assistant neu starten."},ba="In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.";function tt(e){return e?p`<div class="alert info offline-note" role="status">${e}</div>`:h}function on(e,t=!0){return p`<div class="alert" role="alert">
    <span>${e}</span>
    ${t?p`<button
            class="btn"
            @click=${()=>{location.reload()}}
          >
            ${x("reload")}Seite neu laden
          </button>`:h}
  </div>`}function ke(e,t=ue){let n=Ws(e.version,t),r=n==="restart";if(re(e))return n?on(ga[n],!r):h;let s=r?"Bitte Home Assistant neu starten.":`Lade die Seite neu. ${ba}`;return on(`Die Karte passt nicht zur Version der Integration (Schnittstelle ${e.api_version}, erwartet ${1}). ${s}`,!r)}function qs(e){let t=e.data,n=e.now,r=t?Xe(t.absences,n):[],s=t?vt(t.absences,n):null,o=t?.entities.active,i=t?.entities.away,a=e.entities.length>0;return p`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?p`${a?p`<button
                      class="icon gear suit ${e.showAbsences?"on":""} ${s?"active":""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${s?" (läuft gerade)":r.length?` (${r.length} geplant)`:""}"
                      aria-expanded=${e.showAbsences?"true":"false"}
                      @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
                    >
                      ${x("bag-suitcase")}${s?p`<span class="dot" aria-hidden="true"></span>`:h}
                    </button>`:h}
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${x("cog")}
              </button>`:h}
      ${t&&i&&a?p`<button
              class="pill ${t.away?"on away":""}"
              title="Zuhause/Abwesend von Hand umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(i))}}
            >
              ${x(t.away?"home-export-outline":"home-outline")}${t.away?"Abwesend":"Zuhause"}
            </button>`:h}
      ${t&&o&&a?et({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(o))}}):h}
    </div>
  </div>`}function Ys(e,t,n=""){return p`<div class="alert ${n}" role=${n?"status":"alert"}>
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${x("close")}</button>
  </div>`}var va={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function xa(e,t){let n=[e.away_source?va[e.away_source]??e.away_source:"",e.away_since?`seit ${_e(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function Zs(e,t){let n=e.now,r=Object.keys(t.thermostats_offline),s=vt(t.absences,n);return p`
    ${tt(e.connectionError)}
    ${e.info?Ys(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):h}
    ${e.error?Ys(e.error,()=>{e.error=null,e.requestUpdate()}):h}
    ${r.length>1||r.some(o=>!e.entities.includes(o))?p`<div class="alert">
            <span
              >${x("alert")} Thermostate offline:
              ${r.map((o,i)=>p`${i?", ":""}<b>${e.name(o)}</b> (seit
                    ${_e(t.thermostats_offline[o]??"",n)})`)}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`:h}
    ${t.orphaned.length?p`<div class="alert">
            ${x("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:h}
    ${t.active?h:p`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${s&&!e.showAbsences?p`<div class="alert info">
            <span
              >${x("bag-suitcase")} Geplante
              Abwesenheit${s.name?` „${s.name}“`:""} bis ${gt(s.end)}
              – Räume mit aktivem Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(s.id))}}
            >
              Abwesenheit beenden
            </button>
          </div>`:h}
    ${t.away&&!s?p`<div class="alert info">
            ${xa(t,n)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:h}
    ${!t.away&&t.away_due?p`<div class="alert info">
            Niemand zu Hause – ab ${_e(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:h}
  `}var ir=600,an=1e4,pn=(e,t)=>e.data?.decisions[t]?.can_boost??!1,wt=e=>typeof e=="number"&&Number.isFinite(e)?e:void 0;function Gs(e,t){return{min:wt(e.min_temp)??t.min_temp,max:wt(e.max_temp)??t.max_temp}}function ya(e,t){let n=wt(e.target_temp_step);return n!==void 0&&n>0?n:t.step}function wa(e,t,n,r){let s=Math.round((e+t*n)/n)*n,o=Math.round(s*100)/100;return Math.max(r.min,Math.min(r.max,o))}var ln=class{constructor(t){this.host=t;this.pending=new Map;this.debounce=new Map;this.hold=new Map;this.presets=new Map}shownPreset(t){return this.presets.get(t)??this.attributes(t)?.preset_mode}setPreset(t,n){this.presets.set(t,n),this.host.run(()=>this.host.api.setPreset(t,n)).then(r=>{if(this.presets.get(t)!==n)return;let s=()=>{this.presets.get(t)===n&&(this.presets.delete(t),this.host.requestUpdate())};!r||this.attributes(t)?.preset_mode===n?s():setTimeout(s,an)})}attributes(t){return this.host.hass?.states[t]?.attributes}shown(t){return this.pending.get(t)??wt(this.attributes(t)?.temperature)}step(t,n){let r=this.attributes(t),s=this.shown(t);if(!r||s===void 0)return;let{config:o}=this.host,i=wa(s,n,ya(r,o),Gs(r,o));this.pending.set(t,i),this.stopHold(t),clearTimeout(this.debounce.get(t)),this.debounce.set(t,setTimeout(()=>{this.send(t)},ir)),this.host.requestUpdate()}send(t){this.debounce.delete(t);let n=this.pending.get(t);n!==void 0&&this.host.run(()=>this.host.api.setTemperature(t,n)).then(r=>{this.pending.get(t)!==n||this.debounce.has(t)||(r?this.reported(t,n)?this.pending.delete(t):this.hold.set(t,setTimeout(()=>{this.hold.delete(t),this.pending.get(t)===n&&this.pending.delete(t),this.host.requestUpdate()},an)):this.pending.delete(t),this.host.requestUpdate())})}reported(t,n){return wt(this.attributes(t)?.temperature)===n}stopHold(t){clearTimeout(this.hold.get(t)),this.hold.delete(t)}sync(){for(let[t,n]of this.presets)this.attributes(t)?.preset_mode===n&&this.presets.delete(t);for(let[t,n]of this.pending)this.hold.has(t)&&this.reported(t,n)&&(this.stopHold(t),this.pending.delete(t))}flush(){for(let t of[...this.debounce.keys()])clearTimeout(this.debounce.get(t)),this.send(t);for(let t of[...this.hold.keys()])this.stopHold(t);this.pending.clear(),this.presets.clear()}};function un(e,t,n){let r=e.name(t),s=e.manual.shown(t),o=e.hass?.states[t]?.attributes??{},i=Gs(o,e.config),a=(l,u,c)=>p`<button
      class="qbtn"
      aria-label="${r} ${u}"
      title="Soll ${u}"
      ?disabled=${s===void 0||(l<0?s<=i.min:s>=i.max)}
      @click=${d=>{d.stopPropagation(),e.manual.step(t,l)}}
    >
      ${x(c)}
    </button>`;return p`<div class="qstep ${n}" role="group" aria-label="Soll ${r} jetzt">
    ${n==="top"?p`<span class="qlbl">Soll jetzt</span>`:h}
    ${a(-1,"kälter","minus")}
    ${n==="top"?p`<span class="tnow"
            ><span class="live-tgt" aria-live="polite">${$(s)}</span> °C</span
          >`:h}
    ${a(1,"wärmer","plus")}
  </div>`}function Is(e,t){let n=Jt(e.hass,t),r=e.presetTemps(t),s=e.manual.shownPreset(t)??"none";return n.length?p`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${o=>{let i=o.target;i.blur(),e.manual.setPreset(t,i.value)}}
    >
      ${["none",...n].map(o=>p`<option value=${o} .selected=${V(s===o)}>
            ${o==="none"?he(o):B({t:"",preset:o},r)}
          </option>`)}
    </select>
  </div>`:p`<div class="nowctl"><span class="sub">Keine Presets</span></div>`}var $a=(e,t)=>JSON.stringify(e)===JSON.stringify(t),cn=class{constructor(t){this.host=t;this.values=new Map;this.unsent=new Set}apply(t){return this.values.size?{...t,...Object.fromEntries(this.values)}:t}set(t,n=!1){for(let[r,s]of Object.entries(t))this.values.set(r,s),this.unsent.add(r);clearTimeout(this.timer),n?this.timer=setTimeout(()=>{this.send()},ir):this.send(),this.host.requestUpdate()}async send(){let t=[...this.unsent].map(o=>[o,this.values.get(o)]);if(this.unsent.clear(),!t.length)return;let n=await this.host.run(()=>this.host.api.setSettings(Object.fromEntries(t))),r=([o,i])=>!this.unsent.has(o)&&this.values.get(o)===i,s=o=>{for(let[i]of o.filter(r))this.values.delete(i);this.host.requestUpdate()};n?(this.sync(),setTimeout(()=>{s(t)},an)):s(t)}sync(){let t=this.host.data?.settings;for(let[n,r]of this.values)!this.unsent.has(n)&&$a(t?.[n],r)&&this.values.delete(n)}flush(){clearTimeout(this.timer),this.send()}};var _a=(e,t=15)=>Math.round(e/t)*t;function dn(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function $t(e,t,n=15){let r=e[t-1],s=e[t+1],o=r===void 0?n:Math.ceil((r+n)/n)*n,i=s===void 0?1440-n:Math.floor((s-n)/n)*n;return{min:o,max:i}}function ar(e,t,n){let{min:r,max:s}=$t(e,t);return r>s?e[t]??0:Math.max(r,Math.min(s,_a(n)))}var Xs=(e,t,n)=>ar(e,t,(e[t]??0)+n);function Js(e,t){let n=0;for(let r of t)e>r&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var Qs="important",Sa=" !"+Qs,lr=rn(class extends Qe{constructor(e){if(super(e),e.type!==ge.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${r};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let r of this.ft)t[r]==null&&(this.ft.delete(r),r.includes("-")?n.removeProperty(r):n[r]=null);for(let r in t){let s=t[r];if(s!=null){this.ft.add(r);let o=typeof s=="string"&&s.endsWith(Sa);r.includes("-")||o?n.setProperty(r,o?s.slice(0,-11):s,o?Qs:""):n[r]=s}}return Y}});var ka="9999-12-31T23:59",pr=e=>`${e/1440*100}%`,Aa=e=>Math.max(200,e-(e<560?76:110));function Ha(e,t,n){let r=[],s=e;for(let o of n)o.to<=s||o.from>=t||(o.from>s&&r.push({from:s,to:o.from}),s=Math.max(s,o.to));return s<t&&r.push({from:s,to:t}),r}function Ea(e){let t=[];for(let n of[...e].sort((r,s)=>r.from-s.from)){let r=t[t.length-1];r&&n.from<=r.to?r.to=Math.max(r.to,n.to):t.push({...n})}return t}function mn(e,t,n){let r=e.override?.(t)??null,s=ae(e.now),o=r?r.until?ae(T(r.until)):ka:"";return Xe(e.absences(t)??[],e.now).flatMap(i=>(r?[{...i,end:i.end<s?i.end:s},{...i,start:i.start>o?i.start:o}].filter(l=>l.start<l.end):[i]).flatMap(l=>{let u=bs(l,n);return u?[{absence:l,part:u}]:[]}))}var ur=e=>`${Number.isInteger(e)?e:$(e)} Grad`.replace(".",",");function eo(e,t,n,r,s){let o=e.presetTemps(t),i=De(n,r,e.holidays),a=i.map((u,c)=>{let d=u.slot,m=d?U(d)?`${he(d.preset)}${o[d.preset]!==void 0?` ${ur(o[d.preset])}`:""}`:ur(d.temp):"ohne Vorgabe";return c===i.length-1&&i.length>1?`ab ${q(u.from)} ${m}`:`bis ${u.to===1440?"24:00":q(u.to)} ${m}`}),l=mn(e,t,r).map(({absence:u,part:c})=>`geplante Abwesenheit${u.name?` ${u.name}`:""} von ${q(c.from)} bis ${c.to===1440?"24:00":q(c.to)}, ${ur(Se(u,t))}`);return`${s}: ${[...a,...l].join(", ")}.`}function Ca(e){return p`${e.icon?x(e.icon):h}${e.text?p`<b>${e.text}</b>`:h}`}function Ae(e,t,n,r,{live:s,big:o,labels:i=!0}){let a=e.now,l=ds(a),u=e.scheme,c=e.presetTemps(t),d=Aa(e.width),m=mn(e,t,r),f=Ea(m.map(g=>g.part)),b=ae(a),v=s&&m.some(g=>g.absence.start<=b&&b<g.absence.end),y=De(n,r,e.holidays).map(g=>{let S=(g.to-g.from)/1440*100,A=B(g.slot,c),C=s&&!v&&l>=g.from&&l<g.to,w=i?Ha(g.from,g.to,f).sort((we,Rt)=>Rt.to-Rt.from-(we.to-we.from))[0]:void 0,P=w?(w.to-w.from)/1440*d:0,L=w?es(g.slot,c).find(we=>ts(we,P)):void 0,D=w&&(w.from!==g.from||w.to!==g.to),xe=C&&g.slot?Ge(g.slot,u):ze(g.slot,u),at=ht(xe),Ct=["seg",g.slot?"":"none",er(at)?"":"dark",s?C?"cur":"rest":""].join(" "),H=g.to===1440?"24:00":q(g.to),ye=w&&D?`left:${(w.from-g.from)/(g.to-g.from)*100}%;width:${(w.to-w.from)/(g.to-g.from)*100}%`:"";return p`<div
      class=${Ct}
      style=${lr({left:pr(g.from),width:`${S}%`,background:xe,color:at})}
      title="${q(g.from)}–${H} · ${A}${C?" (jetzt)":""}"
    >
      ${L?p`<span class="sl ${D?"part":""}" style=${ye||h}>${Ca(L)}</span>`:h}
    </div>`}),_=m.map(({absence:g,part:S})=>{let A=(S.to-S.from)/1440*100,C=Se(g,t),w=s&&g.start<=b&&b<g.end,P=w?Ge({t:"00:00",temp:C},u):ze({t:"00:00",temp:C},u),L=ht(P),D=Ze(C),xe=i&&(S.to-S.from)/1440*d>=D.length*6.6+Qn+12;return p`<div
      class="seg uov ${er(L)?"":"dark"} ${w?"cur":""}"
      style=${lr({left:pr(S.from),width:`${A}%`,backgroundColor:P,color:L})}
      title="${g.name||"Geplante Abwesenheit"} · ${$(C)} °C"
    >
      ${xe?p`<span class="sl">${x("bag-suitcase")}<b>${D}</b></span>`:h}
    </div>`});return p`<div class="bar ${s?"live":""} ${o?"big":""}">
    <div class="segs">${y}${_}</div>
    ${s?p`<div class="now" style="left:${pr(l)}"></div>`:h}
  </div>`}function nt(){return p`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>p`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var Ra={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},to=e=>`${e/1440*100}%`;function Ta(e,t){return`${e.t} · ${B(e,t)}`}function no(e,t,n,r){let o=e.editSlots(t)[n];if(!o||ee(o.t)===r)return;let i=e.dragHint[t]?.before??o.t;o.t=q(r),e.dragHint[t]={t:o.t,before:i},e.requestUpdate()}function ro(e,t){return e.editSlots(t).map(n=>ee(n.t))}function so(e,t,n,r,s,o){let i=e.presetTemps(t),a=e.dragging?.entityId===t?e.dragging.index:-1,l=(m,f)=>{let b=m.currentTarget,v=b.parentElement?.getBoundingClientRect();if(!v||m.pointerType==="mouse"&&m.button!==0)return;m.preventDefault(),b.setPointerCapture(m.pointerId),b.focus(),e.dragging={entityId:t,index:f},e.requestUpdate();let y=g=>{let S=ro(e,t);no(e,t,f,ar(S,f,dn(g.clientX,v.left,v.width)))},_=()=>{b.removeEventListener("pointermove",y),b.removeEventListener("pointerup",_),b.removeEventListener("pointercancel",_),b.removeEventListener("lostpointercapture",_),e.dragging&&(e.dragging=null,e.requestUpdate())};b.addEventListener("pointermove",y),b.addEventListener("pointerup",_),b.addEventListener("pointercancel",_),b.addEventListener("lostpointercapture",_)},u=(m,f)=>{let b=ro(e,t),v,y=Ra[m.key];y!==void 0?v=Xs(b,f,y):m.key==="Home"?v=$t(b,f).min:m.key==="End"&&(v=$t(b,f).max),v!==void 0&&(m.preventDefault(),no(e,t,f,v))},c=o[a],d=c?ee(c.t):null;return p`<div class="daybar">
    <div class="track">
      ${Ae(r,t,n,s,{live:!1,big:!0})}
      ${d!==null?Array.from({length:9},(m,f)=>d-60+f*15).filter(m=>m>0&&m<1440).map(m=>p`<i class="snap" style="left:${to(m)}"></i>`):h}
      ${o.map((m,f)=>{let b=ee(m.t);if(b<=0)return h;let{min:v,max:y}=$t(o.map(g=>ee(g.t)),f),_=Ta(m,i);return p`<div
          class="knob ${a===f?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${f+1}"
          aria-orientation="horizontal"
          aria-valuemin=${v}
          aria-valuemax=${y}
          aria-valuenow=${b}
          aria-valuetext="${m.t} Uhr"
          style="left:${to(b)}"
          @pointerdown=${g=>{l(g,f)}}
          @keydown=${g=>{u(g,f)}}
        >
          <span class="tip live" role="tooltip">${_}</span>
        </div>`})}
    </div>
    ${nt()}
  </div>`}var Pa={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},io=20,oo=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Ma(e){let t=new Set(Array.from({length:12},(n,r)=>R(r*5)));return t.add(e),[...t].sort()}function rt(e,t,n,r){let s=e.editSlots(t);r?s[n]=r:s.splice(n,1),Zt(s),e.requestUpdate()}function za(e,t,n,r){let s=Jt(e.hass,t),o=e.presetTemps(t),[i="00",a="00"]=n.t.split(":"),l=(m,f)=>{rt(e,t,r,{...n,t:`${m}:${f}`})},u=m=>{U(n)||rt(e,t,r,{t:n.t,temp:oo(e,n.temp+m)})},c=e.dragHint[t],d=()=>{c&&(rt(e,t,r,{...n,t:c.before}),delete e.dragHint[t],e.requestUpdate())};return p`<div class="slot ${U(n)?"preset":""}">
    <span class="dot" style="background:${ze(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${m=>{l(m.target.value,a)}}
      >
        ${Array.from({length:24},(m,f)=>p`<option .selected=${V(R(f)===i)}>${R(f)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${m=>{l(i,m.target.value)}}
      >
        ${Ma(a).map(m=>p`<option .selected=${V(m===a)}>${m}</option>`)}
      </select>
    </span>
    ${s.length?p`<select
            class="kind"
            aria-label="Art"
            @change=${m=>{let f=m.target.value;rt(e,t,r,f==="__temp"?{t:n.t,temp:U(n)?io:n.temp}:{t:n.t,preset:f})}}
          >
            <option value="__temp" .selected=${V(!U(n))}>Temperatur</option>
            ${s.map(m=>p`<option value=${m} .selected=${V(U(n)&&n.preset===m)}>
                  ${B({t:"",preset:m},o)}
                </option>`)}
          </select>`:h}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${i}:${a} löschen"
      @click=${()=>{rt(e,t,r,null)}}
    >
      ${x("close")}
    </button>
    ${U(n)?h:p`<span class="slbl">Temperatur</span>
            <div class="stepper">
              <button
                aria-label="kälter"
                @click=${()=>{u(-e.config.step)}}
              >
                ${x("minus")}
              </button>
              <input
                class="tval"
                inputmode="decimal"
                aria-label="Temperatur"
                .value=${V($(n.temp))}
                @change=${m=>{let f=parseFloat(m.target.value.replace(",","."));Number.isNaN(f)?e.requestUpdate():rt(e,t,r,{t:n.t,temp:oo(e,f)})}}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${()=>{u(e.config.step)}}
              >
                ${x("plus")}
              </button>
            </div>`}
    ${c?.t===n.t?p`<div class="dhint">
            ${x("pencil")}<span>gezogen, vorher ${c.before}</span>
            <button class="link small" @click=${d}>Rückgängig</button>
          </div>`:h}
  </div>`}function La(e,t){let n=e.editSlots(t),r=n[n.length-1],s=r?q(Math.min(ee(r.t)+60,1439)):"12:00";n.push(r&&U(r)?{t:s,preset:r.preset}:{t:s,temp:r&&!U(r)?r.temp:io}),Zt(n),e.requestUpdate()}function Da(e,t,n){let r=e.copyTargets[t]??=new Set;return p`<div class="copy">
    <span class="lbl">${M[n]} kopieren nach</span>
    <div class="chips">
      ${M.map((s,o)=>p`<button
            class="chip ${r.has(o)?"on":""}"
            ?disabled=${o===n}
            @click=${()=>{r.has(o)?r.delete(o):r.add(o),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Pa).map(([s,o])=>p`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(o.filter(i=>i!==n)),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!r.size}
        @click=${()=>{let s=e.draft(t),o=s.days[n]??[];for(let i of r)s.days[i]=le(o);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function cr(e,t,n){let r=e.edit[t];if(!r)return p``;let s=e.now,{day:o}=r,i=r.date!==null,a=r.date?K(r.date):te(o,s),l=k(te(o,s))===k(a),u=Ie(a,e.holidays),c=i?n.exceptions[r.date??""]??Le(n,a,e.holidays):n.days[o]??[],d=l?p`<div class="seg-ctl">
        <button
          class=${i?"":"on"}
          aria-pressed=${i?"false":"true"}
          @click=${()=>{e.edit[t]={day:o,date:null},e.requestUpdate()}}
        >
          Jeden ${ie[o]}
        </button>
        <button
          class=${i?"on":""}
          aria-pressed=${i?"true":"false"}
          @click=${()=>{e.openEdit(t,o,k(te(o,s)))}}
        >
          Nur ${ft(a,s)}
        </button>
      </div>`:p`<div class="ed-title">
        Ausnahme ${ie[E(a)]}, ${I(a)}${a.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${x("close")}
        </button>
      </div>`,m=i?p`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${ie[E(a)]},
          ${I(a)}${u?` (Feiertag: ${u})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let f=r.date??"",b=e.draft(t).exceptions;delete b[f],e.edit[t]=k(te(o,s))===f?{day:o,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Da(e,t,o);return p`<div class="editor ${i?"ex":""}">
    ${d}
    ${!i&&e.holidays.weekday===o?p`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:h}
    ${c.length?c.map((f,b)=>za(e,t,f,b)):p`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{La(e,t)}}
    >
      ${x("plus")}Zeitfenster
    </button>
    ${m}
  </div>`}function ao(e,t,n){let r=e.edit[t],s=Object.keys(n.exceptions).sort(),o=e.now,i=Array.from({length:60},(l,u)=>Z(o,u)).filter(l=>!s.includes(k(l))),a=r?.date&&k(te(r.day,o))!==r.date;return p`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${s.length?s.map(l=>p`<button
                  class="chip exchip ${r?.date===l?"on":""}"
                  @click=${()=>{e.openEdit(t,E(K(l)),l)}}
                >
                  ${x("pencil")}${ft(K(l),o)}
                </button>`):p`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${l=>{let u=l.target,c=u.value;u.value="",c&&e.openEdit(t,E(K(c)),c)}}
      >
        <option value="">+ Datum wählen …</option>
        ${i.map(l=>p`<option value=${k(l)}>
              ${M[E(l)]}, ${I(l)}${Gt(l,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${a?cr(e,t,n):h}`}function lo(e,t,n,r){let s=e.edit[t];if(!s)return p``;let o=e.now,i=e.data?.rooms[t],a=e.isDirty(t),l=e.busy[t]??!1,u=s.date?K(s.date):te(s.day,o),c=s.date?n.exceptions[s.date]??Le(n,u,e.holidays):n.days[s.day]??[],d=s.date?E(u):s.day,m=s.date?n:{...n,exceptions:{}},f=s.date?e.timeline:{...e.timeline,holidays:qt},b=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()},v=()=>{if(!a){b();return}Ve(e,`Änderungen am Plan für ${e.name(t)} verwerfen?`,"Änderungen verwerfen").then(y=>{y&&b()})};return p`<div class="week editing">
    <div class="tabs" role="group" aria-label="Wochentag">
      ${M.map((y,_)=>p`<button
            type="button"
            class="tab ${_===d?"on":""}"
            aria-pressed=${_===d?"true":"false"}
            aria-label=${ie[_]??y}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:_,date:null},e.requestUpdate()}}
          >
            ${y}
          </button>`)}
    </div>
    ${so(e,t,m,f,u,c)}
    ${cr(e,t,n)} ${ao(e,t,n)}
    <details class="more">
      <summary>${x("dots-horizontal")}Mehr</summary>
      <div class="morebody">
        <select
          aria-label="Wochenplan übernehmen"
          @change=${y=>{let _=y.target;_.value&&(e.draft(t).days=structuredClone(e.plan(_.value).days)),_.value="",e.requestUpdate()}}
        >
          <option value="">Wochenplan übernehmen von …</option>
          ${r.filter(y=>y!==t).map(y=>p`<option value=${y}>${e.name(y)}</option>`)}
        </select>
        ${i&&e.isAdmin?p`<button
                class="btn danger"
                @click=${()=>{Ve(e,`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,"Plan löschen").then(y=>{y&&(delete e.drafts[t],e.save(t,null))})}}
              >
                ${x("delete-outline")}Plan löschen
              </button>`:h}
      </div>
    </details>
    <div class="footbar">
      <button class="btn" @click=${v}>Abbrechen</button>
      <button
        class="btn primary savebtn"
        ?disabled=${!(a||!i)||l}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${l?"Speichert …":i?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}var po="Vorlage – nicht aktiv";function _t(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function hn(e,t,n,r,s){return{hasPlan:!!e.rooms[n],offlineSince:e.thermostats_offline[n],unavailableSince:Ye.includes(t.state)?t.last_changed:void 0,absenceEnd:vt(e.absences,r)?.end,now:r,presetTemps:s}}function uo(e,t){let n=T(e);return`bis ${k(n)===k(t)?"":`${M[E(n)]} `}${Q(e)}`}function co(e,t){return{badge:{kind:"offline",icon:"alert",text:`offline seit ${_e(e,t)}`,hint:"Thermostat offline – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist."}}}function Oa(e,t){let n=rr(e);return`bis ${k(n)===k(t)?"":`${M[E(n)]} `}${e.slice(11,16)}`}function mo(e,t){if(t.absenceEnd)return e===null?"Geplante Abwesenheit gilt erst nach „Manuell beenden“":`danach geplante Abwesenheit ${Oa(t.absenceEnd,t.now)}`}function fn(e,t){let{now:n,presetTemps:r}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return co(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:po}};switch(e.status){case"offline":return co(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:po}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{note:mo(e.until,t),badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${Q(e.until??"")}`},reset:"Boost beenden"};case"manual":return{note:mo(e.until,t),badge:{kind:"hand",icon:"hand-back-right",text:e.until===null?"Manuell, ohne Ende":`Manuell ${uo(e.until,n)}`},reset:"Manuell beenden"};case"absence":{let s=_t(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:e.until?uo(e.until,n):"Geplante Abwesenheit"},current:{slot:s,label:B(s,r)}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let s=_t(e.target),o={current:{slot:s,label:B(s,r)}};if(e.next_at){let i=T(e.next_at),a=nr(i,n)>0?`${M[E(i)]} `:"ab ";o.next=`${a}${Q(e.next_at)} ${B(_t(e.next_target),r)}`}return o}}}var Va={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Geplante Abwesenheit",away:"Abwesend",offline:"Offline",paused:"Pausiert",no_plan:"Kein Plan"},dr=e=>Va[e]??e;var St=864e5,ho=36e5,Na=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function ne(e){let t=e-Na(T(e));for(let n=0;n<2;n++){let r=T(t),s=r.getHours()*60+r.getMinutes();if(s===0&&r.getSeconds()===0)break;s>720&&(s-=1440),t-=s*6e4}return t}function mr(e){return ne(ne(e)-6*St+2*ho)}var gn=e=>ne(ne(e)+St+2*ho);function Be(e,t){if(t>=1440)return gn(e);let n=e+t*6e4;for(let r=0;r<2;r++){let s=T(n),o=t-(s.getHours()*60+s.getMinutes());if(o===0)break;n+=o*6e4}return n}var kt=e=>e==="heating"||e==="preheating";function fo(e,t,n){let r={},s=(l,u)=>{let c=Math.max(l,t);for(;c<u;){let d=Math.min(u,Math.max(gn(c),c+1e3)),m=k(T(c));r[m]=(r[m]??0)+(d-c),c=d}},o=null,i=!1,a=null;for(let l of e){let u=l.lu!==void 0?l.lu*1e3:Date.parse(l.last_updated??l.last_changed??""),c=l.a??l.attributes;c&&"hvac_action"in c&&(a=c.hvac_action);let d=l.s??l.state??"",m=kt(a)&&!Ye.includes(d)&&d!=="off";o!==null&&i&&s(o,u),o=u,i=m}return o!==null&&i&&s(o,n),{days:r,rows:e.length}}function go(e,t){return Array.from({length:7},(n,r)=>{let s=Z(t,r-6);return{date:s,ms:e.days[k(s)]??0}})}var Ua=["temperature","current_temperature","hvac_action"];function Ba(e){return e.map(t=>{let n=t.a??t.attributes??{},r={};for(let o of Ua)o in n&&(r[o]=n[o]);return{lu:t.lu??Date.parse(t.last_updated??t.last_changed??"")/1e3,s:t.s??t.state??"",a:r}})}async function bo(e,t,n,r){let s=r==="7d"?mr(n):ne(n),o=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return{rows:Ba(o[t]??[]),start:s}}function xo(e,t){return{from:e==="today"?ne(t):mr(t),to:gn(t)}}var Ka=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),vo=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function hr(e,t,n,r){let s=Math.max(e,n),o=Math.min(t,r);return o>s?[s,o]:null}function ja(e,t,n,r){let s=Math.min(n,r),o=[],i=[],a=[],l=null,u=0,c=null,d=[],m=null,f=null,b=null,v=g=>{if(l===null)return;let S=hr(u,g,t,s);S&&o.push({from:S[0],to:S[1],v:l})},y=g=>{if(c===null)return;let S=hr(c,g,t,s);S&&a.push(S),c=null},_=g=>{let S=d[d.length-1];S&&(S.t<g&&d.push({t:g,v:S.v}),i.push(d)),d=[]};for(let g of e){let S=Ka(g);if(Number.isNaN(S)||S>s)continue;let A=g.a??g.attributes??{};"temperature"in A&&(m=A.temperature),"current_temperature"in A&&(f=A.current_temperature),"hvac_action"in A&&(b=A.hvac_action);let C=g.s??g.state??"",w=Ye.includes(C),P=w?null:vo(m);P!==l&&(v(S),l=P,u=S);let L=!w&&C!=="off"&&kt(b);L&&c===null?c=S:L||y(S);let D=w?null:vo(f);D===null?_(S):S>=t?d[d.length-1]?.v!==D&&d.push({t:S,v:D}):d=[{t,v:D}]}return v(s),y(s),_(s),{from:t,to:n,now:r,soll:o,ist:i,heating:a}}function yo(e,t,n,r,s,o,i){if(!e)return[];let a=[];for(let l of De(e,t,r)){let u=l.slot;if(!u)continue;let c=U(u)?s[u.preset]:u.temp;if(c===void 0)continue;let d=hr(Be(n,l.from),Be(n,l.to),o,i);d&&a.push({from:d[0],to:d[1],v:c})}return a}function wo(e,t,n,r,s=[]){let o=ja(e,t,n,r),i=[...o.soll.map(a=>a.v),...s.map(a=>a.v),...o.ist.flatMap(a=>a.map(l=>l.v))];return{...o,planned:s,min:i.length?Math.min(...i):18,max:i.length?Math.max(...i):22}}function bn(e,t){let n=Math.floor(e-.5),r=Math.ceil(t+.5);if(r-n<4){let i=4-(r-n);n-=Math.floor(i/2),r+=Math.ceil(i/2)}let s=r-n>8?2:1;n=Math.floor(n/s)*s,r=Math.ceil(r/s)*s;let o=[];for(let i=n;i<=r;i+=s)o.push(i);return{lo:n,hi:r,ticks:o}}function $o(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function _o(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!r||!s||t<r.t||t>s.t)continue;let o=r.v;for(let i of n){if(i.t>t)break;o=i.v}return o}return null}var G=j`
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
`;var fr=36e5,Fa=6e4,F={left:34,right:12,top:12,bottom:46},Wa=[{id:"today",label:"Heute"},{id:"7d",label:"7 Tage"}],gr=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function So(e,t,n){let r="",s=null;for(let o of e){let i=s!==null&&Math.abs(s-o.from)<1e3;r+=`${i?"L":r?" M":"M"}${t(o.from).toFixed(1)},${n(o.v).toFixed(1)} L${t(o.to).toFixed(1)},${n(o.v).toFixed(1)}`,s=o.to}return r}function Ya(e){let t=T(e);return`${M[E(t)]} ${R(t.getHours())}:${R(t.getMinutes())}`}var vn=class extends O{constructor(){super(...arguments);this.history=[];this.range="today";this.planned=[];this.width=300;this.hover=null;this.memoKey="";this.data=null;this.memoNow=0;this.frame=0;this.pending=null;this.current={from:0,to:1}}static{this.styles=G}static get properties(){return{history:{attribute:!1},range:{attribute:!1},planned:{attribute:!1},width:{type:Number},hover:{state:!0}}}willUpdate(n){let s=`${Math.floor(Date.now()/Fa)}|${this.range}|${JSON.stringify(this.planned)}`;if(n.has("history")||s!==this.memoKey||!this.data){let o=Date.now(),{from:i,to:a}=xo(this.range,o);this.current={from:i,to:a},this.memoNow=o,this.memoKey=s,this.data=wo(this.history,i,a,o,this.planned)}}disconnectedCallback(){super.disconnectedCallback(),cancelAnimationFrame(this.frame)}moveHover(n){this.pending=n,!this.frame&&(this.frame=requestAnimationFrame(()=>{this.frame=0,this.hover=this.pending}))}render(){let n=this.data;if(!n)return p``;let{from:r,to:s}=this.current,o=this.memoNow,i=this.range,a=Math.max(260,this.width),l=a<420?190:210,u=a-F.left-F.right,c=l-F.top-F.bottom,d=bn(n.min,n.max),m=w=>F.left+(w-r)/(s-r)*u,f=w=>F.top+(1-(w-d.lo)/(d.hi-d.lo))*c,b=this.hover,v=[];if(i==="today")for(let w=0;w<=8;w++){let P=w*3,L=Be(r,P*60);v.push(z`<line class="cg" x1=${m(L)} x2=${m(L)} y1=${F.top} y2=${F.top+c} />
        <text class="cx" x=${m(L)} y=${l-26} text-anchor="middle">${P}</text>`)}else for(let w=0;w<=7;w++){let P=w===7?s:Be(ne(r+w*St+2*fr),0);if(v.push(z`<line class="cg" x1=${m(P)} x2=${m(P)} y1=${F.top} y2=${F.top+c} />`),w<7){let L=w===6?s:Be(ne(r+(w+1)*St+2*fr),0),D=M[E(T(P+12*fr))];v.push(z`<text class="cx" x=${m((P+L)/2)} y=${l-26} text-anchor="middle">${D}</text>`)}}let y=d.ticks.map(w=>z`<text class="cy" x=${F.left-6} y=${f(w)+3.5} text-anchor="end">${w}°</text>`),_=n.ist.map(w=>z`<path class="ist" d=${gr(w.map(P=>({x:m(P.t),y:f(P.v)})))} />`),g=l-16,S=n.heating.map(([w,P])=>z`<rect class="heat" x=${m(w)} y=${g} width=${Math.max(2,m(P)-m(w))} height="4" rx="2"><title>Thermostat heizt</title></rect>`),A=o>=r&&o<=s,C=`Soll und Ist ${i==="today"?"heute":"der letzten 7 Tage"}`;return p`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${Wa.map(w=>p`<button
                class=${i===w.id?"on":""}
                aria-pressed=${i===w.id?"true":"false"}
                @click=${()=>{this.dispatchEvent(new CustomEvent("range-change",{detail:w.id}))}}
              >
                ${w.label}
              </button>`)}
        </div>
      </div>
      <svg
        class="csvg"
        viewBox="0 0 ${a} ${l}"
        width=${a}
        height=${l}
        role="img"
        aria-label=${C}
        @pointermove=${w=>{let P=w.currentTarget.getBoundingClientRect(),L=(w.clientX-P.left)/P.width*a,D=r+(L-F.left)/u*(s-r);this.moveHover(D>=r&&D<=Math.min(s,o)?D:null)}}
        @pointerleave=${()=>{this.moveHover(null)}}
      >
        ${v}${y}
        <path class="soll plan" d=${So(n.planned,m,f)} />
        <path class="soll" d=${So(n.soll,m,f)} />
        ${_}${S}
        ${A?z`<line class="cnow" x1=${m(o)} x2=${m(o)} y1=${F.top} y2=${F.top+c} />`:h}
        ${b!==null?qa(n,b,m,a,F.top,c):h}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${n.planned.length?p`<span><i class="lplan"></i>Plan (noch kommend)</span>`:h}
      </div>
      ${this.history.length?h:p`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`}
    </div>`}};function qa(e,t,n,r,s,o){let i=$o(e.soll,t),a=_o(e.ist,t),l=`${Ya(t)} · Soll ${$(i)}° · Ist ${$(a)}°`,u=l.length*7+14,c=Math.max(2,Math.min(r-u-2,n(t)-u/2));return z`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${s} y2=${s+o} />
    <g class="ctip"><rect x=${c} y="0" width=${u} height="20" rx="6" />
    <text x=${c+7} y="14">${l}</text></g>`}var Za=600*1e3;function ko(e,t){let n=e.stats[t],r=e.chartRange[t]??"today",s=n?.range==="7d"||n?.range===r;if(!e.hass||n&&(n.loading||s&&Date.now()-n.at<Za))return;e.stats[t]={...n,loading:!0,at:n?.at??0};let o=Date.now();bo(e.hass,t,o,r).then(({rows:i,start:a})=>{e.stats[t]={loading:!1,at:Date.now(),range:r,history:i,stats:fo(i,a,o)},e.requestUpdate()},i=>{e.stats[t]={loading:!1,at:Date.now(),range:r,error:J(i)},e.requestUpdate()})}function Ao(e,t){let n=e.stats[t];if(n?.error)return p`<div class="stats sub">
      ${x("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let r=n?.stats,s=e.chartRange[t]??"today";if(!r||s==="7d"&&n.range!=="7d")return p`<div class="stats sub">${x("fire")} Heizdauer wird geladen …</div>`;if(!r.rows)return p`<div class="stats sub">
      ${x("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let o=go(r,e.now);if(s==="today")return p`<div class="stats">
      <div class="stxt">
        ${x("fire")} Heizdauer heute <b>${bt(o[o.length-1]?.ms??0)}</b>
      </div>
    </div>`;let i=o.reduce((l,u)=>l+u.ms,0),a=o[o.length-1]?.ms??0;return p`<div class="stats">
    <div class="stxt">
      ${x("fire")} Heizdauer heute <b>${bt(a)}</b> · 7 Tage <b>${bt(i)}</b>
      <span class="sub">(Ø ${bt(i/7)}/Tag)</span>
    </div>
  </div>`}function Ho(e,t){let n=e.stats[t],r=Date.now(),s=p`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;if(n?.error)s=h;else if(n?.stats&&n.history){let o=yo(e.stored(t),e.now,ne(r),e.holidays,e.presetTemps(t),r,Number.MAX_SAFE_INTEGER);s=p`<heizplan-chart
      .history=${n.history}
      .range=${e.chartRange[t]??"today"}
      .planned=${o}
      .width=${e.width-52}
      @range-change=${i=>{e.chartRange[t]=i.detail,e.requestUpdate()}}
    ></heizplan-chart>`}return p`${s}${Ao(e,t)}`}function Eo(e,t,n){let r=E(e);return M.map((s,o)=>{let i=te(o,e),a=k(i);return{day:o,date:i,key:a,isToday:o===r,holiday:Ie(i,n),exception:t.exceptions[a]!==void 0}})}function Co(e,t){let n=[`${M[e.day]} ${I(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${ie[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}function Ro(e,t,n,r,s,o,i){for(let{absence:u,part:c}of s)if(i>=c.from&&i<c.to){let d=`${$(Se(u,o))} °C`;return u.name?`${u.name} · ${d} (geplante Abwesenheit)`:`Geplante Abwesenheit · ${d}`}let a=De(t,e.date,n).find(u=>i>=u.from&&i<u.to);if(!a)return null;let l=a.to===1440?"24:00":q(a.to);return`${q(a.from)}–${l} · ${B(a.slot,r)}`}var Ga=(e,t)=>`tip-${e.replace(/\W/g,"_")}-${t}`,Ia=[3,6,9,12,15,18,21];function To(e,t,n,r){let s=e.folds[t]??!1;return p`<details
    class="fold"
    ?open=${s}
    @toggle=${o=>{let i=o.currentTarget.open;i!==(e.folds[t]??!1)&&(e.folds[t]=i,e.requestUpdate())}}
  >
    <summary>${n}${x("chevron-down","fchev")}</summary>
    ${s?r():h}
  </details>`}function Po(e,t,n,r){let s=e.now,o=e.data?.rooms[t],i=Eo(s,n,e.holidays),a=Z(s,1),l=e.data?.settings.boost_minutes??30;return p`<div class="week">
    ${r?un(e,t,"top"):h}
    <div class="wk">
      ${i.map((u,c)=>{let d=Co(u,e.holidays),m=mn(e.timeline,t,u.date),f=m.length>0,b=e.weekPick?.entityId===t&&e.weekPick.day===u.day?e.weekPick:null,v=u.isToday?"Heute":ie[u.day]??"",y=b&&b.minute!==null?Ro(u,n,e.holidays,e.presetTemps(t),m,t,b.minute):null,_=b&&b.minute!==null?b.minute/1440:0,g=()=>e.weekPick?.entityId===t&&e.weekPick.day===u.day,S=w=>{e.weekPick={entityId:t,day:u.day,minute:w},e.requestUpdate()},A=()=>{e.weekPick=null,e.requestUpdate()},C=w=>{let L=w.currentTarget.querySelector(".b")?.getBoundingClientRect(),D=L&&w.clientX>=L.left&&w.clientX<=L.right?Math.floor(dn(w.clientX,L.left,L.width)/15)*15:null;w.type==="pointerdown"&&w.pointerType!=="mouse"&&g()&&D===null?A():g()&&e.weekPick?.minute===D||S(D)};return p`<div
          class="wrow"
          @pointerdown=${C}
          @pointermove=${w=>{w.pointerType==="mouse"&&C(w)}}
          @pointerleave=${w=>{w.pointerType==="mouse"&&g()&&A()}}
        >
          <span
            class="d ${u.isToday?"today":""}"
            style="grid-row:${c+1}"
            tabindex="0"
            role="button"
            aria-label="${v}, ${d}"
            aria-expanded=${b?"true":"false"}
            @focus=${()=>{g()||S(null)}}
            @blur=${()=>{g()&&A()}}
            @keydown=${w=>{w.key==="Escape"&&e.weekPick?A():(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),g()?A():S(null))}}
            >${M[u.day]}${u.holiday?p`<span class="mk hol">${x("calendar-star")}</span>`:h}${u.exception?p`<span class="mk exc">${x("pencil")}</span>`:h}${f?p`<span class="mk away">${x("bag-suitcase")}</span>`:h}</span
          >
          <div
            class="b ${u.isToday?"today":""}"
            style="grid-row:${c+1}"
            role="img"
            aria-label=${eo(e.timeline,t,n,u.date,v)}
          >
            ${Ae(e.timeline,t,n,u.date,{live:u.isToday,big:!0})}
            ${b?p`<span
                    class="tip rowtip"
                    id=${Ga(t,u.day)}
                    role="tooltip"
                    style="left:${_*100}%;transform:translateX(-${_*100}%)"
                    >${d}${y?p`<br /><b>${y}</b>`:h}</span
                  >`:h}
          </div>
        </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${Ia.map(u=>p`<i class="gl" style="left:${u/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${nt()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,E(s),null)}}
      >
        ${x("pencil")}${o?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,E(s),k(s))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,E(a),k(a))}}
      >
        Morgen ändern
      </button>
      ${pn(e,t)?p`<button
              class="btn"
              title="Boost für ${l.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${x("rocket-launch")}Boost
            </button>`:h}
    </div>
    ${To(e,`${t}|history`,p`${x("chart-line")}Verlauf Soll/Ist`,()=>Ho(e,t))}
    ${To(e,`${t}|manual`,p`${x("thermometer")}Preset jetzt wählen`,()=>Is(e,t))}
  </div>`}var br=17,Mo=2*Math.PI*br,Lo=3;function Xa(e,t){let n=Number(e),r=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(r)?0:Math.max(0,Math.min(1,(r-n)/Lo))}var zo="no_call_for_heat";function Do(e,t,n=!1){if(e)return{demand:Math.max(0,Math.min(1,e.demand/Lo)),flame:e.heating,target:e.target_temperature??t.temperature??null,summer:e.blocked_by===zo};let r=t.temperature??null,s=t.heating_blocked_by,o=t.call_for_heat===!1||s===zo,i=!o&&!t.window_open&&!n&&!s;return{demand:i?Xa(t.current_temperature,r):0,flame:i&&kt(t.hvac_action),target:r,summer:o}}function Oo(e,t,n,r=!1){return p`<span
    class="ring ${n?"heating":""} ${r?"off":""}"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${br} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${br}
        stroke=${t}
        opacity=${e>0&&!r?1:0}
        stroke-dasharray="${Mo*e} ${Mo}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${n?`color:${t}`:""}
      >${x(r?"wifi-off":"fire")}</span
    >
  </span>`}function Ja(e,t){return p`<span class="curpill" style="background:${t};color:${ht(t)}">${e}</span>`}function Qa(e,t,n,r){let s=n.reset?p`<button
        class="endbtn"
        title=${n.reset}
        aria-label="${n.reset}: ${e.name(t)}"
        @click=${o=>{o.stopPropagation(),e.run(()=>e.api.resetOverride(t),t)}}
      >
        <span class="endbody">${x("close")}Beenden</span>
      </button>`:h;return p`${r}${n.badge?p`<span class="badge ${n.badge.kind}" title=${n.badge.hint??h}
          >${n.badge.icon?x(n.badge.icon):h}${n.badge.text}</span
        >`:h}${s}${n.note?p`<span class="sub">${n.note}</span>`:h}${n.current?Ja(n.current.label,Ge(n.current.slot,e.scheme)):h}${n.next?p`<span class="sub">→ ${n.next}</span>`:h}`}async function el(e,t){let n=e.drafts[t],r=n?.enabled,s={...le(e.plan(t)),enabled:!0};n&&(n.enabled=!0),await e.save(t,s,!e.edit[t])?(e.info=n?`Plan für ${e.name(t)} übernommen und aktiviert.`:`Standardplan für ${e.name(t)} übernommen und aktiviert. Anpassen mit „Wochenplan bearbeiten“.`,e.requestUpdate()):(n&&r!==void 0&&(n.enabled=r),e.requestUpdate())}async function tl(e,t){let n=e.stored(t);if(!n)return;let r=!n.enabled,s=e.hass&&$s(e.hass,t),o=await e.run(()=>s?e.api.setSwitch(s,r):e.api.setPlan(t,{...n,enabled:r}),t),i=e.drafts[t],a=e.bases[t];!o||!i||(i.enabled=r,a&&(a.plan.enabled=r),e.requestUpdate())}function Vo(e,t,n){let r=e.hass?.states[t];if(!r||!e.data)return p``;let s=e.data.rooms[t],o=e.plan(t),i=e.isDirty(t),a=!!e.expanded[t],l=e.now,u=s?.enabled??!1,c=Do(e.data.heat[t],r.attributes,r.state==="off"),d=e.manual.shownPreset(t)??"none",m=o.exceptions[k(l)]!==void 0,f=Ie(l,e.holidays),b=e.data.settings.boost_minutes,v=()=>{e.expanded[t]=!a,e.requestUpdate()},y=fn(e.data.decisions[t],hn(e.data,r,t,e.now,e.presetTemps(t))),_=y.badge?.kind==="offline",g=!_&&e.manual.shown(t)!==void 0,S=p`${i?p`<span class="badge warn">ungespeichert</span>`:h}${m?p`<span class="badge ex">${x("pencil")}heute geändert</span>`:f&&s?p`<span class="badge ex">${x("calendar-star")}${f}</span>`:h}${r.attributes.window_open?p`<span class="badge win">${x("window-open-variant")}Fenster offen</span>`:h}${r.attributes.door_open?p`<span class="badge win">${x("door-open")}Tür offen</span>`:h}${c.summer?p`<span class="badge muted" title="Better Thermostat heizt nicht: draußen zu warm"
          >${x("weather-sunny")}Sommerbetrieb</span
        >`:h}`,A=e.name(t);return p`<div
    class="room ${a?"open":""} ${s&&!u?"paused":""} ${_?"offline":""} ${s?"":"template"}"
    data-room=${t}
  >
    <div class="head">
      <div class="ringcell" @click=${v}>
        ${Oo(c.demand,Ge({t:"00:00",temp:c.target??20},e.scheme),c.flame&&!_,_)}
      </div>
      <div class="tt" @click=${v}>
        <div class="name" title=${A}>${A}</div>
      </div>
      <div class="temps" @click=${v}>
        <span class="big">${$(r.attributes.current_temperature)}°</span>
        <span class="sub"
          >${_?"zuletzt ":"Soll "}${$(_?r.attributes.temperature:e.manual.shown(t))}°${d!=="none"&&!_?` · ${he(d)}`:""}</span
        >
      </div>
      <div class="status" @click=${v}>${Qa(e,t,y,S)}</div>
      ${g?un(e,t,"head"):h}
      <div class="ctl">
        ${pn(e,t)?p`<button
                class="icon boostbtn head-only"
                title="Boost für ${b.toFixed(0)} min"
                aria-label="Boost für ${A}"
                @click=${()=>{e.run(()=>e.api.boost(t),t)}}
              >
                ${x("rocket-launch")}
              </button>`:p`<span class="icon head-only slot-ph" aria-hidden="true"></span>`}
        ${et({checked:u,label:`Plan aktiv: ${A}`,title:s?u?"Plan pausieren":"Plan aktivieren":"Vorlage als Plan übernehmen und aktivieren",disabled:!!e.busy[t],onChange:()=>{e.stored(t)?tl(e,t):el(e,t)}})}
        <button
          class="icon chev"
          aria-label="${A} ${a?"zuklappen":"aufklappen"}"
          aria-expanded=${a?"true":"false"}
          @click=${v}
        >
          ${x(a?"chevron-up":"chevron-down")}
        </button>
      </div>
    </div>
    ${a?e.edit[t]?lo(e,t,o,n):Po(e,t,o,g):p`<div class="mini" @click=${v}>
            ${Ae(e.timeline,t,o,l,{live:!0,big:!1,labels:!1})}
            ${nt()}
          </div>`}
  </div>`}function vr(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:qt}function xn(e,t,n,r){return{now:Wt(),scheme:n,width:r,holidays:vr(t),presetTemps:s=>Je(e,t,s),absences:s=>t?.rooms[s]?.enabled?t.absences:null,override:s=>{let o=t?.decisions[s];return o?.status==="boost"||o?.status==="manual"?{until:o.until}:null}}}var xr=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function nl(e){let t="version"in e&&xr(e.data)?e.data:e;return xr(t.rooms)?Object.keys(t.rooms):null}function No(e){try{let t=JSON.parse(e);return xr(t)?t:null}catch{return null}}function Uo(e){let t=e?nl(e):null;return e&&t?{rooms:t,data:e}:null}function rl(e){let t=Uo(No(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let r=n.indexOf("{");if(r<0)continue;let s=Uo(No(n.slice(r)));if(s)return s}return null}async function Bo(e,t){try{let n=await e.api.exportData(),r=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(r),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=r,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([r],{type:"application/json"})),s.download=`heizplan-sicherung-${k(e.now)}.json`,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${J(n)}`}e.requestUpdate()}function Ko(e,t){e.importPreview=rl(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function sl(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${J(n)}`}e.importing=!1,e.requestUpdate()}}var jo="/config/heizplan_backup",yr=`${jo}/heizplan_sicherung.log`;async function ol(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${J(t)}`}e.requestUpdate()}async function il(e){try{await navigator.clipboard.writeText(yr),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${yr}`}e.requestUpdate()}function al(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function ll(e){return p`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${jo}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${yr}</code>
        <button class="link" @click=${()=>{il(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?p`<button class="primary small" @click=${al}>
            File-Integration hinzufügen
          </button>`:h}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </details>`}function pl(e){if(!e)return"noch keine seit dem Start";let t=T(e);return Number.isNaN(t.getTime())?e:`${I(t)}${t.getFullYear()} ${Q(e)}`}function Fo(e,t,n){let r=e.importPreview,s=new Set(e.entities),o=e.hass?Ps(e.hass):[];return p`
    <div class="chips">
      <button class="chip" @click=${()=>{Bo(e,!1)}}>
        ${x("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{Bo(e,!0)}}>
        ${x("content-copy")}Kopieren
      </button>
      ${e.isAdmin?p`<label class="chip filebtn"
              >${x("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${i=>{let a=i.target,l=a.files?.[0];a.value="",l&&l.text().then(u=>{Ko(e,u)})}}
            /></label>`:h}
    </div>
    ${e.isAdmin?p`<details ?open=${e.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export oder Inhalt der Sicherungsdatei"
              .value=${V(e.pasteText)}
              @input=${i=>{e.pasteText=i.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Ko(e,e.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:h}
    ${r?p`<div class="imp">
            <div><b>${r.rooms.length} Pläne</b></div>
            <div class="chips">
              ${r.rooms.map(i=>p`<span
                    class="chip ${s.has(i)?"":"missing"}"
                    title=${s.has(i)?"":"Thermostat aktuell nicht gefunden – wird trotzdem übernommen"}
                    >${s.has(i)?e.name(i):i}</span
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
                @click=${()=>{sl(e)}}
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
          </div>`:h}
    <div class="srow">
      <span>Automatisch in Datei sichern</span
      >${pe(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${o.length?p`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${Ue(e,"backup_target",o,"– bitte wählen –")}
          </div>`:ll(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${pl(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{ol(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var ul={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function cl(e,t,n){let r=s=>s?"an":"aus";switch(e){case"abw":return`${r(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return ul[t.override_mode]??`${$(t.override_hours)} h`;case"pre":return t.preheat?`an · ${$(t.preheat_km)} km`:"aus";case"win":{let s=[t.window_notice?"Fenster/Türen":"",t.outage_notice?"Ausfall":""].filter(Boolean);return s.length?s.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${M[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function dl(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function Ee(e,t,n,r,s){let o=dl(e,n);return p`<div class="sgroup ${o?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${o?"true":"false"}
      @click=${()=>{e.groups[n]=!o,e.requestUpdate()}}
    >
      <span>${r}</span
      ><span class="sinfo">${cl(n,e.settings??t.settings,t.order)}</span
      >${x("chevron-down","gchev")}
    </button>
    <div class="sbody">${s}</div>
  </div>`}function ml(e,t){let n=e.hass,r=n?en(n):[],s=t.persons.filter(a=>r.includes(a)),o=s.length?s:r,i=a=>{let l=(e.settings?.persons??[]).filter(d=>r.includes(d)),u=l.length?l:r,c=u.includes(a)?u.filter(d=>d!==a):[...u,a];c.length&&Ne(e,{persons:c.length===r.length?[]:c},!0)};return p`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${pe(e,"presence_auto","Abwesend automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${r.length?r.map(a=>{let l=o.includes(a);return p`<button
                  class="chip person ${l?"on":""}"
                  title=${l?"zählt für „Abwesend“":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{i(a)}}
                >
                  <span class="pdot ${n?.states[a]?.state==="home"?"home":""}"></span>${n?.states[a]?.attributes.friendly_name??a}
                </button>`}):p`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${s.length?h:p`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${oe(e,"away_delay_minutes")}
    </div>
    <div class="srow col">
      <span>Wenn abwesend</span>${sn(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?p`<div class="srow">
            <span>Absenktemperatur</span>${oe(e,"away_temperature")}
          </div>`:h}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function hl(e,t){return p`
    <div class="srow col">
      <span>Gilt</span>${sn(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?p`<div class="srow"><span>Dauer</span>${oe(e,"override_hours")}</div>`:h}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function fl(e,t){let n=e.hass,r=n?As(n):[],s=r.map(l=>({value:l,label:n?.states[l]?.attributes.friendly_name??l})),o=n?.states[t.preheat_sensor],i=e.data?.preheat_direction_sensor??"",a=n?.states[i]?.state;return p`
    <div class="srow">
      <span>Aktiv</span>${pe(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?h:p`<div class="sub warnt">Wirkt nur mit „Abwesend automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${Ue(e,"preheat_sensor",s,"– bitte wählen –")}
      ${o?p`<span class="sub"
              >Nächste Person: ${o.state} ${o.attributes.unit_of_measurement??""} ·
              ${Qr[a??""]??a??"–"}</span
            >`:r.length?h:p`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${i?p`<span class="sub">Richtung: <code>${i}</code></span>`:h}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${oe(e,"preheat_km")}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function gl(e,t){let n=e.hass,r=n?Cs(n):[],s=n?Rs(n):[],o=n?.states[t.outdoor_sensor],i=o?t.outdoor_sensor.startsWith("weather.")?o.attributes.temperature:o.state:void 0,a=n?Es(n,t.notify_action,t.notify_entities):[];return p`
    <div class="sub">
      Aktion: Nachricht mit Tasten, wird zurückgezogen. Entitäten: einfache Nachricht, z. B. für
      Telegram/E-Mail.
    </div>
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${Ue(e,"notify_action",n?Hs(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${r.length?r.map(l=>{let u=t.notify_entities.includes(l.value);return p`<button
                  class="chip ${u?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{let c=e.settings?.notify_entities??[],d=c.includes(l.value)?c.filter(m=>m!==l.value):[...c,l.value];Ne(e,{notify_entities:d},!0)}}
                >
                  ${l.label}
                </button>`}):p`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
      ${a.length?p`<span class="sub warnt" role="alert"
              >${x("alert")}
              ${r.filter(l=>a.includes(l.value)).map(l=>l.label).join(", ")}
              gehört zum selben Telefon wie die Aktion. Dorthin sendet Heizplan nur die Aktion,
              damit nichts doppelt ankommt.</span
            >`:h}
    </div>
    <div class="sub2">${x("window-open-variant")} Fenster und Türen offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster oder offener Tür</span
      >${pe(e,"window_notice","Hinweis bei offenem Fenster oder offener Tür")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${oe(e,"window_minutes")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span>${oe(e,"window_snooze_minutes")}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${Ue(e,"outdoor_sensor",s,"keine – immer melden")}
      ${i!==void 0?p`<span class="sub">aktuell ${$(Number(i))} °C</span>`:h}
    </div>
    ${t.outdoor_sensor?p`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span>${oe(e,"window_outdoor_max")}
          </div>`:h}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster oder die Tür zu ist.
    </div>
    <div class="sub2">${x("alert")} Thermostat offline</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${pe(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${oe(e,"outage_minutes")}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function bl(e,t){let n=e.settings??t.settings,r=e.hass?Ts(e.hass):[],s=k(e.now),o=Object.entries(t.holidays).filter(([i])=>i>=s).sort(([i],[a])=>i.localeCompare(a)).slice(0,4).map(([i,a])=>`${ft(K(i),e.now)} ${a}`).join(" · ");return p`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${pe(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${Ue(e,"holiday_calendar",r,"– bitte wählen –")}
      ${r.length?h:p`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${sn(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${o?p`<div class="sub">Nächste: ${o}</div>`:h}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function vl(e){return p`
    <div class="srow"><span>Dauer</span>${oe(e,"boost_minutes")}</div>
    <div class="srow"><span>Temperatur</span>${oe(e,"boost_temperature")}</div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function xl(e,t){if(Array.isArray(e.config.entities))return p`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,r=n?.list??e.entities,s=(i,a)=>{e.setOrder(vs(r,i,a))},o=(i,a)=>{let l=i.currentTarget,u=l.closest(".olist");if(!u||i.pointerType==="mouse"&&i.button!==0)return;i.preventDefault(),l.setPointerCapture(i.pointerId);let c=[...r];e.orderDrag={entityId:a,list:c},e.requestUpdate();let d=f=>{let v=[...u.querySelectorAll(".orow")].map(_=>{let g=_.getBoundingClientRect();return g.top+g.height/2}),y=xs(e.orderDrag?.list??c,a,Js(f.clientY,v));e.orderDrag&&y.some((_,g)=>_!==e.orderDrag?.list[g])&&(e.orderDrag={entityId:a,list:y},e.requestUpdate())},m=()=>{if(l.removeEventListener("pointermove",d),l.removeEventListener("pointerup",m),l.removeEventListener("pointercancel",m),l.removeEventListener("lostpointercapture",m),!e.orderDrag)return;let f=e.orderDrag.list;e.orderDrag=null,f.some((b,v)=>b!==c[v])?e.setOrder(f):e.requestUpdate()};l.addEventListener("pointermove",d),l.addEventListener("pointerup",m),l.addEventListener("pointercancel",m),l.addEventListener("lostpointercapture",m)};return p`<div class="olist" role="list">
      ${r.map((i,a)=>p`<div
            class="orow ${n?.entityId===i?"lift":""}"
            role="listitem"
            data-entity=${i}
          >
            <button
              class="ohandle"
              aria-label="${e.name(i)} verschieben (Pfeiltasten oder ziehen)"
              aria-keyshortcuts="ArrowUp ArrowDown"
              @pointerdown=${l=>{o(l,i)}}
              @keydown=${l=>{let u=l.key==="ArrowUp"?-1:l.key==="ArrowDown"?1:0;u&&(l.preventDefault(),s(i,u))}}
            >
              ${x("drag")}
            </button>
            <span class="oname">${e.name(i)}</span>
            ${n?.entityId===i?p`<span class="sub">wird verschoben …</span>`:h}
            <span class="oact">
              <button
                class="icon"
                title="nach oben"
                aria-label="nach oben"
                ?disabled=${a===0}
                @click=${()=>{s(i,-1)}}
              >
                ${x("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${a===r.length-1}
                @click=${()=>{s(i,1)}}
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
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function Wo(e,t){let n=e.settings??t.settings;return p`<div class="settings">
    ${e.isAdmin?h:p`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${Ee(e,t,"abw","Abwesend",ml(e,n))}
    ${Ee(e,t,"man","Manuelle Änderungen",hl(e,n))}
    ${Ee(e,t,"pre","Vorheizen bei Heimkehr",fl(e,n))}
    ${Ee(e,t,"win","Benachrichtigungen",gl(e,n))}
    ${Ee(e,t,"ft","Feiertage",bl(e,t))}
    ${Ee(e,t,"boost","Boost",vl(e))}
    ${Ee(e,t,"ord","Reihenfolge der Räume",xl(e,t))}
    ${Ee(e,t,"bak","Sicherung",Fo(e,t,n))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${ue} · Integration ${t.version}</span>
      <button
        class="btn primary"
        @click=${()=>{e.showSettings=!1,e.requestUpdate()}}
      >
        ${x("check")}Fertig
      </button>
    </div>
  </div>`}function yl(e,t){return"state"in t?t.state:e?{...e,...t.patch}:void 0}var wr=class{constructor(t,n=Xr){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Map;this.close=null;this.lostAt=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t,n=!1){return this.listeners.set(t,n),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{let n=yl(this.snapshot.state,t);this.lostAt=null,n&&this.publish({state:n,error:null},t.kinds.join()==="heat_source")},error:t=>{let n=this.snapshot.state;this.lostAt??=new Date().toISOString();let r=n?`Keine Verbindung – Stand von ${Q(this.lostAt)}`:t;this.publish({state:n,error:r})}}))}disconnect(){this.close?.(),this.close=null}publish(t,n=!1){this.snapshot=t;for(let[r,s]of[...this.listeners])(s||!n)&&r(t)}},Yo=new WeakMap;function At(e){let t=Yo.get(e.connection);return t||(t=new wr(e),Yo.set(e.connection,t)),t.hass=e,t}var ce=class{constructor(t,n){this.host=t;this.options=n;this.unsubscribe=null;t.addController(this)}hostConnected(){this.options.clock&&(this.stopClock=ms(()=>{this.host.requestUpdate()}));let t=this.options.onResize;t&&(this.resizeObserver=new ResizeObserver(n=>{t(n)}),this.resizeObserver.observe(this.host)),this.subscribe()}hostDisconnected(){this.stopClock?.(),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}observe(t){this.resizeObserver?.observe(t)}hassUpdate(t){let n=this.host.hass;return!t.has("hass")||!n?!1:(cs(n.config.time_zone),At(n),this.subscribe())}subscribe(){let t=this.host.hass;return this.unsubscribe||!t||!this.host.isConnected?!1:(this.unsubscribe=At(t).subscribe(n=>{this.options.onSnapshot(n)},this.options.heatSource),!0)}};var wl="Der Plan wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät. Soll deine Änderung gelten?",qo={title:"Heizplan",min_temp:5,max_temp:30,step:.5},yn=class extends O{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...qo};this.width=800;this.drafts={};this.bases={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.manual=new ln(this);this.pending=new cn(this);this.orderDrag=null;this.dragging=null;this.weekPick=null;this.dragHint={};this.api=new qe(()=>this.hass);this.store=new ce(this,{clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&$l(this.localOrder,n.state.order)&&(this.localOrder=null),this.pending.sync()),this.requestUpdate()}});this.signature=[];this.closeWeekPick=n=>{!this.weekPick||n.composedPath().some(s=>s instanceof Element&&s.classList.contains("wrow"))||(this.weekPick=null,this.requestUpdate())}}static{this.styles=G}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");let r={...qo,...n};if(nn(r.min_temp,r.max_temp))throw new Error(tn);this.config=r}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.closeWeekPick,!0)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("pointerdown",this.closeWeekPick,!0),this.manual.flush(),this.pending.flush()}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.hass)return!0;let r=this.currentSignature();return!(r.length===this.signature.length&&r.every((s,o)=>s===this.signature[o]))}willUpdate(n){n.has("hass")&&this.hass&&this.manual.sync()}currentSignature(){let n=this.hass;return[n?.entities,n?.areas,n?.devices,...this.watchedEntities().map(r=>n?.states[r])]}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&this.folds[`${n}|history`]&&ko(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(o=>!!o),r=[...this.entities,...n],s=this.data?.settings;return this.showSettings&&this.hass&&s&&(r.push(...en(this.hass),s.preheat_sensor,this.data?.preheat_direction_sensor??""),r.push(s.outdoor_sensor)),r.filter(Boolean)}get scheme(){return Ft(this.config.farbschema)}get now(){return Wt()}get isAdmin(){return this.hass?.user?.is_admin??!1}get settings(){return this.data&&this.pending.apply(this.data.settings)}get holidays(){return vr(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){let n=this.hass;if(!n)return[];let r=this.thermostatCandidates(n).filter(o=>n.states[o]);if(Array.isArray(this.config.entities))return r;let s=[this.candidates,this.order.join(),r.join()];return(!this.sorted||s.some((o,i)=>o!==this.sorted?.keys[i]))&&(this.sorted={keys:s,list:It(r,this.order,o=>this.name(o))}),this.sorted.list}thermostatCandidates(n){let r=[this.config,n.entities,n.areas,n.devices],s=!this.candidates||r.some((o,i)=>o!==this.candidates?.keys[i]);if(this.config.all_climate&&!Array.isArray(this.config.entities)){let o=Ss(n,this.config);(s||o.join()!==this.candidates?.list.join())&&(this.candidates={keys:r,list:o})}else s&&(this.candidates={keys:r,list:sr(n,this.config)});return this.candidates?.list??[]}name(n){return this.hass?se(this.hass,n):n}presetTemps(n){return Je(this.hass,this.data,n)}get timeline(){return xn(this.hass,this.data,this.scheme,this.width)}stored(n){let r=this.data?.rooms[n];return r?fe(r,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Yt()}draft(n){if(!this.drafts[n]){let r=this.plan(n);this.bases[n]={plan:le(r),stored:!!this.stored(n)},this.drafts[n]=le(r)}return this.drafts[n]}merge(n,r){let s=this.bases[n];return s?fs(s,r,this.stored(n),this.now):{plan:fe(r,this.now),conflict:!1}}isDirty(n){let r=this.drafts[n];if(!r)return!1;let s=this.stored(n);return!s||JSON.stringify(this.merge(n,r).plan)!==JSON.stringify(s)}editSlots(n){let r=this.edit[n],s=this.draft(n);return r?r.date?(s.exceptions[r.date]??=le(Le(s,K(r.date),this.holidays)),s.exceptions[r.date]??[]):s.days[r.day]??[]:[]}openEdit(n,r,s){this.expanded[n]=!0,this.edit[n]={day:r,date:s},this.copyTargets[n]=new Set,delete this.dragHint[n],s&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return k(te(n,this.now))}async run(n,r){r&&(this.busy[r]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(s){return this.error=`Fehlgeschlagen: ${J(s)}`,!1}finally{r&&(this.busy[r]=!1),this.requestUpdate()}}async save(n,r,s=!0){let o=r;if(r&&this.drafts[n]){if(this.merge(n,r).conflict&&!await Ve(this,wl,"Meine Änderung speichern"))return!1;o=this.merge(n,r).plan}return await this.run(()=>o?this.api.setPlan(n,fe(o,this.now)):this.api.deletePlan(n),n)?(s?(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null):o&&this.drafts[n]&&(this.drafts[n]=le(o),this.bases[n]={plan:le(o),stored:!0}),this.requestUpdate(),!0):!1}async setOrder(n){this.localOrder=n,this.requestUpdate(),!await this.run(()=>this.api.setOrder(n))&&this.localOrder===n&&(this.localOrder=null,this.requestUpdate())}render(){let n=this.data,r=n?p`${ke(n)}${re(n)?this.renderBody(n):h}`:this.connectionError?on(this.connectionError):this.renderLoading();return p`<ha-card> ${qs(this)} ${r} </ha-card>`}renderLoading(){return p`<div
      class="loading"
      role="status"
      aria-busy="true"
      aria-label="Heizplan wird geladen"
    >
      ${[0,1,2].map(()=>p`<div class="room skel" aria-hidden="true">
            <span class="sk ring"></span>
            <span class="sk line"></span>
            <span class="sk temp"></span>
          </div>`)}
    </div>`}renderEmpty(){return p`<div class="empty">
      <span class="eicon">${x("fire")}</span>
      <div class="etitle">Noch keine Thermostate</div>
      <p>
        Der Heizplan steuert Thermostate von Better Thermostat. Richte dort mindestens einen Raum
        ein, dann erscheint er hier automatisch.
      </p>
      ${this.isAdmin?p`<button
              class="btn primary"
              @click=${()=>{history.pushState(null,"","/config/integrations/dashboard/add?domain=better_thermostat"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}}
            >
              Better Thermostat einrichten
            </button>`:h}
      <div class="sub">
        Andere Thermostate zeigen: in der Kartenkonfiguration „Alle Klima-Entitäten statt nur Better
        Thermostat“ einschalten.
      </div>
    </div>`}renderBody(n){let r=this.entities;return p`
      ${this.showAbsences?js(this,n):h}
      ${this.showSettings?Wo(this,n):h} ${Zs(this,n)}
      ${r.length?r.map(s=>Vo(this,s,r)):this.renderEmpty()}
    `}};function $l(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}var _l=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Bt).map(([e,t])=>({value:e,label:t.name}))}}}],Sl={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},wn=class extends O{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return h;let{min_temp:t=5,max_temp:n=30}=this.config;return p`${nn(t,n)?p`<ha-alert alert-type="error" role="alert">${tn}</ha-alert>`:h}<ha-form
        .hass=${this.hass}
        .data=${this.config}
        .schema=${_l}
        .computeLabel=${r=>Sl[r.name]??r.name}
        @value-changed=${r=>{let s={...r.detail.value};for(let[o,i]of Object.entries(s))(i===""||Array.isArray(i)&&!i.length)&&delete s[o];this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}}
      ></ha-form>`}};var Ke="heizplan-timeline";function Zo(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let s=At(e).current.state;return s?n in s.rooms:!0}var $n=36e5,$r=12*$n;function _n(e,t,n){let r=[],s=(a,l,u)=>{if(l<=a)return;let c=r[r.length-1];c?.on===u?c.to=l:r.push({from:a,to:l,on:u})},o=t,i=null;for(let a of e){let l=Math.min(n,Math.max(t,(a.lu??0)*1e3));s(o,l,i),o=Math.max(o,l),i=a.s==="on"?!0:a.s==="off"?!1:null}return s(o,n,i),r}function Sn(e,t){if(!t)return e;let n=Date.parse(t.last_changed)/1e3;return n>(e[e.length-1]?.lu??0)?[...e,{s:t.state,lu:n}]:e}function kl(e){let t=0,n=[];e.forEach((s,o)=>{!s.on||e[o-1]?.on!==!1||(t+=1,e[o+1]?.on===!1&&n.push(s.to-s.from))});let r=n.reduce((s,o)=>s+o,0);return{starts:t,averageMinutes:n.length?r/n.length/6e4:null}}function Io(e){let{starts:t,averageMinutes:n}=kl(e),r=n===null?"":` · Ø ${Math.round(n)} min`;return`${t} ${t===1?"Start":"Starts"}${r}`}function Xo(e,t){let n=[];for(let r=Math.ceil(e/$n)*$n;r<=t;r+=$n){let s=T(r).getHours();s%3===0&&n.push({at:r,label:`${String(s).padStart(2,"0")}:00`})}return n}var Al={hvac_off:"Ausgeschaltet",window:"Fenster offen",door:"Tür offen",no_call_for_heat:"Sommerbetrieb",devices_released:"Geräte freigegeben",valve_maintenance:"Ventilwartung",startup:"Startet"};function Go(e,t){let n=Math.max(0,Math.floor((t-Date.parse(e))/6e4));if(n<60)return`seit ${n} min`;if(n>=2880)return`seit ${Math.floor(n/1440)} Tagen`;let r=n%60;return`seit ${Math.floor(n/60)} h${r?` ${r} min`:""}`}function Jo(e,t,n){let r=e.thermostats_offline[t];if(r)return{tone:"offline",text:`offline seit ${_e(r,T(n))}`};let s=e.windows_open[t];if(s)return{tone:"open",text:`Fenster offen · ${Go(s,n)}`};let o=e.doors_open[t];if(o)return{tone:"open",text:`Tür offen · ${Go(o,n)}`};let i=e.heat[t];return i?i.heating?{tone:"heat",text:i.demand>0?`heizt · ${$(i.demand)} K`:"heizt"}:i.blocked_by?{tone:"idle",text:Al[i.blocked_by]??i.blocked_by}:i.demand>0?{tone:"idle",text:`ruht · ${$(i.demand)} K unter Soll`}:i.target_temperature===null?{tone:"idle",text:"ruht"}:{tone:"ok",text:"Soll erreicht"}:{tone:"idle",text:"–"}}function _r(e,t){return t?t.values.pump??t.values.flame===!0:e}function Qo(e,t){let n=t[0];if(!n)return null;let r=e.top+e.height,s=n.top>=r,o=(m,f)=>Math.round(m.top+m.height*f);if(s){let[m,f]=[e.left+14,e.left+28],b=o(n,.38),v=o(n,.62);return{stacked:s,main:{supply:`M${m} ${r}V${b}`,ret:`M${f} ${v}V${r}`},branches:t.map(y=>({supply:`M${m} ${b}V${o(y,.38)}H${y.left}`,ret:`M${y.left} ${o(y,.62)}H${f}V${v}`})),pump:{x:m,y:r+16},labels:null}}let i=e.left+e.width,a=n.left-i,l=Math.round(i+a*.74),u=Math.round(i+a*.86),c=Math.round(e.top+e.height*.35),d=Math.round(e.top+e.height-30);return{stacked:s,main:{supply:`M${i} ${c}H${l}`,ret:`M${u} ${d}H${i}`},branches:t.map(m=>({supply:`M${l} ${c}V${o(m,.38)}H${m.left}`,ret:`M${m.left} ${o(m,.66)}H${u}V${d}`})),pump:{x:Math.round(i+a*.4),y:c},labels:{x:i+10,supplyY:c-22,returnY:d+10}}}var kn={4:1,12:2,24:4},ti={4:2,12:5,24:10},An={off:"Aus",observe:"Beobachten",active:"Aktiv"},ni=["Heizplan sendet dann Vorgaben an die Therme.","","Voraussetzungen:","• Der Raumregler (VRT) ist vom Bus abgeklemmt.","• ebusd läuft mit „--accesslevel=*“.","","Fällt Heizplan aus, folgt die Therme nach 9–16 Minuten ihrem Drehknopf."].join(`
`);function ri({status:e,why:t,flow:n}){let r=N(n,"°C");switch(e){case"heating":return t==="min_burn"?`Heizt – Mindest-Brenndauer (${r})`:t==="ending"?`Heizt weiter – Bedarf endet gerade (${r})`:t==="wait_rooms"?`Heizt weiter – Raum kurz nicht erreichbar (${r})`:t==="lowered"?`Abgesenkt – wenig Bedarf (${r})`:t==="dwell"?`Heizt mit ${r} – gerade erst umgeschaltet`:`Heizt mit ${r}`;case"blocked":return"Gesperrt – kein Bedarf";case"waiting":return t==="collect"?"Wartet – Bedarf wird gesammelt":t==="block_min"?"Wartet – Mindest-Sperrzeit":"Wartet – gerade erst umgeschaltet";case"silent":return t==="frost"?"Sendet nichts – Frostschutz der Therme läuft":`Sendet nichts – Therme folgt dem Drehknopf (${Hl[t]??t})`;case"fault":return"Störung der Therme – keine Freigabe"}}var Hl={disconnected:"keine Verbindung zur Therme",stale:"Werte veraltet",no_rooms:"keine Raumdaten",room_offline:"Raum nicht erreichbar",wait_rooms:"Raum nicht erreichbar",starting:"Home Assistant startet"},Sr={flow_min:"Vorlauf mindestens",flow_max:"Vorlauf höchstens",flow_base:"Grundwert des Vorlaufs (ohne Außentemperatur)",curve_slope:"Steigung der Heizkurve (mit Außentemperatur)",gain:"Zuschlag je Kelvin Raumbedarf",rise_lead:"Vorheizen vor geplantem Anstieg",demand_min:"Mindestbedarf",collect_time:"Sammelzeit",block_min:"Mindest-Sperrzeit nach dem Heizen",min_burn:"Mindest-Brenndauer",hold_flow:"Vorlauf halten nach Brennerstart",lower_below:"Absenken unter Gesamtbedarf",lower_max:"Absenken höchstens",ramp_step:"Anstieg höchstens",ramp_every:"Anstieg höchstens alle"},Hn={demand_min:"Summe der Kelvin aller heizenden Räume, ab der die Therme freigegeben wird. 0: Better Thermostat entscheidet allein.",collect_time:"Fordert ein Raum so lange Wärme an, wird auch unter dem Mindestbedarf geheizt.",block_min:"So lange bleibt die Therme nach dem Heizen mindestens gesperrt (gegen Takten).",min_burn:"So lange darf ein Brennerlauf mindestens dauern, bevor gesperrt wird. 0 = aus.",hold_flow:"So lange nach dem Brennerstart wird der Vorlauf nicht gesenkt, damit ein Sprung nach unten den Lauf nicht beendet. 0 = aus.",lower_below:"Ist der Bedarf aller Räume zusammen höchstens so groß, wird nur der Mindest-Vorlauf geschickt. 0 = aus.",lower_max:"Danach gilt wieder der normale Vorlauf, damit die Räume ihr Ziel erreichen.",ramp_step:"Um so viel wird der gesendete Vorlauf auf einmal höchstens angehoben. 0 = unbegrenzt.",ramp_every:"So viel Zeit liegt mindestens zwischen zwei Anhebungen."},si=e=>Object.fromEntries($e.map(t=>[t,String(e[t])]));function oi(e,t,n){let r={};for(let o of $e){let i=n[o].trim().replace(",","."),a=Number(i);if(i!==""&&a===e[o])continue;let l=Sr[o];if(i===""||!Number.isFinite(a))return{error:`„${l}“: Bitte eine Zahl eingeben.`};let{minimum:u,maximum:c}=We[o];if(a<u||a>c)return{error:`„${l}“ muss zwischen ${u.toLocaleString("de-DE")} und ${c.toLocaleString("de-DE")} liegen.`};r[o]=a}let s={...t,...r};return s.flow_min>s.flow_max?{error:"„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen."}:{values:r}}var ii={proposal:["Vorschlag","Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Nur im Modus „Aktiv“ wird er an die Therme geschickt, dort mit sanftem Anheben und Absenken."],curve:["Heizkurve","Je kälter es draußen ist, desto höher ist der Ausgangswert des Vorlaufs; die Steigung legt fest, wie stark."],base:["Grundwert","Ohne Außentemperatur beginnt die Rechnung mit diesem festen Vorlauf."],bonus:["Zuschlag","Je weiter der Raum mit dem größten Bedarf unter seinem Ziel liegt, desto mehr wird aufgeschlagen."],limits:["Grenzen","Der Vorlauf bleibt zwischen Mindest- und Höchstwert und nie über dem Maximum der Therme (d.71)."],adjust:["Anpassung der Steuerung","Im Modus „Aktiv“ weicht der gesendete Vorlauf hier vom berechneten ab, um die Therme zu schonen."],result:["Ergebnis","Der Vorlauf, den Heizplan im Modus „Aktiv“ sendet, beim Beobachten nur vorschlägt."],foreign:["Raumregler","Lila Linie im Verlauf: der Vorlauf-Sollwert, den der Raumregler am eBUS (z. B. calorMATIC/VRT 350) per SetMode an die Therme schickt. Lücken bedeuten: der Raumregler sperrt das Heizen."],modulation:["Modulation","Angeforderte Brennerleistung in Prozent; 100 % ist die volle Heizleistung bis d.00. Bei ausgeschalteter Flamme ohne Bedeutung."],spread:["Spreizung","Vorlauf minus Rücklauf. Ist sie klein, nehmen die Heizkörper wenig Wärme ab: ein niedrigerer Vorlauf reicht."],block_time:["Sperrzeit d.02","Nach dem Abschalten wartet die Therme bis zu dieser Zeit, bevor der Brenner wieder zünden darf – ein Schutz gegen Takten. Die tatsächliche Dauer hängt vom Vorlauf-Sollwert ab."],postrun:["Pumpennachlauf","Nach Ende der Wärmeanforderung läuft die Pumpe so lange weiter und verteilt die Restwärme."],pump_mode:["Betriebsart der Pumpe","Bei „Nachlauf“ läuft die Pumpe nur, wenn Wärme angefordert wird, und danach noch den Nachlauf."],knob:["Drehknopf","Vorlauf am Drehknopf der Therme. Wirksam ist der kleinere Wert aus Drehknopf und eBUS-Vorgabe."],flowset_max:["Max. Vorlauf d.71","Der höchste Vorlauf, der sich für den Heizbetrieb einstellen lässt."],partload:["Teillast d.00","Die maximale Leistung der Therme im Heizbetrieb."],starts:["Brennerstarts und kurze Läufe","Zündet der Brenner oft und läuft jeweils nur wenige Minuten, nennt man das Takten. Es kostet Gas und belastet die Therme."]};function N(e,t){return e==null?"–":`${$(e)} ${t}`}function ai(e){if(!e)return"Noch kein Vorschlag";if(e.flow===null)return"Vorschlag: Therme sperren (kein Bedarf)";let t=e.reason==="rise"?" (vor geplantem Anstieg)":"";return`Vorschlag: Vorlauf ${N(e.flow,"°C")}${t}`}function li(e){return e?`Raumregler: ${e.blocked?"gesperrt":N(e.flow,"°C")}`:"Kein Raumregler am Bus"}function pi(e,t){switch(e){case"short_cycling":return"Der Brenner taktet: viele kurze Läufe. Meist braucht das Haus gerade weniger, als die Therme mindestens liefert. Helfen können die Pumpe auf „durchlaufend“ (d.18) und im Modus „Aktiv“ Mindest-Sperrzeit und Mindest-Brenndauer. Eine kleinere Teillast (d.00) begrenzt nur die Höchstleistung und hilft dagegen nicht.";case"low_spread":return`Vor- und Rücklauf liegen nah beieinander (${$(t.spread)} K): ein niedrigerer Vorlauf reicht wahrscheinlich.`;case"pump_postrun":return"Die Pumpe läuft nur mit dem Brenner (d.18 = Nachlauf). Auf „durchlaufend“ (d.18 = 1) gestellt, läuft sie, solange Heizplan freigibt – das hält Läufe länger und verteilt die Wärme. Umstellen von Hand oder durch den Heizungsbauer."}}var Ht=[{id:"flow",label:"Vorlauf",smooth:!0},{id:"return",label:"Rücklauf",smooth:!0},{id:"proposal",label:"Vorschlag",smooth:!1},{id:"foreign",label:"Raumregler",smooth:!1}],kr={flow:["sensor","boiler_flow"],return:["sensor","boiler_return"],proposal:["sensor","flow_proposal"],foreign:["sensor","controller_flow"],flame:["binary_sensor","burner"]},El={"°C":e=>e,"°F":e=>(e-32)*5/9};function ui(e,t,n,r,s){let o=d=>Sn(t[d]??[],n[d]),i=[],a=d=>{let m=e[d],f=m?n[m]?.attributes.unit_of_measurement:void 0,b=El[f??"°C"],v=[],y=null,_=0;for(let g of m&&b?o(m):[]){let S=Math.min(s,Math.max(r,(g.lu??0)*1e3));y?.push({t:S,v:_});let A=b?.(Number.parseFloat(g.s??""))??NaN;if(!Number.isFinite(A)||d==="foreign"&&A===0){y=null;continue}i.push(A),y||v.push(y=[]),y.push({t:S,v:A}),_=A}return y?.push({t:s,v:_}),v},l={flow:a("flow"),return:a("return"),proposal:a("proposal"),foreign:a("foreign")},u=e.flame?_n(o(e.flame),r,s).filter(d=>d.on!==null):[],c=u.filter(d=>d.on).map(d=>[d.from,d.to]);return{from:r,to:s,lines:l,flame:c,burner:u,min:i.length?Math.min(...i):30,max:i.length?Math.max(...i):50}}function ci(e,t,n,r){let s=new Map;for(let a of e)a.forEach((l,u)=>{let c=a[u+1]?.t??l.t;for(let d=Math.floor(l.t/r)*r;d<c;d+=r){let m=Math.min(c,d+r)-Math.max(l.t,d),f=s.get(d)??{area:0,time:0};s.set(d,{area:f.area+l.v*m,time:f.time+m})}});let o=[],i=null;for(let a=Math.floor(t/r)*r;a<n;a+=r){let l=Math.max(a,t),u=Math.min(a+r,n),c=s.get(a);if(!c||c.time<(u-l)/2){i=null;continue}i||o.push(i=[]);let d=l===t?t:u===n?n:(l+u)/2;i.push({b:a,t:d,v:c.area/c.time})}return o}function di(e,t,n){let r=Math.floor(t/n)*n;for(let s of e){let o=s.find(i=>i.b===r);if(o)return o.v}}function mi(e,t){for(let n=e.length-1;n>=0;n--){let r=e[n];if(r&&r.from<=t&&t<=r.to)return r.on}return null}function hi(e){let t=e.slice(1).map((o,i)=>{let a=e[i]??o;return{h:o.x-a.x,s:o.x===a.x?0:(o.y-a.y)/(o.x-a.x)}}),n=e.map((o,i)=>{let a=t[i-1],l=t[i];if(!a||!l||a.s*l.s<=0)return 0;let u=(a.s*l.h+l.s*a.h)/(a.h+l.h);return Math.sign(a.s)*Math.min(2*Math.abs(a.s),2*Math.abs(l.s),Math.abs(u))}),r=o=>{let i=o===0?t[0]:o===e.length-1?t[o-1]:void 0;return i?e.length===2?i.s:(3*i.s-(n[o===0?1:o-1]??0))/2:n[o]??0},s=o=>o.toFixed(1);return e.map((o,i)=>{let a=e[i-1];if(!a)return`M${s(o.x)},${s(o.y)}`;let l=(o.x-a.x)/3;return`C${s(a.x+l)},${s(a.y+l*r(i-1))} ${s(o.x-l)},${s(o.y-l*r(i))} ${s(o.x)},${s(o.y)}`}).join(" ")}var ei={post_run:"Nachlauf",permanent:"Dauerbetrieb",continuous:"Dauerbetrieb",winter:"Winterbetrieb",intermittent:"Intervall",interval:"Intervall"},fi=e=>Object.hasOwn(ei,e)?ei[e]??e:e,gi=e=>e!==null&&e>0?`Die Therme hat ${e.toLocaleString("de-DE")} ${e===1?"Brennerstart":"Brennerstarts"} mehr gezählt, als Heizplan gesehen hat.`:null;var Ar=36e5,Cl=6e4,X={left:34,right:8,top:8,bottom:22},En=190,Rl=j`
  :host {
    display: block;
  }
  .plot {
    position: relative;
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
  .hflame {
    fill: var(--hp-soll);
    background: color-mix(in srgb, var(--hp-soll) 35%, transparent);
    fill-opacity: 0.2;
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
  .htip {
    position: absolute;
    top: 0;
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
`,Cn=class extends O{constructor(){super(...arguments);this.curve={};this.range=4;this.width=300;this.hover=null;this.lines={};this.outside=n=>{let r=this.renderRoot.querySelector("svg");r&&!n.composedPath().includes(r)&&(this.hover=null)}}static{this.styles=[G,Rl]}static get properties(){return{data:{attribute:!1},curve:{attribute:!1},range:{attribute:!1},width:{type:Number},hover:{state:!0}}}connectedCallback(){super.connectedCallback(),window.addEventListener("pointerdown",this.outside)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("pointerdown",this.outside)}get size(){return ti[this.range]*Cl}willUpdate(n){let r=this.data;!r||!n.has("data")||(this.lines=Object.fromEntries(Ht.map(s=>[s.id,ci(r.lines[s.id],r.from,r.to,this.size)])))}render(){let n=this.data;if(!n)return p``;let{from:r,to:s}=n,o=this.width,i=o-X.left-X.right,a=En-X.top-X.bottom,l=bn(n.min,n.max),u=l.hi-l.lo>24?10:l.hi-l.lo>8?4:2,c=l.ticks.filter(g=>g%u===0),d=g=>X.left+(g-r)/(s-r)*i,m=g=>X.top+(1-(g-l.lo)/(l.hi-l.lo))*a,f=[];for(let g=Math.ceil(r/Ar)*Ar;g<=s;g+=Ar)T(g).getHours()%kn[this.range]===0&&f.push(g);let b=Ht.filter(g=>this.curve[g.id]),v=[...b.map(g=>g.label),...this.curve.flame?["Brenner"]:[]],y=this.hover===null||this.hover<r?null:Math.min(s,this.hover),_=g=>{let S=g.currentTarget.getBoundingClientRect(),A=(g.clientX-S.left)/S.width*o,C=r+(A-X.left)/i*(s-r);this.hover=Math.max(r,Math.min(s,C))};return p`<div class="chart">
      <div class="plot">
        <svg
          class="csvg"
          viewBox="0 0 ${o} ${En}"
          width=${o}
          height=${En}
          role="img"
          aria-label="Verlauf der letzten ${this.range} Stunden: ${v.join(", ")}"
          @pointerdown=${_}
          @pointermove=${_}
          @pointerleave=${g=>{g.pointerType!=="touch"&&(this.hover=null)}}
          @pointercancel=${()=>{this.hover=null}}
        >
          ${n.flame.map(([g,S])=>z`<rect class="hflame" x=${d(g)} y=${X.top} width=${d(S)-d(g)} height=${a} />`)}
          ${f.map(g=>z`<line class="cg" x1=${d(g)} x2=${d(g)} y1=${X.top} y2=${X.top+a} />
                <text class="cx" x=${d(g)} y=${En-6} text-anchor="middle">${R(T(g).getHours())}:00</text>`)}
          ${c.map(g=>z`<text class="cy" x=${X.left-6} y=${m(g)+3.5} text-anchor="end">${g}°</text>`)}
          ${Ht.map(g=>(this.lines[g.id]??[]).map(S=>{let A=S.map(C=>({x:d(C.t),y:m(C.v)}));return z`<path class="h${g.id}" d=${g.smooth?hi(A):gr(A)} />`}))}
          ${y===null?h:z`<line class="chover" x1=${d(y)} x2=${d(y)} y1=${X.top} y2=${X.top+a} />`}
        </svg>
        ${y===null?h:this.renderTip(n,y,d(y)/o)}
      </div>
      <div class="legend">
        ${b.map(g=>p`<span><i class="h${g.id}"></i>${g.label}</span>`)}
        ${this.curve.flame?p`<span><i class="hflame"></i>Brenner an</span>`:h}
      </div>
    </div>`}renderTip(n,r,s){let o=Math.min(r,n.to-1),i=mi(n.burner,r),a=T(r),l=s>.5?`right: ${(1-s)*100}%`:`left: ${s*100}%`;return p`<div class="htip" role="tooltip" style="${l}; margin: 0 8px">
      <strong>${R(a.getHours())}:${R(a.getMinutes())}</strong>
      ${Ht.map(u=>{let c=di(this.lines[u.id]??[],o,this.size);return c===void 0?h:p`<div>${u.label} ${N(c,"°C")}</div>`})}
      ${i===null?h:p`<div>Brenner ${i?"an":"aus"}</div>`}
    </div>`}};function Tl(e){let t=Math.round(e);return t-e===.5&&t%2!==0?t-1:t}function bi(e,t){let n=Math.min(e.flow_max,t??e.flow_max);return[Math.min(e.flow_min,n),n]}function Rn(e,t,n){return(t===null?e.flow_base:20+e.curve_slope*(20-t))+e.gain*Math.max(0,n)}function ot(e,t,n,r){let[s,o]=bi(e,r),i=e.gain*Math.max(0,n),a=Rn(e,t,n),l=Tl(Math.min(o,Math.max(s,a))*2)/2;return{base:Rn(e,t,0),outdoor:t,bonus:i,low:s,high:o,flow:l}}var be=e=>`${$(e)} °C`,st=e=>e.toLocaleString("de-DE",{maximumFractionDigits:1}),Pl=e=>e<0?`(−${$(-e)})`:$(e);function Ml(e,t){let{control:n,params:r}=e;if(e.mode!=="active"||n?.flow==null)return null;let{flow:s,why:o,adjusted:i,basis:a}=n,l=(u,c)=>({id:"adjust",name:u,formula:c,value:`→ ${be(s)}`,from:Math.min(t,s),to:Math.max(t,s)});if(o==="lowered")return l("Abgesenkt – wenig Bedarf","Mindest-Vorlauf");switch(i){case"ramp":return l("Anstieg begrenzt",s===a?`hält ${$(a)} °C · höchstens alle ${st(r.ramp_every)} min`:`zuletzt ${$(a)} + ${st(r.ramp_step)} K`);case"start":return l("Startvorlauf","gemessen + 10 K");case"lockout":return l("Sperrzeit der Therme",`hält ${be(s)}`);case"burn":return l("Junger Brennerlauf",`hält ${be(s)}`);case"limit":return l("Grenze der Therme","halbe Grad unter der Grenze");default:return null}}function vi(e,t){let{proposal:n,params:r,device:s,control:o}=e,i=n?.parts;if(!n||!i)return null;let{base:a,outdoor:l,bonus:u,low:c,high:d,flow:m}=i,f=a+u,b=e.mode==="active",v=b?o?.flow??null:m,y=Ml(e,m),_=s.flowset_max,g=f>d?`begrenzt auf ${be(m)}`:f<c?`angehoben auf ${be(m)}`:`innerhalb – ${Math.abs(f-m)<.05?"bleibt":"gerundet"} ${be(m)}`,S=[a,f,c,d,v??m,y?.from??m,y?.to??m],A=Math.min(20,Math.floor(Math.min(...S)/10)*10),C=Math.max(70,Math.ceil(Math.max(...S)/10)*10);return{rows:[{...l===null?{id:"base",name:"Grundwert",formula:"ohne Außentemperatur"}:{id:"curve",name:"Heizkurve",formula:`20 + ${$(r.curve_slope)} × (20 − ${Pl(l)})`},value:be(a),from:A,to:a},{id:"bonus",name:"+ Zuschlag",formula:`${st(r.gain)} K/K × ${$(n.kelvin)} K${t?` · ${t}`:""}`,value:`+${$(u)} K → ${be(f)}`,from:a,to:f},{id:"limits",name:"Grenzen",formula:`${st(r.flow_min)}–${st(r.flow_max)} °C${_===void 0?"":` · d.71 ${st(_)} °C`}`,value:g,from:c,to:d,mark:m},...y?[y]:[],{id:"result",name:b?"Gesendet":"Vorschlag",formula:"",value:v===null?"nichts":be(v),from:A,to:v??A}],lo:A,hi:C}}function xi({mode:e,control:t}){return`Kein Bedarf${e==="active"&&t?.status==="blocked"?" – Therme gesperrt":""}`}var yi=["flow_min","flow_max","flow_base","curve_slope","gain"];function wi(e,t,n){let r={...t},s=[];for(let o of $e){let i=n[o].trim().replace(",","."),a=Number(i),{minimum:l,maximum:u}=We[o];i===""||a===e[o]||!(a>=l&&a<=u)||(r[o]=a,a!==t[o]&&s.push(o))}return{params:r,changed:s}}function $i(e,t,n,[r,s],o){let[i,a]=bi(e,o),l=d=>t==="outdoor"?Rn(e,d,n):Rn(e,null,d),u=l(1)-l(0),c=u===0?[]:[i,a].map(d=>(d-l(0))/u+0);return[r,...c.filter(d=>d>r&&d<s).sort((d,m)=>d-m),s].map(d=>({x:d,y:Math.min(a,Math.max(i,l(d)))}))}var Tn=j`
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

  .preview {
    min-width: 0;
  }
  .preview h4 {
    margin-top: 0;
  }
  .preview svg {
    display: block;
    width: 100%;
    max-width: 560px;
    height: auto;
    font-size: 11px;
  }
  .preview text {
    fill: var(--hp-text-2);
    /* readable where a line runs through it */
    stroke: var(--hp-surface-2);
    stroke-width: 3;
    paint-order: stroke;
  }
  .preview text.pnew {
    fill: var(--hp-text);
    font-weight: 700;
  }
  .pgridline {
    stroke: var(--hp-divider);
  }
  .pband {
    fill: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  .pcurve,
  .psaved {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .psaved {
    stroke: var(--hp-text-2);
    stroke-width: 1;
    stroke-dasharray: 4 3;
  }
  .k0 {
    stroke: color-mix(in srgb, var(--hp-heat) 45%, var(--hp-surface));
  }
  .k1 {
    stroke: color-mix(in srgb, var(--hp-heat) 72%, var(--hp-surface));
  }
  .k2 {
    stroke: var(--hp-heat);
  }
  .pnow {
    stroke: var(--hp-text-2);
    stroke-dasharray: 2 3;
  }
  .dot-old {
    fill: var(--hp-surface);
    stroke: var(--hp-text-2);
    stroke-width: 2;
  }
  .dot-new {
    fill: var(--hp-heat);
  }
  .legend i.lsaved {
    height: 0;
    border-top: 2px dashed var(--hp-text-2);
  }
  .legend i.lnew {
    background: var(--hp-heat);
  }
  .legend i.lband {
    height: 10px;
    background: color-mix(in srgb, var(--hp-primary) 25%, transparent);
  }
  .flownow.on {
    margin: 0 0 8px;
    padding: 8px 12px;
    border: 1px solid var(--hp-heat);
    border-radius: var(--hp-r-s);
    background: color-mix(in srgb, var(--hp-heat) 12%, transparent);
    font-weight: 600;
  }
`;function _i({rows:e,lo:t,hi:n},r){let s=a=>(Math.min(n,Math.max(t,a))-t)/(n-t)*100,o=(a,l,u)=>z`<rect class=${a} x=${s(l)} y="1" width=${Math.max(0,s(u)-s(l))} height="12" />`,i=[];for(let a=t;a<=n;a+=n-t>60?20:10)i.push(a);return p`<div class="steps">
    ${e.map(a=>{let l=a.id==="result"?"result":"";return p`<div class="sname ${l}" data-step=${a.id}>
          ${a.name} ${r(a.id)}<small>${a.formula}</small>
        </div>
        <div class="sbar" data-step=${a.id}>
          <svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true">
            ${a.mark===void 0?o(a.id==="adjust"?"sadjust":`fill ${a.id}`,Math.min(a.from,a.to),Math.max(a.from,a.to)):z`${o("sband",a.from,a.to)}
                    <rect class="smark" x=${s(a.mark)-.75} y="0" width="1.5" height="14" />`}
          </svg>
          <span class=${l}>${a.value}</span>
        </div>`})}
    <div class="saxis" aria-hidden="true">
      ${i.map(a=>p`<span style="left: ${s(a)}%">${a}°</span>`)}
    </div>
  </div>`}var je=360,Et=230,W={left:30,right:26,top:10,bottom:30},zl=[0,1,2];function Si({device:e,outdoor:t,proposal:n}){return{flowsetMax:e.flowset_max,outdoor:t,kelvin:n?.kelvin??0}}function ki(e,t){let n=e.params,{flowsetMax:r,outdoor:s,kelvin:o}=Si(e),i=s===null?"kelvin":"outdoor",a=s??o,l=i==="kelvin"?[0,Math.max(3,Math.ceil(o))]:[Math.min(-10,Math.floor(a)),Math.max(20,Math.ceil(a))],u=ot(n,s,o,r),c=ot(t,s,o,r),d=Math.max(70,Math.ceil(Math.max(u.high,c.high)/10)*10),m=H=>W.left+(H-l[0])/(l[1]-l[0])*(je-W.left-W.right),f=H=>W.top+(1-(H-20)/(d-20))*(Et-W.top-W.bottom),b=H=>H.map((ye,we)=>`${we?"L":"M"}${m(ye.x).toFixed(1)},${f(ye.y).toFixed(1)}`).join(" "),v=i==="outdoor"?zl:[0],y=(H,ye)=>$i(H,i,ye,l,r),_=l[1]-(l[1]-l[0])*.04,g=1/0,S=(i==="outdoor"?v:[]).map(H=>{let[ye,we]=[c.low,c.high],Rt=Math.min(we,Math.max(ye,ot(t,_,H,r).flow));return g=Math.min(f(Rt)+4,g-11),{k:H,y:g}}),A=u.flow!==c.flow,C=m(a),w=C>je*.65?"end":"start",P=C+(w==="end"?-8:8),L=c.flow>=u.flow,D=[],xe=i==="kelvin"?1:10;for(let H=Math.ceil(l[0]/xe)*xe;H<=l[1];H+=xe)D.push(H);let at=[];for(let H=20;H<=d;H+=10)at.push(H);let Ct=i==="outdoor"?"Außentemperatur und Raumbedarf":"Raumbedarf";return p`<div class="preview">
    <h4>Vorlauf nach ${Ct}</h4>
    <svg
      viewBox="0 0 ${je} ${Et}"
      role="img"
      aria-label="Vorschau: Vorlauf nach ${Ct}. jetzt ${$(c.flow)} °C${A?`, vorher ${$(u.flow)} °C`:""}"
    >
      <rect
        class="pband"
        x=${W.left}
        y=${f(c.high)}
        width=${je-W.left-W.right}
        height=${Math.max(0,f(c.low)-f(c.high))}
      />
      ${at.map(H=>z`<line class="pgridline" x1=${W.left} x2=${je-W.right} y1=${f(H)} y2=${f(H)} />
            <text x=${W.left-5} y=${f(H)+4} text-anchor="end">${H}°</text>`)}
      ${D.map(H=>z`<text x=${m(H)} y=${Et-17} text-anchor="middle">${H}</text>`)}
      <text x=${je/2} y=${Et-3} text-anchor="middle">
        ${i==="outdoor"?"außen °C":"Raumbedarf in K"}
      </text>
      ${v.map(H=>z`<path class="psaved" d=${b(y(n,H))} />`)}
      ${v.map(H=>z`<path class="pcurve k${i==="outdoor"?H:2}" d=${b(y(t,H))} />`)}
      ${S.map(H=>z`<text class="klabel" x=${je-W.right+3} y=${H.y}>${H.k} K</text>`)}
      <line class="pnow" x1=${C} x2=${C} y1=${W.top} y2=${Et-W.bottom} />
      <circle class="dot-old" cx=${C} cy=${f(u.flow)} r="4.5" />
      <circle class="dot-new" cx=${C} cy=${f(c.flow)} r="4" />
      <text class="pnew" x=${P} y=${f(c.flow)+(L?-7:15)} text-anchor=${w}>
        jetzt ${$(c.flow)} °C
      </text>
      ${A?z`<text x=${P} y=${f(u.flow)+(L?15:-7)} text-anchor=${w}>
              vorher ${$(u.flow)} °C
            </text>`:h}
    </svg>
    <div class="legend">
      <span><i class="lsaved"></i>gespeichert</span>
      <span><i class="lnew"></i>mit deiner Änderung</span>
      <span><i class="lband"></i>Grenzen</span>
    </div>
  </div>`}function Ai(e,t,n){let{flowsetMax:r,outdoor:s,kelvin:o}=Si(e),i=ot(e.params,s,o,r).flow,a=ot(t,s,o,r).flow,l=`Jetzt: ${$(i)} → ${$(a)} °C · bei ${$(o)} K Bedarf${s===null?"":` und ${$(s)} °C außen`}`;return p`<div class="flownow ${n?"on":""}" role="status">
    ${n?l:h}
  </div>`}var Ll=j`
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
  .params .changed input {
    border-color: var(--hp-heat);
    background: color-mix(in srgb, var(--hp-heat) 12%, var(--hp-surface));
  }
  .params .was {
    color: var(--hp-text-2);
    font-weight: 400;
  }
  .pgrid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    align-items: start;
    margin-bottom: 8px;
  }
  @container (min-width: 640px) {
    .pgrid {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
    .pgrid .preview {
      position: sticky;
      top: 8px;
    }
  }
  .params .help {
    margin: -4px 0 10px;
    color: var(--hp-text-2);
    font-size: var(--hp-fs-s);
  }
  .params input {
    width: 84px;
    min-height: var(--hp-touch);
    box-sizing: border-box;
    padding: 6px 8px;
    font: inherit;
    color: var(--hp-text);
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    border-radius: var(--hp-r-s);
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
`,Pn=class extends O{constructor(){super(...arguments);this.onSave=()=>{};this.onCancel=()=>{}}static{this.styles=[G,Ll,Tn]}static get properties(){return{source:{attribute:!1},form:{attribute:!1}}}render(){let{source:n,form:r}=this;if(!n||!r)return h;let{params:s,changed:o}=wi(r.initial,n.params,r.draft),i=a=>this.renderParam(a,o.includes(a)?n.params[a]:null);return p`<form
      class="params"
      novalidate
      aria-label="Vorlauf-Parameter"
      @submit=${a=>{a.preventDefault(),this.onSave()}}
    >
      <h3>Vorlauf-Parameter</h3>
      <div class="pgrid">
        <div>
          ${$e.filter(a=>!Hn[a]).map(i)}
          <h4>Steuerung (nur im Modus Aktiv)</h4>
          ${$e.filter(a=>Hn[a]).map(i)}
        </div>
        ${ki(n,s)}
      </div>
      ${Ai(n,s,yi.some(a=>o.includes(a)))}
      ${r.error?p`<div class="alert" role="alert">${r.error}</div>`:h}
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
    </form>`}renderParam(n,r){let{minimum:s,maximum:o,step:i,unit:a}=We[n],l=Hn[n];return p`<label class=${r===null?"":"changed"}>
        <span
          >${Sr[n]}
          ${r===null?h:p`<span class="was">vorher ${r.toLocaleString("de-DE")}</span>`}</span
        >
        <input
          type="number"
          inputmode="decimal"
          name=${n}
          min=${s}
          max=${o}
          step=${i}
          aria-describedby=${l?`help-${n}`:h}
          .value=${V(this.form?.draft[n]??"")}
          @input=${u=>{this.form&&(this.form.draft[n]=u.target.value,this.requestUpdate())}}
        />
        <span class="unit">${a}</span>
      </label>
      ${l?p`<div class="help" id="help-${n}">${l}</div>`:h}`}};function Dl(e,t,n,r){let s={};for(let o of new Set([...Object.keys(e),...Object.keys(t)])){let i=t[o],a=e[o]??[],l=a;if(i?.length){let c=a.filter(m=>(m.lu??0)*1e3<n),d=c.length&&i[0]?.s===c[c.length-1]?.s;l=[...c,...d?i.slice(1):i]}let u=0;for(;(l[u+1]?.lu??1/0)*1e3<=r;)u+=1;s[o]=l.slice(u)}return s}var it=class{constructor(t){this.host=t;this.request=null}ensure(t,n,r,s){let o=`${r} ${n.join()}`,i=this.request;i?.scope===o&&Date.now()-i.at<3e5&&(i.failed||i.trigger===s)||this.load(t,n,r,{scope:o,trigger:s,at:Date.now(),failed:!1})}async load(t,n,r,s){this.request=s;let{scope:o,at:i}=s,a=i-r,l=this.data?.scope===o&&this.data.rows?this.data:void 0,u=l?Math.max(a,l.end-6e4):a,c;try{let d=await t.callWS({type:"history/history_during_period",start_time:new Date(u).toISOString(),end_time:new Date(i).toISOString(),entity_ids:n,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),m=l?.rows?Dl(l.rows,d,u,a):d;c={windowMs:r,scope:o,end:i,rows:m}}catch(d){s.failed=!0,console.warn("Heizplan: history not available",d),c=l??{windowMs:r,scope:o,end:i,rows:null}}this.request===s&&(this.data=c,this.host.requestUpdate())}};var Hr=36e5,Ol=j`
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
  h3 {
    font-size: var(--hp-fs-l);
    margin: 16px 0 6px;
  }
  .proposal {
    background: var(--hp-surface-2);
    border-radius: var(--hp-r-s);
    padding: 10px 12px;
  }
  .control {
    margin: 0 0 8px;
    font-size: var(--hp-fs-l);
    font-weight: 600;
  }
  .control .value {
    padding: 6px 0;
    margin: 0;
  }
  .proposal .big {
    font-size: var(--hp-fs-l);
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
  .vhead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 16px 0 6px;
  }
  .vhead h3,
  .vhead .seg-ctl {
    margin: 0;
  }
  .vhead .seg-ctl button {
    white-space: nowrap;
  }
  ul {
    margin: 0;
    padding-left: 20px;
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
`,Ln=class extends O{constructor(){super(...arguments);this.heading="Therme";this.width=360;this.connectionError=null;this.error=null;this.range=4;this.history=new it(this);this.signature=[];this.form=null;this.api=new qe(()=>this.hass);this.store=new ce(this,{heatSource:!0,clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.entityOf=(n,r)=>this.hass&&_s(this.hass.entities).get(`${n}.${r}`)}static{this.styles=[G,Ol,Tn]}static get properties(){return{hass:{attribute:!1},heading:{state:!0},data:{state:!0},width:{state:!0},connectionError:{state:!0},error:{state:!0},form:{state:!0},range:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.heading=n.title??"Therme"}static getStubConfig(){return{}}getCardSize(){return 10}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}shouldUpdate(n){return this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.data?!0:this.currentSignature().some((r,s)=>r!==this.signature[s])}currentSignature(){let n=this.curveEntities();return[this.hass?.entities,...Object.keys(kr).map(r=>{let s=n[r];return s?this.hass?.states[s]:void 0})]}updated(){this.signature=this.currentSignature();let n=this.hass,r=this.data&&re(this.data)?this.data.heat_source:void 0;if(!n||!r||r.mode==="off")return;let s=this.curveEntities(),o=Object.values(s);o.length&&this.history.ensure(n,o,this.range*Hr,s.flame?n.states[s.flame]?.state:void 0)}curveEntities(){let n={};for(let[r,[s,o]]of Object.entries(kr)){let i=this.entityOf(s,o);i&&(n[r]=i)}return n}render(){let n=this.data,r=!n||re(n),s=r?n?.heat_source:void 0;return p`<ha-card>
      <div class="top">
        <div class="h1">${this.heading}</div>
        ${s?this.renderControls(s):h}
      </div>
      ${this.error?p`<div class="alert" role="alert">${this.error}</div>`:h}
      ${tt(this.connectionError)}
      ${s&&this.isAdmin?this.renderForm(s):h}
      ${r&&this.data?ke(this.data):h}
      ${this.renderBody(r,s)}
    </ha-card>`}get isAdmin(){return this.hass?.user?.is_admin??!1}renderForm(n){let r=this.form;return r?p`<heizplan-flow-form
      .source=${n}
      .form=${r}
      .onSave=${()=>{this.saveParams(n.params)}}
      .onCancel=${()=>{this.form=null}}
    ></heizplan-flow-form>`:h}async saveParams(n){let r=this.form;if(!r)return;let s=oi(r.initial,n,r.draft);if("error"in s){this.form={...r,error:s.error};return}if(!Object.keys(s.values).length){this.form=null;return}let o={...r,error:null,saving:!0};this.form=o;try{await this.api.setHeatSourceParams(s.values),this.form===o&&(this.form=null)}catch(i){this.form===o&&(this.form={...o,saving:!1,error:`Fehlgeschlagen: ${J(i)}`})}}renderBody(n,r){return this.data?n?r?r.mode==="off"?p`<div class="sub">Heizplan liest und steuert die Therme nicht.</div>`:p`${this.renderControlStatus(r)}${this.renderProposal(r)}
    ${this.renderFlowSteps(r)}${Vl(r,this.entityOf)}
    ${this.renderChart()}${Nl(r,this.entityOf)}${Ul(r,this.entityOf)}
    ${r.recommendations.length?p`<h3>Empfehlungen</h3>
            <ul>
              ${r.recommendations.map(s=>p`<li>${pi(s,r)}</li>`)}
            </ul>`:h}`:p`<div class="sub">
        Keine Therme eingerichtet – unter Einstellungen → Geräte &amp; Dienste → Heizplan → „Therme
        hinzufügen“.
      </div>`:ke(this.data):p`<div class="sub">Lädt …</div>`}renderControls(n){let r=this.entityOf("select","heat_source_mode");return p`<div class="topctl">
      ${n.mode==="off"?h:p`<span class="badge ${n.connected?"muted":"offline"}"
              >${n.connected?"Verbunden":"Keine Verbindung"}</span
            >`}
      ${this.isAdmin?p`<button
              class="icon gear ${this.form?"on":""}"
              title="Vorlauf-Parameter ändern"
              aria-label="Vorlauf-Parameter ändern"
              aria-expanded=${this.form?"true":"false"}
              @click=${()=>{this.form=this.form?null:{initial:n.params,draft:si(n.params),error:null,saving:!1}}}
            >
              ${x("cog")}
            </button>`:h}
      <div class="seg-ctl" role="group" aria-label="Thermensteuerung">
        ${Gr.mode.filter(s=>s!=="active"||this.isAdmin||n.mode==="active").map(s=>p`<button
                class=${n.mode===s?"on":""}
                aria-pressed=${n.mode===s?"true":"false"}
                ?disabled=${!r}
                @click=${()=>{r&&n.mode!==s&&this.setMode(r,s)}}
              >
                ${An[s]}
              </button>`)}
      </div>
    </div>`}async setMode(n,r){if(this.error=null,!(r==="active"&&!await Ve(this,ni,"Aktiv schalten")))try{await this.api.setHeatSourceMode(n,r)}catch(s){this.error=`Fehlgeschlagen: ${J(s)}`}}renderControlStatus({mode:n,control:r}){if(n!=="active"||!r)return h;let s=`Steuerung: ${ri(r)}`;return p`<div class="control">
      ${zn(s,this.entityOf("sensor","heat_source_control"))}
    </div>`}renderProposal(n){let r=this.hass,s=n.proposal,o=r&&s?s.rooms.map(i=>se(r,i)):[];return p`<div class="proposal">
      <div class="big">
        ${zn(ai(s),this.entityOf("sensor","flow_proposal"))}
        ${Mn("proposal")}
      </div>
      ${o.length?p`<div class="sub">
              Bedarf: ${o.join(", ")} · größter Bedarf ${$(s?.kelvin)} K
            </div>`:h}
      <div>
        ${zn(li(n.foreign),this.entityOf("sensor","controller_flow"))}
        ${Mn("foreign")}
      </div>
    </div>`}renderFlowSteps(n){let{proposal:r}=n;if(!r)return h;let s=r.rooms[0],o=vi(n,s&&this.hass?se(this.hass,s):void 0);return p`<h3>So entsteht der Vorlauf</h3>
      ${o?_i(o,Mn):p`<div class="sub">${xi(n)}</div>`}`}renderChart(){let n=this.curveEntities(),r=p`<div class="vhead">
      <h3>Verlauf</h3>
      <div class="seg-ctl" role="group" aria-label="Zeitraum des Verlaufs">
        ${Object.keys(kn).map(l=>{let u=Number(l);return p`<button
            type="button"
            class=${this.range===u?"on":""}
            aria-pressed=${this.range===u?"true":"false"}
            @click=${()=>{this.range=u}}
          >
            ${u} h
          </button>`})}
      </div>
    </div>`,s=this.history.data,o=Object.keys(n).length?s?.windowMs!==this.range*Hr?"Lädt …":s.rows?null:"Verlauf nicht verfügbar":"Kein Verlauf verfügbar";if(o!==null||!s?.rows)return p`${r}
        <div class="sub">${o}</div>`;let i=Date.now(),a=ui(n,s.rows,this.hass?.states??{},i-this.range*Hr,i);return p`${r}<heizplan-heat-chart
        .data=${a}
        .curve=${n}
        .range=${this.range}
        .width=${Math.max(260,this.width-34)}
      ></heizplan-heat-chart>`}};function Mn(e){let[t,n]=ii[e];return p`<button
      type="button"
      class="info"
      popovertarget="info-${e}"
      aria-label="Erklärung: ${t}"
    >
      ${x("information-outline")}
    </button>
    <div id="info-${e}" class="pop" popover role="note"><strong>${t}</strong>${n}</div>`}function zn(e,t,n){return t?p`<button
    type="button"
    class="value"
    aria-haspopup="dialog"
    aria-label=${n?`${n}: ${e}`:e}
    @click=${r=>{xt(r.currentTarget,t)}}
  >
    ${e}
  </button>`:e}var Er=e=>p`<dl class="grid">
    ${e.map(([t,n,r,s])=>p`<div>
          <dt>${t} ${r?Mn(r):h}</dt>
          <dd>${zn(n,s,t)}</dd>
        </div>`)}
  </dl>`,ve=(e,t="")=>e==null?"–":`${e.toLocaleString("de-DE",{maximumFractionDigits:1})} ${t}`.trim();function Vl({values:e,knob:t},n){let r=e.flow!==null&&e.return!==null?e.flow-e.return:null,s=a=>n("sensor",a),o=a=>n("binary_sensor",a),i=a=>a===null?"–":a?"an":"aus";return p`<h3>Aktuelle Werte</h3>
    ${Er([["Vorlauf",N(e.flow,"°C"),void 0,s("boiler_flow")],["Rücklauf",N(e.return,"°C"),void 0,s("boiler_return")],["Spreizung",N(r,"K"),"spread",s("boiler_spread")],["Brenner",i(e.flame),void 0,o("burner")],["Heizungspumpe",i(e.pump),void 0,o("heat_source_pump")],["Modulation",ve(e.modulation,"%"),"modulation",s("boiler_modulation")],["Wasserdruck",N(e.pressure,"bar"),void 0,s("boiler_pressure")],["Status",e.state_number===null?"–":`S.${e.state_number}`,void 0,s("boiler_state")],["Vorlauf-Soll der Therme",N(e.flow_desired,"°C"),void 0,s("boiler_flow_desired")],...t===null?[]:[["Drehknopf",N(t,"°C"),"knob"]]])}`}function Nl({stats:e},t){let n=s=>t("sensor",s),r=gi(e.missed);return p`<h3>Statistik</h3>
    ${Er([["Brennerstarts (24 h)",ve(e.starts),"starts",n("burner_starts")],["Mittlere Laufzeit (24 h)",N(e.average_minutes,"min"),void 0,n("burner_run_time")],["Kurze Läufe (24 h, < 5 min)",ve(e.short)],["Beobachtungsdauer",N(e.hours_observed,"Std.")]])}
    ${r?p`<div class="sub">${r}</div>`:h}
    ${e.hours_observed<24?p`<div class="sub">Noch keine 24 Stunden beobachtet.</div>`:h}`}function Ul({device:e},t){let n=r=>t("sensor",r);return p`<h3>Einstellungen der Therme</h3>
    <div class="sub">Nur gelesen – Heizplan ändert keine Einstellungen der Therme.</div>
    ${Er([["Teillast d.00",ve(e.partload_kw,"kW"),"partload",n("boiler_partload")],["Sperrzeit d.02",ve(e.block_time,"min"),"block_time",n("boiler_block_time")],["Max. Vorlauf d.71",ve(e.flowset_max,"°C"),"flowset_max",n("boiler_flow_max")],["Pumpe",e.pump_mode===void 0?"–":fi(e.pump_mode),"pump_mode"],["Pumpennachlauf",ve(e.postrun,"min"),"postrun"],["Brennerstunden",ve(e.burner_hours,"h"),void 0,n("boiler_burner_hours")],["Brennerstarts gesamt",ve(e.starts_total),void 0,n("boiler_starts_total")]])}`}var Bl=j`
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
    font-size: 11px;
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
  .pipes .return.flows {
    animation-duration: 1.4s;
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
      stroke-dasharray: 8 4;
    }
    .tile {
      gap: 10px;
      padding: 10px 12px;
    }
    .radiator {
      display: none;
    }
  }
  :host([offscreen]) * {
    animation-play-state: paused !important;
  }
  @keyframes flow {
    to {
      stroke-dashoffset: -28;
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
`,Kl=p`<svg class="fire" width="28" height="35" viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 6-1-5 0-10 2-14z" />
  <path class="core" d="M12 14c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" />
</svg>`,jl=p`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="2" y="4" width="26" height="18" rx="3" />
  <path d="M9 4v18M15 4v18M21 4v18" />
</svg>`,Fl=p`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="3" y="2" width="24" height="22" rx="2" />
  <path d="M15 2v22M3 13h24" />
</svg>`,Dn=class extends O{constructor(){super(...arguments);this.connectionError=null;this.pipes=null;this.store=new ce(this,{heatSource:!0,clock:!0,onResize:()=>{this.measure()},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.layout="";this.signature=[];this.history=new it(this)}static{this.styles=[G,Bl]}static get properties(){return{hass:{attribute:!1},data:{state:!0},connectionError:{state:!0},pipes:{state:!0}}}connectedCallback(){super.connectedCallback(),this.visibility=new IntersectionObserver(n=>{this.toggleAttribute("offscreen",!n[n.length-1]?.isIntersecting)}),this.visibility.observe(this)}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration")}static getStubConfig(){return{}}getCardSize(){return 12}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}disconnectedCallback(){super.disconnectedCallback(),this.visibility?.disconnect(),this.layout=""}get lookup(){let n=this.hass,r=this.data;if(!n||!r)return{burner:void 0,flow:void 0,rooms:[]};let s=[r,n.entities,n.areas,n.devices];return(!this.cache||s.some((o,i)=>o!==this.cache?.keys[i]))&&(this.cache={keys:s,burner:r.heat_source?Oe(Object.values(n.entities),"binary_sensor","burner"):void 0,flow:r.heat_source?Oe(Object.values(n.entities),"sensor","boiler_flow"):void 0,rooms:Xt(r,()=>!0,o=>se(n,o))}),this.cache}get burnerEntity(){return this.lookup.burner}get rooms(){return this.lookup.rooms.filter(n=>this.hass?.states[n]!==void 0)}currentSignature(){return[this.data?.settings.outdoor_sensor,this.burnerEntity,...this.rooms].map(r=>r?this.hass?.states[r]:void 0)}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass"))return!0;let r=this.currentSignature();return r.length!==this.signature.length||r.some((s,o)=>s!==this.signature[o])}updated(){this.signature=this.currentSignature();let n=this.burnerEntity;this.hass&&n&&this.history.ensure(this.hass,[n],$r,this.hass.states[n]?.state),this.followLayout()}followLayout(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=n?`boiler ${r.map(o=>o.dataset.room).join()}`:"";s!==this.layout&&(this.layout=s,n&&this.store.observe(n),this.measure())}measure(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=i=>({left:i.offsetLeft,top:i.offsetTop,width:i.offsetWidth,height:i.offsetHeight}),o=n?.offsetWidth?Qo(s(n),r.map(s)):null;JSON.stringify(o)!==JSON.stringify(this.pipes)&&(this.pipes=o)}render(){return p`<ha-card>${this.renderContent()}</ha-card>`}renderContent(){let n=this.data,r=tt(this.connectionError);if(!n)return p`${r}
        <div class="dim-text">Lädt …</div>`;if(!re(n))return p`${ke(n)}`;let s=n.heat_source;return p`${r}${ke(n)}${this.renderChips(n)}${s?this.renderBurner():h}
    ${this.renderPlant(n,s)}`}renderChips(n){let r=n.settings.outdoor_sensor,s=r?this.hass?.states[r]:void 0,o=Number.parseFloat(String(r.startsWith("weather.")?s?.attributes.temperature:s?.state)),i=n.heat_source,a=(l,u="")=>p`<span class="ovchip ${u}">${l}</span>`;return p`<div class="ovchips">
      ${Number.isFinite(o)?a(`Außen ${$(o)} °C`):h}
      ${n.active?a("Heizplan aktiv","ok"):a("Heizplan aus","warn")}
      ${n.away?a("Abwesend","warn"):h}
      ${i?a(`Therme · ${An[i.mode]}`,i.mode==="off"||!i.connected?"warn":""):h}
      ${n.next_change?a(this.nextText(n.next_change)):h}
    </div>`}nextText(n){let r=T(n.at),s=k(r)===k(T(Date.now()))?"":`${M[E(r)]} `,o=n.entity_id,i=o?Je(this.hass,this.data,o):{},a=B(_t(n.target),i),l=o&&this.hass?`${se(this.hass,o)} `:"";return`Nächster Wechsel ${s}${Q(n.at)} · ${l}${a}`}renderBurner(){let n=this.history.data,r=Date.now(),s=r-$r,o=this.burnerEntity,i=o?this.hass?.states[o]:void 0,a=n?.rows&&o?n.rows[o]??[]:null,l=a?_n(Sn(a,i),s,r):null,u=d=>`${((d-s)/(r-s)*100).toFixed(2)}%`,c=l?Io(l):n?"Verlauf nicht verfügbar":o?"Lädt …":"Brenner-Sensor nicht gefunden";return p`<section class="burner">
      <div class="bhead"><span>Brenner · letzte 12 Stunden</span><span>${c}</span></div>
      <div class="timeline" role="img" aria-label="Brennerläufe der letzten 12 Stunden: ${c}">
        ${l?.map(d=>d.on===!1?h:p`<i
                class=${d.on?"on":"gap"}
                style="left:${u(d.from)};width:${u(s+d.to-d.from)}"
              ></i>`)}
      </div>
      <div class="axis" aria-hidden="true">
        ${Xo(s,r).map(d=>{let m=(d.at-s)/(r-s);return m<.02||m>.98?h:p`<span style="left:${u(d.at)}">${d.label}</span>`})}
      </div>
    </section>`}renderPlant(n,r){let s=this.rooms,o=s.map(i=>n.heat[i]?.heating===!0);return p`<section class="plant ${r?"piped":""}">
      ${r?this.renderPipes(r,o):h}
      ${r?Wl(r,this.lookup.flow):h}
      <div class="rooms">${s.map(i=>this.renderRoom(n,i))}</div>
      ${s.length?h:p`<div class="dim-text">Noch kein Raum mit Heizplan.</div>`}
      ${r?p`<div class="key">
              <span><b class="supply-text">╍</b>Vorlauf</span>
              <span><b class="return-text">╍</b>Rücklauf</span>
              <span>bewegt sich, solange Wasser fließt</span>
            </div>`:h}
    </section>`}renderPipes(n,r){let s=this.pipes;if(!s)return h;let o=r.includes(!0),i=(d,m,f,b)=>{let v=`${f?"flows":""} ${b}`;return z`<path class="${m?"supply":""} ${v}" d=${d.supply} />
        <path class="${m?"return":""} ${v}" d=${d.ret} />`},a=r.map((d,m)=>m).sort((d,m)=>Number(r[d])-Number(r[m])),{labels:l,pump:u}=s,c=n.values;return p`<svg class="pipes" width="1" height="1" aria-hidden="true">
        ${a.map(d=>{let m=s.branches[d],f=!!r[d];return m?i(m,f,_r(f,n),"branch"):h})}
        ${i(s.main,o,_r(o,n),"main")}
        <g transform="translate(${u.x} ${u.y})">
          <circle r=${s.stacked?10:15} />
          <path
            class="rotor ${c.pump===!0?"spin":""}"
            d=${s.stacked?"M0 -6L5 3H-5Z":"M0 -10L9 5H-9Z"}
          />
        </g>
      </svg>
      ${l?p`<span class="ptemp supply-text" style="left:${l.x}px;top:${l.supplyY}px"
                >${N(c.flow,"°C")}</span
              ><span class="ptemp return-text" style="left:${l.x}px;top:${l.returnY}px"
                >${N(c.return,"°C")}</span
              >`:h}`}renderRoom(n,r){let s=this.hass,o=s.states[r]?.attributes,i=n.heat[r],a=Jo(n,r,Date.now()),l=a.tone==="offline"?null:i?.current_temperature??o?.current_temperature,u=i?.target_temperature??o?.temperature;return p`<button
      type="button"
      class="tile ${a.tone}"
      data-room=${r}
      @click=${()=>{xt(this,r)}}
    >
      ${n.windows_open[r]?Fl:jl}
      <span class="tmain">
        <span class="tname">${se(s,r)}</span>
        <span class="tline">${a.text}</span>
      </span>
      <span class="tvals">
        <b>${typeof l=="number"?`${$(l)}°`:"–"}</b>
        <span>${typeof u=="number"?`Soll ${$(u)}°`:"Soll –"}</span>
      </span>
    </button>`}};function Wl({mode:e,connected:t,values:n},r){let s=e==="off",o=!s&&!t,i=!s&&!o&&n.flame===!0,a=n.flow!==null&&n.return!==null?n.flow-n.return:null,l=s?"wird nicht gelesen":o?"Keine Verbindung":n.flame===null?"Brenner unbekannt":`Brenner ${n.flame?"an":"aus"}`,u=p`<span class="bname">
      ${Kl}
      <span>Therme<small>${l}</small></span>
    </span>
    ${s||o?h:p`<span class="temps2">
              <span>
                Vorlauf<b class="supply-text">${n.flow===null?"–":`${$(n.flow)}°`}</b>
              </span>
              <span>
                Rücklauf<b class="return-text">${n.return===null?"–":`${$(n.return)}°`}</b>
              </span>
            </span>
            <span class="bfacts">
              ${i&&n.modulation!==null?`Modulation ${Math.round(n.modulation)} % · `:""}Spreizung
              ${N(a,"K")}
            </span>`}`,c=`boiler ${i?"burning":""} ${s||o?"lost":""}`;return r?p`<button
    type="button"
    class=${c}
    @click=${d=>{xt(d.currentTarget,r)}}
  >
    ${u}
  </button>`:p`<div class=${c}>${u}</div>`}function Hi(e,t){let n=0;for(let[r,s]of t)try{if(e.get(r))continue;try{e.define(r,s)}catch{e.define(r,class extends s{})}n+=1}catch(o){console.warn(`Heizplan: could not register <${r}>`,o)}return n}function Ei(e,t,n=globalThis){Hi(t(),e);let r=0,s=n.setInterval(()=>{r+=250,Hi(t(),e),r>=6e4&&n.clearInterval(s)},250);return()=>{n.clearInterval(s)}}function Ci(e,t){let n=e.__heizplanVersion??"unbekannt";n===t||e.__heizplanWarned||(e.__heizplanWarned=!0,console.warn(`Heizplan: Die Karte ist doppelt eingebunden (Version ${n} ist aktiv, ${t} wird ignoriert). Prüfe die Dashboard-Ressourcen.`))}var On="heizplan",Ti=`ll-strategy-dashboard-${On}`,Ri=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,tap_action:{action:"toggle"}}),Cr=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,visibility:[{condition:"numeric_state",entity:e,above:0}]}),Yl=()=>({title:"Übersicht",path:"uebersicht",icon:"mdi:home-thermometer",type:"panel",cards:[{type:"custom:heizplan-overview-card"}]}),ql=()=>({title:"Therme",path:"therme",icon:"mdi:water-boiler",type:"sections",max_columns:2,sections:[{type:"grid",column_span:2,cards:[{type:"custom:heizplan-heat-source-card",grid_options:{columns:"full"}}]}]});function Zl(){return{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:[{type:"grid",cards:[{type:"markdown",content:`## Heizplan ist nicht eingerichtet oder nicht geladen

Dieses Dashboard braucht die Integration **Heizplan**. Prüfe unter **Einstellungen → Geräte & Dienste → Heizplan**, ob sie eingerichtet und geladen ist ([Integration öffnen](/config/integrations/integration/heizplan)), und lade diese Seite danach neu.`}]}]}}function Pi(e,t,n,r={}){if(!e)return{title:"Heizung",views:[Zl()]};let s=[];e.entities.active&&s.push(Ri(e.entities.active,"Aktiv","green")),e.entities.away&&s.push(Ri(e.entities.away,"Abwesend","blue-grey"));let o=Oe(t,"sensor","window_open");o&&s.push(Cr(o,"Fenster offen","light-blue"));let i=Oe(t,"sensor","doors_open");i&&s.push(Cr(i,"Türen offen","cyan"));let a=Oe(t,"sensor","thermostats_offline");a&&s.push(Cr(a,"Offline","red"));let l=[{type:"grid",column_span:2,cards:[{type:"heading",heading:"Heizung",heading_style:"title",icon:"mdi:radiator",grid_options:{columns:"full"},badges:s},{type:"custom:heizplan-card",title:"Wochenplan",grid_options:{columns:"full"}}]}],u=Xt(e,c=>n.exists(c),c=>n.name(c));return(r.show_rooms??!0)&&u.length&&l.push({type:"grid",cards:[{type:"heading",heading:"Räume",heading_style:"subtitle"},...u.map(c=>({type:"tile",entity:c,grid_options:{columns:6},features:[{type:"target-temperature"},{type:"custom:heizplan-timeline"},...n.hasPresets(c)?[{type:"climate-preset-modes",style:"dropdown"}]:[]]}))]}),{title:"Heizung",views:[Yl(),{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:l},...e.heat_source?[ql()]:[]]}}var Vn=class extends HTMLElement{static{this.noEditor=!0}static getCreateSuggestions(){return{title:"Heizung",icon:"mdi:radiator"}}static async generate(t,n){let r=await Jr(n).catch(()=>null),s=Object.values(n.entities).filter(o=>o!==void 0);return Pi(r,s,{exists:o=>n.states[o]!==void 0,name:o=>se(n,o),hasPresets:o=>(n.states[o]?.attributes.preset_modes??[]).length>0},t)}};var Nn=class extends O{constructor(){super(...arguments);this.config={type:`custom:${Ke}`};this.store=new ce(this,{clock:!0,onSnapshot:n=>{this.data=n.state}});this.shown=!1}static{this.styles=[G,j`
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
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${Ke}`}}setConfig(n){this.config=n}shouldUpdate(n){if(this.store.hassUpdate(n))return!0;if(n.size===1&&n.has("hass")){let r=this.context?.entity_id;if((r?this.hass?.states[r]:void 0)===this.seenState)return!1}return!0}updated(){this.toggleAttribute("empty",!this.shown)}render(){this.shown=!1;let n=this.context?.entity_id,r=this.data,s=this.hass,o=n?r?.rooms[n]:void 0,i=n?s?.states[n]:void 0;if(this.seenState=i,!n||!r||!re(r)||!s||!o||!i)return h;this.shown=!0;let a=xn(s,r,Ft(this.config.farbschema),400),l=fe(o,a.now),u=r.decisions[n],c=fn(u,hn(r,i,n,a.now,a.presetTemps(n))),d=u?.status??"plan",m=d==="absence",f=d==="plan"?c.next?`Plan · ${c.next}`:"Plan":m?`${dr("absence")}${u?.until?` ${c.badge?.text??""}`:""}`.trim():c.badge?.text??dr(d);return p`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${R(a.now.getHours())}:${R(a.now.getMinutes())}"
      >
        ${Ae(a,n,l,a.now,{live:!0,big:!1,labels:!1})}
      </div>
      <div class="meta">
        <span>${m?x("bag-suitcase"):h}${f}</span>
      </div>
    </div>`}};if(window.__heizplanRegistered)Ci(window,ue);else{window.__heizplanRegistered=!0,window.__heizplanVersion=ue,Ei([[Ti,Vn],["heizplan-card",yn],["heizplan-heat-source-card",Ln],["heizplan-overview-card",Dn],[Ke,Nn],["heizplan-card-editor",wn],["heizplan-chart",vn],["heizplan-heat-chart",Cn],["heizplan-flow-form",Pn]],()=>window.customElements),window.customStrategies=window.customStrategies??[],window.customStrategies.some(e=>e.type===On)||window.customStrategies.push({type:On,strategyType:"dashboard",name:"Heizplan",description:"Heizung mit Wochenplan und allen Räumen",documentationURL:"https://github.com/jldillmann/ha-heizplan"}),window.customCards=window.customCards??[];for(let[e,t,n]of[["heizplan-card","Heizplan","Wochenplan-Editor für Better Thermostat"],["heizplan-heat-source-card","Heizplan Therme","Vorlauf-Vorschlag und Werte der Therme"],["heizplan-overview-card","Heizplan Übersicht","Therme und Räume: was gerade passiert"]])window.customCards.some(r=>r.type===e)||window.customCards.push({type:e,name:t,description:n,preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"});window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.some(e=>e.type===Ke)||window.customCardFeatures.push({type:Ke,name:"Heizplan-Zeitstrahl",supported:Zo,configurable:!1}),console.info(`%c HEIZPLAN-CARD %c ${ue} `,"background:#ff6f00;color:#fff;font-weight:700","")}
