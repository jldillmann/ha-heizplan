/* heizplan-card 1.3.3 – built from frontend/, do not edit */
var Bt=globalThis,Kt=Bt.ShadowRoot&&(Bt.ShadyCSS===void 0||Bt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ir=Symbol(),fs=new WeakMap,xt=class{constructor(t,n,r){if(this._$cssResult$=!0,r!==ir)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Kt&&t===void 0){let r=n!==void 0&&n.length===1;r&&(t=fs.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&fs.set(n,t))}return t}toString(){return this.cssText}},gs=e=>new xt(typeof e=="string"?e:e+"",void 0,ir),U=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((r,s,o)=>r+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[o+1],e[0]);return new xt(n,e,ir)},bs=(e,t)=>{if(Kt)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let r=document.createElement("style"),s=Bt.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=n.cssText,e.appendChild(r)}},ar=Kt?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let r of t.cssRules)n+=r.cssText;return gs(n)})(e):e;var{is:Da,defineProperty:Na,getOwnPropertyDescriptor:Oa,getOwnPropertyNames:Va,getOwnPropertySymbols:Ua,getPrototypeOf:Ba}=Object,Ft=globalThis,vs=Ft.trustedTypes,Ka=vs?vs.emptyScript:"",Fa=Ft.reactiveElementPolyfillSupport,yt=(e,t)=>e,lr={toAttribute(e,t){switch(t){case Boolean:e=e?Ka:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ys=(e,t)=>!Da(e,t),xs={attribute:!0,type:String,converter:lr,reflect:!1,useDefault:!1,hasChanged:ys};Symbol.metadata??=Symbol("metadata"),Ft.litPropertyMetadata??=new WeakMap;var ve=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=xs){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,n);s!==void 0&&Na(this.prototype,t,s)}}static getPropertyDescriptor(t,n,r){let{get:s,set:o}=Oa(this.prototype,t)??{get(){return this[n]},set(i){this[n]=i}};return{get:s,set(i){let a=s?.call(this);o?.call(this,i),this.requestUpdate(t,a,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??xs}static _$Ei(){if(this.hasOwnProperty(yt("elementProperties")))return;let t=Ba(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(yt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(yt("properties"))){let n=this.properties,r=[...Va(n),...Ua(n)];for(let s of r)this.createProperty(s,n[s])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[r,s]of n)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[n,r]of this.elementProperties){let s=this._$Eu(n,r);s!==void 0&&this._$Eh.set(s,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)n.unshift(ar(s))}else t!==void 0&&n.push(ar(t));return n}static _$Eu(t,n){let r=n.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let r of n.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return bs(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,r){this._$AK(t,r)}_$ET(t,n){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let o=(r.converter?.toAttribute!==void 0?r.converter:lr).toAttribute(n,r.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,n){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=r.getPropertyOptions(s),i=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:lr;this._$Em=s;let a=i.fromAttribute(n,o.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(t,n,r,s=!1,o){if(t!==void 0){let i=this.constructor;if(s===!1&&(o=this[t]),r??=i.getPropertyOptions(t),!((r.hasChanged??ys)(o,n)||r.useDefault&&r.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(i._$Eu(t,r))))return;this.C(t,n,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:r,reflect:s,wrapped:o},i){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,i??n??this[t]),o!==!0||i!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(n=void 0),this._$AL.set(t,n)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,o]of r){let{wrapped:i}=o,a=this[s];i!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,o,a)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(n)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};ve.elementStyles=[],ve.shadowRootOptions={mode:"open"},ve[yt("elementProperties")]=new Map,ve[yt("finalized")]=new Map,Fa?.({ReactiveElement:ve}),(Ft.reactiveElementVersions??=[]).push("2.1.2");var ur=globalThis,ws=e=>e,jt=ur.trustedTypes,$s=jt?jt.createPolicy("lit-html",{createHTML:e=>e}):void 0,cr="$lit$",xe=`lit$${Math.random().toFixed(9).slice(2)}$`,dr="?"+xe,ja=`<${dr}>`,Ve=document,$t=()=>Ve.createComment(""),_t=e=>e===null||typeof e!="object"&&typeof e!="function",mr=Array.isArray,As=e=>mr(e)||typeof e?.[Symbol.iterator]=="function",pr=`[ 	
\f\r]`,wt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_s=/-->/g,Ss=/>/g,Ne=RegExp(`>|${pr}(?:([^\\s"'>=/]+)(${pr}*=${pr}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ks=/'/g,Hs=/"/g,Cs=/^(?:script|style|textarea|title)$/i,hr=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),p=hr(1),C=hr(2),lu=hr(3),Z=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),Es=new WeakMap,Oe=Ve.createTreeWalker(Ve,129);function Rs(e,t){if(!mr(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return $s!==void 0?$s.createHTML(t):t}var Ts=(e,t)=>{let n=e.length-1,r=[],s,o=t===2?"<svg>":t===3?"<math>":"",i=wt;for(let a=0;a<n;a++){let l=e[a],u,c,d=-1,m=0;for(;m<l.length&&(i.lastIndex=m,c=i.exec(l),c!==null);)m=i.lastIndex,i===wt?c[1]==="!--"?i=_s:c[1]!==void 0?i=Ss:c[2]!==void 0?(Cs.test(c[2])&&(s=RegExp("</"+c[2],"g")),i=Ne):c[3]!==void 0&&(i=Ne):i===Ne?c[0]===">"?(i=s??wt,d=-1):c[1]===void 0?d=-2:(d=i.lastIndex-c[2].length,u=c[1],i=c[3]===void 0?Ne:c[3]==='"'?Hs:ks):i===Hs||i===ks?i=Ne:i===_s||i===Ss?i=wt:(i=Ne,s=void 0);let f=i===Ne&&e[a+1].startsWith("/>")?" ":"";o+=i===wt?l+ja:d>=0?(r.push(u),l.slice(0,d)+cr+l.slice(d)+xe+f):l+xe+(d===-2?a:f)}return[Rs(e,o+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},St=class e{constructor({strings:t,_$litType$:n},r){let s;this.parts=[];let o=0,i=0,a=t.length-1,l=this.parts,[u,c]=Ts(t,n);if(this.el=e.createElement(u,r),Oe.currentNode=this.el.content,n===2||n===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=Oe.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(cr)){let m=c[i++],f=s.getAttribute(d).split(xe),g=/([.?@])?(.*)/.exec(m);l.push({type:1,index:o,name:g[2],strings:f,ctor:g[1]==="."?Yt:g[1]==="?"?qt:g[1]==="@"?Zt:Be}),s.removeAttribute(d)}else d.startsWith(xe)&&(l.push({type:6,index:o}),s.removeAttribute(d));if(Cs.test(s.tagName)){let d=s.textContent.split(xe),m=d.length-1;if(m>0){s.textContent=jt?jt.emptyScript:"";for(let f=0;f<m;f++)s.append(d[f],$t()),Oe.nextNode(),l.push({type:2,index:++o});s.append(d[m],$t())}}}else if(s.nodeType===8)if(s.data===dr)l.push({type:2,index:o});else{let d=-1;for(;(d=s.data.indexOf(xe,d+1))!==-1;)l.push({type:7,index:o}),d+=xe.length-1}o++}}static createElement(t,n){let r=Ve.createElement("template");return r.innerHTML=t,r}};function Ue(e,t,n=e,r){if(t===Z)return t;let s=r!==void 0?n._$Co?.[r]:n._$Cl,o=_t(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(e),s._$AT(e,n,r)),r!==void 0?(n._$Co??=[])[r]=s:n._$Cl=s),s!==void 0&&(t=Ue(e,s._$AS(e,t.values),s,r)),t}var Wt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:r}=this._$AD,s=(t?.creationScope??Ve).importNode(n,!0);Oe.currentNode=s;let o=Oe.nextNode(),i=0,a=0,l=r[0];for(;l!==void 0;){if(i===l.index){let u;l.type===2?u=new nt(o,o.nextSibling,this,t):l.type===1?u=new l.ctor(o,l.name,l.strings,this,t):l.type===6&&(u=new Gt(o,this,t)),this._$AV.push(u),l=r[++a]}i!==l?.index&&(o=Oe.nextNode(),i++)}return Oe.currentNode=Ve,s}p(t){let n=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,n),n+=r.strings.length-2):r._$AI(t[n])),n++}},nt=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,r,s){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=Ue(this,t,n),_t(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==Z&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):As(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&_t(this._$AH)?this._$AA.nextSibling.data=t:this.T(Ve.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=St.createElement(Rs(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(n);else{let o=new Wt(s,this),i=o.u(this.options);o.p(n),this.T(i),this._$AH=o}}_$AC(t){let n=Es.get(t.strings);return n===void 0&&Es.set(t.strings,n=new St(t)),n}k(t){mr(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,s=0;for(let o of t)s===n.length?n.push(r=new e(this.O($t()),this.O($t()),this,this.options)):r=n[s],r._$AI(o),s++;s<n.length&&(this._$AR(r&&r._$AB.nextSibling,s),n.length=s)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let r=ws(t).nextSibling;ws(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Be=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,r,s,o){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=n,this._$AM=s,this.options=o,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=h}_$AI(t,n=this,r,s){let o=this.strings,i=!1;if(o===void 0)t=Ue(this,t,n,0),i=!_t(t)||t!==this._$AH&&t!==Z,i&&(this._$AH=t);else{let a=t,l,u;for(t=o[0],l=0;l<o.length-1;l++)u=Ue(this,a[r+l],n,l),u===Z&&(u=this._$AH[l]),i||=!_t(u)||u!==this._$AH[l],u===h?t=h:t!==h&&(t+=(u??"")+o[l+1]),this._$AH[l]=u}i&&!s&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Yt=class extends Be{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},qt=class extends Be{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},Zt=class extends Be{constructor(t,n,r,s,o){super(t,n,r,s,o),this.type=5}_$AI(t,n=this){if((t=Ue(this,t,n,0)??h)===Z)return;let r=this._$AH,s=t===h&&r!==h||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,o=t!==h&&(r===h||s);s&&this.element.removeEventListener(this.name,this,r),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Gt=class{constructor(t,n,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){Ue(this,t)}},Ps={M:cr,P:xe,A:dr,C:1,L:Ts,R:Wt,D:As,V:Ue,I:nt,H:Be,N:qt,U:Zt,B:Yt,F:Gt},Wa=ur.litHtmlPolyfillSupport;Wa?.(St,nt),(ur.litHtmlVersions??=[]).push("3.3.3");var It=(e,t,n)=>{let r=n?.renderBefore??t,s=r._$litPart$;if(s===void 0){let o=n?.renderBefore??null;r._$litPart$=s=new nt(t.insertBefore($t(),o),o,void 0,n??{})}return s._$AI(e),s};var fr=globalThis,N=class extends ve{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=It(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Z}};N._$litElement$=!0,N.finalized=!0,fr.litElementHydrateSupport?.({LitElement:N});var Ya=fr.litElementPolyfillSupport;Ya?.({LitElement:N});(fr.litElementVersions??=[]).push("4.2.2");var Ke={flow_min:{default:30,minimum:20,maximum:60,step:.5,unit:"°C"},flow_max:{default:60,minimum:30,maximum:80,step:.5,unit:"°C"},flow_base:{default:40,minimum:20,maximum:70,step:.5,unit:"°C"},curve_room:{default:20,minimum:15,maximum:25,step:.5,unit:"°C"},curve_slope:{default:1.2,minimum:.2,maximum:3,step:.1,unit:"K/K"},curve_exponent:{default:1.3,minimum:1,maximum:1.6,step:.05,unit:""},gain:{default:10,minimum:0,maximum:30,step:.5,unit:"K/K"},rise_lead:{default:0,minimum:0,maximum:180,step:5,unit:"min"},demand_min:{default:0,minimum:0,maximum:3,step:.1,unit:"K"},collect_time:{default:20,minimum:0,maximum:120,step:5,unit:"min"},block_min:{default:20,minimum:0,maximum:60,step:5,unit:"min"},min_burn:{default:10,minimum:0,maximum:30,step:1,unit:"min"},lower_below:{default:0,minimum:0,maximum:2,step:.1,unit:"K"},lower_max:{default:15,minimum:0,maximum:60,step:5,unit:"min"},ramp_step:{default:5,minimum:0,maximum:20,step:.5,unit:"K"},ramp_every:{default:10,minimum:1,maximum:60,step:1,unit:"min"},fall_step:{default:1,minimum:0,maximum:20,step:.5,unit:"K"},fall_every:{default:10,minimum:1,maximum:60,step:1,unit:"min"}},rt=["unavailable","unknown"];var ye=["flow_min","flow_max","flow_base","curve_room","curve_slope","curve_exponent","gain","rise_lead","demand_min","collect_time","block_min","min_burn","lower_below","lower_max","ramp_step","ramp_every","fall_step","fall_every"],Ms=[...ye,"curve_reference"],zs={mode:["off","observe","active"],curve_reference:["fixed","highest","average"],reason:["no_demand","demand","rise"],recommendation:["short_cycling","low_spread","pump_postrun"]};var Ls="heizplan",gr=2e3,qa=3e4,kt="Keine Verbindung zu Home Assistant";function te(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function ie(e){return e.api_version===1}function Ds(e,t){let n=e.connection,r=!1,s=()=>r,o=!1,i=null,a,l=gr,u=0,c=()=>n.connected,d=()=>{u+=1;let $=i;i=null,$&&$().catch(()=>{})},m=()=>{clearTimeout(a),!s()&&(a=setTimeout(()=>{f()},l),l=Math.min(l*2,qa))},f=async()=>{if(s()||o||i)return;if(!c()){t.error(kt);return}o=!0;let $=++u;try{let _=await n.subscribeMessage(x=>{if($===u){if("stopped"in x){d(),t.error("Heizplan wird neu geladen …"),m();return}l=gr,t.update(x)}},{type:"heizplan/subscribe",partial:!0},{resubscribe:!1});s()||$!==u?await _().catch(()=>{}):i=_}catch(_){s()||(t.error(c()?te(_):kt),m())}finally{o=!1}},g=()=>{clearTimeout(a),d(),t.error(kt)},v=()=>{clearTimeout(a),l=gr,f()};return n.addEventListener("disconnected",g),n.addEventListener("ready",v),f(),()=>{r=!0,clearTimeout(a),n.removeEventListener("disconnected",g),n.removeEventListener("ready",v),d()}}function Ns(e){return e.callWS({type:"heizplan/state"})}var st=class{constructor(t){this.hass=t}action(t,n,r){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:r})}call(t,n={}){return this.action(Ls,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Ls,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}setHeatSourceMode(t,n){return this.action("select","select_option",{entity_id:t,option:n})}setHeatSourceParams(t){return this.call("set_heat_source_params",t)}setSwitch(t,n){return this.action("switch",n?"turn_on":"turn_off",{entity_id:t})}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var Za={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Os={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function S(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function ot(e){return`${Number.isInteger(e)?String(e):S(e)}°`}function we(e){return e?Za[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var K=e=>"preset"in e;function j(e,t={}){if(!e)return"–";if(!K(e))return ot(e.temp);let n=t[e.preset];return n!==void 0?`${we(e.preset)} ${ot(n)}`:we(e.preset)}var Ga={sleep:"weather-night",eco:"leaf",away:"home-export-outline",boost:"rocket-launch",comfort:"sofa",home:"home-outline",activity:"run",baby:"baby-face-outline"};function Vs(e,t){if(!e)return[];if(!K(e))return[{text:ot(e.temp)}];let n=t[e.preset],r=we(e.preset),s=Ga[e.preset],o=n!==void 0?ot(n):void 0;return s?o?[{icon:s,text:o},{text:o},{icon:s,text:""}]:[{icon:s,text:r},{icon:s,text:""}]:o?[{text:`${r} ${o}`},{text:o},{text:r}]:[{text:r}]}var vr=17,Us=(e,t,n=6.6)=>t>=e.text.length*n+(e.icon?vr:0)+8;var Bs={stops:[[16,"#55769f"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#b5555f"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#62749a",activity:"#ebcb8b",baby:"#b48ead"}},Ks={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#b93a44"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Jt={nord:{name:"Nordisch",...Bs,active:Ks},nord_kraeftig:{name:"Nordisch (kräftig)",...Ks},nord_sanft:{name:"Nordisch (sanft)",...Bs},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#dc3431",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#c93f52"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#c93f52",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},Fs="nord",Qt="var(--divider-color, #ccc)",Ia="#8d6e63";function tn(e){return Jt[e??Fs]??Jt[Fs]}var en=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],qs=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function Xa(e,t){if(e==null)return Qt;let n=t.stops,r=n[0],s=n[n.length-1];if(!r||!s)return Qt;if(e<=r[0])return r[1];if(e>=s[0])return s[1];for(let o=1;o<n.length;o++){let[i,a]=n[o];if(e<=i){let[l,u]=n[o-1],c=(e-l)/(i-l),d=en(u),m=en(a);return qs(d.map((f,g)=>f+((m[g]??f)-f)*c))}}return s[1]}function Fe(e,t){return e?K(e)?t.presets[e.preset]??Ia:Xa(e.temp,t):Qt}function Ja(e){if(!e.startsWith("#"))return e;let[t,n,r]=en(e).map(g=>g/255),s=Math.max(t,n,r),o=Math.min(t,n,r),i=0,a=0,l=(s+o)/2;if(s!==o){let g=s-o;a=l>.5?g/(2-s-o):g/(s+o),i=s===t?(n-r)/g+(n<r?6:0):s===n?(r-t)/g+2:(t-n)/g+4,i/=6}let u=Math.min(1,a*1.45+.12),c=Math.max(.28,Math.min(.62,l*.94)),d=c<.5?c*(1+u):c+u-c*u,m=2*c-d,f=g=>{let v=(g+1)%1;return v<1/6?m+(d-m)*6*v:v<1/2?d:v<2/3?m+(d-m)*(2/3-v)*6:m};return qs([f(i+1/3),f(i),f(i-1/3)].map(g=>g*255))}function it(e,t){return e?t.active?Fe(e,t.active):Ja(Fe(e,t)):Qt}var Xt="#ffffff",js="#000000";function Ws(e){let[t,n,r]=en(e).map(s=>{let o=s/255;return o<=.03928?o/12.92:Math.pow((o+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*r}function Ys(e,t){let[n,r]=[Ws(e),Ws(t)].sort((s,o)=>o-s);return(n+.05)/(r+.05)}function Ht(e){return e.startsWith("#")?Ys(e,Xt)>=Ys(e,js)?Xt:js:Xt}var xr=e=>e===Xt;var z=["Mo","Di","Mi","Do","Fr","Sa","So"],pe=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],Gs=null,yr=null,Zs=null;function Is(e){Gs=e??null}function M(e,t=Gs){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(Zs!==t||!yr)&&(yr=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),Zs=t);let r={};for(let s of yr.formatToParts(n))r[s.type]=Number(s.value);return new Date(r.year??1970,(r.month??1)-1,r.day??1,(r.hour??0)%24,r.minute??0,r.second??0)}catch{return new Date(n.getTime())}}var at=()=>M(new Date(Date.now())),T=e=>String(e).padStart(2,"0");function ne(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function G(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${T(Math.floor(t/60))}:${T(t%60)}`}var Xs=e=>e.getHours()*60+e.getMinutes(),E=e=>`${e.getFullYear()}-${T(e.getMonth()+1)}-${T(e.getDate())}`;function W(e){let[t,n,r]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,r??1)}var R=e=>(e.getDay()+6)%7;function I(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var re=(e,t)=>I(t,(e-R(t)+7)%7),X=e=>`${T(e.getDate())}.${T(e.getMonth()+1)}.`,wr=(e,t)=>Math.round((W(E(e)).getTime()-W(E(t)).getTime())/864e5);function Et(e,t){let n=wr(e,t);return`${n===0?"heute":n===1?"morgen":z[R(e)]}, ${X(e)}`}var ue=e=>`${E(e)}T${T(e.getHours())}:${T(e.getMinutes())}`;function $r(e){let[t="1970-01-01",n="00:00"]=e.split("T"),r=W(t),[s,o]=n.split(":").map(Number);return r.setHours(s??0,o??0,0,0),r}function At(e){let t=$r(e);return`${z[R(t)]} ${X(t)} ${e.slice(11,16)}`}function le(e){let t=M(new Date(e));return Number.isNaN(t.getTime())?"":`${T(t.getHours())}:${T(t.getMinutes())}`}function ce(e,t){let n=M(new Date(e));return Number.isNaN(n.getTime())?"":E(n)===E(t)?le(e):`${z[R(n)]} ${X(n)} ${le(e)}`}function Ct(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${T(t%60)} h`}function Js(e){let t,n=setTimeout(()=>{e(),t=setInterval(e,6e4)},6e4-Date.now()%6e4);return()=>{clearTimeout(n),clearInterval(t)}}var rn={dates:new Map,weekday:null},de=e=>structuredClone(e);function nn(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var sn=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function Qs(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let r=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(r)&&(typeof n.preset=="string"&&n.preset?t.push({t:r,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:r,temp:Number(n.temp)}))}return sn(t)}function $e(e,t){let n=e??nn(),r=Array.isArray(n.days)&&n.days.length===7?n.days:nn().days,s=E(t),o={};for(let[i,a]of Object.entries(n.exceptions).sort(([l],[u])=>l.localeCompare(u)))i>=s&&(o[i]=Qs(a));return{enabled:n.enabled,days:r.map(Qs),exceptions:o}}function _r(e,t,n,r){let s=$e(t,r);if(!n&&e.stored)return{plan:s,conflict:!0};let o=$e(e.plan,r),i=n?$e(n,r):o,a=!1,l=(g,v)=>JSON.stringify(g)===JSON.stringify(v),u=(g,v,$)=>l(v,g)?$:(!l($,g)&&!l($,v)&&(a=!0),v),c=u(o.enabled,s.enabled,i.enabled),d=s.days.map((g,v)=>u(o.days[v],g,i.days[v])??g),m={},f=Object.keys({...o.exceptions,...s.exceptions,...i.exceptions}).sort();for(let g of f){let v=u(o.exceptions[g],s.exceptions[g],i.exceptions[g]);v&&(m[g]=v)}return{plan:{enabled:c,days:d,exceptions:m},conflict:a}}function on(e,t){return t.weekday!==null&&t.dates.has(E(e))}function lt(e,t){return on(e,t)?t.dates.get(E(e))??null:null}function je(e,t,n){let r=on(t,n)?n.weekday:R(t);return e.days[r]??[]}function eo(e,t,n){return e.exceptions[E(t)]??je(e,t,n)}function Qa(e,t,n){for(let r=1;r<=7;r++){let s=eo(e,I(t,-r),n),o=s[s.length-1];if(o)return o}return null}function We(e,t,n){let r=[],s=0,o=Qa(e,t,n);for(let i of eo(e,t,n)){let a=ne(i.t);a>s&&r.push({from:s,to:a,slot:o}),s=Math.max(s,a),o=i}return r.push({from:s,to:1440,slot:o}),r.filter(i=>i.to>i.from)}function pt(e,t){let n=ue(t);return e.filter(r=>r.end>n).sort((r,s)=>r.start.localeCompare(s.start))}function Rt(e,t){let n=ue(t);return e.find(r=>r.start<=n&&n<r.end)??null}var Ce=(e,t)=>e.temps[t]??e.temp;function to(e,t){let n=`${E(t)}T00:00`,r=`${E(I(t,1))}T00:00`;if(!(e.start<r&&e.end>n))return null;let s=e.start>n?ne(e.start.slice(11)):0,o=e.end<r?ne(e.end.slice(11)):1440;return o>s?{from:s,to:o}:null}function an(e,t,n){let r=s=>{let o=t.indexOf(s);return o<0?Number.MAX_SAFE_INTEGER:o};return[...e].sort((s,o)=>r(s)-r(o)||n(s).localeCompare(n(o),"de"))}function no(e,t,n){let r=[...e],s=r.indexOf(t),o=n==="top"?0:s+n;return s<0||o<0||o>=r.length||s===o||(r.splice(s,1),r.splice(o,0,t)),r}function ro(e,t,n){let r=[...e],s=r.indexOf(t),o=Math.max(0,Math.min(r.length-1,n));return s<0||s===o||(r.splice(s,1),r.splice(o,0,t)),r}var el="better_thermostat";function Ye(e,t,n){return e.find(r=>r?.platform==="heizplan"&&r.translation_key===n&&r.entity_id.startsWith(`${t}.`))?.entity_id}function io(e,t){let n=e.entities[t]?.device_id;if(!n)return;let r=Object.values(e.entities).filter(a=>a?.device_id===n);if(r.filter(a=>a?.entity_id.startsWith("climate.")).length>1)return;let s=r.filter(a=>a?.platform==="heizplan"&&a.translation_key==="plan_enabled"&&a.entity_id.startsWith("switch.")),o=s.length===1?s[0]?.entity_id:void 0,i=o?e.states[o]?.state:void 0;return i==="on"||i==="off"?o:void 0}var so=new WeakMap;function ao(e){let t=so.get(e);if(!t){t=new Map;for(let n of Object.values(e)){if(n?.platform!=="heizplan"||!n.translation_key)continue;let r=`${n.entity_id.split(".")[0]}.${n.translation_key}`;t.has(r)||t.set(r,n.entity_id)}so.set(e,t)}return t}function Sr(e,t){if(Array.isArray(t.entities))return t.entities;let n=t.exclude??[];return Object.keys(t.all_climate?e.states:e.entities).filter(r=>{if(!r.startsWith("climate."))return!1;let s=e.entities[r];return!t.all_climate&&s?.platform!==el?!1:!n.includes(r)&&!s?.hidden})}function lo(e,t){return Sr(e,t).filter(n=>e.states[n])}function J(e,t){let n=e.entities[t],r=n?.area_id;return!r&&n?.device_id&&(r=e.devices[n.device_id]?.area_id),(r?e.areas[r]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function ln(e,t,n){let r=Object.keys(e.rooms).filter(s=>t(s)&&!e.orphaned.includes(s));return an(r,e.order,n)}function pn(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var tl={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]},nl=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;function po(e){let t;if(typeof e=="number")t=e;else if(typeof e=="string"&&nl.test(e.trim()))t=Number(e.trim());else return null;return Number.isFinite(t)?t:null}function rl(e){let t=e;if(typeof t=="string")try{t=JSON.parse(t)}catch{return{}}if(typeof t!="object"||t===null||Array.isArray(t))return{};let n={};for(let[r,s]of Object.entries(t)){let o=po(s);o!==null&&(n[r.toLowerCase()]=o)}return n}var sl=(e,t,n)=>`${e} ${t??""} ${n??""}`.toLowerCase();function ol(e){let t={};for(let[n,r]of e){if(!n.includes("preset")&&!n.includes("voreinstellung"))continue;let s=po(r);if(s!==null)for(let[o,i]of Object.entries(tl))t[o]===void 0&&i.some(a=>n.includes(a))&&(t[o]=s)}return t}var oo=new WeakMap;function il(e,t){let n=oo.get(e.entities);if(!n){n=new Map;for(let[r,s]of Object.entries(e.entities)){let o=s?.device_id;if(!r.startsWith("number.")||!o)continue;let i=n.get(o)??[];i.push(r),n.set(o,i)}oo.set(e.entities,n)}return n.get(t)??[]}function al(e,t){let n=rl(e.states[t]?.attributes.bt_preset_temperatures),r=e.entities[t]?.device_id;if(!r)return n;let s=[];for(let o of il(e,r)){let i=e.states[o];i&&s.push([sl(o,e.entities[o]?.translation_key,i.attributes.friendly_name),i.state])}return{...ol(s),...n}}function ut(e,t,n){let r=t?.heat[n];return r?r.preset_temperatures:e?al(e,n):{}}var un=(e,t)=>e.states[t]?.attributes.friendly_name??t,ll=e=>e.includes("nearest")||e.includes("nachstgelegen");function uo(e){let t=e.entities,n=o=>{let i=t[o]?.translation_key;if(i)return i==="nearest_dist_to_zone"||i==="dist_to_zone";let a=e.states[o]?.attributes;return a?.device_class==="distance"||["km","m","mi","ft"].includes(a?.unit_of_measurement??"")},r=Object.keys(e.states).filter(o=>o.startsWith("sensor.")&&t[o]?.platform==="proximity"&&n(o));r.length||(r=Object.keys(e.states).filter(o=>o.startsWith("sensor.")&&o.endsWith("_distance")&&o.includes("nearest")));let s=o=>t[o]?.translation_key==="nearest_dist_to_zone"||ll(o)?0:1;return r.sort((o,i)=>s(o)-s(i)||o.localeCompare(i))}function cn(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function co(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function pl(e){return e.replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function mo(e,t,n){let r="notify.mobile_app_";if(!t.startsWith(r))return[];let s=t.slice(r.length);return n.filter(o=>{let i=e.entities[o]?.device_id,a=i?e.devices[i]?.name:void 0;return!!a&&pl(a)===s})}function ho(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:un(e,t)}))}function fo(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:un(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function go(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:un(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function bo(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:un(e,t)}))}var vo={away_delay_minutes:{min:0,max:240,step:5,unit:"min"},away_temperature:{min:5,max:22,step:.5,unit:"°C"},override_hours:{min:.5,max:48,step:.5,unit:"h"},preheat_km:{min:.5,max:50,step:.5,unit:"km"},window_minutes:{min:1,max:120,step:1,unit:"min"},window_snooze_minutes:{min:5,max:120,step:5,unit:"min"},window_outdoor_max:{min:-20,max:30,step:1,unit:"°C"},outage_minutes:{min:15,max:1440,step:15,unit:"min"},holiday_weekday:{min:0,max:6,step:1,unit:""},boost_minutes:{min:5,max:180,step:5,unit:"min"},boost_temperature:{min:15,max:30,step:.5,unit:"°C"}};var kr=vo;function xo(e,t,n){let{min:r,max:s,step:o}=kr[e],i=Math.round((t+n*o)*10)/10;return Math.max(r,Math.min(s,i))}var dn="Ungültige Konfiguration: „Minimum“ darf nicht über „Maximum“ liegen.",mn=(e,t)=>Number(e)>Number(t);var _e={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},hn=e=>(...t)=>({_$litDirective$:e,values:t}),ct=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,r){this._$Ct=t,this._$AM=n,this._$Ci=r}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var{I:Ou}=Ps;var yo=e=>e.strings===void 0;var cl={},wo=(e,t=cl)=>e._$AH=t;var O=hn(class extends ct{constructor(e){if(super(e),e.type!==_e.PROPERTY&&e.type!==_e.ATTRIBUTE&&e.type!==_e.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!yo(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===Z||t===h)return t;let n=e.element,r=e.name;if(e.type===_e.PROPERTY){if(t===n[r])return Z}else if(e.type===_e.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return Z}else if(e.type===_e.ATTRIBUTE&&n.getAttribute(r)===t+"")return Z;return wo(e),t}});var $o={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","alert-outline":"M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z","door-open":"M12 3C10.89 3 10 3.89 10 5H3V19H2V21H22V19H21V5C21 3.89 20.11 3 19 3H12M12 5H19V19H12V5M5 11H7V13H5V11Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","weather-night":"M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z","weather-sunny":"M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z","information-outline":"M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",leaf:"M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z",sofa:"M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",run:"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z","baby-face-outline":"M14.5,9.25A1.25,1.25 0 0,1 15.75,10.5A1.25,1.25 0 0,1 14.5,11.75A1.25,1.25 0 0,1 13.25,10.5A1.25,1.25 0 0,1 14.5,9.25M9.5,9.25A1.25,1.25 0 0,1 10.75,10.5A1.25,1.25 0 0,1 9.5,11.75A1.25,1.25 0 0,1 8.25,10.5A1.25,1.25 0 0,1 9.5,9.25M7.5,14H16.5C15.74,15.77 14,17 12,17C10,17 8.26,15.77 7.5,14M1,12C1,10.19 2.2,8.66 3.86,8.17C5.29,5.11 8.4,3 12,3C15.6,3 18.71,5.11 20.15,8.17C21.8,8.66 23,10.19 23,12C23,13.81 21.8,15.34 20.15,15.83C18.71,18.89 15.6,21 12,21C8.4,21 5.29,18.89 3.86,15.83C2.2,15.34 1,13.81 1,12M12,5C8.82,5 6.14,7.12 5.28,10H5A2,2 0 0,0 3,12A2,2 0 0,0 5,14H5.28C6.14,16.88 8.82,19 12,19C15.18,19 17.86,16.88 18.72,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H18.72C17.86,7.12 15.18,5 12,5Z","home-outline":"M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22","wifi-off":"M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z","home-export-outline":"M24 13L20 17V14H11V12H20V9L24 13M4 20V12H1L11 3L18 9.3V10H15.79L11 5.69L6 10.19V18H16V16H18V20H4Z","dots-horizontal":"M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z",reload:"M2 12C2 16.97 6.03 21 11 21C13.39 21 15.68 20.06 17.4 18.4L15.9 16.9C14.63 18.25 12.86 19 11 19C4.76 19 1.64 11.46 6.05 7.05C10.46 2.64 18 5.77 18 12H15L19 16H19.1L23 12H20C20 7.03 15.97 3 11 3C6.03 3 2 7.03 2 12Z","thermometer-lines":"M17 3H21V5H17V3M17 7H21V9H17V7M17 11H21V13H17.75L17 12.1V11M21 15V17H19C19 16.31 18.9 15.63 18.71 15H21M7 3V5H3V3H7M7 7V9H3V7H7M7 11V12.1L6.25 13H3V11H7M3 15H5.29C5.1 15.63 5 16.31 5 17H3V15M15 13V5C15 3.34 13.66 2 12 2S9 3.34 9 5V13C6.79 14.66 6.34 17.79 8 20S12.79 22.66 15 21 17.66 16.21 16 14C15.72 13.62 15.38 13.28 15 13M12 4C12.55 4 13 4.45 13 5V8H11V5C11 4.45 11.45 4 12 4Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};function qe(e,t){e.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}var _o=e=>customElements.get(e)!==void 0;function y(e,t=""){if(_o("ha-icon"))return p`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=$o[e];return n?p`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:p`<span class="ic ${t}"></span>`}function dt(e){return _o("ha-switch")?p`<span
      class="swwrap ${e.cls??""}"
      @click=${t=>{t.target===t.currentTarget&&!e.disabled&&e.onChange(!e.checked)}}
      ><ha-switch
        .checked=${O(e.checked)}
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
  ></span>`}function Ze(e,t,n){let r=e.shadowRoot;return r?new Promise(s=>{let o=document.createElement("dialog");o.className="hpdialog",o.setAttribute("aria-label","Bitte bestätigen");let i=document.createElement("p");i.textContent=t;let a=document.createElement("div");a.className="actions";let l=(c,d,m)=>{let f=document.createElement("button");return f.className=`btn ${m}`,f.textContent=c,f.addEventListener("click",()=>{o.close(String(d))}),f},u=l("Abbrechen",!1,"");a.append(u,l(n,!0,"danger")),o.append(i,a),o.addEventListener("close",()=>{o.remove(),s(o.returnValue==="true")}),o.addEventListener("click",c=>{c.target===o&&o.close("false")}),r.append(o),o.showModal(),u.focus()}):Promise.resolve(confirm(t))}function Ge(e,t,n=!1){e.pending.set(t,n)}var Tt=e=>!e.isAdmin;function me(e,t,n){let r=e.settings?.[t]??!1;return dt({checked:r,label:n,disabled:Tt(e),onChange:s=>{Ge(e,{[t]:s})}})}function fn(e,t,n){let r=e.settings?.[t];return p`<div class="seg-ctl wrap">
    ${n.map(([s,o])=>p`<button
          class=${s===r?"on":""}
          aria-pressed=${s===r?"true":"false"}
          ?disabled=${Tt(e)}
          @click=${()=>{Ge(e,{[t]:s})}}
        >
          ${o}
        </button>`)}
  </div>`}function ae(e,t){let n=e.settings?.[t]??0,{step:r,unit:s}=kr[t],o=i=>{let a=e.settings?.[t]??0;Ge(e,{[t]:xo(t,a,i)},!0)};return p`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Tt(e)}
      @click=${()=>{o(-1)}}
    >
      ${y("minus")}
    </button>
    <span class="tnow">${Number.isInteger(r)?n.toFixed(0):S(n)} ${s}</span>
    <button
      aria-label="mehr"
      ?disabled=${Tt(e)}
      @click=${()=>{o(1)}}
    >
      ${y("plus")}
    </button>
  </div>`}function Ie(e,t,n,r){let s=e.settings?.[t]??"",o=[...n];return s&&!o.some(i=>i.value===s)&&o.unshift({value:s,label:`${s} (nicht gefunden)`}),p`<select
    class="wide"
    ?disabled=${Tt(e)}
    @change=${i=>{let a=i.target;a.blur(),Ge(e,{[t]:a.value})}}
  >
    <option value="" .selected=${O(!s)}>${r}</option>
    ${o.map(i=>p`<option value=${i.value} .selected=${O(i.value===s)}>${i.label}</option>`)}
  </select>`}var dl=5,ml=25,So=.5,hl=400,ko=e=>Math.max(dl,Math.min(ml,Math.round(e*10)/10));function fl(e){let t=I(e.now,1);e.absenceDraft={id:"",name:"",start:`${E(t)}T08:00`,end:`${E(I(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function gl(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=ue(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function Ho(e,t,n=!1){return p`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-So)}}
    >
      −
    </button>
    <span class="tnow">${S(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(So)}}
    >
      +
    </button>
  </span>`}function Eo(e,t,n){let[r="",s="00:00"]=t[n].split("T"),[o="00",i="00"]=s.split(":"),a=(c,d,m)=>{t[n]=`${c}T${d}:${m}`,e.absenceError=null,e.requestUpdate()},l=new Set(Array.from({length:hl},(c,d)=>E(I(e.now,d))));l.add(r);let u=new Set(Array.from({length:12},(c,d)=>T(d*5)));return u.add(i),p`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${c=>{a(c.target.value,o,i)}}
    >
      ${[...l].sort().map(c=>{let d=W(c);return p`<option value=${c} .selected=${O(c===r)}>
          ${z[R(d)]} ${X(d)}${d.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${c=>{a(r,c.target.value,i)}}
    >
      ${Array.from({length:24},(c,d)=>p`<option .selected=${O(T(d)===o)}>${T(d)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${c=>{a(r,o,c.target.value)}}
    >
      ${[...u].sort().map(c=>p`<option .selected=${O(c===i)}>${c}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function bl(e,t){let n=e.entities.map(r=>{let s=t.temps[r]!==void 0,o=!!e.data?.rooms[r];return p`<div class="srow uroom">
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
        ${Ho(Ce(t,r),i=>{t.temps={...t.temps,[r]:ko(Ce(t,r)+i)},e.requestUpdate()},!s)}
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
        .value=${O(t.name)}
        @input=${r=>{t.name=r.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${Eo(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${Eo(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${Ho(t.temp,r=>{t.temp=ko(t.temp+r),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n}
    ${e.absenceError?p`<div class="alert" role="alert">${e.absenceError}</div>`:h}
    <div class="chips">
      <button class="primary" @click=${()=>{gl(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function Ao(e,t){let n=ue(e.now),r=pt(t.absences,e.now),s=e.absenceDraft,o=r.map(i=>{let a=i.start<=n,l=Object.keys(i.temps).length;return p`<div class="urow ${a?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${y("bag-suitcase")} ${i.name||"Geplante Abwesenheit"}</b>
          <span class="badge ${a?"away":"muted"}">${a?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${At(i.start)} – ${At(i.end)} · ${S(i.temp)}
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
              @click=${()=>{fl(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${o.length?o:s?h:p`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${s?bl(e,s):h}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${me(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesend automatisch erkennen“.
    </div>
  </div>`}var he="1.3.3";function Co(e){let t=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(e.trim());return t?{core:[Number(t[1]),Number(t[2]),Number(t[3])],pre:t[4]?t[4].split("."):[]}:null}function vl(e,t){let n=Co(e),r=Co(t);if(!n||!r)return null;for(let s=0;s<3;s++){let o=n.core[s]??0,i=r.core[s]??0;if(o!==i)return o<i?-1:1}if(n.pre.length===0||r.pre.length===0)return n.pre.length===r.pre.length?0:n.pre.length===0?1:-1;for(let s=0;s<Math.max(n.pre.length,r.pre.length);s++){let o=n.pre[s],i=r.pre[s];if(o===void 0)return-1;if(i===void 0)return 1;if(o===i)continue;return(/^\d+$/.test(o)&&/^\d+$/.test(i)?Number(o)<Number(i):o<i)?-1:1}return 0}function Ro(e,t=he){if(t==="dev"||e==="")return null;let n=vl(t,e);return n===null||n===0?null:n<0?"reload":"restart"}var xl={reload:"Neue Version installiert – bitte Seite neu laden.",restart:"Neue Version installiert – bitte Home Assistant neu starten."},yl="In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.";function bn(e,t){return p`<div class="alert banner ${e}" role="alert">
    ${y(e==="error"?"alert":"alert-outline")}<span>${t}</span>
  </div>`}function mt(e){return e?p`<div class="alert info offline-note" role="status">${e}</div>`:h}function gn(e,t=!0){return p`<div class="alert" role="alert">
    <span>${e}</span>
    ${t?p`<button
            class="btn"
            @click=${()=>{location.reload()}}
          >
            ${y("reload")}Seite neu laden
          </button>`:h}
  </div>`}function Re(e,t=he){let n=Ro(e.version,t),r=n==="restart";if(ie(e))return n?gn(xl[n],!r):h;let s=r?"Bitte Home Assistant neu starten.":`Lade die Seite neu. ${yl}`;return gn(`Die Karte passt nicht zur Version der Integration (Schnittstelle ${e.api_version}, erwartet ${1}). ${s}`,!r)}function Po(e){let t=e.data,n=e.now,r=t?pt(t.absences,n):[],s=t?Rt(t.absences,n):null,o=t?.entities.active,i=t?.entities.away,a=e.entities.length>0;return p`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?p`${a?p`<button
                      class="icon gear suit ${e.showAbsences?"on":""} ${s?"active":""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${s?" (läuft gerade)":r.length?` (${r.length} geplant)`:""}"
                      aria-expanded=${e.showAbsences?"true":"false"}
                      @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
                    >
                      ${y("bag-suitcase")}${s?p`<span class="dot" aria-hidden="true"></span>`:h}
                    </button>`:h}
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${y("cog")}
              </button>`:h}
      ${t&&i&&a?p`<button
              class="pill ${t.away?"on away":""}"
              title="Zuhause/Abwesend von Hand umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(i))}}
            >
              ${y(t.away?"home-export-outline":"home-outline")}${t.away?"Abwesend":"Zuhause"}
            </button>`:h}
      ${t&&o&&a?dt({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(o))}}):h}
    </div>
  </div>`}function To(e,t,n=""){return p`<div class="alert ${n}" role=${n?"status":"alert"}>
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${y("close")}</button>
  </div>`}var wl={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function $l(e,t){let n=[e.away_source?wl[e.away_source]??e.away_source:"",e.away_since?`seit ${ce(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function Mo(e,t){let n=e.now,r=Object.keys(t.thermostats_offline),s=Rt(t.absences,n);return p`
    ${mt(e.connectionError)}
    ${e.info?To(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):h}
    ${e.error?To(e.error,()=>{e.error=null,e.requestUpdate()}):h}
    ${r.length>1||r.some(o=>!e.entities.includes(o))?p`<div class="alert">
            <span
              >${y("alert")} Thermostate offline:
              ${r.map((o,i)=>p`${i?", ":""}<b>${e.name(o)}</b> (seit
                    ${ce(t.thermostats_offline[o]??"",n)})`)}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`:h}
    ${t.orphaned.length?p`<div class="alert">
            ${y("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:h}
    ${t.active?h:p`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${s&&!e.showAbsences?p`<div class="alert info">
            <span
              >${y("bag-suitcase")} Geplante
              Abwesenheit${s.name?` „${s.name}“`:""} bis ${At(s.end)}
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
            ${$l(t,n)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:h}
    ${!t.away&&t.away_due?p`<div class="alert info">
            Niemand zu Hause – ab ${ce(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:h}
  `}var Hr=600,vn=1e4,yn=(e,t)=>e.data?.decisions[t]?.can_boost??!1,Pt=e=>typeof e=="number"&&Number.isFinite(e)?e:void 0;function zo(e,t){return{min:Pt(e.min_temp)??t.min_temp,max:Pt(e.max_temp)??t.max_temp}}function _l(e,t){let n=Pt(e.target_temp_step);return n!==void 0&&n>0?n:t.step}function Sl(e,t,n,r){let s=Math.round((e+t*n)/n)*n,o=Math.round(s*100)/100;return Math.max(r.min,Math.min(r.max,o))}var xn=class{constructor(t){this.host=t;this.pending=new Map;this.debounce=new Map;this.hold=new Map;this.presets=new Map;this.writing=new Map}count(t,n){let r=(this.writing.get(t)??0)+n;return this.writing.set(t,r),r}shownPreset(t){return this.presets.get(t)??this.attributes(t)?.preset_mode}setPreset(t,n){this.presets.set(t,n);let r=`preset:${t}`;this.count(r,1),this.host.run(()=>this.host.api.setPreset(t,n)).then(s=>{let o=this.count(r,-1);if(this.presets.get(t)!==n)return;let i=()=>{this.presets.get(t)===n&&(this.presets.delete(t),this.host.requestUpdate())};!s||!o&&this.attributes(t)?.preset_mode===n?i():setTimeout(i,vn)})}attributes(t){return this.host.hass?.states[t]?.attributes}shown(t){return this.pending.get(t)??Pt(this.attributes(t)?.temperature)}step(t,n){let r=this.attributes(t),s=this.shown(t);if(!r||s===void 0)return;let{config:o}=this.host,i=Sl(s,n,_l(r,o),zo(r,o));this.pending.set(t,i),this.stopHold(t),clearTimeout(this.debounce.get(t)),this.debounce.set(t,setTimeout(()=>{this.send(t)},Hr)),this.host.requestUpdate()}send(t){this.debounce.delete(t);let n=this.pending.get(t);if(n===void 0)return;let r=`target:${t}`;this.count(r,1),this.host.run(()=>this.host.api.setTemperature(t,n)).then(s=>{let o=this.count(r,-1);this.pending.get(t)!==n||this.debounce.has(t)||(s?!o&&this.reported(t,n)?this.pending.delete(t):this.hold.set(t,setTimeout(()=>{this.hold.delete(t),this.pending.get(t)===n&&this.pending.delete(t),this.host.requestUpdate()},vn)):this.pending.delete(t),this.host.requestUpdate())})}reported(t,n){return Pt(this.attributes(t)?.temperature)===n}stopHold(t){clearTimeout(this.hold.get(t)),this.hold.delete(t)}sync(){for(let[t,n]of this.presets)this.writing.get(`preset:${t}`)||this.attributes(t)?.preset_mode===n&&this.presets.delete(t);for(let[t,n]of this.pending)this.hold.has(t)&&!this.writing.get(`target:${t}`)&&this.reported(t,n)&&(this.stopHold(t),this.pending.delete(t))}sendWaiting(){for(let t of[...this.debounce.keys()])clearTimeout(this.debounce.get(t)),this.send(t)}flush(){this.sendWaiting();for(let t of[...this.hold.keys()])this.stopHold(t);this.pending.clear(),this.presets.clear()}};function wn(e,t,n){let r=e.name(t),s=e.manual.shown(t),o=e.hass?.states[t]?.attributes??{},i=zo(o,e.config),a=(l,u,c)=>p`<button
      class="qbtn"
      aria-label="${r} ${u}"
      title="Soll ${u}"
      ?disabled=${s===void 0||(l<0?s<=i.min:s>=i.max)}
      @click=${d=>{d.stopPropagation(),e.manual.step(t,l)}}
    >
      ${y(c)}
    </button>`;return p`<div class="qstep ${n}" role="group" aria-label="Soll ${r} jetzt">
    ${n==="top"?p`<span class="qlbl">Soll jetzt</span>`:h}
    ${a(-1,"kälter","minus")}
    ${n==="top"?p`<span class="tnow"
            ><span class="live-tgt" aria-live="polite">${S(s)}</span> °C</span
          >`:h}
    ${a(1,"wärmer","plus")}
  </div>`}function Lo(e,t){let n=pn(e.hass,t),r=e.presetTemps(t),s=e.manual.shownPreset(t)??"none";return n.length?p`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${o=>{let i=o.target;i.blur(),e.manual.setPreset(t,i.value)}}
    >
      ${["none",...n].map(o=>p`<option value=${o} .selected=${O(s===o)}>
            ${o==="none"?we(o):j({t:"",preset:o},r)}
          </option>`)}
    </select>
  </div>`:p`<div class="nowctl"><span class="sub">Keine Presets</span></div>`}var kl=(e,t)=>JSON.stringify(e)===JSON.stringify(t),$n=class{constructor(t){this.host=t;this.values=new Map;this.unsent=new Set;this.writing=new Map}apply(t){return this.values.size?{...t,...Object.fromEntries(this.values)}:t}set(t,n=!1){for(let[r,s]of Object.entries(t))this.values.set(r,s),this.unsent.add(r);clearTimeout(this.timer),n?this.timer=setTimeout(()=>{this.send()},Hr):this.send(),this.host.requestUpdate()}async send(){let t=[...this.unsent].map(i=>[i,this.values.get(i)]);if(this.unsent.clear(),!t.length)return;let n=i=>{for(let[a]of t)this.writing.set(a,(this.writing.get(a)??0)+i)};n(1);let r=await this.host.run(()=>this.host.api.setSettings(Object.fromEntries(t)));n(-1);let s=([i,a])=>!this.unsent.has(i)&&!this.writing.get(i)&&this.values.get(i)===a,o=i=>{for(let[a]of i.filter(s))this.values.delete(a);this.host.requestUpdate()};r?(this.sync(),setTimeout(()=>{o(t)},vn)):o(t)}sync(){let t=this.host.data?.settings;for(let[n,r]of this.values)this.unsent.has(n)||this.writing.get(n)||kl(t?.[n],r)&&this.values.delete(n)}flush(){clearTimeout(this.timer),this.send()}};var Hl=(e,t=15)=>Math.round(e/t)*t;function _n(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function Mt(e,t,n=15){let r=e[t-1],s=e[t+1],o=r===void 0?n:Math.ceil((r+n)/n)*n,i=s===void 0?1440-n:Math.floor((s-n)/n)*n;return{min:o,max:i}}function Er(e,t,n){let{min:r,max:s}=Mt(e,t);return r>s?e[t]??0:Math.max(r,Math.min(s,Hl(n)))}var Do=(e,t,n)=>Er(e,t,(e[t]??0)+n);function No(e,t){let n=0;for(let r of t)e>r&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var Oo="important",El=" !"+Oo,Ar=hn(class extends ct{constructor(e){if(super(e),e.type!==_e.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${r};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let r of this.ft)t[r]==null&&(this.ft.delete(r),r.includes("-")?n.removeProperty(r):n[r]=null);for(let r in t){let s=t[r];if(s!=null){this.ft.add(r);let o=typeof s=="string"&&s.endsWith(El);r.includes("-")||o?n.setProperty(r,o?s.slice(0,-11):s,o?Oo:""):n[r]=s}}return Z}});var Al="9999-12-31T23:59",Cr=e=>`${e/1440*100}%`,Cl=e=>Math.max(200,e-(e<560?76:110));function Rl(e,t,n){let r=[],s=e;for(let o of n)o.to<=s||o.from>=t||(o.from>s&&r.push({from:s,to:o.from}),s=Math.max(s,o.to));return s<t&&r.push({from:s,to:t}),r}function Tl(e){let t=[];for(let n of[...e].sort((r,s)=>r.from-s.from)){let r=t[t.length-1];r&&n.from<=r.to?r.to=Math.max(r.to,n.to):t.push({...n})}return t}function Sn(e,t,n){let r=e.override?.(t)??null,s=ue(e.now),o=r?r.until?ue(M(r.until)):Al:"";return pt(e.absences(t)??[],e.now).flatMap(i=>(r?[{...i,end:i.end<s?i.end:s},{...i,start:i.start>o?i.start:o}].filter(l=>l.start<l.end):[i]).flatMap(l=>{let u=to(l,n);return u?[{absence:l,part:u}]:[]}))}var Rr=e=>`${Number.isInteger(e)?e:S(e)} Grad`.replace(".",",");function Vo(e,t,n,r,s){let o=e.presetTemps(t),i=We(n,r,e.holidays),a=i.map((u,c)=>{let d=u.slot,m=d?K(d)?`${we(d.preset)}${o[d.preset]!==void 0?` ${Rr(o[d.preset])}`:""}`:Rr(d.temp):"ohne Vorgabe";return c===i.length-1&&i.length>1?`ab ${G(u.from)} ${m}`:`bis ${u.to===1440?"24:00":G(u.to)} ${m}`}),l=Sn(e,t,r).map(({absence:u,part:c})=>`geplante Abwesenheit${u.name?` ${u.name}`:""} von ${G(c.from)} bis ${c.to===1440?"24:00":G(c.to)}, ${Rr(Ce(u,t))}`);return`${s}: ${[...a,...l].join(", ")}.`}function Pl(e){return p`${e.icon?y(e.icon):h}${e.text?p`<b>${e.text}</b>`:h}`}function Te(e,t,n,r,{live:s,big:o,labels:i=!0}){let a=e.now,l=Xs(a),u=e.scheme,c=e.presetTemps(t),d=Cl(e.width),m=Sn(e,t,r),f=Tl(m.map(x=>x.part)),g=ue(a),v=s&&m.some(x=>x.absence.start<=g&&g<x.absence.end),$=We(n,r,e.holidays).map(x=>{let b=(x.to-x.from)/1440*100,H=j(x.slot,c),A=s&&!v&&l>=x.from&&l<x.to,w=i?Rl(x.from,x.to,f).sort((be,et)=>et.to-et.from-(be.to-be.from))[0]:void 0,P=w?(w.to-w.from)/1440*d:0,L=w?Vs(x.slot,c).find(be=>Us(be,P)):void 0,D=w&&(w.from!==x.from||w.to!==x.to),ge=A&&x.slot?it(x.slot,u):Fe(x.slot,u),Qe=Ht(ge),tr=["seg",x.slot?"":"none",xr(Qe)?"":"dark",s?A?"cur":"rest":""].join(" "),Ee=x.to===1440?"24:00":G(x.to),F=w&&D?`left:${(w.from-x.from)/(x.to-x.from)*100}%;width:${(w.to-w.from)/(x.to-x.from)*100}%`:"";return p`<div
      class=${tr}
      style=${Ar({left:Cr(x.from),width:`${b}%`,background:ge,color:Qe})}
      title="${G(x.from)}–${Ee} · ${H}${A?" (jetzt)":""}"
    >
      ${L?p`<span class="sl ${D?"part":""}" style=${F||h}>${Pl(L)}</span>`:h}
    </div>`}),_=m.map(({absence:x,part:b})=>{let H=(b.to-b.from)/1440*100,A=Ce(x,t),w=s&&x.start<=g&&g<x.end,P=w?it({t:"00:00",temp:A},u):Fe({t:"00:00",temp:A},u),L=Ht(P),D=ot(A),ge=i&&(b.to-b.from)/1440*d>=D.length*6.6+vr+12;return p`<div
      class="seg uov ${xr(L)?"":"dark"} ${w?"cur":""}"
      style=${Ar({left:Cr(b.from),width:`${H}%`,backgroundColor:P,color:L})}
      title="${x.name||"Geplante Abwesenheit"} · ${S(A)} °C"
    >
      ${ge?p`<span class="sl">${y("bag-suitcase")}<b>${D}</b></span>`:h}
    </div>`});return p`<div class="bar ${s?"live":""} ${o?"big":""}">
    <div class="segs">${$}${_}</div>
    ${s?p`<div class="now" style="left:${Cr(l)}"></div>`:h}
  </div>`}function ht(){return p`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>p`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var Ml={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},Uo=e=>`${e/1440*100}%`;function zl(e,t){return`${e.t} · ${j(e,t)}`}function Bo(e,t,n,r){let o=e.editSlots(t)[n];if(!o||ne(o.t)===r)return;let i=e.dragHint[t]?.before??o.t;o.t=G(r),e.dragHint[t]={t:o.t,before:i},e.requestUpdate()}function Ko(e,t){return e.editSlots(t).map(n=>ne(n.t))}function Fo(e,t,n,r,s,o){let i=e.presetTemps(t),a=e.dragging?.entityId===t?e.dragging.index:-1,l=(m,f)=>{let g=m.currentTarget,v=g.parentElement?.getBoundingClientRect();if(!v||m.pointerType==="mouse"&&m.button!==0)return;m.preventDefault(),g.setPointerCapture(m.pointerId),g.focus(),e.dragging={entityId:t,index:f},e.requestUpdate();let $=x=>{let b=Ko(e,t);Bo(e,t,f,Er(b,f,_n(x.clientX,v.left,v.width)))},_=()=>{g.removeEventListener("pointermove",$),g.removeEventListener("pointerup",_),g.removeEventListener("pointercancel",_),g.removeEventListener("lostpointercapture",_),e.dragging&&(e.dragging=null,e.requestUpdate())};g.addEventListener("pointermove",$),g.addEventListener("pointerup",_),g.addEventListener("pointercancel",_),g.addEventListener("lostpointercapture",_)},u=(m,f)=>{let g=Ko(e,t),v,$=Ml[m.key];$!==void 0?v=Do(g,f,$):m.key==="Home"?v=Mt(g,f).min:m.key==="End"&&(v=Mt(g,f).max),v!==void 0&&(m.preventDefault(),Bo(e,t,f,v))},c=o[a],d=c?ne(c.t):null;return p`<div class="daybar">
    <div class="track">
      ${Te(r,t,n,s,{live:!1,big:!0})}
      ${d!==null?Array.from({length:9},(m,f)=>d-60+f*15).filter(m=>m>0&&m<1440).map(m=>p`<i class="snap" style="left:${Uo(m)}"></i>`):h}
      ${o.map((m,f)=>{let g=ne(m.t);if(g<=0)return h;let{min:v,max:$}=Mt(o.map(x=>ne(x.t)),f),_=zl(m,i);return p`<div
          class="knob ${a===f?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${f+1}"
          aria-orientation="horizontal"
          aria-valuemin=${v}
          aria-valuemax=${$}
          aria-valuenow=${g}
          aria-valuetext="${m.t} Uhr"
          style="left:${Uo(g)}"
          @pointerdown=${x=>{l(x,f)}}
          @keydown=${x=>{u(x,f)}}
        >
          <span class="tip live" role="tooltip">${_}</span>
        </div>`})}
    </div>
    ${ht()}
  </div>`}var Ll={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Wo=20,jo=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Dl(e){let t=new Set(Array.from({length:12},(n,r)=>T(r*5)));return t.add(e),[...t].sort()}function ft(e,t,n,r){let s=e.editSlots(t);r?s[n]=r:s.splice(n,1),sn(s),e.requestUpdate()}function Nl(e,t,n,r){let s=pn(e.hass,t),o=e.presetTemps(t),i=e.edit[t],a=`${t}|${i?.day}|${i?.date}|${r}|${n.t}`,[l="00",u="00"]=n.t.split(":"),c=(g,v)=>{ft(e,t,r,{...n,t:`${g}:${v}`})},d=g=>{K(n)||ft(e,t,r,{t:n.t,temp:jo(e,n.temp+g)})},m=e.dragHint[t],f=()=>{m&&(ft(e,t,r,{...n,t:m.before}),delete e.dragHint[t],e.requestUpdate())};return p`<div class="slot ${K(n)?"preset":""}">
    <span class="dot" style="background:${Fe(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${g=>{c(g.target.value,u)}}
      >
        ${Array.from({length:24},(g,v)=>p`<option .selected=${O(T(v)===l)}>${T(v)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${g=>{c(l,g.target.value)}}
      >
        ${Dl(u).map(g=>p`<option .selected=${O(g===u)}>${g}</option>`)}
      </select>
    </span>
    ${s.length?p`<select
            class="kind"
            aria-label="Art"
            @change=${g=>{let v=g.target.value;ft(e,t,r,v==="__temp"?{t:n.t,temp:K(n)?Wo:n.temp}:{t:n.t,preset:v})}}
          >
            <option value="__temp" .selected=${O(!K(n))}>Temperatur</option>
            ${s.map(g=>p`<option value=${g} .selected=${O(K(n)&&n.preset===g)}>
                  ${j({t:"",preset:g},o)}
                </option>`)}
          </select>`:h}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${l}:${u} löschen"
      @click=${()=>{ft(e,t,r,null)}}
    >
      ${y("close")}
    </button>
    ${K(n)?h:p`<span class="slbl">Temperatur</span>
            <div class="stepper">
              <button
                aria-label="kälter"
                @click=${()=>{d(-e.config.step)}}
              >
                ${y("minus")}
              </button>
              <input
                class="tval"
                inputmode="decimal"
                aria-label="Temperatur"
                .value=${O(e.typing?.key===a?e.typing.text:S(n.temp))}
                @input=${g=>{e.typing={key:a,text:g.target.value}}}
                @blur=${()=>{e.typing=null,e.requestUpdate()}}
                @change=${g=>{e.typing=null;let v=parseFloat(g.target.value.replace(",","."));Number.isNaN(v)?e.requestUpdate():ft(e,t,r,{t:n.t,temp:jo(e,v)})}}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${()=>{d(e.config.step)}}
              >
                ${y("plus")}
              </button>
            </div>`}
    ${m?.t===n.t?p`<div class="dhint">
            ${y("pencil")}<span>gezogen, vorher ${m.before}</span>
            <button class="link small" @click=${f}>Rückgängig</button>
          </div>`:h}
  </div>`}function Ol(e,t){let n=e.editSlots(t),r=n[n.length-1],s=r?G(Math.min(ne(r.t)+60,1439)):"12:00";n.push(r&&K(r)?{t:s,preset:r.preset}:{t:s,temp:r&&!K(r)?r.temp:Wo}),sn(n),e.requestUpdate()}function Vl(e,t,n){let r=e.copyTargets[t]??=new Set;return p`<div class="copy">
    <span class="lbl">${z[n]} kopieren nach</span>
    <div class="chips">
      ${z.map((s,o)=>p`<button
            class="chip ${r.has(o)?"on":""}"
            ?disabled=${o===n}
            @click=${()=>{r.has(o)?r.delete(o):r.add(o),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Ll).map(([s,o])=>p`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(o.filter(i=>i!==n)),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!r.size}
        @click=${()=>{let s=e.draft(t),o=s.days[n]??[];for(let i of r)s.days[i]=de(o);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function Tr(e,t,n){let r=e.edit[t];if(!r)return p``;let s=e.now,{day:o}=r,i=r.date!==null,a=r.date?W(r.date):re(o,s),l=E(re(o,s))===E(a),u=lt(a,e.holidays),c=i?n.exceptions[r.date??""]??je(n,a,e.holidays):n.days[o]??[],d=l?p`<div class="seg-ctl">
        <button
          class=${i?"":"on"}
          aria-pressed=${i?"false":"true"}
          @click=${()=>{e.edit[t]={day:o,date:null},e.requestUpdate()}}
        >
          Jeden ${pe[o]}
        </button>
        <button
          class=${i?"on":""}
          aria-pressed=${i?"true":"false"}
          @click=${()=>{e.openEdit(t,o,E(re(o,s)))}}
        >
          Nur ${Et(a,s)}
        </button>
      </div>`:p`<div class="ed-title">
        Ausnahme ${pe[R(a)]}, ${X(a)}${a.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${y("close")}
        </button>
      </div>`,m=i?p`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${pe[R(a)]},
          ${X(a)}${u?` (Feiertag: ${u})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let f=r.date??"",g=e.draft(t).exceptions;delete g[f],e.edit[t]=E(re(o,s))===f?{day:o,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Vl(e,t,o);return p`<div class="editor ${i?"ex":""}">
    ${d}
    ${!i&&e.holidays.weekday===o?p`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:h}
    ${c.length?c.map((f,g)=>Nl(e,t,f,g)):p`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{Ol(e,t)}}
    >
      ${y("plus")}Zeitfenster
    </button>
    ${m}
  </div>`}function Yo(e,t,n){let r=e.edit[t],s=Object.keys(n.exceptions).sort(),o=e.now,i=Array.from({length:60},(l,u)=>I(o,u)).filter(l=>!s.includes(E(l))),a=r?.date&&E(re(r.day,o))!==r.date;return p`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${s.length?s.map(l=>p`<button
                  class="chip exchip ${r?.date===l?"on":""}"
                  @click=${()=>{e.openEdit(t,R(W(l)),l)}}
                >
                  ${y("pencil")}${Et(W(l),o)}
                </button>`):p`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${l=>{let u=l.target,c=u.value;u.value="",c&&e.openEdit(t,R(W(c)),c)}}
      >
        <option value="">+ Datum wählen …</option>
        ${i.map(l=>p`<option value=${E(l)}>
              ${z[R(l)]}, ${X(l)}${on(l,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${a?Tr(e,t,n):h}`}function qo(e,t,n,r){let s=e.edit[t];if(!s)return p``;let o=e.now,i=e.data?.rooms[t],a=e.isDirty(t),l=e.busy[t]??!1,u=s.date?W(s.date):re(s.day,o),c=s.date?n.exceptions[s.date]??je(n,u,e.holidays):n.days[s.day]??[],d=s.date?R(u):s.day,m=s.date?n:{...n,exceptions:{}},f=s.date?e.timeline:{...e.timeline,holidays:rn},g=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()},v=()=>{if(!a){g();return}Ze(e,`Änderungen am Plan für ${e.name(t)} verwerfen?`,"Änderungen verwerfen").then($=>{$&&g()})};return p`<div class="week editing">
    <div class="tabs" role="group" aria-label="Wochentag">
      ${z.map(($,_)=>p`<button
            type="button"
            class="tab ${_===d?"on":""}"
            aria-pressed=${_===d?"true":"false"}
            aria-label=${pe[_]??$}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:_,date:null},e.requestUpdate()}}
          >
            ${$}
          </button>`)}
    </div>
    ${Fo(e,t,m,f,u,c)}
    ${Tr(e,t,n)} ${Yo(e,t,n)}
    <details class="more">
      <summary>${y("dots-horizontal")}Mehr</summary>
      <div class="morebody">
        <select
          aria-label="Wochenplan übernehmen"
          @change=${$=>{let _=$.target;_.value&&(e.draft(t).days=structuredClone(e.plan(_.value).days)),_.value="",e.requestUpdate()}}
        >
          <option value="">Wochenplan übernehmen von …</option>
          ${r.filter($=>$!==t).map($=>p`<option value=${$}>${e.name($)}</option>`)}
        </select>
        ${i&&e.isAdmin?p`<button
                class="btn danger"
                @click=${()=>{Ze(e,`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,"Plan löschen").then($=>{$&&(delete e.drafts[t],e.save(t,null))})}}
              >
                ${y("delete-outline")}Plan löschen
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
  </div>`}var Zo="Vorlage – nicht aktiv";function zt(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function kn(e,t,n,r,s){return{hasPlan:!!e.rooms[n],offlineSince:e.thermostats_offline[n],unavailableSince:rt.includes(t.state)?t.last_changed:void 0,absenceEnd:Rt(e.absences,r)?.end,now:r,presetTemps:s}}function Go(e,t){let n=M(e);return`bis ${E(n)===E(t)?"":`${z[R(n)]} `}${le(e)}`}function Io(e,t){return{badge:{kind:"offline",icon:"alert",text:`offline seit ${ce(e,t)}`,hint:"Thermostat offline – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist."}}}function Ul(e,t){let n=$r(e);return`bis ${E(n)===E(t)?"":`${z[R(n)]} `}${e.slice(11,16)}`}function Xo(e,t){if(t.absenceEnd)return e===null?"Geplante Abwesenheit gilt erst nach „Manuell beenden“":`danach geplante Abwesenheit ${Ul(t.absenceEnd,t.now)}`}function Hn(e,t){let{now:n,presetTemps:r}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return Io(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:Zo}};switch(e.status){case"offline":return Io(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:Zo}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{note:Xo(e.until,t),badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${le(e.until??"")}`},reset:"Boost beenden"};case"manual":return{note:Xo(e.until,t),badge:{kind:"hand",icon:"hand-back-right",text:e.until===null?"Manuell, ohne Ende":`Manuell ${Go(e.until,n)}`},reset:"Manuell beenden"};case"absence":{let s=zt(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:e.until?Go(e.until,n):"Geplante Abwesenheit"},current:{slot:s,label:j(s,r)}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let s=zt(e.target),o={current:{slot:s,label:j(s,r)}};if(e.next_at){let i=M(e.next_at),a=wr(i,n)>0?`${z[R(i)]} `:"ab ";o.next=`${a}${le(e.next_at)} ${j(zt(e.next_target),r)}`}return o}}}var Bl={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Geplante Abwesenheit",away:"Abwesend",offline:"Offline",paused:"Pausiert",no_plan:"Kein Plan"},Pr=e=>Bl[e]??e;var Lt=864e5,Jo=36e5,Kl=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function se(e){let t=e-Kl(M(e));for(let n=0;n<2;n++){let r=M(t),s=r.getHours()*60+r.getMinutes();if(s===0&&r.getSeconds()===0)break;s>720&&(s-=1440),t-=s*6e4}return t}function Mr(e){return se(se(e)-6*Lt+2*Jo)}var En=e=>se(se(e)+Lt+2*Jo);function Xe(e,t){if(t>=1440)return En(e);let n=e+t*6e4;for(let r=0;r<2;r++){let s=M(n),o=t-(s.getHours()*60+s.getMinutes());if(o===0)break;n+=o*6e4}return n}var Dt=e=>e==="heating"||e==="preheating";function Qo(e,t,n){let r={},s=(l,u)=>{let c=Math.max(l,t);for(;c<u;){let d=Math.min(u,Math.max(En(c),c+1e3)),m=E(M(c));r[m]=(r[m]??0)+(d-c),c=d}},o=null,i=!1,a=null;for(let l of e){let u=l.lu!==void 0?l.lu*1e3:Date.parse(l.last_updated??l.last_changed??""),c=l.a??l.attributes;c&&"hvac_action"in c&&(a=c.hvac_action);let d=l.s??l.state??"",m=Dt(a)&&!rt.includes(d)&&d!=="off";o!==null&&i&&s(o,u),o=u,i=m}return o!==null&&i&&s(o,n),{days:r,rows:e.length}}function ei(e,t){return Array.from({length:7},(n,r)=>{let s=I(t,r-6);return{date:s,ms:e.days[E(s)]??0}})}var Fl=["temperature","current_temperature","hvac_action"];function jl(e){return e.map(t=>{let n=t.a??t.attributes??{},r={};for(let o of Fl)o in n&&(r[o]=n[o]);return{lu:t.lu??Date.parse(t.last_updated??t.last_changed??"")/1e3,s:t.s??t.state??"",a:r}})}async function ti(e,t,n,r){let s=r==="7d"?Mr(n):se(n),o=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return{rows:jl(o[t]??[]),start:s}}function ri(e,t){return{from:e==="today"?se(t):Mr(t),to:En(t)}}var Wl=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),ni=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function zr(e,t,n,r){let s=Math.max(e,n),o=Math.min(t,r);return o>s?[s,o]:null}function Yl(e,t,n,r){let s=Math.min(n,r),o=[],i=[],a=[],l=null,u=0,c=null,d=[],m=null,f=null,g=null,v=x=>{if(l===null)return;let b=zr(u,x,t,s);b&&o.push({from:b[0],to:b[1],v:l})},$=x=>{if(c===null)return;let b=zr(c,x,t,s);b&&a.push(b),c=null},_=x=>{let b=d[d.length-1];b&&(b.t<x&&d.push({t:x,v:b.v}),i.push(d)),d=[]};for(let x of e){let b=Wl(x);if(Number.isNaN(b)||b>s)continue;let H=x.a??x.attributes??{};"temperature"in H&&(m=H.temperature),"current_temperature"in H&&(f=H.current_temperature),"hvac_action"in H&&(g=H.hvac_action);let A=x.s??x.state??"",w=rt.includes(A),P=w?null:ni(m);P!==l&&(v(b),l=P,u=b);let L=!w&&A!=="off"&&Dt(g);L&&c===null?c=b:L||$(b);let D=w?null:ni(f);D===null?_(b):b>=t?d[d.length-1]?.v!==D&&d.push({t:b,v:D}):d=[{t,v:D}]}return v(s),$(s),_(s),{from:t,to:n,now:r,soll:o,ist:i,heating:a}}function si(e,t,n,r,s,o,i){if(!e)return[];let a=[];for(let l of We(e,t,r)){let u=l.slot;if(!u)continue;let c=K(u)?s[u.preset]:u.temp;if(c===void 0)continue;let d=zr(Xe(n,l.from),Xe(n,l.to),o,i);d&&a.push({from:d[0],to:d[1],v:c})}return a}function oi(e,t,n,r,s=[]){let o=Yl(e,t,n,r),i=[...o.soll.map(a=>a.v),...s.map(a=>a.v),...o.ist.flatMap(a=>a.map(l=>l.v))];return{...o,planned:s,min:i.length?Math.min(...i):18,max:i.length?Math.max(...i):22}}function An(e,t){let n=Math.floor(e-.5),r=Math.ceil(t+.5);if(r-n<4){let i=4-(r-n);n-=Math.floor(i/2),r+=Math.ceil(i/2)}let s=r-n>8?2:1;n=Math.floor(n/s)*s,r=Math.ceil(r/s)*s;let o=[];for(let i=n;i<=r;i+=s)o.push(i);return{lo:n,hi:r,ticks:o}}function ii(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function ai(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!r||!s||t<r.t||t>s.t)continue;let o=r.v;for(let i of n){if(i.t>t)break;o=i.v}return o}return null}var Y=U`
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
`;var Lr=36e5,ql=6e4,q={left:34,right:12,top:12,bottom:46},Zl=[{id:"today",label:"Heute"},{id:"7d",label:"7 Tage"}],Dr=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function li(e,t,n){let r="",s=null;for(let o of e){let i=s!==null&&Math.abs(s-o.from)<1e3;r+=`${i?"L":r?" M":"M"}${t(o.from).toFixed(1)},${n(o.v).toFixed(1)} L${t(o.to).toFixed(1)},${n(o.v).toFixed(1)}`,s=o.to}return r}function Gl(e){let t=M(e);return`${z[R(t)]} ${T(t.getHours())}:${T(t.getMinutes())}`}var Cn=class extends N{constructor(){super(...arguments);this.history=[];this.range="today";this.planned=[];this.width=300;this.hover=null;this.memoKey="";this.data=null;this.memoNow=0;this.frame=0;this.pending=null;this.current={from:0,to:1}}static{this.styles=Y}static get properties(){return{history:{attribute:!1},range:{attribute:!1},planned:{attribute:!1},width:{type:Number},hover:{state:!0}}}willUpdate(n){let s=`${Math.floor(Date.now()/ql)}|${this.range}|${JSON.stringify(this.planned)}`;if(n.has("history")||s!==this.memoKey||!this.data){let o=Date.now(),{from:i,to:a}=ri(this.range,o);this.current={from:i,to:a},this.memoNow=o,this.memoKey=s,this.data=oi(this.history,i,a,o,this.planned)}}disconnectedCallback(){super.disconnectedCallback(),cancelAnimationFrame(this.frame)}moveHover(n){this.pending=n,!this.frame&&(this.frame=requestAnimationFrame(()=>{this.frame=0,this.hover=this.pending}))}render(){let n=this.data;if(!n)return p``;let{from:r,to:s}=this.current,o=this.memoNow,i=this.range,a=Math.max(260,this.width),l=a<420?190:210,u=a-q.left-q.right,c=l-q.top-q.bottom,d=An(n.min,n.max),m=w=>q.left+(w-r)/(s-r)*u,f=w=>q.top+(1-(w-d.lo)/(d.hi-d.lo))*c,g=this.hover,v=[];if(i==="today")for(let w=0;w<=8;w++){let P=w*3,L=Xe(r,P*60);v.push(C`<line class="cg" x1=${m(L)} x2=${m(L)} y1=${q.top} y2=${q.top+c} />
        <text class="cx" x=${m(L)} y=${l-26} text-anchor="middle">${P}</text>`)}else for(let w=0;w<=7;w++){let P=w===7?s:Xe(se(r+w*Lt+2*Lr),0);if(v.push(C`<line class="cg" x1=${m(P)} x2=${m(P)} y1=${q.top} y2=${q.top+c} />`),w<7){let L=w===6?s:Xe(se(r+(w+1)*Lt+2*Lr),0),D=z[R(M(P+12*Lr))];v.push(C`<text class="cx" x=${m((P+L)/2)} y=${l-26} text-anchor="middle">${D}</text>`)}}let $=d.ticks.map(w=>C`<text class="cy" x=${q.left-6} y=${f(w)+3.5} text-anchor="end">${w}°</text>`),_=n.ist.map(w=>C`<path class="ist" d=${Dr(w.map(P=>({x:m(P.t),y:f(P.v)})))} />`),x=l-16,b=n.heating.map(([w,P])=>C`<rect class="heat" x=${m(w)} y=${x} width=${Math.max(2,m(P)-m(w))} height="4" rx="2"><title>Thermostat heizt</title></rect>`),H=o>=r&&o<=s,A=`Soll und Ist ${i==="today"?"heute":"der letzten 7 Tage"}`;return p`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${Zl.map(w=>p`<button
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
        aria-label=${A}
        @pointermove=${w=>{let P=w.currentTarget.getBoundingClientRect(),L=(w.clientX-P.left)/P.width*a,D=r+(L-q.left)/u*(s-r);this.moveHover(D>=r&&D<=Math.min(s,o)?D:null)}}
        @pointerleave=${()=>{this.moveHover(null)}}
      >
        ${v}${$}
        <path class="soll plan" d=${li(n.planned,m,f)} />
        <path class="soll" d=${li(n.soll,m,f)} />
        ${_}${b}
        ${H?C`<line class="cnow" x1=${m(o)} x2=${m(o)} y1=${q.top} y2=${q.top+c} />`:h}
        ${g!==null?Il(n,g,m,a,q.top,c):h}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${n.planned.length?p`<span><i class="lplan"></i>Plan (noch kommend)</span>`:h}
      </div>
      ${this.history.length?h:p`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`}
    </div>`}};function Il(e,t,n,r,s,o){let i=ii(e.soll,t),a=ai(e.ist,t),l=`${Gl(t)} · Soll ${S(i)}° · Ist ${S(a)}°`,u=l.length*7+14,c=Math.max(2,Math.min(r-u-2,n(t)-u/2));return C`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${s} y2=${s+o} />
    <g class="ctip"><rect x=${c} y="0" width=${u} height="20" rx="6" />
    <text x=${c+7} y="14">${l}</text></g>`}var Xl=600*1e3;function pi(e,t){let n=e.stats[t],r=e.chartRange[t]??"today",s=n?.range==="7d"||n?.range===r;if(!e.hass||n&&(n.loading||s&&Date.now()-n.at<Xl))return;e.stats[t]={...n,loading:!0,at:n?.at??0};let o=Date.now();ti(e.hass,t,o,r).then(({rows:i,start:a})=>{e.stats[t]={loading:!1,at:Date.now(),range:r,history:i,stats:Qo(i,a,o)},e.requestUpdate()},i=>{e.stats[t]={loading:!1,at:Date.now(),range:r,error:te(i)},e.requestUpdate()})}function ui(e,t){let n=e.stats[t];if(n?.error)return p`<div class="stats sub">
      ${y("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let r=n?.stats,s=e.chartRange[t]??"today";if(!r||s==="7d"&&n.range!=="7d")return p`<div class="stats sub">${y("fire")} Heizdauer wird geladen …</div>`;if(!r.rows)return p`<div class="stats sub">
      ${y("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let o=ei(r,e.now);if(s==="today")return p`<div class="stats">
      <div class="stxt">
        ${y("fire")} Heizdauer heute <b>${Ct(o[o.length-1]?.ms??0)}</b>
      </div>
    </div>`;let i=o.reduce((l,u)=>l+u.ms,0),a=o[o.length-1]?.ms??0;return p`<div class="stats">
    <div class="stxt">
      ${y("fire")} Heizdauer heute <b>${Ct(a)}</b> · 7 Tage <b>${Ct(i)}</b>
      <span class="sub">(Ø ${Ct(i/7)}/Tag)</span>
    </div>
  </div>`}function ci(e,t){let n=e.stats[t],r=Date.now(),s=p`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;if(n?.error)s=h;else if(n?.stats&&n.history){let o=si(e.stored(t),e.now,se(r),e.holidays,e.presetTemps(t),r,Number.MAX_SAFE_INTEGER);s=p`<heizplan-chart
      .history=${n.history}
      .range=${e.chartRange[t]??"today"}
      .planned=${o}
      .width=${e.width-52}
      @range-change=${i=>{e.chartRange[t]=i.detail,e.requestUpdate()}}
    ></heizplan-chart>`}return p`${s}${ui(e,t)}`}function di(e,t,n){let r=R(e);return z.map((s,o)=>{let i=re(o,e),a=E(i);return{day:o,date:i,key:a,isToday:o===r,holiday:lt(i,n),exception:t.exceptions[a]!==void 0}})}function mi(e,t){let n=[`${z[e.day]} ${X(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${pe[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}function hi(e,t,n,r,s,o,i){for(let{absence:u,part:c}of s)if(i>=c.from&&i<c.to){let d=`${S(Ce(u,o))} °C`;return u.name?`${u.name} · ${d} (geplante Abwesenheit)`:`Geplante Abwesenheit · ${d}`}let a=We(t,e.date,n).find(u=>i>=u.from&&i<u.to);if(!a)return null;let l=a.to===1440?"24:00":G(a.to);return`${G(a.from)}–${l} · ${j(a.slot,r)}`}var Jl=(e,t)=>`tip-${e.replace(/\W/g,"_")}-${t}`,Ql=[3,6,9,12,15,18,21];function fi(e,t,n,r){let s=e.folds[t]??!1;return p`<details
    class="fold"
    ?open=${s}
    @toggle=${o=>{let i=o.currentTarget.open;i!==(e.folds[t]??!1)&&(e.folds[t]=i,e.requestUpdate())}}
  >
    <summary>${n}${y("chevron-down","fchev")}</summary>
    ${s?r():h}
  </details>`}function gi(e,t,n,r){let s=e.now,o=e.data?.rooms[t],i=di(s,n,e.holidays),a=I(s,1),l=e.data?.settings.boost_minutes??30;return p`<div class="week">
    ${r?wn(e,t,"top"):h}
    <div class="wk">
      ${i.map((u,c)=>{let d=mi(u,e.holidays),m=Sn(e.timeline,t,u.date),f=m.length>0,g=e.weekPick?.entityId===t&&e.weekPick.day===u.day?e.weekPick:null,v=u.isToday?"Heute":pe[u.day]??"",$=g&&g.minute!==null?hi(u,n,e.holidays,e.presetTemps(t),m,t,g.minute):null,_=g&&g.minute!==null?g.minute/1440:0,x=()=>e.weekPick?.entityId===t&&e.weekPick.day===u.day,b=w=>{e.weekPick={entityId:t,day:u.day,minute:w},e.requestUpdate()},H=()=>{e.weekPick=null,e.requestUpdate()},A=w=>{let L=w.currentTarget.querySelector(".b")?.getBoundingClientRect(),D=L&&w.clientX>=L.left&&w.clientX<=L.right?Math.floor(_n(w.clientX,L.left,L.width)/15)*15:null;w.type==="pointerdown"&&w.pointerType!=="mouse"&&x()&&D===null?H():x()&&e.weekPick?.minute===D||b(D)};return p`<div
          class="wrow"
          @pointerdown=${A}
          @pointermove=${w=>{w.pointerType==="mouse"&&A(w)}}
          @pointerleave=${w=>{w.pointerType==="mouse"&&x()&&H()}}
        >
          <span
            class="d ${u.isToday?"today":""}"
            style="grid-row:${c+1}"
            tabindex="0"
            role="button"
            aria-label="${v}, ${d}"
            aria-expanded=${g?"true":"false"}
            @focus=${()=>{x()||b(null)}}
            @blur=${()=>{x()&&H()}}
            @keydown=${w=>{w.key==="Escape"&&e.weekPick?H():(w.key==="Enter"||w.key===" ")&&(w.preventDefault(),x()?H():b(null))}}
            >${z[u.day]}${u.holiday?p`<span class="mk hol">${y("calendar-star")}</span>`:h}${u.exception?p`<span class="mk exc">${y("pencil")}</span>`:h}${f?p`<span class="mk away">${y("bag-suitcase")}</span>`:h}</span
          >
          <div
            class="b ${u.isToday?"today":""}"
            style="grid-row:${c+1}"
            role="img"
            aria-label=${Vo(e.timeline,t,n,u.date,v)}
          >
            ${Te(e.timeline,t,n,u.date,{live:u.isToday,big:!0})}
            ${g?p`<span
                    class="tip rowtip"
                    id=${Jl(t,u.day)}
                    role="tooltip"
                    style="left:${_*100}%;transform:translateX(-${_*100}%)"
                    >${d}${$?p`<br /><b>${$}</b>`:h}</span
                  >`:h}
          </div>
        </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${Ql.map(u=>p`<i class="gl" style="left:${u/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${ht()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,R(s),null)}}
      >
        ${y("pencil")}${o?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,R(s),E(s))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,R(a),E(a))}}
      >
        Morgen ändern
      </button>
      ${yn(e,t)?p`<button
              class="btn"
              title="Boost für ${l.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${y("rocket-launch")}Boost
            </button>`:h}
    </div>
    ${fi(e,`${t}|history`,p`${y("chart-line")}Verlauf Soll/Ist`,()=>ci(e,t))}
    ${fi(e,`${t}|manual`,p`${y("thermometer")}Preset jetzt wählen`,()=>Lo(e,t))}
  </div>`}var Nr=17,bi=2*Math.PI*Nr,xi=3;function ep(e,t){let n=Number(e),r=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(r)?0:Math.max(0,Math.min(1,(r-n)/xi))}var vi="no_call_for_heat";function yi(e,t,n=!1){if(e)return{demand:Math.max(0,Math.min(1,e.demand/xi)),flame:e.heating,target:e.target_temperature??t.temperature??null,summer:e.blocked_by===vi};let r=t.temperature??null,s=t.heating_blocked_by,o=t.call_for_heat===!1||s===vi,i=!o&&!t.window_open&&!n&&!s;return{demand:i?ep(t.current_temperature,r):0,flame:i&&Dt(t.hvac_action),target:r,summer:o}}function wi(e,t,n,r=!1){return p`<span
    class="ring ${n?"heating":""} ${r?"off":""}"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${Nr} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${Nr}
        stroke=${t}
        opacity=${e>0&&!r?1:0}
        stroke-dasharray="${bi*e} ${bi}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${n?`color:${t}`:""}
      >${y(r?"wifi-off":"fire")}</span
    >
  </span>`}function tp(e,t){return p`<span class="curpill" style="background:${t};color:${Ht(t)}">${e}</span>`}function np(e,t,n,r){let s=n.reset?p`<button
        class="endbtn"
        title=${n.reset}
        aria-label="${n.reset}: ${e.name(t)}"
        @click=${o=>{o.stopPropagation(),e.run(()=>e.api.resetOverride(t),t)}}
      >
        <span class="endbody">${y("close")}Beenden</span>
      </button>`:h;return p`${r}${n.badge?p`<span class="badge ${n.badge.kind}" title=${n.badge.hint??h}
          >${n.badge.icon?y(n.badge.icon):h}${n.badge.text}</span
        >`:h}${s}${n.note?p`<span class="sub">${n.note}</span>`:h}${n.current?tp(n.current.label,it(n.current.slot,e.scheme)):h}${n.next?p`<span class="sub">→ ${n.next}</span>`:h}`}async function rp(e,t){let n=e.drafts[t],r=n?.enabled,s={...de(e.plan(t)),enabled:!0};n&&(n.enabled=!0),await e.save(t,s,!e.edit[t])?(e.info=n?`Plan für ${e.name(t)} übernommen und aktiviert.`:`Standardplan für ${e.name(t)} übernommen und aktiviert. Anpassen mit „Wochenplan bearbeiten“.`,e.requestUpdate()):(n&&r!==void 0&&(n.enabled=r),e.requestUpdate())}async function sp(e,t){let n=e.stored(t);if(!n)return;let r=!n.enabled,s=e.hass&&io(e.hass,t),o=await e.run(()=>s?e.api.setSwitch(s,r):e.api.setPlan(t,{...n,enabled:r}),t),i=e.drafts[t],a=e.bases[t];!o||!i||(i.enabled=r,a&&(a.plan.enabled=r),e.requestUpdate())}function $i(e,t,n){let r=e.hass?.states[t];if(!r||!e.data)return p``;let s=e.data.rooms[t],o=e.plan(t),i=e.isDirty(t),a=!!e.expanded[t],l=e.now,u=s?.enabled??!1,c=yi(e.data.heat[t],r.attributes,r.state==="off"),d=e.manual.shownPreset(t)??"none",m=o.exceptions[E(l)]!==void 0,f=lt(l,e.holidays),g=e.data.settings.boost_minutes,v=()=>{e.expanded[t]=!a,e.requestUpdate()},$=Hn(e.data.decisions[t],kn(e.data,r,t,e.now,e.presetTemps(t))),_=$.badge?.kind==="offline",x=!_&&e.manual.shown(t)!==void 0,b=p`${i?p`<span class="badge warn">ungespeichert</span>`:h}${m?p`<span class="badge ex">${y("pencil")}heute geändert</span>`:f&&s?p`<span class="badge ex">${y("calendar-star")}${f}</span>`:h}${r.attributes.window_open?p`<span class="badge win">${y("window-open-variant")}Fenster offen</span>`:h}${r.attributes.door_open?p`<span class="badge win">${y("door-open")}Tür offen</span>`:h}${e.data.deviations[t]&&!_?p`<span
          class="badge warn"
          title="Das Thermostat steht nicht auf der Vorgabe des Plans. Plan aus- und wieder einschalten setzt sie erneut."
          >Thermostat weicht ab</span
        >`:h}${c.summer?p`<span class="badge muted" title="Better Thermostat heizt nicht: draußen zu warm"
          >${y("weather-sunny")}Sommerbetrieb</span
        >`:h}`,H=e.name(t);return p`<div
    class="room ${a?"open":""} ${s&&!u?"paused":""} ${_?"offline":""} ${s?"":"template"}"
    data-room=${t}
  >
    <div class="head">
      <div class="ringcell" @click=${v}>
        ${wi(c.demand,it({t:"00:00",temp:c.target??20},e.scheme),c.flame&&!_,_)}
      </div>
      <div class="tt" @click=${v}>
        <div class="name" title=${H}>${H}</div>
      </div>
      <div class="temps" @click=${v}>
        <span class="big">${S(r.attributes.current_temperature)}°</span>
        <span class="sub"
          >${_?"zuletzt ":"Soll "}${S(_?r.attributes.temperature:e.manual.shown(t))}°${d!=="none"&&!_?` · ${we(d)}`:""}</span
        >
      </div>
      <div class="status" @click=${v}>${np(e,t,$,b)}</div>
      ${x?wn(e,t,"head"):h}
      <div class="ctl">
        ${yn(e,t)?p`<button
                class="icon boostbtn head-only"
                title="Boost für ${g.toFixed(0)} min"
                aria-label="Boost für ${H}"
                @click=${()=>{e.run(()=>e.api.boost(t),t)}}
              >
                ${y("rocket-launch")}
              </button>`:p`<span class="icon head-only slot-ph" aria-hidden="true"></span>`}
        ${dt({checked:u,label:`Plan aktiv: ${H}`,title:s?u?"Plan pausieren":"Plan aktivieren":"Vorlage als Plan übernehmen und aktivieren",disabled:!!e.busy[t],onChange:()=>{e.stored(t)?sp(e,t):rp(e,t)}})}
        <button
          class="icon chev"
          aria-label="${H} ${a?"zuklappen":"aufklappen"}"
          aria-expanded=${a?"true":"false"}
          @click=${v}
        >
          ${y(a?"chevron-up":"chevron-down")}
        </button>
      </div>
    </div>
    ${a?e.edit[t]?qo(e,t,o,n):gi(e,t,o,x):p`<div class="mini" @click=${v}>
            ${Te(e.timeline,t,o,l,{live:!0,big:!1,labels:!1})}
            ${ht()}
          </div>`}
  </div>`}function Or(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:rn}function Rn(e,t,n,r){return{now:at(),scheme:n,width:r,holidays:Or(t),presetTemps:s=>ut(e,t,s),absences:s=>t?.rooms[s]?.enabled?t.absences:null,override:s=>{let o=t?.decisions[s];return o?.status==="boost"||o?.status==="manual"?{until:o.until}:null}}}var Vr=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function op(e){let t="version"in e&&Vr(e.data)?e.data:e;return Vr(t.rooms)?Object.keys(t.rooms):null}function _i(e){try{let t=JSON.parse(e);return Vr(t)?t:null}catch{return null}}function Si(e){let t=e?op(e):null;return e&&t?{rooms:t,data:e}:null}function ip(e){let t=Si(_i(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let r=n.indexOf("{");if(r<0)continue;let s=Si(_i(n.slice(r)));if(s)return s}return null}async function ki(e,t){try{let n=await e.api.exportData(),r=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(r),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=r,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([r],{type:"application/json"})),s.download=`heizplan-sicherung-${E(e.now)}.json`,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${te(n)}`}e.requestUpdate()}function Hi(e,t){e.importPreview=ip(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function ap(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${te(n)}`}e.importing=!1,e.requestUpdate()}}var Ei="/config/heizplan_backup",Ur=`${Ei}/heizplan_sicherung.log`;async function lp(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${te(t)}`}e.requestUpdate()}async function pp(e){try{await navigator.clipboard.writeText(Ur),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${Ur}`}e.requestUpdate()}function up(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function cp(e){return p`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${Ei}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${Ur}</code>
        <button class="link" @click=${()=>{pp(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?p`<button class="primary small" @click=${up}>
            File-Integration hinzufügen
          </button>`:h}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </details>`}function dp(e){if(!e)return"noch keine seit dem Start";let t=M(e);return Number.isNaN(t.getTime())?e:`${X(t)}${t.getFullYear()} ${le(e)}`}function Ai(e,t,n){let r=e.importPreview,s=new Set(e.entities),o=e.hass?bo(e.hass):[];return p`
    <div class="chips">
      <button class="chip" @click=${()=>{ki(e,!1)}}>
        ${y("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{ki(e,!0)}}>
        ${y("content-copy")}Kopieren
      </button>
      ${e.isAdmin?p`<label class="chip filebtn"
              >${y("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${i=>{let a=i.target,l=a.files?.[0];a.value="",l&&l.text().then(u=>{Hi(e,u)})}}
            /></label>`:h}
    </div>
    ${e.isAdmin?p`<details ?open=${e.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export oder Inhalt der Sicherungsdatei"
              .value=${O(e.pasteText)}
              @input=${i=>{e.pasteText=i.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Hi(e,e.pasteText)}}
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
                @click=${()=>{ap(e)}}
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
      >${me(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${o.length?p`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${Ie(e,"backup_target",o,"– bitte wählen –")}
          </div>`:cp(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${dp(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{lp(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var mp={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function hp(e,t,n){let r=s=>s?"an":"aus";switch(e){case"abw":return`${r(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return mp[t.override_mode]??`${S(t.override_hours)} h`;case"pre":return t.preheat?`an · ${S(t.preheat_km)} km`:"aus";case"win":{let s=[t.window_notice?"Fenster/Türen":"",t.outage_notice?"Ausfall":""].filter(Boolean);return s.length?s.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${z[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function fp(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function Me(e,t,n,r,s){let o=fp(e,n);return p`<div class="sgroup ${o?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${o?"true":"false"}
      @click=${()=>{e.groups[n]=!o,e.requestUpdate()}}
    >
      <span>${r}</span
      ><span class="sinfo">${hp(n,e.settings??t.settings,t.order)}</span
      >${y("chevron-down","gchev")}
    </button>
    <div class="sbody">${s}</div>
  </div>`}function gp(e,t){let n=e.hass,r=n?cn(n):[],s=t.persons.filter(a=>r.includes(a)),o=s.length?s:r,i=a=>{let l=(e.settings?.persons??[]).filter(d=>r.includes(d)),u=l.length?l:r,c=u.includes(a)?u.filter(d=>d!==a):[...u,a];c.length&&Ge(e,{persons:c.length===r.length?[]:c},!0)};return p`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${me(e,"presence_auto","Abwesend automatisch erkennen")}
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
      <span>Abwesend nach</span>${ae(e,"away_delay_minutes")}
    </div>
    <div class="srow col">
      <span>Wenn abwesend</span>${fn(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?p`<div class="srow">
            <span>Absenktemperatur</span>${ae(e,"away_temperature")}
          </div>`:h}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function bp(e,t){return p`
    <div class="srow col">
      <span>Gilt</span>${fn(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?p`<div class="srow"><span>Dauer</span>${ae(e,"override_hours")}</div>`:h}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function vp(e,t){let n=e.hass,r=n?uo(n):[],s=r.map(l=>({value:l,label:n?.states[l]?.attributes.friendly_name??l})),o=n?.states[t.preheat_sensor],i=e.data?.preheat_direction_sensor??"",a=n?.states[i]?.state;return p`
    <div class="srow">
      <span>Aktiv</span>${me(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?h:p`<div class="sub warnt">Wirkt nur mit „Abwesend automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${Ie(e,"preheat_sensor",s,"– bitte wählen –")}
      ${o?p`<span class="sub"
              >Nächste Person: ${o.state} ${o.attributes.unit_of_measurement??""} ·
              ${Os[a??""]??a??"–"}</span
            >`:r.length?h:p`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${i?p`<span class="sub">Richtung: <code>${i}</code></span>`:h}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${ae(e,"preheat_km")}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function xp(e,t){let n=e.hass,r=n?ho(n):[],s=n?fo(n):[],o=n?.states[t.outdoor_sensor],i=o?t.outdoor_sensor.startsWith("weather.")?o.attributes.temperature:o.state:void 0,a=n?mo(n,t.notify_action,t.notify_entities):[];return p`
    <div class="sub">
      Aktion: Nachricht mit Tasten, wird zurückgezogen. Entitäten: einfache Nachricht, z. B. für
      Telegram/E-Mail.
    </div>
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${Ie(e,"notify_action",n?co(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${r.length?r.map(l=>{let u=t.notify_entities.includes(l.value);return p`<button
                  class="chip ${u?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{let c=e.settings?.notify_entities??[],d=c.includes(l.value)?c.filter(m=>m!==l.value):[...c,l.value];Ge(e,{notify_entities:d},!0)}}
                >
                  ${l.label}
                </button>`}):p`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
      ${a.length?p`<span class="sub warnt" role="alert"
              >${y("alert")}
              ${r.filter(l=>a.includes(l.value)).map(l=>l.label).join(", ")}
              gehört zum selben Telefon wie die Aktion. Dorthin sendet Heizplan nur die Aktion,
              damit nichts doppelt ankommt.</span
            >`:h}
    </div>
    <div class="sub2">${y("window-open-variant")} Fenster und Türen offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster oder offener Tür</span
      >${me(e,"window_notice","Hinweis bei offenem Fenster oder offener Tür")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${ae(e,"window_minutes")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span>${ae(e,"window_snooze_minutes")}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${Ie(e,"outdoor_sensor",s,"keine – immer melden")}
      ${i!==void 0?p`<span class="sub">aktuell ${S(Number(i))} °C</span>`:h}
    </div>
    ${t.outdoor_sensor?p`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span>${ae(e,"window_outdoor_max")}
          </div>`:h}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster oder die Tür zu ist.
    </div>
    <div class="sub2">${y("alert")} Thermostat offline</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${me(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${ae(e,"outage_minutes")}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function yp(e,t){let n=e.settings??t.settings,r=e.hass?go(e.hass):[],s=E(e.now),o=Object.entries(t.holidays).filter(([i])=>i>=s).sort(([i],[a])=>i.localeCompare(a)).slice(0,4).map(([i,a])=>`${Et(W(i),e.now)} ${a}`).join(" · ");return p`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${me(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${Ie(e,"holiday_calendar",r,"– bitte wählen –")}
      ${r.length?h:p`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${fn(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${o?p`<div class="sub">Nächste: ${o}</div>`:h}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function wp(e){return p`
    <div class="srow"><span>Dauer</span>${ae(e,"boost_minutes")}</div>
    <div class="srow"><span>Temperatur</span>${ae(e,"boost_temperature")}</div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function $p(e,t){if(Array.isArray(e.config.entities))return p`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,r=n?.list??e.entities,s=(i,a)=>{e.setOrder(no(r,i,a))},o=(i,a)=>{let l=i.currentTarget,u=l.closest(".olist");if(!u||i.pointerType==="mouse"&&i.button!==0)return;i.preventDefault(),l.setPointerCapture(i.pointerId);let c=[...r];e.orderDrag={entityId:a,list:c},e.requestUpdate();let d=f=>{let v=[...u.querySelectorAll(".orow")].map(_=>{let x=_.getBoundingClientRect();return x.top+x.height/2}),$=ro(e.orderDrag?.list??c,a,No(f.clientY,v));e.orderDrag&&$.some((_,x)=>_!==e.orderDrag?.list[x])&&(e.orderDrag={entityId:a,list:$},e.requestUpdate())},m=()=>{if(l.removeEventListener("pointermove",d),l.removeEventListener("pointerup",m),l.removeEventListener("pointercancel",m),l.removeEventListener("lostpointercapture",m),!e.orderDrag)return;let f=e.orderDrag.list;e.orderDrag=null,f.some((g,v)=>g!==c[v])?e.setOrder(f):e.requestUpdate()};l.addEventListener("pointermove",d),l.addEventListener("pointerup",m),l.addEventListener("pointercancel",m),l.addEventListener("lostpointercapture",m)};return p`<div class="olist" role="list">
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
              ${y("drag")}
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
                ${y("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${a===r.length-1}
                @click=${()=>{s(i,1)}}
              >
                ${y("arrow-down")}
              </button>
            </span>
          </div>`)}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!t.order.length} @click=${()=>{e.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function Ci(e,t){let n=e.settings??t.settings;return p`<div class="settings">
    ${e.isAdmin?h:p`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${Me(e,t,"abw","Abwesend",gp(e,n))}
    ${Me(e,t,"man","Manuelle Änderungen",bp(e,n))}
    ${Me(e,t,"pre","Vorheizen bei Heimkehr",vp(e,n))}
    ${Me(e,t,"win","Benachrichtigungen",xp(e,n))}
    ${Me(e,t,"ft","Feiertage",yp(e,t))}
    ${Me(e,t,"boost","Boost",wp(e))}
    ${Me(e,t,"ord","Reihenfolge der Räume",$p(e,t))}
    ${Me(e,t,"bak","Sicherung",Ai(e,t,n))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${he} · Integration ${t.version}</span>
      <button
        class="btn primary"
        @click=${()=>{e.showSettings=!1,e.requestUpdate()}}
      >
        ${y("check")}Fertig
      </button>
    </div>
  </div>`}function _p(e,t){return"state"in t?t.state:e?{...e,...t.patch}:void 0}var Br=class{constructor(t,n=Ds){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Map;this.close=null;this.lostAt=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t,n=!1){return this.listeners.set(t,n),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{let n=_p(this.snapshot.state,t);this.lostAt=null,n&&this.publish({state:n,error:null},t.kinds.join()==="heat_source")},error:t=>{let n=this.snapshot.state;this.lostAt??=new Date().toISOString();let s=n?`${t===kt?"Keine Verbindung":"Heizplan wird neu geladen"} – Stand von ${ce(this.lostAt,at())}`:t;this.publish({state:n,error:s})}}))}disconnect(){this.close?.(),this.close=null,this.snapshot.state&&(this.lostAt??=new Date().toISOString())}publish(t,n=!1){this.snapshot=t;for(let[r,s]of[...this.listeners])(s||!n)&&r(t)}},Ri=new WeakMap;function Nt(e){let t=Ri.get(e.connection);return t||(t=new Br(e),Ri.set(e.connection,t)),t.hass=e,t}var fe=class{constructor(t,n){this.host=t;this.options=n;this.unsubscribe=null;t.addController(this)}hostConnected(){this.options.clock&&(this.stopClock=Js(()=>{this.host.requestUpdate()}));let t=this.options.onResize;t&&(this.resizeObserver=new ResizeObserver(n=>{t(n)}),this.resizeObserver.observe(this.host)),this.subscribe()}hostDisconnected(){this.stopClock?.(),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}observe(t){this.resizeObserver?.observe(t)}hassUpdate(t){let n=this.host.hass;return!t.has("hass")||!n?!1:(Is(n.config.time_zone),Nt(n),this.subscribe())}subscribe(){let t=this.host.hass;return this.unsubscribe||!t||!this.host.isConnected?!1:(this.unsubscribe=Nt(t).subscribe(n=>{this.options.onSnapshot(n)},this.options.heatSource),!0)}};var Sp="Der Plan wurde inzwischen geändert, zum Beispiel auf einem anderen Gerät. Soll deine Änderung gelten?",Ti={title:"Heizplan",min_temp:5,max_temp:30,step:.5},Tn=class extends N{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...Ti};this.width=800;this.drafts={};this.typing=null;this.bases={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.manual=new xn(this);this.pending=new $n(this);this.orderDrag=null;this.dragging=null;this.weekPick=null;this.dragHint={};this.api=new st(()=>this.hass);this.store=new fe(this,{clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&kp(this.localOrder,n.state.order)&&(this.localOrder=null),this.pending.sync()),this.requestUpdate()}});this.signature=[];this.writeWaiting=n=>{n.type==="visibilitychange"&&document.visibilityState!=="hidden"||(this.manual.sendWaiting(),this.pending.flush())};this.closeWeekPick=n=>{!this.weekPick||n.composedPath().some(s=>s instanceof Element&&s.classList.contains("wrow"))||(this.weekPick=null,this.requestUpdate())}}static{this.styles=Y}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");let r={...Ti,...n};if(mn(r.min_temp,r.max_temp))throw new Error(dn);this.config=r}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.closeWeekPick,!0),document.addEventListener("visibilitychange",this.writeWaiting),window.addEventListener("pagehide",this.writeWaiting)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("pointerdown",this.closeWeekPick,!0),document.removeEventListener("visibilitychange",this.writeWaiting),window.removeEventListener("pagehide",this.writeWaiting),this.manual.flush(),this.pending.flush()}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.hass)return!0;let r=this.currentSignature();return!(r.length===this.signature.length&&r.every((s,o)=>s===this.signature[o]))}willUpdate(n){n.has("hass")&&this.hass&&this.manual.sync()}currentSignature(){let n=this.hass;return[n?.entities,n?.areas,n?.devices,...this.watchedEntities().map(r=>n?.states[r])]}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&this.folds[`${n}|history`]&&pi(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(o=>!!o),r=[...this.entities,...n],s=this.data?.settings;return this.showSettings&&this.hass&&s&&(r.push(...cn(this.hass),s.preheat_sensor,this.data?.preheat_direction_sensor??""),r.push(s.outdoor_sensor)),r.filter(Boolean)}get scheme(){return tn(this.config.farbschema)}get now(){return at()}get isAdmin(){return this.hass?.user?.is_admin??!1}get settings(){return this.data&&this.pending.apply(this.data.settings)}get holidays(){return Or(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){let n=this.hass;if(!n)return[];let r=this.thermostatCandidates(n).filter(o=>n.states[o]);if(Array.isArray(this.config.entities))return r;let s=[this.candidates,this.order.join(),r.join()];return(!this.sorted||s.some((o,i)=>o!==this.sorted?.keys[i]))&&(this.sorted={keys:s,list:an(r,this.order,o=>this.name(o))}),this.sorted.list}thermostatCandidates(n){let r=[this.config,n.entities,n.areas,n.devices],s=!this.candidates||r.some((o,i)=>o!==this.candidates?.keys[i]);if(this.config.all_climate&&!Array.isArray(this.config.entities)){let o=lo(n,this.config);(s||o.join()!==this.candidates?.list.join())&&(this.candidates={keys:r,list:o})}else s&&(this.candidates={keys:r,list:Sr(n,this.config)});return this.candidates?.list??[]}name(n){return this.hass?J(this.hass,n):n}presetTemps(n){return ut(this.hass,this.data,n)}get timeline(){return Rn(this.hass,this.data,this.scheme,this.width)}stored(n){let r=this.data?.rooms[n];return r?$e(r,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??nn()}draft(n){if(!this.drafts[n]){let r=this.plan(n);this.bases[n]={plan:de(r),stored:!!this.stored(n)},this.drafts[n]=de(r)}return this.drafts[n]}merge(n,r){let s=this.bases[n];return s?_r(s,r,this.stored(n),this.now):{plan:$e(r,this.now),conflict:!1}}isDirty(n){let r=this.drafts[n];if(!r)return!1;let s=this.stored(n);return!s||JSON.stringify(this.merge(n,r).plan)!==JSON.stringify(s)}editSlots(n){let r=this.edit[n],s=this.draft(n);return r?r.date?(s.exceptions[r.date]??=de(je(s,W(r.date),this.holidays)),s.exceptions[r.date]??[]):s.days[r.day]??[]:[]}openEdit(n,r,s){this.expanded[n]=!0,this.edit[n]={day:r,date:s},this.copyTargets[n]=new Set,delete this.dragHint[n],s&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return E(re(n,this.now))}async run(n,r){r&&(this.busy[r]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(s){return this.error=`Fehlgeschlagen: ${te(s)}`,!1}finally{r&&(this.busy[r]=!1),this.requestUpdate()}}async save(n,r,s=!0){let o=r;if(r&&this.drafts[n]){if(this.merge(n,r).conflict&&!await Ze(this,Sp,"Meine Änderung speichern"))return!1;o=this.merge(n,r).plan}let i=o&&$e(o,this.now),a=de(this.drafts[n]??this.plan(n));if(!await this.run(()=>i?this.api.setPlan(n,i):this.api.deletePlan(n),n))return!1;let u=this.drafts[n],c=!!u&&JSON.stringify(u)!==JSON.stringify(a);if(i&&u&&(c||!s)){let d={plan:a,stored:!0};this.drafts[n]=_r(d,u,i,this.now).plan,this.bases[n]={plan:de(i),stored:!0}}else s&&(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null);return this.requestUpdate(),!0}async setOrder(n){this.localOrder=n,this.requestUpdate(),!await this.run(()=>this.api.setOrder(n))&&this.localOrder===n&&(this.localOrder=null,this.requestUpdate())}render(){let n=this.data,r=n?p`${Re(n)}${ie(n)?this.renderBody(n):h}`:this.connectionError?gn(this.connectionError):this.renderLoading();return p`<ha-card> ${Po(this)} ${r} </ha-card>`}renderLoading(){return p`<div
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
      <span class="eicon">${y("fire")}</span>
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
      ${this.showAbsences?Ao(this,n):h}
      ${this.showSettings?Ci(this,n):h} ${Mo(this,n)}
      ${r.length?r.map(s=>$i(this,s,r)):this.renderEmpty()}
    `}};function kp(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}var Hp=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Jt).map(([e,t])=>({value:e,label:t.name}))}}}],Ep={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},Pn=class extends N{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return h;let{min_temp:t=5,max_temp:n=30}=this.config;return p`${mn(t,n)?p`<ha-alert alert-type="error" role="alert">${dn}</ha-alert>`:h}<ha-form
        .hass=${this.hass}
        .data=${this.config}
        .schema=${Hp}
        .computeLabel=${r=>Ep[r.name]??r.name}
        @value-changed=${r=>{let s={...r.detail.value};for(let[o,i]of Object.entries(s))(i===""||Array.isArray(i)&&!i.length)&&delete s[o];this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}}
      ></ha-form>`}};var Je="heizplan-timeline";function Pi(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let s=Nt(e).current.state;return s?n in s.rooms:!0}var Mn=U`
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
`,Mi=e=>e>.5?`right: ${(1-e)*100}%`:`left: ${e*100}%`,gt=class{constructor(t){this.host=t;this.value=null;this.show=t=>{t!==this.value&&(this.value=t,this.host.requestUpdate())};this.leave=t=>{t.pointerType!=="touch"&&this.show(null)};this.cancel=()=>{this.show(null)};this.outside=t=>{let n=this.host.renderRoot.querySelector("svg");n&&!t.composedPath().includes(n)&&this.show(null)};t.addController(this)}pointer(t){return n=>{let r=n.currentTarget.getBoundingClientRect();this.show(t((n.clientX-r.left)/r.width))}}hostConnected(){window.addEventListener("pointerdown",this.outside)}hostDisconnected(){window.removeEventListener("pointerdown",this.outside)}hostUpdated(){let t=this.host.renderRoot.querySelector(".htip");if(!t)return;t.style.translate="";let n=t.parentElement?.getBoundingClientRect();if(!n)return;let r=t.getBoundingClientRect(),s=Math.max(0,n.left-r.left)-Math.max(0,r.right-n.right);s&&(t.style.translate=`${s}px`)}};var zn=36e5,Kr=12*zn;function Ln(e,t,n){let r=[],s=(a,l,u)=>{if(l<=a)return;let c=r[r.length-1];c?.on===u?c.to=l:r.push({from:a,to:l,on:u})},o=t,i=null;for(let a of e){let l=Math.min(n,Math.max(t,(a.lu??0)*1e3));s(o,l,i),o=Math.max(o,l),i=a.s==="on"?!0:a.s==="off"?!1:null}return s(o,n,i),r}function Dn(e,t){if(!t)return e;let n=Date.parse(t.last_changed)/1e3;return n>(e[e.length-1]?.lu??0)?[...e,{s:t.state,lu:n}]:e}function Ap(e){let t=0,n=[];e.forEach((s,o)=>{!s.on||e[o-1]?.on!==!1||(t+=1,e[o+1]?.on===!1&&n.push(s.to-s.from))});let r=n.reduce((s,o)=>s+o,0);return{starts:t,averageMinutes:n.length?r/n.length/6e4:null}}function Li(e){let{starts:t,averageMinutes:n}=Ap(e),r=n===null?"":` · Ø ${Math.round(n)} min`;return`${t} ${t===1?"Start":"Starts"}${r}`}function Di(e,t){let n=[];for(let r=Math.ceil(e/zn)*zn;r<=t;r+=zn){let s=M(r).getHours();s%3===0&&n.push({at:r,label:`${String(s).padStart(2,"0")}:00`})}return n}var Cp={hvac_off:"Ausgeschaltet",window:"Fenster offen",door:"Tür offen",no_call_for_heat:"Sommerbetrieb",devices_released:"Geräte freigegeben",valve_maintenance:"Ventilwartung",startup:"Startet"};function zi(e,t){let n=Math.max(0,Math.floor((t-Date.parse(e))/6e4));if(n<60)return`seit ${n} min`;if(n>=2880)return`seit ${Math.floor(n/1440)} Tagen`;let r=n%60;return`seit ${Math.floor(n/60)} h${r?` ${r} min`:""}`}function Ni(e,t,n){let r=e.thermostats_offline[t];if(r)return{tone:"offline",text:`offline seit ${ce(r,M(n))}`};let s=e.windows_open[t];if(s)return{tone:"open",text:`Fenster offen · ${zi(s,n)}`};let o=e.doors_open[t];if(o)return{tone:"open",text:`Tür offen · ${zi(o,n)}`};let i=e.heat[t];return i?i.heating?{tone:"heat",text:i.demand>0?`heizt · ${S(i.demand)} K`:"heizt"}:i.blocked_by?{tone:"idle",text:Cp[i.blocked_by]??i.blocked_by}:i.demand>0?{tone:"idle",text:`ruht · ${S(i.demand)} K unter Soll`}:i.target_temperature===null?{tone:"idle",text:"ruht"}:{tone:"ok",text:"Soll erreicht"}:{tone:"idle",text:"–"}}function Fr(e,t){return t?t.values.pump??t.values.flame===!0:e}function Oi(e,t){let n=t[0];if(!n)return null;let r=e.top+e.height,s=n.top>=r,o=(m,f)=>Math.round(m.top+m.height*f);if(s){let[m,f]=[e.left+14,e.left+28],g=o(n,.38),v=o(n,.62);return{stacked:s,main:{supply:`M${m} ${r}V${g}`,ret:`M${f} ${v}V${r}`},branches:t.map($=>({supply:`M${m} ${g}V${o($,.38)}H${$.left}`,ret:`M${$.left} ${o($,.62)}H${f}V${v}`})),pump:{x:m,y:r+16},labels:null}}let i=e.left+e.width,a=n.left-i,l=Math.round(i+a*.74),u=Math.round(i+a*.86),c=Math.round(e.top+e.height*.35),d=Math.round(e.top+e.height-30);return{stacked:s,main:{supply:`M${i} ${c}H${l}`,ret:`M${u} ${d}H${i}`},branches:t.map(m=>({supply:`M${l} ${c}V${o(m,.38)}H${m.left}`,ret:`M${m.left} ${o(m,.66)}H${u}V${d}`})),pump:{x:Math.round(i+a*.4),y:c},labels:{x:i+10,supplyY:c-22,returnY:d+10}}}var On={4:1,12:2,24:4},Ui={4:2,12:5,24:10},Vn={off:"Aus",observe:"Beobachten",active:"Aktiv"},Bi=["Heizplan sendet dann Vorgaben an die Therme.","","Voraussetzungen:","• Der Raumregler (VRT) ist vom Bus abgeklemmt.","• ebusd läuft mit „--accesslevel=*“.","","Fällt Heizplan aus, folgt die Therme nach 9–16 Minuten ihrem Drehknopf. Stelle ihn so ein, dass das Haus dann warm bleibt (z. B. auf den normalen Vorlauf).","Der Drehknopf begrenzt auch, solange Heizplan sendet: Die Therme nimmt den kleineren Wert."].join(`
`),Rp=(e,t)=>`${e.length>1?"Räume":"Raum"} nicht erreichbar${e.length?t(e.join(", ")):""}`;function Ki(e,t,n){return e==="room_offline"||e==="wait_rooms"?Rp(t,n):Tp[e]??e}function Fi({status:e,why:t,flow:n},r=[]){let s=V(n,"°C");switch(e){case"heating":return t==="min_burn"?`Heizt – Mindest-Brenndauer (${s})`:t==="ending"?`Heizt weiter – Bedarf endet gerade (${s})`:t==="wait_rooms"?`Heizt weiter – Raum kurz nicht erreichbar (${r.length?`${r.join(", ")}, `:""}${s})`:t==="lowered"?`Abgesenkt – wenig Bedarf (${s})`:t==="dwell"?`Heizt mit ${s} – gerade erst umgeschaltet`:`Heizt mit ${s}`;case"blocked":return"Gesperrt – kein Bedarf";case"waiting":return t==="collect"?"Wartet – Bedarf wird gesammelt":t==="block_min"?"Wartet – Mindest-Sperrzeit":"Wartet – gerade erst umgeschaltet";case"silent":return t==="frost"?"Sendet nichts – Frostschutz der Therme läuft":`Sendet nichts – ${Ki(t,r,o=>` (${o})`)}`;case"fault":return"Wartezeit nach Störung oder Fühlertest – keine Freigabe"}}var ji=({status:e,why:t})=>e==="silent"&&t!=="frost"?"Therme folgt erst nach 9–16 Minuten wieder ihrem Drehknopf":null;function Wi({status:e,why:t,flow:n},r=[]){let s=V(n,"°C");return`Probelauf: ${(()=>{switch(e){case"heating":if(t==="lowered")return`würde auf ${s} absenken – wenig Bedarf`;if(t==="ending")return`würde mit ${s} weiterheizen – Bedarf endet gerade`;if(t==="wait_rooms"){let i=r.length?` (${r.join(", ")})`:"";return`würde mit ${s} weiterheizen – Raum kurz nicht erreichbar${i}`}return t==="min_burn"?`würde mit ${s} heizen – Mindest-Brenndauer`:t==="dwell"?`würde mit ${s} heizen – gerade erst umgeschaltet`:`würde mit ${s} heizen`;case"blocked":return"würde sperren – kein Bedarf";case"waiting":return t==="collect"?"würde warten – Bedarf wird gesammelt":t==="block_min"?"würde warten – Mindest-Sperrzeit":"würde warten – gerade erst umgeschaltet";case"silent":return t==="frost"?"würde nichts senden (Frostschutz der Therme läuft)":`würde nichts senden (${Ki(t,r,i=>`: ${i}`)})`;case"fault":return"würde nicht freigeben – Wartezeit nach Störung oder Fühlertest"}})()}`}var Tp={disconnected:"keine Verbindung zur Therme",stale:"Werte veraltet",no_rooms:"keine Raumdaten",starting:"Home Assistant startet"},Pp=.8,Mp={53:{level:"error",text:"S.53 Wartezeit wegen Wassermangel (Vorlauf-Rücklauf-Differenz zu groß)",short:"Wassermangel (S.53)"},54:{level:"error",text:"S.54 Wartezeit wegen Wassermangel (Temperatur steigt zu schnell)",short:"Wassermangel (S.54)"},96:{level:"warn",text:"S.96 Test des Rücklauffühlers läuft",short:"Fühlertest (S.96)"},98:{level:"warn",text:"S.98 Test von Vorlauf- und Rücklauffühler läuft",short:"Fühlertest (S.98)"}};function Un({mode:e,connected:t,values:n,control:r}){if(e==="off"||!t)return[];let s=[],o=n.state_number===null?void 0:Mp[n.state_number],i=e==="active"&&r?.status==="fault";if(o){let l=i?". Heizplan gibt frühestens 30 Minuten nach Ende wieder frei.":"";s.push({...o,text:o.text+l})}else i&&s.push({level:"warn",text:"Wartezeit nach Störung oder Fühlertest – Heizplan gibt noch nicht frei",short:"Wartezeit, noch keine Freigabe"});let{pressure:a}=n;if(a!==null&&a<Pp){let l=`Wasserdruck niedrig (${V(a,"bar")})`;s.push({level:"warn",text:`${l} – Wasser nachfüllen`,short:l})}return s.sort((l,u)=>+(l.level==="warn")-+(u.level==="warn"))}var Bn={flow_min:"Vorlauf mindestens",flow_max:"Vorlauf höchstens",flow_base:"Grundwert des Vorlaufs (ohne Außentemperatur)",curve_reference:"Raumtemperatur der Heizkurve",curve_room:"Feste Raumtemperatur der Heizkurve",curve_slope:"Steigung der Heizkurve (mit Außentemperatur)",curve_exponent:"Krümmung der Heizkurve",gain:"Zuschlag je Kelvin Raumbedarf",rise_lead:"Vorheizen vor geplantem Anstieg",demand_min:"Mindestbedarf",collect_time:"Sammelzeit",block_min:"Mindest-Sperrzeit nach dem Heizen",min_burn:"Mindest-Brenndauer",lower_below:"Absenken unter Gesamtbedarf",lower_max:"Absenken höchstens",ramp_step:"Anstieg höchstens",ramp_every:"Anstieg höchstens alle",fall_step:"Absenkung höchstens",fall_every:"Absenkung höchstens alle"},jr={highest:"Solltemperatur jedes Raums für sich",average:"Mittlere Solltemperatur der heizenden Räume",fixed:"Feste Raumtemperatur"};function Yi(e,t,n,r){let s=V(n,"°C");if(e!=="fixed"&&t===null)return`Zurzeit ${r?"keine Solltemperatur bekannt":"heizt kein Raum"} – die Vorschau rechnet mit ${s}.`;if(t===null||t===n)return`Zurzeit ${s}.`;let o=t>n?"höchstens":"mindestens";return`Zurzeit ${V(t,"°C")}, gerechnet wird mit ${o} ${s}.`}var qi={curve_slope:"Richtwerte zum Start: gut gedämmt 0,8 bis 1,0, teilsaniert 1,2, unsaniert 1,4 bis 1,5.",curve_exponent:"1,3 für Heizkörper, 1,1 für Fußbodenheizung, 1,0 = Gerade."};function Wr(e,t){return e==="flow_base"&&t!==null?"Wirkt nur ohne Außentemperatur – zurzeit zählt die Heizkurve.":e.startsWith("curve_")&&t===null?"Wirkt nur mit Außentemperatur – zurzeit zählt der Grundwert.":null}var Zi={rise_lead:"So viele Minuten vor einem geplanten Temperaturanstieg gibt Heizplan die Therme schon frei; auch der Vorschlag rechnet den Anstieg dann schon ein. 0 = aus.",demand_min:"Summe der Kelvin aller heizenden Räume, ab der die Therme freigegeben wird. 0: Better Thermostat entscheidet allein.",collect_time:"Fordert ein Raum so lange Wärme an, wird auch unter dem Mindestbedarf geheizt.",block_min:"So lange bleibt die Therme nach dem Heizen mindestens gesperrt (gegen Takten).",min_burn:"So lange darf ein Brennerlauf mindestens dauern, bevor gesperrt wird. 0 = aus.",lower_below:"Ist der Bedarf aller Räume zusammen höchstens so groß, wird nur der Mindest-Vorlauf geschickt. 0 = aus.",lower_max:"Danach gilt wieder der normale Vorlauf, damit die Räume ihr Ziel erreichen.",ramp_step:"Um so viel wird der gesendete Vorlauf auf einmal höchstens angehoben. 0 = unbegrenzt.",ramp_every:"So viel Zeit liegt mindestens zwischen zwei Anhebungen.",fall_step:"Um so viel sinkt der gesendete Vorlauf bei laufendem Brenner auf einmal höchstens, damit die Therme herunterregelt statt abzuschalten. 0 = unbegrenzt.",fall_every:"So viel Zeit liegt mindestens zwischen Brennerstart und erster Absenkung und zwischen zwei Absenkungen."},Nn=e=>({...Object.fromEntries(ye.map(t=>[t,String(e[t]??"")])),curve_reference:e.curve_reference??""});function Gi(e,t){let n=Nn(e.initial),r=Nn(t);for(let s of Ms)e.draft[s]===n[s]&&Object.assign(e.draft,{[s]:r[s]});e.initial=t}function Ii(e,t,n){let r={},s=n.curve_reference;s!==""&&s!==e.curve_reference&&(r.curve_reference=s);for(let i of ye){let a=n[i].trim().replace(",","."),l=Number(a);if(e[i]===void 0&&a===""||a!==""&&l===e[i])continue;let u=Ji(i,a===""?NaN:l);if(u!==null)return{error:u};r[i]=l}let o={...t,...r};return o.flow_min>o.flow_max?{error:Xi}:{values:r}}var Xi="„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen.";function Ji(e,t){let n=Bn[e];if(!Number.isFinite(t))return`„${n}“: Bitte eine Zahl eingeben.`;let{minimum:r,maximum:s}=Ke[e];return t<r||t>s?`„${n}“ muss zwischen ${r.toLocaleString("de-DE")} und ${s.toLocaleString("de-DE")} liegen.`:null}function Qi(e,t,n){let r=[],s=null,o={};for(let l of ye){let u=n[l].trim().replace(",","."),c=Number(u);if(u===""||c===e[l])continue;let d=Ji(l,c);d===null?o[l]=c:(r.push(l),s??=d)}let i={...t,...o},a=i.flow_min>i.flow_max;return a&&(r.push("flow_min","flow_max"),s??=Xi),{invalid:r,message:s,crossed:a}}var ea={proposal:["Vorschlag","Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Nur im Modus „Aktiv“ wird er an die Therme geschickt, dort mit sanftem Anheben und Absenken."],curve:["Heizkurve","Je kälter es draußen ist, desto höher ist der Ausgangswert des Vorlaufs; die Steigung legt fest, wie stark. Gerechnet wird ab der Raumtemperatur: der Solltemperatur des Raums, der den höchsten Vorlauf braucht, der mittleren aller heizenden Räume oder einer festen (wählbar in den Vorlauf-Parametern). Heizkörper brauchen bei mildem Wetter etwas mehr, als eine Gerade ergibt; dafür sorgt die Krümmung."],base:["Grundwert","Ohne Außentemperatur beginnt die Rechnung mit diesem festen Vorlauf."],bonus:["Zuschlag","Je weiter der maßgebliche Raum unter seinem Ziel liegt, desto mehr wird aufgeschlagen."],limits:["Grenzen","Der Vorlauf bleibt zwischen Mindest- und Höchstwert und nie über dem Maximum der Therme (d.71)."],adjust:["Anpassung der Steuerung","Die Steuerung weicht hier vom berechneten Vorlauf ab, um die Therme zu schonen. „Anheben wartet“: Nach einem Lauf macht der Brenner eine Pause. Ein höherer Vorlauf könnte sie abbrechen und einen weiteren kurzen Lauf auslösen, deshalb gilt so lange der bisherige Wert, höchstens 30 Minuten. Beim Beobachten nur im Probelauf."],result:["Ergebnis","Der Vorlauf, den Heizplan im Modus „Aktiv“ sendet, beim Beobachten senden würde."],foreign:["Raumregler","Lila Linie im Verlauf: der Vorlauf-Sollwert, den der Raumregler am eBUS (z. B. calorMATIC/VRT 350) per SetMode an die Therme schickt. Lücken bedeuten: der Raumregler sperrt das Heizen."],modulation:["Modulation","Angeforderte Brennerleistung in Prozent; 100 % ist die volle Heizleistung bis d.00. Unbekannt (–) bei ausgeschaltetem Brenner und bis zum ersten sicheren Wert kurz nach dem Start."],spread:["Spreizung","Vorlauf minus Rücklauf. Ist sie klein, nehmen die Heizkörper wenig Wärme ab: ein niedrigerer Vorlauf reicht."],block_time:["Sperrzeit d.02","Nach dem Abschalten wartet die Therme bis zu dieser Zeit, bevor der Brenner wieder zünden darf – ein Schutz gegen Takten. Die tatsächliche Dauer hängt vom Vorlauf-Sollwert ab."],postrun:["Pumpennachlauf","Nach Ende der Wärmeanforderung läuft die Pumpe so lange weiter und verteilt die Restwärme."],pump_mode:["Betriebsart der Pumpe","Bei „Nachlauf“ läuft die Pumpe nur, wenn Wärme angefordert wird, und danach noch den Nachlauf."],knob:["Drehknopf","Vorlauf am Drehknopf der Therme. Wirksam ist der kleinere Wert aus Drehknopf und eBUS-Vorgabe."],flowset_max:["Max. Vorlauf d.71","Der höchste Vorlauf, der sich für den Heizbetrieb einstellen lässt."],partload:["Teillast d.00","Die maximale Leistung der Therme im Heizbetrieb."],starts:["Brennerstarts und kurze Läufe","Zündet der Brenner oft und läuft jeweils nur wenige Minuten, nennt man das Takten. Es kostet Gas und belastet die Therme."]};function V(e,t){return e==null?"–":`${S(e)} ${t}`}function ta(e){if(!e)return"Noch kein Vorschlag";if(e.flow===null)return"Vorschlag: Therme sperren (kein Bedarf)";let t=e.reason==="rise"?" (vor geplantem Anstieg)":"";return`Vorschlag: Vorlauf ${V(e.flow,"°C")}${t}`}function na(e){return e?`Raumregler: ${e.blocked?"gesperrt":V(e.flow,"°C")}`:"Kein Raumregler am Bus"}function ra(e,t){switch(e){case"short_cycling":return"Der Brenner taktet: viele kurze Läufe. Meist braucht das Haus gerade weniger, als die Therme mindestens liefert. Helfen können die Pumpe auf „durchlaufend“ (d.18) und im Modus „Aktiv“ Mindest-Sperrzeit und Mindest-Brenndauer. Eine kleinere Teillast (d.00) begrenzt nur die Höchstleistung und hilft dagegen nicht.";case"low_spread":return`Vor- und Rücklauf liegen nah beieinander (${S(t.spread)} K): ein niedrigerer Vorlauf reicht wahrscheinlich.`;case"pump_postrun":return"Die Pumpe läuft nur mit dem Brenner (d.18 = Nachlauf). Auf „durchlaufend“ (d.18 = 1) gestellt, läuft sie, solange Heizplan freigibt – das hält Läufe länger und verteilt die Wärme. Umstellen von Hand oder durch den Heizungsbauer."}}var Ot=[{id:"flow",label:"Vorlauf",smooth:!0},{id:"return",label:"Rücklauf",smooth:!0},{id:"control",label:"Vorlauf der Steuerung",smooth:!1},{id:"proposal",label:"Vorschlag",smooth:!1},{id:"foreign",label:"Raumregler",smooth:!1}],Yr={flow:["sensor","boiler_flow"],return:["sensor","boiler_return"],proposal:["sensor","flow_proposal"],foreign:["sensor","controller_flow"],control:["sensor","control_flow"],flame:["binary_sensor","burner"]},zp={"°C":e=>e,"°F":e=>(e-32)*5/9};function sa(e,t,n,r,s){let o=d=>Dn(t[d]??[],n[d]),i=[],a=d=>{let m=e[d],f=m?n[m]?.attributes.unit_of_measurement:void 0,g=zp[f??"°C"],v=[],$=null,_=0;for(let x of m&&g?o(m):[]){let b=Math.min(s,Math.max(r,(x.lu??0)*1e3));$?.push({t:b,v:_});let H=g?.(Number.parseFloat(x.s??""))??NaN;if(!Number.isFinite(H)||d==="foreign"&&H===0){$=null;continue}i.push(H),$||v.push($=[]),$.push({t:b,v:H}),_=H}return $?.push({t:s,v:_}),v},l={flow:a("flow"),return:a("return"),proposal:a("proposal"),foreign:a("foreign"),control:a("control")},u=e.flame?Ln(o(e.flame),r,s).filter(d=>d.on!==null):[],c=u.filter(d=>d.on).map(d=>[d.from,d.to]);return{from:r,to:s,lines:l,flame:c,burner:u,min:i.length?Math.min(...i):30,max:i.length?Math.max(...i):50}}function oa(e,t,n,r){let s=new Map;for(let a of e)a.forEach((l,u)=>{let c=a[u+1]?.t??l.t;for(let d=Math.floor(l.t/r)*r;d<c;d+=r){let m=Math.min(c,d+r)-Math.max(l.t,d),f=s.get(d)??{area:0,time:0};s.set(d,{area:f.area+l.v*m,time:f.time+m})}});let o=[],i=null;for(let a=Math.floor(t/r)*r;a<n;a+=r){let l=Math.max(a,t),u=Math.min(a+r,n),c=s.get(a);if(!c||c.time<(u-l)/2){i=null;continue}i||o.push(i=[]);let d=l===t?t:u===n?n:(l+u)/2;i.push({b:a,t:d,v:c.area/c.time})}return o}function ia(e,t,n){let r=Math.floor(t/n)*n;for(let s of e){let o=s.find(i=>i.b===r);if(o)return o.v}}function aa(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!(!r||!s||t<r.t||t>s.t))for(let o=n.length-1;o>=0;o--){let i=n[o];if(i&&i.t<=t)return i.v}}}function la(e,t){for(let n=e.length-1;n>=0;n--){let r=e[n];if(r&&r.from<=t&&t<=r.to)return r.on}return null}function pa(e){let t=e.slice(1).map((o,i)=>{let a=e[i]??o;return{h:o.x-a.x,s:o.x===a.x?0:(o.y-a.y)/(o.x-a.x)}}),n=e.map((o,i)=>{let a=t[i-1],l=t[i];if(!a||!l||a.s*l.s<=0)return 0;let u=(a.s*l.h+l.s*a.h)/(a.h+l.h);return Math.sign(a.s)*Math.min(2*Math.abs(a.s),2*Math.abs(l.s),Math.abs(u))}),r=o=>{let i=o===0?t[0]:o===e.length-1?t[o-1]:void 0;return i?e.length===2?i.s:(3*i.s-(n[o===0?1:o-1]??0))/2:n[o]??0},s=o=>o.toFixed(1);return e.map((o,i)=>{let a=e[i-1];if(!a)return`M${s(o.x)},${s(o.y)}`;let l=(o.x-a.x)/3;return`C${s(a.x+l)},${s(a.y+l*r(i-1))} ${s(o.x-l)},${s(o.y-l*r(i))} ${s(o.x)},${s(o.y)}`}).join(" ")}var Vi={post_run:"Nachlauf",permanent:"Dauerbetrieb",continuous:"Dauerbetrieb",winter:"Winterbetrieb",intermittent:"Intervall",interval:"Intervall"},ua=e=>Object.hasOwn(Vi,e)?Vi[e]??e:e,ca=e=>e!==null&&e>0?`Die Therme hat ${e.toLocaleString("de-DE")} ${e===1?"Brennerstart":"Brennerstarts"} mehr gezählt, als Heizplan gesehen hat.`:null;var qr=36e5,Lp=6e4,Q={left:34,right:8,top:8,bottom:22},Kn=190,Dp=U`
  :host {
    display: block;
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
`,Fn=class extends N{constructor(){super(...arguments);this.curve={};this.range=4;this.width=300;this.pointed=new gt(this);this.lines={}}static{this.styles=[Y,Dp,Mn]}static get properties(){return{data:{attribute:!1},curve:{attribute:!1},range:{attribute:!1},width:{type:Number}}}get size(){return Ui[this.range]*Lp}willUpdate(n){let r=this.data;!r||!n.has("data")||(this.lines=Object.fromEntries(Ot.filter(s=>s.id!=="control").map(s=>[s.id,oa(r.lines[s.id],r.from,r.to,this.size)])))}render(){let n=this.data;if(!n)return p``;let{from:r,to:s}=n,o=this.width,i=o-Q.left-Q.right,a=Kn-Q.top-Q.bottom,l=An(n.min,n.max),u=l.hi-l.lo>24?10:l.hi-l.lo>8?4:2,c=l.ticks.filter(b=>b%u===0),d=b=>Q.left+(b-r)/(s-r)*i,m=b=>Q.top+(1-(b-l.lo)/(l.hi-l.lo))*a,f=[];for(let b=Math.ceil(r/qr)*qr;b<=s;b+=qr)M(b).getHours()%On[this.range]===0&&f.push(b);let g=Ot.filter(b=>this.curve[b.id]),v=[...g.map(b=>b.label),...this.curve.flame?["Brenner"]:[]],$=this.pointed.value,_=$===null||$<r?null:Math.min(s,$),x=this.pointed.pointer(b=>{let H=r+(b*o-Q.left)/i*(s-r);return Math.max(r,Math.min(s,H))});return p`<div class="chart">
      <div class="plot">
        <svg
          class="csvg"
          viewBox="0 0 ${o} ${Kn}"
          width=${o}
          height=${Kn}
          role="img"
          aria-label="Verlauf der letzten ${this.range} Stunden: ${v.join(", ")}"
          @pointerdown=${x}
          @pointermove=${x}
          @pointerleave=${this.pointed.leave}
          @pointercancel=${this.pointed.cancel}
        >
          ${n.flame.map(([b,H])=>C`<rect class="hflame" x=${d(b)} y=${Q.top} width=${d(H)-d(b)} height=${a} />`)}
          ${f.map(b=>C`<line class="cg" x1=${d(b)} x2=${d(b)} y1=${Q.top} y2=${Q.top+a} />
                <text class="cx" x=${d(b)} y=${Kn-6} text-anchor="middle">${T(M(b).getHours())}:00</text>`)}
          ${c.map(b=>C`<text class="cy" x=${Q.left-6} y=${m(b)+3.5} text-anchor="end">${b}°</text>`)}
          ${Ot.map(b=>(b.id==="control"?n.lines.control:this.lines[b.id]??[]).map(H=>{let A=H.map(w=>({x:d(w.t),y:m(w.v)}));return C`<path class="h${b.id}" d=${b.smooth?pa(A):Dr(A)} />`}))}
          ${_===null?h:C`<line class="chover" x1=${d(_)} x2=${d(_)} y1=${Q.top} y2=${Q.top+a} />`}
        </svg>
        ${_===null?h:this.renderTip(n,_,d(_)/o)}
      </div>
      <div class="legend">
        ${g.map(b=>p`<span><i class="h${b.id}"></i>${b.label}</span>`)}
        ${this.curve.flame?p`<span><i class="hflame"></i>Brenner an</span>`:h}
      </div>
    </div>`}renderTip(n,r,s){let o=Math.min(r,n.to-1),i=la(n.burner,r),a=M(r);return p`<div class="htip" role="tooltip" style=${Mi(s)}>
      <strong>${T(a.getHours())}:${T(a.getMinutes())}</strong>
      ${Ot.map(l=>{let u=l.id==="control"?aa(n.lines.control,r):ia(this.lines[l.id]??[],o,this.size);return u===void 0?h:p`<div>${l.label} ${V(u,"°C")}</div>`})}
      ${i===null?h:p`<div>Brenner ${i?"an":"aus"}</div>`}
    </div>`}};function Np(e){let t=Math.round(e);return t-e===.5&&t%2!==0?t-1:t}function ha(e,t){let n=Math.min(e.flow_max,t??e.flow_max);return[Math.min(e.flow_min,n),n]}var fa=20;function Se(e,t){let{device:n,proposal:r}=e,s=r?.parts?.average??null,o={target:r?.parts?.highest??null,kelvin:r?.kelvin??0},i=r?.needs??[],a=({target:u,kelvin:c})=>t.curve_reference==="highest"?Zr(t,e.outdoor,c,{targets:{highest:u,average:s}}):c,l=i.map(([u,c])=>({target:u,kelvin:c})).sort((u,c)=>a(c)-a(u)||c.kelvin-u.kelvin)[0]??o;return{flowsetMax:n.flowset_max,targets:{highest:l.target,average:s},demand:r&&r.flow!==null?l.kelvin:null}}function jn(e,{targets:t}={}){let n=e.curve_reference;if(n===void 0)return fa;let r=n==="fixed"?null:t?.[n]??null;if(r===null)return e.curve_room;let{minimum:s,maximum:o}=Ke.curve_room;return Math.min(o,Math.max(s,r))}function Op(e,t,n){if(t===null)return e.flow_base;let r=e.curve_exponent??1,s=jn(e,n);return s+e.curve_slope*30*(Math.max(0,s-t)/30)**(1/r)}function Zr(e,t,n,r){return Op(e,t,r)+e.gain*Math.max(0,n)}function Vt(e,t,n,r={}){let[s,o]=ha(e,r.flowsetMax),i=Zr(e,t,n,r);return{y:Math.min(o,Math.max(s,i)),capped:i>o+1e-9||i<s-1e-9}}function bt(e,t,n,r={}){let[s,o]=ha(e,r.flowsetMax),i=e.gain*Math.max(0,n),{y:a}=Vt(e,t,n,r);return{base:Zr(e,t,0,r),outdoor:t,bonus:i,low:s,high:o,flow:Np(a*2)/2,room:jn(e,r),highest:r.targets?.highest??null,average:r.targets?.average??null}}var ze=e=>`${S(e)} °C`,oe=e=>e.toLocaleString("de-DE",{maximumFractionDigits:1}),Vp=e=>e<0?`(−${S(-e)})`:S(e);function Up(e,t){let{control:n,params:r}=e;if(n?.flow==null)return null;let{flow:s,why:o,adjusted:i,basis:a}=n,l=(u,c)=>({id:"adjust",name:u,formula:c,value:`→ ${ze(s)}`,from:Math.min(t,s),to:Math.max(t,s)});if(o==="lowered")return l("Abgesenkt – wenig Bedarf","Mindest-Vorlauf");switch(i){case"ramp":return l("Anstieg begrenzt",s===a?`hält ${S(a)} °C · höchstens alle ${oe(r.ramp_every)} min`:`zuletzt ${S(a)} + ${oe(r.ramp_step)} K`);case"start":return l("Startvorlauf","gemessen + 10 K");case"lockout":return l("Anheben wartet",`Brennerpause · bleibt bei ${ze(s)}`);case"fall":return l("Absenkung begrenzt",s===a?`hält ${S(a)} °C · höchstens alle ${oe(r.fall_every)} min`:(a??s)-s>Math.max(.5,r.fall_step)?"bis zur Wassertemperatur, dann langsam":`zuletzt ${S(a)} − ${oe(r.fall_step)} K`);case"limit":return l("Grenze der Therme","halbe Grad unter der Grenze");default:return null}}function Bp({curve_slope:e,curve_exponent:t},n,r){return(t??1)===1?`${oe(r)} + ${S(e)} × (${oe(r)} − ${Vp(n)})`:[`Raum ${oe(r)} °C`,`außen ${S(n)} °C`,`Steigung ${oe(e)}`,`Krümmung ${t.toLocaleString("de-DE")}`].map(s=>s.replaceAll(" "," ")).join(" · ")}function ga(e,t){let{proposal:n,params:r,device:s,control:o}=e,i=n?.parts;if(!n||!i)return null;let{base:a,outdoor:l,bonus:u,low:c,high:d,flow:m}=i,f=a+u,g=e.mode==="active",v=o?o.flow:g?null:m,$=Up(e,m),_=s.flowset_max,x=f>d?`begrenzt auf ${ze(m)}`:f<c?`angehoben auf ${ze(m)}`:`innerhalb – ${Math.abs(f-m)<.05?"bleibt":"gerundet"} ${ze(m)}`,b=[a,f,c,d,v??m,$?.from??m,$?.to??m],H=Math.min(20,Math.floor(Math.min(...b)/10)*10),A=Math.max(70,Math.ceil(Math.max(...b)/10)*10);return{rows:[{...l===null?{id:"base",name:"Grundwert",formula:"ohne Außentemperatur"}:{id:"curve",name:"Heizkurve",formula:Bp(r,l,i.room??fa)},value:ze(a),from:H,to:a},{id:"bonus",name:"+ Zuschlag",formula:`${oe(r.gain)} K/K × ${S(n.kelvin)} K${t?` · ${t}`:""}`,value:`+${S(u)} K → ${ze(f)}`,from:a,to:f},{id:"limits",name:"Grenzen",formula:`${oe(r.flow_min)}–${oe(r.flow_max)} °C${_===void 0?"":` · d.71 ${oe(_)} °C`}`,value:x,from:c,to:d,mark:m},...$?[$]:[],{id:"result",name:g?"Gesendet":o?"Würde senden":"Vorschlag",formula:"",value:v===null?"nichts":ze(v),from:H,to:v??H}],lo:H,hi:A}}function ba({mode:e,control:t}){return`Kein Bedarf${e==="active"&&t?.status==="blocked"?" – Therme gesperrt":""}`}var Gr=["flow_min","flow_max","flow_base","curve_reference","curve_room","curve_slope","curve_exponent","gain"];function va(e,t,n){let r={...t},s=[],o=n.curve_reference;o!==""&&o!==e.curve_reference&&(r.curve_reference=o,o!==t.curve_reference&&s.push("curve_reference"));for(let i of ye){let a=n[i].trim().replace(",","."),l=Number(a),{minimum:u,maximum:c}=Ke[i];a===""||l===e[i]||!(l>=u&&l<=c)||(r[i]=l,l!==t[i]&&s.push(i))}return{params:r,changed:s}}var Ir=[0,1,2,3],Ut=1,Xr=e=>Ir.filter(t=>Math.abs(t-e)>=.5),xa=e=>[...new Set([...Ir,...e===null?[]:[e]])].sort((t,n)=>t-n),da=e=>e.toLocaleString("de-DE",{maximumFractionDigits:1});function ya(e,t=13){let n=[];for(let r of[...e].sort((s,o)=>s.y-o.y)){let s=n[n.length-1],o=s?.[s.length-1];s&&o&&r.y-o.y<t?s.push(r):n.push([r])}return n.map(r=>{let s=r.map(a=>a.kelvin),[o,i]=[Math.min(...s),Math.max(...s)];return{text:`${o===i?"":`${da(o)}–`}${da(i)} K`,y:r.reduce((a,l)=>a+l.y,0)/r.length,highlighted:r.some(a=>a.highlighted)}})}function wa(e,t,n){let r=Se(e,t),s=r.demand;if(s===null)return"Zurzeit kein Bedarf";if(!n)return"";let{outdoor:o}=e,i=r.flowsetMax,a=Se(e,e.params),l=bt(e.params,o,a.demand??0,a).flow,u=bt(t,o,s,r);if(l!==u.flow)return`Jetzt: ${S(l)} → ${S(u.flow)} °C`;let{y:c,capped:d}=Vt(t,o,s,r),m="";return d&&c>=u.high?m=i!=null&&i<t.flow_max?" – begrenzt durch die Therme (d.71)":" – begrenzt durch „Vorlauf höchstens“":d&&(m=" – begrenzt durch „Vorlauf mindestens“"),`Jetzt unverändert ${S(u.flow)} °C${m}`}var ma=120;function Jr(e,t,n,[r,s],o={}){return Array.from({length:ma+1},(i,a)=>{let l=r+(s-r)*a/ma,{y:u}=t==="outdoor"?Vt(e,l,n,o):Vt(e,null,l,o);return{x:l,y:u}})}function Qr(e,t,n,r={},s=Ir){let o=t==="outdoor"?n:null;return(t==="outdoor"?s:[n]).map(i=>({kelvin:i,...Vt(e,o,i,r),flow:bt(e,o,i,r).flow}))}var Kp=U`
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
`,Wn=class extends N{constructor(){super(...arguments);this.onSave=()=>{};this.onCancel=()=>{}}static{this.styles=[Y,Kp]}static get properties(){return{source:{attribute:!1},form:{attribute:!1}}}willUpdate(n){n.has("source")&&this.source&&this.form&&Gi(this.form,this.source.params)}render(){let{source:n,form:r}=this;if(!n||!r)return h;let s=va(r.initial,n.params,r.draft),o=Qi(r.initial,n.params,r.draft),i=o.crossed?n.params:s.params,a=o.crossed?[]:s.changed,l=f=>this.renderParam(f,s.changed.includes(f)?n.params[f]:null,o.invalid.includes(f),n.outdoor),u=f=>Gr.includes(f),c=r.draft.curve_reference,d=ye.filter(f=>n.params[f]!==void 0),m=f=>f!=="curve_room"||c===""?l(f):p`${this.renderReference(c,n,i)}
      ${c==="fixed"?l(f):h}`;return p`<form
      class="params"
      novalidate
      aria-label="Vorlauf-Parameter"
      @submit=${f=>{f.preventDefault(),this.onSave()}}
    >
      <h3>Vorlauf-Parameter</h3>
      <div class="pgrid">
        <div class="formula">${d.filter(u).map(m)}</div>
        <heizplan-flow-preview
          .source=${n}
          .edited=${i}
          .changed=${Gr.some(f=>a.includes(f))}
          .problem=${o.message}
        ></heizplan-flow-preview>
      </div>
      <h4>Steuerung (beim Beobachten im Probelauf)</h4>
      ${d.filter(f=>!u(f)).map(l)}
      <span id="problem" hidden>${o.message}</span>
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
    </form>`}renderReference(n,r,s){let o={...s,curve_reference:n},i=Se(r,o),a=n==="fixed"?null:i.targets?.[n]??null,l=jn(o,i),u=Wr("curve_reference",r.outdoor)??Yi(n,a,l,i.demand!==null),c=r.params.curve_reference,d=n===c?null:jr[c];return p`<label class="choice ${d===null?"":"changed"}">
        <span
          >${Bn.curve_reference}
          ${d===null?h:p`<span class="was">bisher ${d}</span>`}</span
        >
        <select
          name="curve_reference"
          aria-describedby="help-curve_reference"
          @change=${m=>{let f=this.form;f&&(f.draft.curve_reference=m.target.value,f.draft.curve_reference!=="fixed"&&(f.draft.curve_room=String(f.initial.curve_room)),this.requestUpdate())}}
        >
          ${Object.entries(jr).map(([m,f])=>p`<option value=${m} .selected=${O(m===n)}>${f}</option>`)}
        </select>
      </label>
      <div class="help" id="help-curve_reference">${u}</div>`}renderParam(n,r,s,o){let{minimum:i,maximum:a,step:l,unit:u}=Ke[n],c=Zi[n]??[qi[n],Wr(n,o)].filter(Boolean).join(" ");return p`<label class=${r===null?"":"changed"}>
        <span
          >${Bn[n]}
          ${r===null?h:p`<span class="was">bisher ${r.toLocaleString("de-DE")}</span>`}</span
        >
        <input
          type="number"
          inputmode="decimal"
          name=${n}
          min=${i}
          max=${a}
          step=${l}
          aria-invalid=${s?"true":"false"}
          aria-describedby=${[c?`help-${n}`:"",s?"problem":""].filter(Boolean).join(" ")||h}
          .value=${O(this.form?.draft[n]??"")}
          @input=${d=>{this.form&&(this.form.draft[n]=d.target.value,this.requestUpdate())}}
        />
        <span class="unit">${u}</span>
      </label>
      ${c?p`<div class="help" id="help-${n}">${c}</div>`:h}`}};var B={left:30,right:44,top:18,bottom:34},Fp=U`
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
`,ke=e=>e.toLocaleString("de-DE",{maximumFractionDigits:1}).replace("-","−"),Yn=class extends N{constructor(){super(...arguments);this.changed=!1;this.problem=null;this.size={width:320,height:190};this.pointed=new gt(this);this.keys=!1}static{this.styles=[Y,Mn,Fp]}static get properties(){return{source:{attribute:!1},edited:{attribute:!1},changed:{attribute:!1},problem:{attribute:!1},size:{state:!0}}}disconnectedCallback(){super.disconnectedCallback(),this.resize?.disconnect(),this.resize=void 0}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.observe()}firstUpdated(){this.observe()}observe(){let n=this.renderRoot.querySelector("svg");!n||this.resize||(this.resize=new ResizeObserver(r=>{let s=r[0]?.contentRect;if(!s?.width||!s.height)return;let o=Math.round(s.width),i=Math.round(s.height);(o!==this.size.width||i!==this.size.height)&&(this.size={width:o,height:i})}),this.resize.observe(n))}render(){let{source:n,edited:r}=this;return n&&r?this.renderChart(n,r):h}renderChart(n,r){let s=n.params,{outdoor:o}=n,i=Se(n,r),a=Se(n,s),l=i.flowsetMax,u=o===null?"kelvin":"outdoor",c=i.demand,d=c??Ut,m=o??d,f=u==="kelvin"?[0,Math.max(3,Math.ceil(c??0))]:[Math.min(-10,Math.floor(m)),Math.max(20,Math.ceil(m))],g=bt(s,o,a.demand??0,a),v=bt(r,o,c??0,i),$=Math.max(70,Math.ceil(Math.max(g.high,v.high)/10)*10),{width:_,height:x}=this.size,b=_-B.right,H=k=>B.left+(k-f[0])/(f[1]-f[0])*(b-B.left),A=k=>B.top+(1-(k-20)/($-20))*(x-B.top-B.bottom),w=k=>k.map((ee,La)=>`${La?"L":"M"}${H(ee.x).toFixed(1)},${A(ee.y).toFixed(1)}`).join(" "),P=k=>Jr(r,u,k,f,i),L=u==="outdoor"?Xr(d):[],D=P(d),ge=Jr(s,u,a.demand??Ut,f,a),Qe=w(D)!==w(ge),tr=u==="kelvin"?[]:ya([...L,d].map(k=>({kelvin:k,y:A(P(k).at(-1)?.y??0),highlighted:k===d}))),Ee=H(m),F=c===null?null:v.flow,be=F!==null&&g.flow!==F,et=Ee>_*.6?"end":"start",rs=Ee+(et==="end"?-8:8),ss=F!==null&&F>=g.flow&&A(F)-A(v.high)>16,nr=F===null?0:A(F)+(ss?-8:16),rr=A(g.flow)+(ss||g.flow<(F??0)?16:-8);Math.abs(rr-nr)<14&&(rr=nr+15);let os=ge.map((k,ee)=>Math.abs(k.y-(D[ee]?.y??k.y))),sr=ge[os.indexOf(Math.max(...os))],Pa=l!=null&&l<r.flow_max?`Therme begrenzt auf ${ke(v.high)} °C (d.71)`:`höchstens ${ke(v.high)} °C`,tt=u==="outdoor"?1:.1,Ae=k=>Math.min(f[1],Math.max(f[0],Math.round(k/tt)/Math.round(1/tt))),Le=this.pointed.value===null?null:Ae(this.pointed.value),is=k=>u==="outdoor"?`Außen ${ke(k)} °C`:`Bedarf ${S(k)} K`,as=k=>`${k.label}: ${S(k.flow)} °C${k.capped?" · begrenzt":""}`,De=Le??Ae(m),ls=this.rows(r,u,De,c,Qe),ps=Le===null?[]:ls,us=this.pointed.pointer(k=>{this.keys=!1;let ee=(k*_-B.left)/(b-B.left);return Ae(f[0]+ee*(f[1]-f[0]))}),Ma=k=>{let ee={ArrowLeft:Ae(De-tt),ArrowDown:Ae(De-tt),ArrowRight:Ae(De+tt),ArrowUp:Ae(De+tt),Home:f[0],End:f[1],Escape:null}[k.key];ee!==void 0&&(k.preventDefault(),this.keys=!0,this.pointed.show(ee))},cs=`Vorlauf-Vorschlag nach ${u==="outdoor"?"Außentemperatur":"Raumbedarf"}`,za=[F===null?"Zurzeit kein Bedarf":`Jetzt ${S(F)} °C bei ${o===null?"":`${ke(o)} °C außen und `}${ke(d)} K Bedarf${be?`, bisher ${S(g.flow)} °C`:""}`,`Grenzen ${ke(v.low)} bis ${ke(v.high)} °C`,"Pfeiltasten zeigen Werte."].join(". "),ds=[],or=u==="kelvin"?1:10;for(let k=Math.ceil(f[0]/or)*or;k<=f[1];k+=or)ds.push(k);let ms=[];for(let k=20;k<=$;k+=10)ms.push(k);let hs=(k,ee)=>C`<line class=${k} x1=${H(ee)} x2=${H(ee)} y1=${B.top} y2=${x-B.bottom} />`;return p`<h4>${cs}</h4>
      <div class="plot">
        <svg
          viewBox="0 0 ${_} ${x}"
          role="slider"
          tabindex="0"
          aria-label="Vorschau: ${cs}"
          aria-describedby="description"
          aria-valuemin=${f[0]}
          aria-valuemax=${f[1]}
          aria-valuenow=${De}
          aria-valuetext="${is(De)}. ${ls.map(as).join(". ")}"
          @pointerdown=${us}
          @pointermove=${us}
          @pointerleave=${this.pointed.leave}
          @pointercancel=${this.pointed.cancel}
          @keydown=${Ma}
          @focus=${()=>{this.pointed.value===null&&(this.keys=!0,this.pointed.show(Ae(m)))}}
          @blur=${()=>{this.keys&&this.pointed.show(null)}}
        >
          <rect
            class="band"
            x=${B.left}
            y=${A(v.high)}
            width=${Math.max(0,b-B.left)}
            height=${Math.max(0,A(v.low)-A(v.high))}
          />
          ${ms.map(k=>C`<line class="grid" x1=${B.left} x2=${b} y1=${A(k)} y2=${A(k)} />
                <text class="tick" x=${B.left-5} y=${A(k)+4} text-anchor="end">${k}°</text>`)}
          ${ds.map(k=>C`<text class="tick" x=${H(k)} y=${x-19} text-anchor="middle">${ke(k)}</text>`)}
          <text x=${(B.left+b)/2} y=${x-3} text-anchor="middle">
            ${u==="outdoor"?"Außentemperatur in °C":"Raumbedarf in K"}
          </text>
          ${F===null?h:hs("pnow",m)}
          ${L.map(k=>C`<path class="pother" d=${w(P(k))} />`)}
          <path class="pcurve" d=${w(D)} />
          ${Qe?C`<path class="psaved" d=${w(ge)} />`:h}
          ${tr.map(k=>C`<text class="kname ${k.highlighted?"strong":""}" x=${b+4} y=${k.y+4}>${k.text}</text>`)}
          <text
            class="limit"
            x=${Ee>(B.left+b)/2?B.left+4:b-4}
            y=${A(v.high)-5}
            text-anchor=${Ee>(B.left+b)/2?"start":"end"}
          >
            ${Pa}
          </text>
          ${F===null?h:C`${be?C`<circle class="dot-old" cx=${Ee} cy=${A(g.flow)} r="4" />`:h}
                <circle class="dot-new" cx=${Ee} cy=${A(F)} r="4.5" />
                <text class="strong now" x=${rs} y=${nr} text-anchor=${et}>jetzt ${S(F)} °C</text>
                ${be?C`<text class="old" x=${rs} y=${rr} text-anchor=${et}>bisher ${S(g.flow)} °C</text>`:h}`}
          ${Qe&&!be&&sr?C`<text class="old" x=${Math.min(b-4,Math.max(B.left+44,H(sr.x)))} y=${A(sr.y)+16} text-anchor="end">bisher</text>`:h}
          ${Le===null?h:C`${hs("pguide",Le)}
                ${ps.filter(k=>k.drawn).map(k=>C`<circle class="pdot ${k.kind}" cx=${H(Le)} cy=${A(k.y)} r="4" />`)}`}
        </svg>
        ${Le===null?h:p`<div class="htip" role="tooltip">
                <strong>${is(Le)}</strong>
                ${ps.map(k=>p`<div class=${k.kind}><i></i>${as(k)}</div>`)}
              </div>`}
      </div>
      <div class="sr" id="description">${za}</div>
      <div class="status ${this.problem?"problem":""}" role="status">
        ${this.problem??wa(n,r,this.changed)}
      </div>
      <div class="note">K = so viel Grad fehlen dem maßgeblichen Raum bis zum Ziel.</div>`}rows(n,r,s,o,i){let a=this.source,l=Se(a,n),u=o??Ut,c=Xr(u),d=Qr(n,r,s,l,xa(o)).map(m=>{let f=r==="kelvin"||m.kelvin===u,g=r==="kelvin"?"Vorlauf":`${f&&o!==null?"jetzt ":""}${ke(m.kelvin)} K`;return{...m,kind:f?"current":"other",label:g,drawn:f||c.includes(m.kelvin)}});if(i){let m=Se(a,a.params),[f]=Qr(a.params,r,s,m,[m.demand??Ut]);f&&d.push({...f,kind:"old",label:"bisher",drawn:!0})}return d}};var $a=U`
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
`;function _a({rows:e,lo:t,hi:n},r){let s=a=>(Math.min(n,Math.max(t,a))-t)/(n-t)*100,o=(a,l,u)=>C`<rect class=${a} x=${s(l)} y="1" width=${Math.max(0,s(u)-s(l))} height="12" />`,i=[];for(let a=t;a<=n;a+=n-t>60?20:10)i.push(a);return p`<div class="steps">
    ${e.map(a=>{let l=a.id==="result"?"result":"";return p`<div class="sname ${l}" data-step=${a.id}>
          ${a.name} ${r(a.id)}<small>${a.formula}</small>
        </div>
        <div class="sbar" data-step=${a.id}>
          <svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true">
            ${a.mark===void 0?o(a.id==="adjust"?"sadjust":`fill ${a.id}`,Math.min(a.from,a.to),Math.max(a.from,a.to)):C`${o("sband",a.from,a.to)}
                    <rect class="smark" x=${s(a.mark)-.75} y="0" width="1.5" height="14" />`}
          </svg>
          <span class=${l}>${a.value}</span>
        </div>`})}
    <div class="saxis" aria-hidden="true">
      ${i.map(a=>p`<span style="left: ${s(a)}%">${a}°</span>`)}
    </div>
  </div>`}function jp(e,t,n,r){let s={};for(let o of new Set([...Object.keys(e),...Object.keys(t)])){let i=t[o],a=e[o]??[],l=a;if(i?.length){let c=a.filter(m=>(m.lu??0)*1e3<n),d=c.length&&i[0]?.s===c[c.length-1]?.s;l=[...c,...d?i.slice(1):i]}let u=0;for(;(l[u+1]?.lu??1/0)*1e3<=r;)u+=1;s[o]=l.slice(u)}return s}var vt=class{constructor(t){this.host=t;this.request=null}ensure(t,n,r,s){let o=`${r} ${n.join()}`,i=this.request;i?.scope===o&&Date.now()-i.at<3e5&&(i.failed||i.trigger===s)||this.load(t,n,r,{scope:o,trigger:s,at:Date.now(),failed:!1})}async load(t,n,r,s){this.request=s;let{scope:o,at:i}=s,a=i-r,l=this.data?.scope===o&&this.data.rows?this.data:void 0,u=l?Math.max(a,l.end-6e4):a,c;try{let d=await t.callWS({type:"history/history_during_period",start_time:new Date(u).toISOString(),end_time:new Date(i).toISOString(),entity_ids:n,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),m=l?.rows?jp(l.rows,d,u,a):d;c={windowMs:r,scope:o,end:i,rows:m}}catch(d){s.failed=!0,console.warn("Heizplan: history not available",d),c=l??{windowMs:r,scope:o,end:i,rows:null}}this.request===s&&(this.data=c,this.host.requestUpdate())}};var es=36e5,Wp=U`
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
  .control.dry {
    font-size: var(--hp-fs-m);
    font-weight: 400;
  }
  .control .note {
    font-size: var(--hp-fs-s);
    font-weight: 400;
    color: var(--hp-text-2);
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
`,Gn=class extends N{constructor(){super(...arguments);this.heading="Therme";this.width=360;this.connectionError=null;this.error=null;this.range=4;this.history=new vt(this);this.signature=[];this.form=null;this.api=new st(()=>this.hass);this.store=new fe(this,{heatSource:!0,clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.entityOf=(n,r)=>this.hass&&ao(this.hass.entities).get(`${n}.${r}`)}static{this.styles=[Y,Wp,$a]}static get properties(){return{hass:{attribute:!1},heading:{state:!0},data:{state:!0},width:{state:!0},connectionError:{state:!0},error:{state:!0},form:{state:!0},range:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.heading=n.title??"Therme"}static getStubConfig(){return{}}getCardSize(){return 10}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}shouldUpdate(n){return this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.data?!0:this.currentSignature().some((r,s)=>r!==this.signature[s])}currentSignature(){let n=this.curveEntities();return[this.hass?.entities,...Object.keys(Yr).map(r=>{let s=n[r];return s?this.hass?.states[s]:void 0})]}updated(){this.signature=this.currentSignature();let n=this.hass,r=this.data&&ie(this.data)?this.data.heat_source:void 0;if(!n||!r||r.mode==="off")return;let s=this.curveEntities(),o=Object.values(s);o.length&&this.history.ensure(n,o,this.range*es,s.flame?n.states[s.flame]?.state:void 0)}curveEntities(){let n={};for(let[r,[s,o]]of Object.entries(Yr)){let i=this.entityOf(s,o);i&&(n[r]=i)}return n}render(){let n=this.data,r=!n||ie(n),s=r?n?.heat_source:void 0;return p`<ha-card>
      <div class="top">
        <div class="h1">${this.heading}</div>
        ${s?this.renderControls(s):h}
      </div>
      ${this.error?p`<div class="alert" role="alert">${this.error}</div>`:h}
      ${mt(this.connectionError)}
      ${s&&this.isAdmin?this.renderForm(s):h}
      ${r&&this.data?Re(this.data):h}
      ${this.renderBody(r,s)}
    </ha-card>`}get isAdmin(){return this.hass?.user?.is_admin??!1}renderForm(n){let r=this.form;return r?p`<heizplan-flow-form
      .source=${n}
      .form=${r}
      .onSave=${()=>{this.saveParams(n.params)}}
      .onCancel=${()=>{this.form=null}}
    ></heizplan-flow-form>`:h}async saveParams(n){let r=this.form;if(!r)return;let s=Ii(r.initial,n,r.draft);if("error"in s){this.form={...r,error:s.error};return}if(!Object.keys(s.values).length){this.form=null;return}let o={...r,error:null,saving:!0};this.form=o;try{await this.api.setHeatSourceParams(s.values),this.form===o&&(this.form=null)}catch(i){this.form===o&&(this.form={...o,saving:!1,error:`Fehlgeschlagen: ${te(i)}`})}}renderBody(n,r){return this.data?n?r?r.mode==="off"?p`<div class="sub">Heizplan liest und steuert die Therme nicht.</div>`:p`${Un(r).map(s=>bn(s.level,s.text))}
    ${this.renderControlStatus(r)}${this.renderProposal(r)}
    ${this.renderFlowSteps(r)}${Yp(r,this.entityOf)}
    ${this.renderChart()}${qp(r,this.entityOf)}${Zp(r,this.entityOf)}
    ${r.recommendations.length?p`<h3>Empfehlungen</h3>
            <ul>
              ${r.recommendations.map(s=>p`<li>${ra(s,r)}</li>`)}
            </ul>`:h}`:p`<div class="sub">
        Keine Therme eingerichtet – unter Einstellungen → Geräte &amp; Dienste → Heizplan → „Therme
        hinzufügen“.
      </div>`:Re(this.data):p`<div class="sub">Lädt …</div>`}renderControls(n){let r=this.entityOf("select","heat_source_mode");return p`<div class="topctl">
      ${n.mode==="off"?h:p`<span class="badge ${n.connected?"muted":"offline"}"
              >${n.connected?"Verbunden":"Keine Verbindung"}</span
            >`}
      ${this.isAdmin?p`<button
              class="icon gear ${this.form?"on":""}"
              title="Vorlauf-Parameter ändern"
              aria-label="Vorlauf-Parameter ändern"
              aria-expanded=${this.form?"true":"false"}
              @click=${()=>{this.form=this.form?null:{initial:n.params,draft:Nn(n.params),error:null,saving:!1}}}
            >
              ${y("cog")}
            </button>`:h}
      <div class="seg-ctl" role="group" aria-label="Thermensteuerung">
        ${zs.mode.filter(s=>s!=="active"||this.isAdmin||n.mode==="active").map(s=>p`<button
                class=${n.mode===s?"on":""}
                aria-pressed=${n.mode===s?"true":"false"}
                ?disabled=${!r}
                @click=${()=>{r&&n.mode!==s&&this.setMode(r,s)}}
              >
                ${Vn[s]}
              </button>`)}
      </div>
    </div>`}async setMode(n,r){if(this.error=null,!(r==="active"&&!await Ze(this,Bi,"Aktiv schalten")))try{await this.api.setHeatSourceMode(n,r)}catch(s){this.error=`Fehlgeschlagen: ${te(s)}`}}renderControlStatus({mode:n,control:r}){if(!r)return h;let s=this.hass,o=s?(r.offline??[]).map(u=>J(s,u)):[],i=r.dry_run??n!=="active",a=i?Wi(r,o):`Steuerung: ${Fi(r,o)}`,l=i?null:ji(r);return p`<div class="control ${i?"dry":""}">
      ${Zn(a,this.entityOf("sensor","heat_source_control"))}
      ${l?p`<div class="note">${l}</div>`:h}
    </div>`}renderProposal(n){let r=this.hass,s=n.proposal,o=r&&s?s.rooms.map(i=>J(r,i)):[];return p`<div class="proposal">
      <div class="big">
        ${Zn(ta(s),this.entityOf("sensor","flow_proposal"))}
        ${qn("proposal")}
      </div>
      ${o.length?p`<div class="sub">
              Bedarf: ${o.join(", ")} · maßgeblich ${o[0]} (${S(s?.kelvin)} K)
            </div>`:h}
      <div>
        ${Zn(na(n.foreign),this.entityOf("sensor","controller_flow"))}
        ${qn("foreign")}
      </div>
    </div>`}renderFlowSteps(n){let{proposal:r}=n;if(!r)return h;let s=r.rooms[0],o=ga(n,s&&this.hass?J(this.hass,s):void 0);return p`<h3>So entsteht der Vorlauf</h3>
      ${o?_a(o,qn):p`<div class="sub">${ba(n)}</div>`}`}renderChart(){let n=this.curveEntities(),r=p`<div class="vhead">
      <h3>Verlauf</h3>
      <div class="seg-ctl" role="group" aria-label="Zeitraum des Verlaufs">
        ${Object.keys(On).map(l=>{let u=Number(l);return p`<button
            type="button"
            class=${this.range===u?"on":""}
            aria-pressed=${this.range===u?"true":"false"}
            @click=${()=>{this.range=u}}
          >
            ${u} h
          </button>`})}
      </div>
    </div>`,s=this.history.data,o=Object.keys(n).length?s?.windowMs!==this.range*es?"Lädt …":s.rows?null:"Verlauf nicht verfügbar":"Kein Verlauf verfügbar";if(o!==null||!s?.rows)return p`${r}
        <div class="sub">${o}</div>`;let i=Date.now(),a=sa(n,s.rows,this.hass?.states??{},i-this.range*es,i);return p`${r}<heizplan-heat-chart
        .data=${a}
        .curve=${n}
        .range=${this.range}
        .width=${Math.max(260,this.width-34)}
      ></heizplan-heat-chart>`}};function qn(e){let[t,n]=ea[e];return p`<button
      type="button"
      class="info"
      popovertarget="info-${e}"
      aria-label="Erklärung: ${t}"
    >
      ${y("information-outline")}
    </button>
    <div id="info-${e}" class="pop" popover role="note"><strong>${t}</strong>${n}</div>`}function Zn(e,t,n){return t?p`<button
    type="button"
    class="value"
    aria-haspopup="dialog"
    aria-label=${n?`${n}: ${e}`:e}
    @click=${r=>{qe(r.currentTarget,t)}}
  >
    ${e}
  </button>`:e}var ts=e=>p`<dl class="grid">
    ${e.map(([t,n,r,s])=>p`<div>
          <dt>${t} ${r?qn(r):h}</dt>
          <dd>${Zn(n,s,t)}</dd>
        </div>`)}
  </dl>`,He=(e,t="")=>e==null?"–":`${e.toLocaleString("de-DE",{maximumFractionDigits:1})} ${t}`.trim();function Yp({values:e,knob:t},n){let r=e.flow!==null&&e.return!==null?e.flow-e.return:null,s=a=>n("sensor",a),o=a=>n("binary_sensor",a),i=a=>a===null?"–":a?"an":"aus";return p`<h3>Aktuelle Werte</h3>
    ${ts([["Vorlauf",V(e.flow,"°C"),void 0,s("boiler_flow")],["Rücklauf",V(e.return,"°C"),void 0,s("boiler_return")],["Spreizung",V(r,"K"),"spread",s("boiler_spread")],["Brenner",i(e.flame),void 0,o("burner")],["Heizungspumpe",i(e.pump),void 0,o("heat_source_pump")],["Modulation",He(e.modulation,"%"),"modulation",s("boiler_modulation")],["Wasserdruck",V(e.pressure,"bar"),void 0,s("boiler_pressure")],["Status",e.state_number===null?"–":`S.${e.state_number}`,void 0,s("boiler_state")],["Vorlauf-Soll der Therme",V(e.flow_desired,"°C"),void 0,s("boiler_flow_desired")],...t===null?[]:[["Drehknopf",V(t,"°C"),"knob"]]])}`}function qp({stats:e},t){let n=s=>t("sensor",s),r=ca(e.missed);return p`<h3>Statistik</h3>
    ${ts([["Brennerstarts (24 h)",He(e.starts),"starts",n("burner_starts")],["Mittlere Laufzeit (24 h)",V(e.average_minutes,"min"),void 0,n("burner_run_time")],["Kurze Läufe (24 h, < 5 min)",He(e.short)],["Beobachtungsdauer",V(e.hours_observed,"Std.")]])}
    ${r?p`<div class="sub">${r}</div>`:h}
    ${e.hours_observed<24?p`<div class="sub">Noch keine 24 Stunden beobachtet.</div>`:h}`}function Zp({device:e},t){let n=r=>t("sensor",r);return p`<h3>Einstellungen der Therme</h3>
    <div class="sub">Nur gelesen – Heizplan ändert keine Einstellungen der Therme.</div>
    ${ts([["Teillast d.00",He(e.partload_kw,"kW"),"partload",n("boiler_partload")],["Sperrzeit d.02",He(e.block_time,"min"),"block_time",n("boiler_block_time")],["Max. Vorlauf d.71",He(e.flowset_max,"°C"),"flowset_max",n("boiler_flow_max")],["Pumpe",e.pump_mode===void 0?"–":ua(e.pump_mode),"pump_mode"],["Pumpennachlauf",He(e.postrun,"min"),"postrun"],["Brennerstunden",He(e.burner_hours,"h"),void 0,n("boiler_burner_hours")],["Brennerstarts gesamt",He(e.starts_total),void 0,n("boiler_starts_total")]])}`}var In="better-thermostat-normal-climate-card",Sa=(e,t,n)=>{let r=document.createElement("button");return r.type="button",r.className=e,r.textContent=t,r.addEventListener("click",n),r};function ka(e,t,n,r,s){if(!customElements.get(In))return;let o;try{o=document.createElement(In),o.setConfig({type:`custom:${In}`,entity:n})}catch(b){console.warn(`Heizplan: <${In}> not usable`,b);return}o.hass=t;let i=document.createElement("dialog");i.className="hpdialog roomdialog",i.setAttribute("aria-label",r);let a=!0,l=`${n} ${Date.now()} ${Math.random()}`,u=()=>history.state?.heizplanRoom===l,c=()=>{u()||d()},d=b=>{if(a){if(a=!1,window.removeEventListener("popstate",c),i.close(),i.remove(),s(),!u()){b?.();return}b&&window.addEventListener("popstate",b,{once:!0}),history.back()}},m=()=>{d()},f=document.createElement("div");f.className="rhead";let g=document.createElement("h2");g.textContent=r;let v=Sa("icon rclose","",m);v.setAttribute("aria-label","Schließen"),It(y("close"),v),f.append(g,v);let $=Sa("btn rmore","Weitere Infos",()=>{d(()=>{qe(e.host,n)})}),_=document.createElement("div");_.className="rbox",_.append(f,o,$),i.append(_),i.addEventListener("hass-more-info",b=>{b.stopPropagation();let{detail:H}=b;d(()=>{e.host.dispatchEvent(new CustomEvent("hass-more-info",{detail:H,bubbles:!0,composed:!0}))})}),i.addEventListener("cancel",b=>{b.preventDefault(),m()});let x=!1;return i.addEventListener("pointerdown",b=>{x=b.target===i}),i.addEventListener("click",b=>{x&&b.target===i&&m()}),i.addEventListener("close",m),e.append(i),i.showModal(),history.pushState({heizplanRoom:l},""),window.addEventListener("popstate",c),{update:b=>{o.hass=b},close:m}}var Gp=U`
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
`,Ip=p`<svg class="fire" width="28" height="35" viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 6-1-5 0-10 2-14z" />
  <path class="core" d="M12 14c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" />
</svg>`,Xp=p`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="2" y="4" width="26" height="18" rx="3" />
  <path d="M9 4v18M15 4v18M21 4v18" />
</svg>`,Jp=p`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="3" y="2" width="24" height="22" rx="2" />
  <path d="M15 2v22M3 13h24" />
</svg>`,Xn=class extends N{constructor(){super(...arguments);this.connectionError=null;this.pipes=null;this.store=new fe(this,{heatSource:!0,clock:!0,onResize:()=>{this.measure()},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.layout="";this.signature=[];this.history=new vt(this)}static{this.styles=[Y,Gp]}static get properties(){return{hass:{attribute:!1},data:{state:!0},connectionError:{state:!0},pipes:{state:!0}}}connectedCallback(){super.connectedCallback(),this.visibility=new IntersectionObserver(n=>{this.toggleAttribute("offscreen",!n[n.length-1]?.isIntersecting)}),this.visibility.observe(this)}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config=n}static getConfigForm(){return{schema:[{name:"room_dialog",selector:{select:{mode:"dropdown",options:[{value:"auto",label:"Better-Thermostat-Karte, falls installiert"},{value:"more-info",label:"Dialog von Home Assistant"}]}}}],computeLabel:()=>"Dialog beim Antippen eines Raums"}}static getStubConfig(){return{}}getCardSize(){return 12}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}disconnectedCallback(){super.disconnectedCallback(),this.roomDialog?.close(),this.visibility?.disconnect(),this.layout=""}get lookup(){let n=this.hass,r=this.data;if(!n||!r)return{burner:void 0,flow:void 0,rooms:[]};let s=[r,n.entities,n.areas,n.devices];return(!this.cache||s.some((o,i)=>o!==this.cache?.keys[i]))&&(this.cache={keys:s,burner:r.heat_source?Ye(Object.values(n.entities),"binary_sensor","burner"):void 0,flow:r.heat_source?Ye(Object.values(n.entities),"sensor","boiler_flow"):void 0,rooms:ln(r,()=>!0,o=>J(n,o))}),this.cache}get burnerEntity(){return this.lookup.burner}get rooms(){return this.lookup.rooms.filter(n=>this.hass?.states[n]!==void 0)}currentSignature(){return[this.data?.settings.outdoor_sensor,this.burnerEntity,...this.rooms].map(r=>r?this.hass?.states[r]:void 0)}shouldUpdate(n){if(n.has("hass")&&this.hass&&this.roomDialog?.update(this.hass),this.store.hassUpdate(n)||n.size!==1||!n.has("hass"))return!0;let r=this.currentSignature();return r.length!==this.signature.length||r.some((s,o)=>s!==this.signature[o])}updated(){this.signature=this.currentSignature();let n=this.burnerEntity;this.hass&&n&&this.history.ensure(this.hass,[n],Kr,this.hass.states[n]?.state),this.followLayout()}followLayout(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=n?`boiler ${r.map(o=>o.dataset.room).join()}`:"";s!==this.layout&&(this.layout=s,n&&this.store.observe(n),this.measure())}measure(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=i=>({left:i.offsetLeft,top:i.offsetTop,width:i.offsetWidth,height:i.offsetHeight}),o=n?.offsetWidth?Oi(s(n),r.map(s)):null;JSON.stringify(o)!==JSON.stringify(this.pipes)&&(this.pipes=o)}render(){return p`<ha-card>${this.renderContent()}</ha-card>`}renderContent(){let n=this.data,r=mt(this.connectionError);if(!n)return p`${r}
        <div class="dim-text">Lädt …</div>`;if(!ie(n))return p`${Re(n)}`;let s=n.heat_source;return p`${r}${Re(n)}${Qp(s)}${this.renderChips(n)}${s?this.renderBurner():h}
    ${this.renderPlant(n,s)}`}renderChips(n){let r=n.settings.outdoor_sensor,s=r?this.hass?.states[r]:void 0,o=Number.parseFloat(String(r.startsWith("weather.")?s?.attributes.temperature:s?.state)),i=n.heat_source,a=(l,u="")=>p`<span class="ovchip ${u}">${l}</span>`;return p`<div class="ovchips">
      ${Number.isFinite(o)?a(`Außen ${S(o)} °C`):h}
      ${n.active?a("Heizplan aktiv","ok"):a("Heizplan aus","warn")}
      ${n.away?a("Abwesend","warn"):h}
      ${i?a(`Therme · ${Vn[i.mode]}`,i.mode==="off"||!i.connected?"warn":""):h}
      ${n.next_change?a(this.nextText(n.next_change)):h}
    </div>`}nextText(n){let r=M(n.at),s=E(r)===E(M(Date.now()))?"":`${z[R(r)]} `,o=n.entity_id,i=o?ut(this.hass,this.data,o):{},a=j(zt(n.target),i),l=o&&this.hass?`${J(this.hass,o)} `:"";return`Nächster Wechsel ${s}${le(n.at)} · ${l}${a}`}renderBurner(){let n=this.history.data,r=Date.now(),s=r-Kr,o=this.burnerEntity,i=o?this.hass?.states[o]:void 0,a=n?.rows&&o?n.rows[o]??[]:null,l=a?Ln(Dn(a,i),s,r):null,u=d=>`${((d-s)/(r-s)*100).toFixed(2)}%`,c=l?Li(l):n?"Verlauf nicht verfügbar":o?"Lädt …":"Brenner-Sensor nicht gefunden";return p`<section class="burner">
      <div class="bhead"><span>Brenner · letzte 12 Stunden</span><span>${c}</span></div>
      <div class="timeline" role="img" aria-label="Brennerläufe der letzten 12 Stunden: ${c}">
        ${l?.map(d=>d.on===!1?h:p`<i
                class=${d.on?"on":"gap"}
                style="left:${u(d.from)};width:${u(s+d.to-d.from)}"
              ></i>`)}
      </div>
      <div class="axis" aria-hidden="true">
        ${Di(s,r).map(d=>{let m=(d.at-s)/(r-s);return m<.02||m>.98?h:p`<span style="left:${u(d.at)}">${d.label}</span>`})}
      </div>
    </section>`}renderPlant(n,r){let s=this.rooms,o=s.map(i=>n.heat[i]?.heating===!0);return p`<section class="plant ${r?"piped":""}">
      ${r?this.renderPipes(r,o):h}
      ${r?eu(r,this.lookup.flow):h}
      <div class="rooms">${s.map(i=>this.renderRoom(n,i))}</div>
      ${s.length?h:p`<div class="dim-text">Noch kein Raum mit Heizplan.</div>`}
      ${r?p`<div class="key">
              <span><b class="supply-text">╍</b>Vorlauf</span>
              <span><b class="return-text">╍</b>Rücklauf</span>
              <span>bewegt sich, solange Wasser fließt</span>
            </div>`:h}
    </section>`}renderPipes(n,r){let s=this.pipes;if(!s)return h;let o=r.includes(!0),i=(d,m,f,g)=>{let v=`${f?"flows":""} ${g}`;return C`<path class="${m?"supply":""} ${v}" d=${d.supply} />
        <path class="${m?"return":""} ${v}" d=${d.ret} />`},a=r.map((d,m)=>m).sort((d,m)=>Number(r[d])-Number(r[m])),{labels:l,pump:u}=s,c=n.values;return p`<svg class="pipes" width="1" height="1" aria-hidden="true">
        ${a.map(d=>{let m=s.branches[d],f=!!r[d];return m?i(m,f,Fr(f,n),"branch"):h})}
        ${i(s.main,o,Fr(o,n),"main")}
        <g transform="translate(${u.x} ${u.y})">
          <circle r=${s.stacked?10:15} />
          <path
            class="rotor ${c.pump===!0?"spin":""}"
            d=${s.stacked?"M0 -6L5 3H-5Z":"M0 -10L9 5H-9Z"}
          />
        </g>
      </svg>
      ${l?p`<span class="ptemp supply-text" style="left:${l.x}px;top:${l.supplyY}px"
                >${V(c.flow,"°C")}</span
              ><span class="ptemp return-text" style="left:${l.x}px;top:${l.returnY}px"
                >${V(c.return,"°C")}</span
              >`:h}`}openRoom(n,r){let s=this.hass,o=this.shadowRoot;if(s&&o&&this.config?.room_dialog!=="more-info"){this.roomDialog?.close();let i=ka(o,s,n,J(s,n),()=>{this.roomDialog===i&&(this.roomDialog=void 0),r.focus()});if(this.roomDialog=i,i)return}qe(this,n)}renderRoom(n,r){let s=this.hass,o=s.states[r]?.attributes,i=n.heat[r],a=Ni(n,r,Date.now()),l=a.tone==="offline"?null:i?.current_temperature??o?.current_temperature,u=i?.target_temperature??o?.temperature;return p`<button
      type="button"
      class="tile ${a.tone}"
      data-room=${r}
      aria-haspopup="dialog"
      @click=${c=>{this.openRoom(r,c.currentTarget)}}
    >
      ${n.windows_open[r]?Jp:Xp}
      <span class="tmain">
        <span class="tname">${J(s,r)}</span>
        <span class="tline">${a.text}</span>
      </span>
      <span class="tvals">
        <b>${typeof l=="number"?`${S(l)}°`:"–"}</b>
        <span>${typeof u=="number"?`Soll ${S(u)}°`:"Soll –"}</span>
      </span>
    </button>`}};function Qp(e){let t=e?Un(e):[],n=t[0];return n?bn(n.level,`Therme: ${t.map(r=>r.short).join(" · ")}`):h}function eu({mode:e,connected:t,values:n},r){let s=e==="off",o=!s&&!t,i=!s&&!o&&n.flame===!0,a=n.flow!==null&&n.return!==null?n.flow-n.return:null,l=s?"wird nicht gelesen":o?"Keine Verbindung":n.flame===null?"Brenner unbekannt":`Brenner ${n.flame?"an":"aus"}`,u=p`<span class="bname">
      ${Ip}
      <span>Therme<small>${l}</small></span>
    </span>
    ${s||o?h:p`<span class="temps2">
              <span>
                Vorlauf<b class="supply-text">${n.flow===null?"–":`${S(n.flow)}°`}</b>
              </span>
              <span>
                Rücklauf<b class="return-text">${n.return===null?"–":`${S(n.return)}°`}</b>
              </span>
            </span>
            <span class="bfacts">
              ${i&&n.modulation!==null?`Modulation ${Math.round(n.modulation)} % · `:""}Spreizung
              ${V(a,"K")}
            </span>`}`,c=`boiler ${i?"burning":""} ${s||o?"lost":""}`;return r?p`<button
    type="button"
    class=${c}
    @click=${d=>{qe(d.currentTarget,r)}}
  >
    ${u}
  </button>`:p`<div class=${c}>${u}</div>`}function Ha(e,t){let n=0;for(let[r,s]of t)try{if(e.get(r))continue;try{e.define(r,s)}catch{e.define(r,class extends s{})}n+=1}catch(o){console.warn(`Heizplan: could not register <${r}>`,o)}return n}function Ea(e,t,n=globalThis){Ha(t(),e);let r=0,s=n.setInterval(()=>{r+=250,Ha(t(),e),r>=6e4&&n.clearInterval(s)},250);return()=>{n.clearInterval(s)}}function Aa(e,t){let n=e.__heizplanVersion??"unbekannt";n===t||e.__heizplanWarned||(e.__heizplanWarned=!0,console.warn(`Heizplan: Die Karte ist doppelt eingebunden (Version ${n} ist aktiv, ${t} wird ignoriert). Prüfe die Dashboard-Ressourcen.`))}var Jn="heizplan",Ra=`ll-strategy-dashboard-${Jn}`,Ca=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,tap_action:{action:"toggle"}}),ns=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,visibility:[{condition:"numeric_state",entity:e,above:0}]}),tu=()=>({title:"Übersicht",path:"uebersicht",icon:"mdi:home-thermometer",type:"panel",cards:[{type:"custom:heizplan-overview-card"}]}),nu=()=>({title:"Therme",path:"therme",icon:"mdi:water-boiler",type:"sections",max_columns:2,sections:[{type:"grid",column_span:2,cards:[{type:"custom:heizplan-heat-source-card",grid_options:{columns:"full"}}]}]});function ru(){return{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:[{type:"grid",cards:[{type:"markdown",content:`## Heizplan ist nicht eingerichtet oder nicht geladen

Dieses Dashboard braucht die Integration **Heizplan**. Prüfe unter **Einstellungen → Geräte & Dienste → Heizplan**, ob sie eingerichtet und geladen ist ([Integration öffnen](/config/integrations/integration/heizplan)), und lade diese Seite danach neu.`}]}]}}function Ta(e,t,n,r={}){if(!e)return{title:"Heizung",views:[ru()]};let s=[];e.entities.active&&s.push(Ca(e.entities.active,"Aktiv","green")),e.entities.away&&s.push(Ca(e.entities.away,"Abwesend","blue-grey"));let o=Ye(t,"sensor","window_open");o&&s.push(ns(o,"Fenster offen","light-blue"));let i=Ye(t,"sensor","doors_open");i&&s.push(ns(i,"Türen offen","cyan"));let a=Ye(t,"sensor","thermostats_offline");a&&s.push(ns(a,"Offline","red"));let l=[{type:"grid",column_span:2,cards:[{type:"heading",heading:"Heizung",heading_style:"title",icon:"mdi:radiator",grid_options:{columns:"full"},badges:s},{type:"custom:heizplan-card",title:"Wochenplan",grid_options:{columns:"full"}}]}],u=ln(e,c=>n.exists(c),c=>n.name(c));return(r.show_rooms??!0)&&u.length&&l.push({type:"grid",cards:[{type:"heading",heading:"Räume",heading_style:"subtitle"},...u.map(c=>({type:"tile",entity:c,grid_options:{columns:6},features:[{type:"target-temperature"},{type:"custom:heizplan-timeline"},...n.hasPresets(c)?[{type:"climate-preset-modes",style:"dropdown"}]:[]]}))]}),{title:"Heizung",views:[tu(),{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:l},...e.heat_source?[nu()]:[]]}}var Qn=class extends HTMLElement{static{this.noEditor=!0}static getCreateSuggestions(){return{title:"Heizung",icon:"mdi:radiator"}}static async generate(t,n){let r=await Ns(n).catch(()=>null),s=Object.values(n.entities).filter(o=>o!==void 0);return Ta(r,s,{exists:o=>n.states[o]!==void 0,name:o=>J(n,o),hasPresets:o=>(n.states[o]?.attributes.preset_modes??[]).length>0},t)}};var er=class extends N{constructor(){super(...arguments);this.config={type:`custom:${Je}`};this.store=new fe(this,{clock:!0,onSnapshot:n=>{this.data=n.state}});this.shown=!1}static{this.styles=[Y,U`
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
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${Je}`}}setConfig(n){this.config=n}shouldUpdate(n){if(this.store.hassUpdate(n))return!0;if(n.size===1&&n.has("hass")){let r=this.context?.entity_id;if((r?this.hass?.states[r]:void 0)===this.seenState)return!1}return!0}updated(){this.toggleAttribute("empty",!this.shown)}render(){this.shown=!1;let n=this.context?.entity_id,r=this.data,s=this.hass,o=n?r?.rooms[n]:void 0,i=n?s?.states[n]:void 0;if(this.seenState=i,!n||!r||!ie(r)||!s||!o||!i)return h;this.shown=!0;let a=Rn(s,r,tn(this.config.farbschema),400),l=$e(o,a.now),u=r.decisions[n],c=Hn(u,kn(r,i,n,a.now,a.presetTemps(n))),d=u?.status??"plan",m=d==="absence",f=d==="plan"?c.next?`Plan · ${c.next}`:"Plan":m?`${Pr("absence")}${u?.until?` ${c.badge?.text??""}`:""}`.trim():c.badge?.text??Pr(d);return p`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${T(a.now.getHours())}:${T(a.now.getMinutes())}"
      >
        ${Te(a,n,l,a.now,{live:!0,big:!1,labels:!1})}
      </div>
      <div class="meta">
        <span>${m?y("bag-suitcase"):h}${f}</span>
      </div>
    </div>`}};if(window.__heizplanRegistered)Aa(window,he);else{window.__heizplanRegistered=!0,window.__heizplanVersion=he,Ea([[Ra,Qn],["heizplan-card",Tn],["heizplan-heat-source-card",Gn],["heizplan-overview-card",Xn],[Je,er],["heizplan-card-editor",Pn],["heizplan-chart",Cn],["heizplan-heat-chart",Fn],["heizplan-flow-form",Wn],["heizplan-flow-preview",Yn]],()=>window.customElements),window.customStrategies=window.customStrategies??[],window.customStrategies.some(e=>e.type===Jn)||window.customStrategies.push({type:Jn,strategyType:"dashboard",name:"Heizplan",description:"Heizung mit Wochenplan und allen Räumen",documentationURL:"https://github.com/jldillmann/ha-heizplan"}),window.customCards=window.customCards??[];for(let[e,t,n]of[["heizplan-card","Heizplan","Wochenplan-Editor für Better Thermostat"],["heizplan-heat-source-card","Heizplan Therme","Vorlauf-Vorschlag und Werte der Therme"],["heizplan-overview-card","Heizplan Übersicht","Therme und Räume: was gerade passiert"]])window.customCards.some(r=>r.type===e)||window.customCards.push({type:e,name:t,description:n,preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"});window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.some(e=>e.type===Je)||window.customCardFeatures.push({type:Je,name:"Heizplan-Zeitstrahl",supported:Pi,configurable:!1}),console.info(`%c HEIZPLAN-CARD %c ${he} `,"background:#ff6f00;color:#fff;font-weight:700","")}
