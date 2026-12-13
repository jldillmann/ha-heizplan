/* heizplan-card 0.1.0 – built from frontend/, do not edit */
var We=globalThis,Ye=We.ShadowRoot&&(We.ShadyCSS===void 0||We.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,St=Symbol(),nn=new WeakMap,Ae=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==St)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Ye&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=nn.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&nn.set(n,t))}return t}toString(){return this.cssText}},sn=e=>new Ae(typeof e=="string"?e:e+"",void 0,St),Ce=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,r,i)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+e[i+1],e[0]);return new Ae(n,e,St)},rn=(e,t)=>{if(Ye)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),r=We.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=n.cssText,e.appendChild(s)}},kt=Ye?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return sn(n)})(e):e;var{is:sr,defineProperty:rr,getOwnPropertyDescriptor:ir,getOwnPropertyNames:or,getOwnPropertySymbols:ar,getPrototypeOf:lr}=Object,qe=globalThis,on=qe.trustedTypes,pr=on?on.emptyScript:"",cr=qe.reactiveElementPolyfillSupport,Ee=(e,t)=>e,At={toAttribute(e,t){switch(t){case Boolean:e=e?pr:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ln=(e,t)=>!sr(e,t),an={attribute:!0,type:String,converter:At,reflect:!1,useDefault:!1,hasChanged:ln};Symbol.metadata??=Symbol("metadata"),qe.litPropertyMetadata??=new WeakMap;var Y=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=an){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(t,s,n);r!==void 0&&rr(this.prototype,t,r)}}static getPropertyDescriptor(t,n,s){let{get:r,set:i}=ir(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:r,set(o){let l=r?.call(this);i?.call(this,o),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??an}static _$Ei(){if(this.hasOwnProperty(Ee("elementProperties")))return;let t=lr(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ee("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ee("properties"))){let n=this.properties,s=[...or(n),...ar(n)];for(let r of s)this.createProperty(r,n[r])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,r]of n)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let r=this._$Eu(n,s);r!==void 0&&this._$Eh.set(r,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let r of s)n.unshift(kt(r))}else t!==void 0&&n.push(kt(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return rn(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,s);if(r!==void 0&&s.reflect===!0){let i=(s.converter?.toAttribute!==void 0?s.converter:At).toAttribute(n,s.type);this._$Em=t,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(t,n){let s=this.constructor,r=s._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let i=s.getPropertyOptions(r),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:At;this._$Em=r;let l=o.fromAttribute(n,i.type);this[r]=l??this._$Ej?.get(r)??l,this._$Em=null}}requestUpdate(t,n,s,r=!1,i){if(t!==void 0){let o=this.constructor;if(r===!1&&(i=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??ln)(i,n)||s.useDefault&&s.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:r,wrapped:i},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,i]of this._$Ep)this[r]=i;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,i]of s){let{wrapped:o}=i,l=this[r];o!==!0||this._$AL.has(r)||l===void 0||this.C(r,void 0,i,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};Y.elementStyles=[],Y.shadowRootOptions={mode:"open"},Y[Ee("elementProperties")]=new Map,Y[Ee("finalized")]=new Map,cr?.({ReactiveElement:Y}),(qe.reactiveElementVersions??=[]).push("2.1.2");var Mt=globalThis,pn=e=>e,Ze=Mt.trustedTypes,cn=Ze?Ze.createPolicy("lit-html",{createHTML:e=>e}):void 0,gn="$lit$",J=`lit$${Math.random().toFixed(9).slice(2)}$`,bn="?"+J,dr=`<${bn}>`,ce=document,Te=()=>ce.createComment(""),Re=e=>e===null||typeof e!="object"&&typeof e!="function",Dt=Array.isArray,ur=e=>Dt(e)||typeof e?.[Symbol.iterator]=="function",Ct=`[ 	
\f\r]`,He=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,dn=/-->/g,un=/>/g,le=RegExp(`>|${Ct}(?:([^\\s"'>=/]+)(${Ct}*=${Ct}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),mn=/'/g,hn=/"/g,vn=/^(?:script|style|textarea|title)$/i,Lt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),a=Lt(1),Z=Lt(2),Ri=Lt(3),q=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),fn=new WeakMap,pe=ce.createTreeWalker(ce,129);function xn(e,t){if(!Dt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return cn!==void 0?cn.createHTML(t):t}var mr=(e,t)=>{let n=e.length-1,s=[],r,i=t===2?"<svg>":t===3?"<math>":"",o=He;for(let l=0;l<n;l++){let p=e[l],c,m,d=-1,h=0;for(;h<p.length&&(o.lastIndex=h,m=o.exec(p),m!==null);)h=o.lastIndex,o===He?m[1]==="!--"?o=dn:m[1]!==void 0?o=un:m[2]!==void 0?(vn.test(m[2])&&(r=RegExp("</"+m[2],"g")),o=le):m[3]!==void 0&&(o=le):o===le?m[0]===">"?(o=r??He,d=-1):m[1]===void 0?d=-2:(d=o.lastIndex-m[2].length,c=m[1],o=m[3]===void 0?le:m[3]==='"'?hn:mn):o===hn||o===mn?o=le:o===dn||o===un?o=He:(o=le,r=void 0);let f=o===le&&e[l+1].startsWith("/>")?" ":"";i+=o===He?p+dr:d>=0?(s.push(c),p.slice(0,d)+gn+p.slice(d)+J+f):p+J+(d===-2?l:f)}return[xn(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},Pe=class e{constructor({strings:t,_$litType$:n},s){let r;this.parts=[];let i=0,o=0,l=t.length-1,p=this.parts,[c,m]=mr(t,n);if(this.el=e.createElement(c,s),pe.currentNode=this.el.content,n===2||n===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(r=pe.nextNode())!==null&&p.length<l;){if(r.nodeType===1){if(r.hasAttributes())for(let d of r.getAttributeNames())if(d.endsWith(gn)){let h=m[o++],f=r.getAttribute(d).split(J),v=/([.?@])?(.*)/.exec(h);p.push({type:1,index:i,name:v[2],strings:f,ctor:v[1]==="."?Ht:v[1]==="?"?Tt:v[1]==="@"?Rt:ye}),r.removeAttribute(d)}else d.startsWith(J)&&(p.push({type:6,index:i}),r.removeAttribute(d));if(vn.test(r.tagName)){let d=r.textContent.split(J),h=d.length-1;if(h>0){r.textContent=Ze?Ze.emptyScript:"";for(let f=0;f<h;f++)r.append(d[f],Te()),pe.nextNode(),p.push({type:2,index:++i});r.append(d[h],Te())}}}else if(r.nodeType===8)if(r.data===bn)p.push({type:2,index:i});else{let d=-1;for(;(d=r.data.indexOf(J,d+1))!==-1;)p.push({type:7,index:i}),d+=J.length-1}i++}}static createElement(t,n){let s=ce.createElement("template");return s.innerHTML=t,s}};function xe(e,t,n=e,s){if(t===q)return t;let r=s!==void 0?n._$Co?.[s]:n._$Cl,i=Re(t)?void 0:t._$litDirective$;return r?.constructor!==i&&(r?._$AO?.(!1),i===void 0?r=void 0:(r=new i(e),r._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=r:n._$Cl=r),r!==void 0&&(t=xe(e,r._$AS(e,t.values),r,s)),t}var Et=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,r=(t?.creationScope??ce).importNode(n,!0);pe.currentNode=r;let i=pe.nextNode(),o=0,l=0,p=s[0];for(;p!==void 0;){if(o===p.index){let c;p.type===2?c=new Me(i,i.nextSibling,this,t):p.type===1?c=new p.ctor(i,p.name,p.strings,this,t):p.type===6&&(c=new Pt(i,this,t)),this._$AV.push(c),p=s[++l]}o!==p?.index&&(i=pe.nextNode(),o++)}return pe.currentNode=ce,r}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},Me=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=xe(this,t,n),Re(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==q&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ur(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&Re(this._$AH)?this._$AA.nextSibling.data=t:this.T(ce.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,r=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=Pe.createElement(xn(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(n);else{let i=new Et(r,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=fn.get(t.strings);return n===void 0&&fn.set(t.strings,n=new Pe(t)),n}k(t){Dt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,r=0;for(let i of t)r===n.length?n.push(s=new e(this.O(Te()),this.O(Te()),this,this.options)):s=n[r],s._$AI(i),r++;r<n.length&&(this._$AR(s&&s._$AB.nextSibling,r),n.length=r)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=pn(t).nextSibling;pn(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ye=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,r,i){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=n,this._$AM=r,this.options=i,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=u}_$AI(t,n=this,s,r){let i=this.strings,o=!1;if(i===void 0)t=xe(this,t,n,0),o=!Re(t)||t!==this._$AH&&t!==q,o&&(this._$AH=t);else{let l=t,p,c;for(t=i[0],p=0;p<i.length-1;p++)c=xe(this,l[s+p],n,p),c===q&&(c=this._$AH[p]),o||=!Re(c)||c!==this._$AH[p],c===u?t=u:t!==u&&(t+=(c??"")+i[p+1]),this._$AH[p]=c}o&&!r&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ht=class extends ye{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},Tt=class extends ye{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},Rt=class extends ye{constructor(t,n,s,r,i){super(t,n,s,r,i),this.type=5}_$AI(t,n=this){if((t=xe(this,t,n,0)??u)===q)return;let s=this._$AH,r=t===u&&s!==u||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,i=t!==u&&(s===u||r);r&&this.element.removeEventListener(this.name,this,s),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Pt=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){xe(this,t)}};var hr=Mt.litHtmlPolyfillSupport;hr?.(Pe,Me),(Mt.litHtmlVersions??=[]).push("3.3.3");var yn=(e,t,n)=>{let s=n?.renderBefore??t,r=s._$litPart$;if(r===void 0){let i=n?.renderBefore??null;s._$litPart$=r=new Me(t.insertBefore(Te(),i),i,void 0,n??{})}return r._$AI(e),r};var zt=globalThis,O=class extends Y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=yn(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}};O._$litElement$=!0,O.finalized=!0,zt.litElementHydrateSupport?.({LitElement:O});var fr=zt.litElementPolyfillSupport;fr?.({LitElement:O});(zt.litElementVersions??=[]).push("4.2.2");var Q=["unavailable","unknown"];var $n="heizplan",wn=2e3,gr=3e4;function G(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function _n(e){return e.api_version===1}function Sn(e,t){let n=!1,s=null,r,i=wn,o=()=>{n||(clearTimeout(r),r=setTimeout(()=>{p()},i),i=Math.min(i*2,gr))},l=c=>{if("stopped"in c){s=null,t.error("Heizplan wird neu geladen …"),o();return}i=wn,t.update(c)},p=async()=>{try{let c=await e.connection.subscribeMessage(l,{type:"heizplan/subscribe"});if(n){await c().catch(()=>{});return}s=c}catch(c){t.error(G(c)),o()}};return p(),()=>{n=!0,clearTimeout(r);let c=s;s=null,c&&c().catch(()=>{})}}var Ge=class{constructor(t){this.hass=t}action(t,n,s){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:s})}call(t,n={}){return this.action($n,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:$n,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var br={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},kn={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function A(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function Ot(e){return`${Number.isInteger(e)?String(e):A(e)}°`}function de(e){return e?br[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var T=e=>"preset"in e;function N(e,t={}){if(!e)return"–";if(!T(e))return`${A(e.temp)}°`;let n=t[e.preset];return n!==void 0?`${de(e.preset)} ${A(n)}°`:de(e.preset)}function An(e,t){if(!e)return[];if(!T(e))return[N(e),Ot(e.temp)];let n=t[e.preset],s=de(e.preset);return n!==void 0?[N(e,t),`${s} ${Ot(n)}`,Ot(n),s]:[s]}var Cn=(e,t,n=6.6)=>t>=e.length*n+8;var En={stops:[[16,"#5e81ac"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#bf616a"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#6d7fa3",activity:"#ebcb8b",baby:"#b48ead"}},Hn={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#c0434c"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Ie={nord:{name:"Nordisch",...En,active:Hn},nord_kraeftig:{name:"Nordisch (kräftig)",...Hn},nord_sanft:{name:"Nordisch (sanft)",...En},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#e53935",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#d1495b"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#d1495b",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},Tn="nord",Xe="var(--divider-color, #ccc)",vr="#8d6e63";function Qe(e){return Ie[e??Tn]??Ie[Tn]}var Je=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],Rn=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function xr(e,t){if(e==null)return Xe;let n=t.stops,s=n[0],r=n[n.length-1];if(!s||!r)return Xe;if(e<=s[0])return s[1];if(e>=r[0])return r[1];for(let i=1;i<n.length;i++){let[o,l]=n[i];if(e<=o){let[p,c]=n[i-1],m=(e-p)/(o-p),d=Je(c),h=Je(l);return Rn(d.map((f,v)=>f+((h[v]??f)-f)*m))}}return r[1]}function ue(e,t){return e?T(e)?t.presets[e.preset]??vr:xr(e.temp,t):Xe}function yr(e){if(!e.startsWith("#"))return e;let[t,n,s]=Je(e).map(v=>v/255),r=Math.max(t,n,s),i=Math.min(t,n,s),o=0,l=0,p=(r+i)/2;if(r!==i){let v=r-i;l=p>.5?v/(2-r-i):v/(r+i),o=r===t?(n-s)/v+(n<s?6:0):r===n?(s-t)/v+2:(t-n)/v+4,o/=6}let c=Math.min(1,l*1.45+.12),m=Math.max(.28,Math.min(.62,p*.94)),d=m<.5?m*(1+c):m+c-m*c,h=2*m-d,f=v=>{let x=(v+1)%1;return x<1/6?h+(d-h)*6*x:x<1/2?d:x<2/3?h+(d-h)*(2/3-x)*6:h};return Rn([f(o+1/3),f(o),f(o-1/3)].map(v=>v*255))}function ee(e,t){return e?t.active?ue(e,t.active):yr(ue(e,t)):Xe}function De(e){if(!e.startsWith("#"))return"#fff";let[t,n,s]=Je(e).map(r=>{let i=r/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*s>.42?"#2b2b2b":"#fff"}var $r="better_thermostat";function Pn(e,t){if(Array.isArray(t.entities))return t.entities.filter(s=>e.states[s]);let n=t.exclude??[];return Object.keys(e.states).filter(s=>{if(!s.startsWith("climate."))return!1;let r=e.entities[s];return!t.all_climate&&r?.platform!==$r?!1:!n.includes(s)&&!r?.hidden})}function Mn(e,t){let n=e.entities[t],s=n?.area_id;return!s&&n?.device_id&&(s=e.devices[n.device_id]?.area_id),(s?e.areas[s]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function et(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var wr={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]};function tt(e,t){let n={},s=e.states[t]?.attributes.bt_preset_temperatures;if(typeof s=="string")try{s=JSON.parse(s)}catch{s=null}if(typeof s=="object"&&s!==null)for(let[i,o]of Object.entries(s))Number.isNaN(Number(o))||(n[i.toLowerCase()]=Number(o));let r=e.entities[t]?.device_id;if(!r)return n;for(let[i,o]of Object.entries(e.states)){let l=e.entities[i];if(!o||!i.startsWith("number.")||l?.device_id!==r)continue;let p=`${i} ${l.translation_key??""} ${o.attributes.friendly_name??""}`.toLowerCase();if(!p.includes("preset")&&!p.includes("voreinstellung"))continue;let c=Number(o.state);if(!Number.isNaN(c))for(let[m,d]of Object.entries(wr))n[m]===void 0&&d.some(h=>p.includes(h))&&(n[m]=c)}return n}var nt=(e,t)=>e.states[t]?.attributes.friendly_name??t,_r=e=>e.includes("nearest")||e.includes("nachstgelegen");function Dn(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let l=e.states[i]?.attributes;return l?.device_class==="distance"||["km","m","mi","ft"].includes(l?.unit_of_measurement??"")},s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));s.length||(s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let r=i=>t[i]?.translation_key==="nearest_dist_to_zone"||_r(i)?0:1;return s.sort((i,o)=>r(i)-r(o)||i.localeCompare(o))}function st(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function Ln(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function zn(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:nt(e,t)}))}function Nn(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:nt(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function On(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:nt(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function Vn(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:nt(e,t)}))}var C=["Mo","Di","Mi","Do","Fr","Sa","So"],V=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],Bn=null,Vt=null,Un=null;function rt(e){Bn=e??null}function M(e,t=Bn){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(Un!==t||!Vt)&&(Vt=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),Un=t);let s={};for(let r of Vt.formatToParts(n))s[r.type]=Number(r.value);return new Date(s.year??1970,(s.month??1)-1,s.day??1,(s.hour??0)%24,s.minute??0,s.second??0)}catch{return new Date(n.getTime())}}var it=()=>M(new Date(Date.now())),E=e=>String(e).padStart(2,"0");function U(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function me(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${E(Math.floor(t/60))}:${E(t%60)}`}var jn=e=>e.getHours()*60+e.getMinutes(),y=e=>`${e.getFullYear()}-${E(e.getMonth()+1)}-${E(e.getDate())}`;function P(e){let[t,n,s]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,s??1)}var S=e=>(e.getDay()+6)%7;function z(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var B=(e,t)=>z(t,(e-S(t)+7)%7),D=e=>`${E(e.getDate())}.${E(e.getMonth()+1)}.`,Ut=(e,t)=>Math.round((P(y(e)).getTime()-P(y(t)).getTime())/864e5);function Le(e,t){let n=Ut(e,t);return`${n===0?"heute":n===1?"morgen":C[S(e)]}, ${D(e)}`}var te=e=>`${y(e)}T${E(e.getHours())}:${E(e.getMinutes())}`;function Sr(e){let[t="1970-01-01",n="00:00"]=e.split("T"),s=P(t),[r,i]=n.split(":").map(Number);return s.setHours(r??0,i??0,0,0),s}function ze(e){let t=Sr(e);return`${C[S(t)]} ${D(t)} ${e.slice(11,16)}`}function Fn(e){let t=M(new Date(e));return Number.isNaN(t.getTime())?"":`${C[S(t)]} ${D(t)} ${I(e)}`}function I(e){let t=M(new Date(e));return Number.isNaN(t.getTime())?"":`${E(t.getHours())}:${E(t.getMinutes())}`}function $e(e,t){let n=M(new Date(e));return Number.isNaN(n.getTime())?"":y(n)===y(t)?I(e):`${C[S(n)]} ${D(n)} ${I(e)}`}function Ne(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${E(t%60)} h`}var at={dates:new Map,weekday:null},Oe=e=>structuredClone(e);function ot(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var lt=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function Kn(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let s=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(s)&&(typeof n.preset=="string"&&n.preset?t.push({t:s,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:s,temp:Number(n.temp)}))}return lt(t)}function Ve(e,t){let n=e??ot(),s=Array.isArray(n.days)&&n.days.length===7?n.days:ot().days,r=y(t),i={};for(let[o,l]of Object.entries(n.exceptions))o>=r&&(i[o]=Kn(l));return{enabled:n.enabled,days:s.map(Kn),exceptions:i}}function pt(e,t){return t.weekday!==null&&t.dates.has(y(e))}function we(e,t){return pt(e,t)?t.dates.get(y(e))??null:null}function he(e,t,n){let s=pt(t,n)?n.weekday:S(t);return e.days[s]??[]}function Wn(e,t,n){return e.exceptions[y(t)]??he(e,t,n)}function kr(e,t,n){for(let s=1;s<=7;s++){let r=Wn(e,z(t,-s),n),i=r[r.length-1];if(i)return i}return null}function ct(e,t,n){let s=[],r=0,i=kr(e,t,n);for(let o of Wn(e,t,n)){let l=U(o.t);l>r&&s.push({from:r,to:l,slot:i}),r=Math.max(r,l),i=o}return s.push({from:r,to:1440,slot:i}),s.filter(o=>o.to>o.from)}function ne(e,t){let n=te(t);return e.filter(s=>s.end>n).sort((s,r)=>s.start.localeCompare(r.start))}function Bt(e,t){let n=te(t);return e.find(s=>s.start<=n&&n<s.end)??null}var Ue=(e,t)=>e.temps[t]??e.temp;function dt(e,t){let n=`${y(t)}T00:00`,s=`${y(z(t,1))}T00:00`;if(!(e.start<s&&e.end>n))return null;let r=e.start>n?U(e.start.slice(11)):0,i=e.end<s?U(e.end.slice(11)):1440;return i>r?{from:r,to:i}:null}function Yn(e,t,n){let s=r=>{let i=t.indexOf(r);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((r,i)=>s(r)-s(i)||n(r).localeCompare(n(i),"de"))}function qn(e,t,n){let s=[...e],r=s.indexOf(t),i=n==="top"?0:r+n;return r<0||i<0||i>=s.length||r===i||(s.splice(r,1),s.splice(i,0,t)),s}function Zn(e,t,n){let s=[...e],r=s.indexOf(t),i=Math.max(0,Math.min(s.length-1,n));return r<0||r===i||(s.splice(r,1),s.splice(i,0,t)),s}var Gn={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","home-export-outline":"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};var ut=e=>customElements.get(e)!==void 0;function g(e,t=""){if(ut("ha-icon"))return a`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=Gn[e];return n?a`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:a`<span class="ic ${t}"></span>`}function _e(e){return ut("ha-switch")?a`<span
      class="swwrap ${e.cls??""}"
      @click=${t=>{t.target===t.currentTarget&&!e.disabled&&e.onChange(!e.checked)}}
      ><ha-switch
        .checked=${e.checked}
        ?disabled=${e.disabled}
        aria-label=${e.label}
        title=${e.title??u}
        @change=${t=>{e.onChange(t.target.checked)}}
      ></ha-switch
    ></span>`:a`<span class="swwrap ${e.cls??""}"
    ><button
      class="switch ${e.checked?"on":""}"
      role="switch"
      aria-checked=${e.checked?"true":"false"}
      aria-label=${e.label}
      title=${e.title??u}
      ?disabled=${e.disabled}
      @click=${()=>{e.onChange(!e.checked)}}
    >
      <span></span></button
  ></span>`}function In(e,t,n){return ut("ha-dialog")?new Promise(s=>{let r=document.createElement("ha-dialog");r.heading="Bitte bestätigen",r.open=!0;let i=document.createElement("div");i.textContent=t;let o=(l,p,c,m=!1)=>{let d=document.createElement(ut("ha-button")?"ha-button":"button");return d.textContent=l,d.slot=p,m&&d.setAttribute("appearance","filled"),d.addEventListener("click",()=>{r.open=!1,s(c)}),d};r.append(i,o("Abbrechen","secondaryAction",!1),o(n,"primaryAction",!0,!0)),r.addEventListener("closed",()=>{r.remove(),s(!1)}),(e.shadowRoot??document.body).append(r)}):Promise.resolve(confirm(t))}function fe(e,t){e.run(()=>e.api.setSettings(t))}var Be=e=>!e.isAdmin;function W(e,t,n){let s=e.data?.settings[t]??!1;return _e({checked:s,label:n,disabled:Be(e),onChange:r=>{fe(e,{[t]:r})}})}function mt(e,t,n){let s=e.data?.settings[t];return a`<div class="seg-ctl wrap">
    ${n.map(([r,i])=>a`<button
          class=${r===s?"on":""}
          aria-pressed=${r===s?"true":"false"}
          ?disabled=${Be(e)}
          @click=${()=>{fe(e,{[t]:r})}}
        >
          ${i}
        </button>`)}
  </div>`}function F(e,t,n,s,r,i){let o=e.data?.settings[t]??0,l=p=>{let c=Math.round((o+p)*10)/10;fe(e,{[t]:Math.max(r,Math.min(i,c))})};return a`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Be(e)}
      @click=${()=>{l(-s)}}
    >
      ${g("minus")}
    </button>
    <span class="tnow">${Number.isInteger(s)?o.toFixed(0):A(o)} ${n}</span>
    <button
      aria-label="mehr"
      ?disabled=${Be(e)}
      @click=${()=>{l(s)}}
    >
      ${g("plus")}
    </button>
  </div>`}function ge(e,t,n,s){let r=e.data?.settings[t]??"",i=[...n];return r&&!i.some(o=>o.value===r)&&i.unshift({value:r,label:`${r} (nicht gefunden)`}),a`<select
    class="wide"
    ?disabled=${Be(e)}
    @change=${o=>{let l=o.target;l.blur(),fe(e,{[t]:l.value})}}
  >
    <option value="" ?selected=${!r}>${s}</option>
    ${i.map(o=>a`<option value=${o.value} ?selected=${o.value===r}>${o.label}</option>`)}
  </select>`}var Ar=5,Cr=25,Xn=.5,Er=400,Jn=e=>Math.max(Ar,Math.min(Cr,Math.round(e*10)/10));function Hr(e){let t=z(e.now,1);e.absenceDraft={id:"",name:"",start:`${y(t)}T08:00`,end:`${y(z(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Tr(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=te(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function Qn(e,t,n=!1){return a`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-Xn)}}
    >
      −
    </button>
    <span class="tnow">${A(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(Xn)}}
    >
      +
    </button>
  </span>`}function es(e,t,n){let[s="",r="00:00"]=t[n].split("T"),[i="00",o="00"]=r.split(":"),l=(m,d,h)=>{t[n]=`${m}T${d}:${h}`,e.absenceError=null,e.requestUpdate()},p=new Set(Array.from({length:Er},(m,d)=>y(z(e.now,d))));p.add(s);let c=new Set(Array.from({length:12},(m,d)=>E(d*5)));return c.add(o),a`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${m=>{l(m.target.value,i,o)}}
    >
      ${[...p].sort().map(m=>{let d=P(m);return a`<option value=${m} ?selected=${m===s}>
          ${C[S(d)]} ${D(d)}${d.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${m=>{l(s,m.target.value,o)}}
    >
      ${Array.from({length:24},(m,d)=>a`<option ?selected=${E(d)===i}>${E(d)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${m=>{l(s,i,m.target.value)}}
    >
      ${[...c].sort().map(m=>a`<option ?selected=${m===o}>${m}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Rr(e,t){let n=e.entities.map(s=>{let r=t.temps[s]!==void 0,i=!!e.data?.rooms[s];return a`<div class="srow uroom">
      <span
        >${e.name(s)}${i?u:a` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${r?a`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([o])=>o!==s)),e.requestUpdate()}}
              >
                ↺
              </button>`:u}
        ${Qn(Ue(t,s),o=>{t.temps={...t.temps,[s]:Jn(Ue(t,s)+o)},e.requestUpdate()},!r)}
      </span>
    </div>`});return a`<div class="ueditor">
    <div class="shead">${t.isNew?"Neue Abwesenheit":"Abwesenheit bearbeiten"}</div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        value=${t.name}
        @input=${s=>{t.name=s.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${es(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${es(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${Qn(t.temp,s=>{t.temp=Jn(t.temp+s),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${e.absenceError?a`<div class="alert">${e.absenceError}</div>`:u}
    <div class="chips">
      <button class="primary" @click=${()=>{Tr(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function ts(e,t){let n=te(e.now),s=ne(t.absences,e.now),r=e.absenceDraft,i=s.map(o=>{let l=o.start<=n,p=Object.keys(o.temps).length;return a`<div class="urow ${l?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${g("bag-suitcase")} ${o.name||"Abwesenheit"}</b>
          <span class="badge ${l?"away":"muted"}">${l?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${ze(o.start)} – ${ze(o.end)} · ${A(o.temp)}
          °C${p?` · ${p} Raum${p>1?"e":""} abweichend`:""}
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
          @click=${()=>{(l||confirm(`Abwesenheit ${o.name?`„${o.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===o.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(o.id)))}}
        >
          ${l?"Beenden":"Löschen"}
        </button>
      </div>
    </div>`});return a`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${r?u:a`<button
              class="primary small"
              @click=${()=>{Hr(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:r?u:a`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${r?Rr(e,r):u}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${W(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesenheit automatisch erkennen“.
    </div>
  </div>`}function ss(e){let t=e.data,n=e.now,s=t?ne(t.absences,n):[],r=t?Bt(t.absences,n):null,i=t?.entities.active,o=t?.entities.away;return a`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?a`<button
                class="icon gear suit ${e.showAbsences?"on":""} ${r?"active":""}"
                title="Abwesenheit planen"
                aria-label="Abwesenheit planen"
                @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
              >
                ${g("bag-suitcase")}${s.length?a`<span class="cnt">${s.length}</span>`:u}
              </button>
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${g("cog")}
              </button>`:u}
      ${t&&o?a`<button
              class="pill ${t.away?"on away":""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${g(t.away?"home-export-outline":"home")}${t.away?"Abwesend":"Zuhause"}
            </button>`:u}
      ${t&&i?_e({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(i))}}):u}
    </div>
  </div>`}function ns(e,t,n=""){return a`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${g("close")}</button>
  </div>`}var Pr={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function Mr(e,t){let n=[e.away_source?Pr[e.away_source]??e.away_source:"",e.away_since?`seit ${$e(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function rs(e,t){let n=e.now,s=Object.keys(t.thermostats_offline),r=Bt(t.absences,n);return a`
    ${e.connectionError?a`<div class="alert">${e.connectionError}</div>`:u}
    ${e.info?ns(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):u}
    ${e.error?ns(e.error,()=>{e.error=null,e.requestUpdate()}):u}
    ${s.length?a`<div class="alert">
            <span
              >${g("alert")} Nicht erreichbar:
              ${s.map((i,o)=>a`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${$e(t.thermostats_offline[i]??"",n)})`)}
              – Batterie/Funk prüfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da
              ist.</span
            >
          </div>`:u}
    ${t.orphaned.length?a`<div class="alert">
            ${g("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:u}
    ${t.active?u:a`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${r?a`<div class="alert info">
            <span
              >${g("bag-suitcase")} Geplante
              Abwesenheit${r.name?` „${r.name}“`:""} bis ${ze(r.end)}
              – Räume mit Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(r.id))}}
            >
              Jetzt beenden
            </button>
          </div>`:u}
    ${t.away&&!r?a`<div class="alert info">
            ${Mr(t,n)} – alle Räume mit Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:u}
    ${!t.away&&t.away_due?a`<div class="alert info">
            Niemand zu Hause – ab ${$e(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:u}
  `}var Dr=(e,t=15)=>Math.round(e/t)*t;function is(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function je(e,t,n=15){let s=e[t-1],r=e[t+1];return{min:s===void 0?n:s+n,max:r===void 0?1440-n:r-n}}function jt(e,t,n){let{min:s,max:r}=je(e,t);return Math.max(s,Math.min(r,Dr(n)))}var os=(e,t,n)=>jt(e,t,(e[t]??0)+n);function as(e,t){let n=0;for(let s of t)e>s&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var ls={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ps=e=>(...t)=>({_$litDirective$:e,values:t}),ht=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,s){this._$Ct=t,this._$AM=n,this._$Ci=s}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var cs="important",Lr=" !"+cs,Ft=ps(class extends ht{constructor(e){if(super(e),e.type!==ls.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let s=e[n];return s==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let s of this.ft)t[s]==null&&(this.ft.delete(s),s.includes("-")?n.removeProperty(s):n[s]=null);for(let s in t){let r=t[s];if(r!=null){this.ft.add(s);let i=typeof r=="string"&&r.endsWith(Lr);s.includes("-")||i?n.setProperty(s,i?r.slice(0,-11):r,i?cs:""):n[s]=r}}return q}});var Kt=e=>`${e/1440*100}%`,zr=e=>Math.max(200,e-(e<560?76:110));function se(e,t,n,s,{live:r,big:i}){let o=e.now,l=jn(o),p=e.scheme,c=e.presetTemps(t),m=zr(e.width),d=ne(e.absences(t)??[],o),h=te(o),f=r&&d.some(b=>b.start<=h&&h<b.end),v=ct(n,s,e.holidays).map(b=>{let $=(b.to-b.from)/1440*100,w=$/100*m,_=N(b.slot,c),H=r&&!f&&l>=b.from&&l<b.to,K=An(b.slot,c).find(wt=>Cn(wt,w))??"",j=H&&b.slot?ee(b.slot,p):ue(b.slot,p),ae=De(j),ve=["seg",b.slot?"":"none",b.slot&&T(b.slot)?"pre":"",ae==="#fff"?"":"dark",r?H?"cur":"rest":""].join(" "),X=b.to===1440?"24:00":me(b.to);return a`<div
      class=${ve}
      style=${Ft({left:Kt(b.from),width:`${$}%`,background:j,color:ae})}
      title="${me(b.from)}–${X} · ${_}${H?" (jetzt)":""}"
    >
      ${K?a`<span class="sl"><b>${K}</b></span>`:u}
    </div>`}),x=d.map(b=>{let $=dt(b,s);if(!$)return u;let w=($.to-$.from)/1440*100,_=Ue(b,t),H=r&&b.start<=h&&h<b.end,K=H?ee({t:"00:00",temp:_},p):ue({t:"00:00",temp:_},p),j=De(K);return a`<div
      class="seg uov ${j==="#fff"?"":"dark"} ${H?"cur":""}"
      style=${Ft({left:Kt($.from),width:`${w}%`,backgroundColor:K,color:j})}
      title="${b.name||"Abwesenheit"} · ${A(_)} °C"
    >
      ${w>9?a`<span>${g("bag-suitcase")} ${A(_)}°</span>`:u}
    </div>`});return a`<div class="bar ${r?"live":""} ${i?"big":""}">
    <div class="segs">${v}${x}</div>
    ${r?a`<div class="now" style="left:${Kt(l)}"></div>`:u}
  </div>`}function re(){return a`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>a`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var Nr={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},ds=e=>`${e/1440*100}%`;function Or(e,t){return`${e.t} · ${T(e)?N(e,t):`${A(e.temp)}°`}`}function us(e,t,n,s){let i=e.editSlots(t)[n];if(!i||U(i.t)===s)return;let o=e.dragHint[t]?.before??i.t;i.t=me(s),e.dragHint[t]={t:i.t,before:o},e.requestUpdate()}function ms(e,t){return e.editSlots(t).map(n=>U(n.t))}function hs(e,t,n,s,r,i){let o=e.presetTemps(t),l=e.dragging?.entityId===t?e.dragging.index:-1,p=(h,f)=>{let v=h.currentTarget,x=v.parentElement?.getBoundingClientRect();if(!x||h.pointerType==="mouse"&&h.button!==0)return;h.preventDefault(),v.setPointerCapture(h.pointerId),v.focus(),e.dragging={entityId:t,index:f},e.requestUpdate();let b=w=>{let _=ms(e,t);us(e,t,f,jt(_,f,is(w.clientX,x.left,x.width)))},$=()=>{v.removeEventListener("pointermove",b),v.removeEventListener("pointerup",$),v.removeEventListener("pointercancel",$),e.dragging=null,e.requestUpdate()};v.addEventListener("pointermove",b),v.addEventListener("pointerup",$),v.addEventListener("pointercancel",$)},c=(h,f)=>{let v=ms(e,t),x,b=Nr[h.key];b!==void 0?x=os(v,f,b):h.key==="Home"?x=je(v,f).min:h.key==="End"&&(x=je(v,f).max),x!==void 0&&(h.preventDefault(),us(e,t,f,x))},m=i[l],d=m?U(m.t):null;return a`<div class="daybar">
    <div class="track">
      ${se(s,t,n,r,{live:!1,big:!0})}
      ${d!==null?Array.from({length:9},(h,f)=>d-60+f*15).filter(h=>h>0&&h<1440).map(h=>a`<i class="snap" style="left:${ds(h)}"></i>`):u}
      ${i.map((h,f)=>{let v=U(h.t);if(v<=0)return u;let{min:x,max:b}=je(i.map(w=>U(w.t)),f),$=Or(h,o);return a`<div
          class="knob ${l===f?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${f+1}"
          aria-orientation="horizontal"
          aria-valuemin=${x}
          aria-valuemax=${b}
          aria-valuenow=${v}
          aria-valuetext="${h.t} Uhr"
          style="left:${ds(v)}"
          @pointerdown=${w=>{p(w,f)}}
          @keydown=${w=>{c(w,f)}}
        >
          <span class="tip live" role="tooltip">${$}</span>
        </div>`})}
    </div>
    ${re()}
  </div>`}var Vr={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},gs=20,fs=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Ur(e){let t=new Set(Array.from({length:12},(n,s)=>E(s*5)));return t.add(e),[...t].sort()}function Ke(e,t,n,s){let r=e.editSlots(t);s?r[n]=s:r.splice(n,1),lt(r),e.requestUpdate()}function Br(e,t,n,s){let r=et(e.hass,t),i=e.presetTemps(t),[o="00",l="00"]=n.t.split(":"),p=(d,h)=>{Ke(e,t,s,{...n,t:`${d}:${h}`})},c=d=>{T(n)||Ke(e,t,s,{t:n.t,temp:fs(e,n.temp+d)})},m=e.dragHint[t];return a`<div class="slot">
    <span class="dot" style="background:${ue(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${d=>{p(d.target.value,l)}}
      >
        ${Array.from({length:24},(d,h)=>a`<option ?selected=${E(h)===o}>${E(h)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${d=>{p(o,d.target.value)}}
      >
        ${Ur(l).map(d=>a`<option ?selected=${d===l}>${d}</option>`)}
      </select>
      <span class="uhr">Uhr</span>
    </span>
    ${m?.t===n.t?a`<span class="dhint"
            >${g("arrow-left")}per Ziehen geändert (vorher ${m.before})</span
          >`:u}
    ${r.length?a`<select
            class="kind"
            aria-label="Art"
            @change=${d=>{let h=d.target.value;Ke(e,t,s,h==="__temp"?{t:n.t,temp:T(n)?gs:n.temp}:{t:n.t,preset:h})}}
          >
            <option value="__temp" ?selected=${!T(n)}>Temperatur</option>
            ${r.map(d=>a`<option value=${d} ?selected=${T(n)&&n.preset===d}>
                  ${N({t:"",preset:d},i)}
                </option>`)}
          </select>`:u}
    ${T(n)?u:a`<div class="stepper">
            <button
              aria-label="kälter"
              @click=${()=>{c(-e.config.step)}}
            >
              ${g("minus")}
            </button>
            <input
              class="tval"
              inputmode="decimal"
              aria-label="Temperatur"
              value=${A(n.temp)}
              @change=${d=>{let h=parseFloat(d.target.value.replace(",","."));Number.isNaN(h)?e.requestUpdate():Ke(e,t,s,{t:n.t,temp:fs(e,h)})}}
            /><span class="unit">°C</span>
            <button
              aria-label="wärmer"
              @click=${()=>{c(e.config.step)}}
            >
              ${g("plus")}
            </button>
          </div>`}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster löschen"
      @click=${()=>{Ke(e,t,s,null)}}
    >
      ${g("close")}
    </button>
  </div>`}function jr(e,t){let n=e.editSlots(t),s=n[n.length-1],r=s?me(Math.min(U(s.t)+60,1439)):"12:00";n.push(s&&T(s)?{t:r,preset:s.preset}:{t:r,temp:s&&!T(s)?s.temp:gs}),lt(n),e.requestUpdate()}function Fr(e,t,n){let s=e.copyTargets[t]??=new Set;return a`<div class="copy">
    <span class="lbl">${C[n]} kopieren nach</span>
    <div class="chips">
      ${C.map((r,i)=>a`<button
            class="chip ${s.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{s.has(i)?s.delete(i):s.add(i),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Vr).map(([r,i])=>a`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!s.size}
        @click=${()=>{let r=e.draft(t),i=r.days[n]??[];for(let o of s)r.days[o]=Oe(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function Wt(e,t,n){let s=e.edit[t];if(!s)return a``;let r=e.now,{day:i}=s,o=s.date!==null,l=s.date?P(s.date):B(i,r),p=y(B(i,r))===y(l),c=we(l,e.holidays),m=o?n.exceptions[s.date??""]??he(n,l,e.holidays):n.days[i]??[],d=p?a`<div class="seg-ctl">
        <button
          class=${o?"":"on"}
          aria-pressed=${o?"false":"true"}
          @click=${()=>{e.edit[t]={day:i,date:null},e.requestUpdate()}}
        >
          Jeden ${V[i]}
        </button>
        <button
          class=${o?"on":""}
          aria-pressed=${o?"true":"false"}
          @click=${()=>{e.openEdit(t,i,y(B(i,r)))}}
        >
          Nur ${Le(l,r)}
        </button>
      </div>`:a`<div class="ed-title">
        Ausnahme ${V[S(l)]}, ${D(l)}${l.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${g("close")}
        </button>
      </div>`,h=o?a`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${V[S(l)]},
          ${D(l)}${c?` (Feiertag: ${c})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let f=s.date??"",v=e.draft(t).exceptions;delete v[f],e.edit[t]=y(B(i,r))===f?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Fr(e,t,i);return a`<div class="editor ${o?"ex":""}">
    ${d}
    ${!o&&e.holidays.weekday===i?a`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:u}
    ${m.length?m.map((f,v)=>Br(e,t,f,v)):a`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{jr(e,t)}}
    >
      ${g("plus")}Zeitfenster
    </button>
    ${h}
  </div>`}function bs(e,t,n){let s=e.edit[t],r=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(p,c)=>z(i,c)).filter(p=>!r.includes(y(p))),l=s?.date&&y(B(s.day,i))!==s.date;return a`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${r.length?r.map(p=>a`<button
                  class="chip exchip ${s?.date===p?"on":""}"
                  @click=${()=>{e.openEdit(t,S(P(p)),p)}}
                >
                  ${g("pencil")}${Le(P(p),i)}
                </button>`):a`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${p=>{let c=p.target,m=c.value;c.value="",m&&e.openEdit(t,S(P(m)),m)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(p=>a`<option value=${y(p)}>
              ${C[S(p)]}, ${D(p)}${pt(p,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${l?Wt(e,t,n):u}`}function vs(e,t,n,s){let r=e.edit[t];if(!r)return a``;let i=e.now,o=e.data?.rooms[t],l=!!e.drafts[t],p=e.busy[t]??!1,c=r.date?P(r.date):B(r.day,i),m=r.date?n.exceptions[r.date]??he(n,c,e.holidays):n.days[r.day]??[],d=r.date?S(c):r.day,h=r.date?n:{...n,exceptions:{}},f=r.date?e.timeline:{...e.timeline,holidays:at},v=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()};return a`<div class="week editing">
    <div class="tabs" role="tablist" aria-label="Wochentag">
      ${C.map((x,b)=>a`<button
            role="tab"
            class="tab ${b===d?"on":""}"
            aria-selected=${b===d?"true":"false"}
            aria-label=${V[b]??x}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:b,date:null},e.requestUpdate()}}
          >
            ${x}
          </button>`)}
    </div>
    ${hs(e,t,h,f,c,m)}
    ${Wt(e,t,n)} ${bs(e,t,n)}
    <div class="actions">
      <select
        aria-label="Wochenplan übernehmen"
        @change=${x=>{let b=x.target;b.value&&(e.draft(t).days=structuredClone(e.plan(b.value).days)),b.value="",e.requestUpdate()}}
      >
        <option value="">Wochenplan übernehmen von …</option>
        ${s.filter(x=>x!==t).map(x=>a`<option value=${x}>${e.name(x)}</option>`)}
      </select>
      <span class="spacer"></span>
      ${o&&e.isAdmin?a`<button
              class="btn danger"
              @click=${()=>{In(e,`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,"Plan löschen").then(x=>{x&&(delete e.drafts[t],e.save(t,null))})}}
            >
              ${g("delete-outline")}Plan löschen
            </button>`:u}
      <button class="btn" @click=${v}>${l?"Verwerfen":"Abbrechen"}</button>
      <button
        class="btn primary savebtn"
        ?disabled=${!(l||!o)||p}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${p?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}var ft=(e,t)=>e.data?.decisions[t]?.can_boost??!1;function xs(e,t){let n=e.hass?.states[t],s=et(e.hass,t),r=e.presetTemps(t),i=n?.attributes.preset_mode??"none",o=l=>{let p=Number(n?.attributes.temperature);if(Number.isNaN(p))return;let c=Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round((p+l)*10)/10));e.run(()=>e.api.setTemperature(t,c))};return a`<div class="nowctl">
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${()=>{o(-e.config.step)}}
      >
        ${g("minus")}
      </button>
      <span class="tnow"
        ><span class="live-tgt">${A(n?.attributes.temperature)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${()=>{o(e.config.step)}}
      >
        ${g("plus")}
      </button>
    </div>
    ${s.length?a`<select
            aria-label="Preset"
            @change=${l=>{let p=l.target;p.blur(),e.run(()=>e.api.setPreset(t,p.value))}}
          >
            ${["none",...s].map(l=>a`<option value=${l} ?selected=${i===l}>
                  ${l==="none"?de(l):N({t:"",preset:l},r)}
                </option>`)}
          </select>`:u}
  </div>`}function Yt(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function Kr(e,t){if(e===null)return"bis Zurücksetzen";let n=M(e);return`bis ${y(n)===y(t)?"":`${C[S(n)]} `}${I(e)}`}function ys(e,t){return{badge:{kind:"offline",icon:"alert",text:`nicht erreichbar seit ${$e(e,t)}`}}}function gt(e,t){let{now:n,presetTemps:s}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return ys(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:"kein Plan"}};switch(e.status){case"offline":return ys(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:"kein Plan"}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${I(e.until??"")}`},reset:"Beenden"};case"manual":return{badge:{kind:"hand",icon:"hand-back-right",text:`Manuell ${Kr(e.until,n)}`},reset:"Zurück zum Plan"};case"absence":{let r=Yt(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:`bis ${Fn(e.until??"")}`},current:{slot:r,label:`${A(e.target)}°`}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let r=Yt(e.target),i={current:{slot:r,label:N(r,s)}};if(e.next_at){let o=M(e.next_at),l=Ut(o,n)>0?`${C[S(o)]} `:"ab ";i.next=`→ ${l}${I(e.next_at)} ${N(Yt(e.next_target),s)}`}return i}}}var Wr={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Abwesenheit (geplant)",away:"Abwesend",offline:"Nicht erreichbar",paused:"Pausiert",no_plan:"Kein Plan"},$s=e=>Wr[e]??e;var Yr=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),ws=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function qt(e,t,n,s){let r=Math.max(e,n),i=Math.min(t,s);return i>r?[r,i]:null}function qr(e,t,n,s){let r=Math.min(n,s),i=[],o=[],l=[],p=null,c=0,m=null,d=[],h=null,f=null,v=null,x=w=>{if(p===null)return;let _=qt(c,w,t,r);_&&i.push({from:_[0],to:_[1],v:p})},b=w=>{if(m===null)return;let _=qt(m,w,t,r);_&&l.push(_),m=null},$=w=>{let _=d[d.length-1];_&&(_.t<w&&d.push({t:w,v:_.v}),o.push(d)),d=[]};for(let w of e){let _=Yr(w);if(Number.isNaN(_)||_>r)continue;let H=w.a??w.attributes??{};"temperature"in H&&(h=H.temperature),"current_temperature"in H&&(f=H.current_temperature),"hvac_action"in H&&(v=H.hvac_action);let K=w.s??w.state??"",j=Q.includes(K),ae=j?null:ws(h);ae!==p&&(x(_),p=ae,c=_);let ve=!j&&K!=="off"&&v==="heating";ve&&m===null?m=_:ve||b(_);let X=j?null:ws(f);X===null?$(_):_>=t?d[d.length-1]?.v!==X&&d.push({t:_,v:X}):d=[{t,v:X}]}return x(r),b(r),$(r),{from:t,to:n,now:s,soll:i,ist:o,heating:l}}function _s(e,t,n,s,r,i,o){if(!e)return[];let l=[];for(let p of ct(e,t,s)){let c=p.slot;if(!c)continue;let m=T(c)?r[c.preset]:c.temp;if(m===void 0)continue;let d=qt(n+p.from*6e4,n+p.to*6e4,i,o);d&&l.push({from:d[0],to:d[1],v:m})}return l}function Ss(e,t,n,s,r=[]){let i=qr(e,t,n,s),o=[...i.soll.map(l=>l.v),...r.map(l=>l.v),...i.ist.flatMap(l=>l.map(p=>p.v))];return{...i,planned:r,min:o.length?Math.min(...o):18,max:o.length?Math.max(...o):22}}function ks(e,t){let n=Math.floor(e-.5),s=Math.ceil(t+.5);if(s-n<4){let o=4-(s-n);n-=Math.floor(o/2),s+=Math.ceil(o/2)}let r=s-n>8?2:1;n=Math.floor(n/r)*r,s=Math.ceil(s/r)*r;let i=[];for(let o=n;o<=s;o+=r)i.push(o);return{lo:n,hi:s,ticks:i}}function As(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function Cs(e,t){for(let n of e){let s=n[0],r=n[n.length-1];if(!s||!r||t<s.t||t>r.t)continue;let i=s.v;for(let o of n){if(o.t>t)break;i=o.v}return i}return null}var Se=864e5,Es=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3,bt=e=>e-Es(M(e));function Zt(e){return bt(e)-6*Se}function Zr(e,t,n){let s={},r=(p,c)=>{let m=Math.max(p,t);for(;m<c;){let d=M(m),h=Se-Es(d),f=Math.min(c,m+Math.max(h,1e3)),v=y(d);s[v]=(s[v]??0)+(f-m),m=f}},i=null,o=!1,l=null;for(let p of e){let c=p.lu!==void 0?p.lu*1e3:Date.parse(p.last_updated??p.last_changed??""),m=p.a??p.attributes;m&&"hvac_action"in m&&(l=m.hvac_action);let d=p.s??p.state??"",h=l==="heating"&&!Q.includes(d)&&d!=="off";i!==null&&o&&r(i,c),i=c,o=h}return i!==null&&o&&r(i,n),{days:s,rows:e.length,history:[...e]}}function Hs(e,t){return Array.from({length:7},(n,s)=>{let r=z(t,s-6);return{date:r,ms:e.days[y(r)]??0}})}async function Ts(e,t,n){let s=Zt(n),r=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return Zr(r[t]??[],s,n)}var Rs=36e5,L={left:34,right:12,top:12,bottom:46},Gr=[{id:"24h",label:"24 h"},{id:"7d",label:"7 Tage"}];function Ir(e,t){let n=bt(t);return{from:e==="24h"?n:Zt(t),to:n+Se}}var Xr=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function Ps(e,t,n){let s="",r=null;for(let i of e){let o=r!==null&&Math.abs(r-i.from)<1e3;s+=`${o?"L":s?" M":"M"}${t(i.from).toFixed(1)},${n(i.v).toFixed(1)} L${t(i.to).toFixed(1)},${n(i.v).toFixed(1)}`,r=i.to}return s}function Jr(e){let t=M(e);return`${C[S(t)]} ${E(t.getHours())}:${E(t.getMinutes())}`}function Ms(e,t,n,s){let r=e.chartRange[t]??"24h",i=Date.now(),{from:o,to:l}=Ir(r,i),p=e.stored(t),c=e.now,m=_s(p,c,bt(i),e.holidays,e.presetTemps(t),i,l),d=Ss(n,o,l,i,m),h=Math.max(260,s),f=s<420?190:210,v=h-L.left-L.right,x=f-L.top-L.bottom,b=ks(d.min,d.max),$=k=>L.left+(k-o)/(l-o)*v,w=k=>L.top+(1-(k-b.lo)/(b.hi-b.lo))*x,_=e.chartHover[t]??null,H=[];if(r==="24h")for(let k=0;k<=8;k++){let R=o+k*3*Rs,ke=k===8?24:M(R).getHours();H.push(Z`<line class="cg" x1=${$(R)} x2=${$(R)} y1=${L.top} y2=${L.top+x} />
        <text class="cx" x=${$(R)} y=${f-26} text-anchor="middle">${ke}</text>`)}else for(let k=0;k<=7;k++){let R=o+k*Se;if(H.push(Z`<line class="cg" x1=${$(R)} x2=${$(R)} y1=${L.top} y2=${L.top+x} />`),k<7){let ke=C[S(M(R+12*Rs))];H.push(Z`<text class="cx" x=${$(R+Se/2)} y=${f-26} text-anchor="middle">${ke}</text>`)}}let K=b.ticks.map(k=>Z`<text class="cy" x=${L.left-6} y=${w(k)+3.5} text-anchor="end">${k}°</text>`),j=d.ist.map(k=>Z`<path class="ist" d=${Xr(k.map(R=>({x:$(R.t),y:w(R.v)})))} />`),ae=f-20,ve=d.heating.map(([k,R])=>Z`<rect class="heat" x=${$(k)} y=${ae} width=${Math.max(2,$(R)-$(k))} height="6" rx="3"><title>Thermostat heizt</title></rect>`),X=i>=o&&i<=l,wt=_!==null?Qr(d,_,$,h,L.top):u,nr=`Soll und Ist der letzten ${r==="24h"?"24 Stunden":"7 Tage"}`;return a`<div class="chart">
    <div class="chead">
      <div class="seg-ctl" role="group" aria-label="Zeitraum">
        ${Gr.map(k=>a`<button
              class=${r===k.id?"on":""}
              aria-pressed=${r===k.id?"true":"false"}
              @click=${()=>{e.chartRange[t]=k.id,e.requestUpdate()}}
            >
              ${k.label}
            </button>`)}
      </div>
    </div>
    <svg
      class="csvg"
      viewBox="0 0 ${h} ${f}"
      width=${h}
      height=${f}
      role="img"
      aria-label=${nr}
      @pointermove=${k=>{let R=k.currentTarget.getBoundingClientRect(),ke=(k.clientX-R.left)/R.width*h,_t=o+(ke-L.left)/v*(l-o);e.chartHover[t]=_t>=o&&_t<=Math.min(l,i)?_t:null,e.requestUpdate()}}
      @pointerleave=${()=>{e.chartHover[t]=null,e.requestUpdate()}}
    >
      ${H}${K}
      <path class="soll plan" d=${Ps(d.planned,$,w)} />
      <path class="soll" d=${Ps(d.soll,$,w)} />
      ${j}${ve}
      ${X?Z`<line class="cnow" x1=${$(i)} x2=${$(i)} y1=${L.top} y2=${L.top+x} />`:u}
      ${wt}
    </svg>
    <div class="legend">
      <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
      ><span><i class="lheat"></i>Thermostat heizt</span>
      ${d.planned.length?a`<span><i class="lplan"></i>Plan (noch kommend)</span>`:u}
    </div>
    ${n.length?u:a`<div class="sub">
            Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
          </div>`}
  </div>`}function Qr(e,t,n,s,r){let i=As(e.soll,t),o=Cs(e.ist,t),l=`${Jr(t)} · Soll ${A(i)}° · Ist ${A(o)}°`,p=l.length*6.4+14,c=Math.max(2,Math.min(s-p-2,n(t)-p/2));return Z`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${r} y2=${r+150} />
    <g class="ctip"><rect x=${c} y="0" width=${p} height="20" rx="6" />
    <text x=${c+7} y="14">${l}</text></g>`}var ei=600*1e3,ti=3600*1e3;function Ds(e,t){let n=e.stats[t];!e.hass||n&&(n.loading||Date.now()-n.at<ei)||(e.stats[t]={...n,loading:!0,at:n?.at??0},Ts(e.hass,t,Date.now()).then(s=>{e.stats[t]={loading:!1,at:Date.now(),stats:s},e.requestUpdate()},s=>{e.stats[t]={loading:!1,at:Date.now(),error:G(s)},e.requestUpdate()}))}function Ls(e,t){let n=e.stats[t];if(n?.error)return a`<div class="stats sub">
      ${g("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let s=n?.stats;if(!s)return a`<div class="stats sub">${g("fire")} Heizdauer wird geladen …</div>`;if(!s.rows)return a`<div class="stats sub">
      ${g("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let r=Hs(s,e.now),i=Math.max(...r.map(c=>c.ms),ti),o=r.reduce((c,m)=>c+m.ms,0),l=ee({t:"00:00",temp:22},e.scheme),p=r[r.length-1]?.ms??0;return a`<div class="stats">
    <div class="stxt">
      ${g("fire")} Heizdauer heute <b>${Ne(p)}</b> · 7 Tage <b>${Ne(o)}</b>
      <span class="sub">(Ø ${Ne(o/7)}/Tag)</span>
    </div>
    <div class="sbars">
      ${r.map((c,m)=>{let d=Math.round(c.ms/i*100);return a`<div
          class="sbar"
          title="${V[S(c.date)]}, ${D(c.date)}: ${Ne(c.ms)}"
        >
          <div
            class="sfill ${m===6?"today":""}"
            style="height:${Math.max(d,c.ms?4:0)}%;background:${l}"
          ></div>
          <span>${C[S(c.date)]}</span>
        </div>`})}
    </div>
  </div>`}function zs(e,t){let n=e.stats[t],s=n?.stats?Ms(e,t,n.stats.history,e.width-52):n?.error?u:a`<div class="stats sub">Verlauf wird geladen …</div>`;return a`${s}${Ls(e,t)}`}function Ns(e,t,n){let s=S(e);return C.map((r,i)=>{let o=B(i,e),l=y(o);return{day:i,date:o,key:l,isToday:i===s,holiday:we(o,n),exception:t.exceptions[l]!==void 0}})}function Os(e,t){let n=[`${C[e.day]} ${D(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${V[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}var ni=[3,6,9,12,15,18,21];function Vs(e,t,n,s){let r=e.folds[t]??!1;return a`<details
    class="fold"
    ?open=${r}
    @toggle=${i=>{let o=i.currentTarget.open;o!==(e.folds[t]??!1)&&(e.folds[t]=o,e.requestUpdate())}}
  >
    <summary>${n}${g("chevron-down","fchev")}</summary>
    ${r?s():u}
  </details>`}function Us(e,t,n){let s=e.now,r=e.data?.rooms[t],i=Ns(s,n,e.holidays),o=r?ne(e.data?.absences??[],s):[],l=z(s,1),p=e.data?.settings.boost_minutes??30;return a`<div class="week">
    <div class="wk">
      ${i.map((c,m)=>{let d=Os(c,e.holidays),h=o.some(f=>dt(f,c.date));return a`<span
            class="d ${c.isToday?"today":""}"
            style="grid-row:${m+1}"
            tabindex="0"
            role="group"
            aria-label="${V[c.day]}, ${d}"
            >${C[c.day]}${c.holiday?a`<span class="mk hol">${g("calendar-star")}</span>`:u}${c.exception?a`<span class="mk exc">${g("pencil")}</span>`:u}${h?a`<span class="mk away">${g("bag-suitcase")}</span>`:u}<span
              class="tip"
              role="tooltip"
              >${d}</span
            ></span
          >
          <div class="b ${c.isToday?"today":""}" style="grid-row:${m+1}">
            ${se(e.timeline,t,n,c.date,{live:c.isToday,big:!0})}
          </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${ni.map(c=>a`<i class="gl" style="left:${c/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${re()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,S(s),null)}}
      >
        ${g("pencil")}${r?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,S(s),y(s))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,S(l),y(l))}}
      >
        Morgen ändern
      </button>
      ${ft(e,t)?a`<button
              class="btn"
              title="Boost für ${p.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${g("rocket-launch")}Boost
            </button>`:u}
    </div>
    ${Vs(e,`${t}|history`,a`${g("chart-line")}Verlauf Soll/Ist`,()=>zs(e,t))}
    ${Vs(e,`${t}|manual`,a`${g("thermometer")}Jetzt manuell steuern`,()=>xs(e,t))}
  </div>`}var Gt=17,Bs=2*Math.PI*Gt,js=3,si=.2;function Fs(e,t){let n=Number(e),s=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(s)?0:Math.max(0,Math.min(1,(s-n)/js))}function Ks(e,t,n){let s=n||e*js>si;return a`<span class="ring ${n?"heating":""}" aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${Gt} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${Gt}
        stroke=${t}
        opacity=${e>0?1:0}
        stroke-dasharray="${Bs*e} ${Bs}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${s?`color:${t}`:""}>${g("fire")}</span>
  </span>`}function ri(e,t){return a`<span class="curpill" style="background:${t};color:${De(t)}">${e}</span>`}function ii(e,t){let n=e.data,s=e.hass?.states[t];if(!n||!s)return a``;let r=gt(n.decisions[t],{hasPlan:!!n.rooms[t],offlineSince:n.thermostats_offline[t],unavailableSince:Q.includes(s.state)?s.last_changed:void 0,now:e.now,presetTemps:e.presetTemps(t)}),i=r.reset?a`<button
        class="link"
        @click=${()=>{e.run(()=>e.api.resetOverride(t),t)}}
      >
        ${r.reset}
      </button>`:u;return a`${r.badge?a`<span class="badge ${r.badge.kind}"
          >${r.badge.icon?g(r.badge.icon):u}${r.badge.text}</span
        >`:u}${i}${r.current?ri(r.current.label,ee(r.current.slot,e.scheme)):u}${r.next?a`<span class="sub">${r.next}</span>`:u}`}function Ws(e,t,n){let s=e.hass?.states[t];if(!s||!e.data)return a``;let r=e.data.rooms[t],i=e.plan(t),o=!!e.drafts[t],l=!!e.expanded[t],p=e.now,c=r?.enabled??!1,m=s.attributes.hvac_action==="heating",d=s.attributes.preset_mode??"none",h=i.exceptions[y(p)]!==void 0,f=we(p,e.holidays),v=e.data.settings.boost_minutes,x=()=>{e.expanded[t]=!l,e.requestUpdate()};return a`<div
    class="room ${l?"open":""} ${r&&!c?"paused":""}"
    data-room=${t}
  >
    <div class="head">
      <div class="title" @click=${x}>
        ${Ks(Fs(s.attributes.current_temperature,s.attributes.temperature),ee({t:"00:00",temp:s.attributes.temperature??20},e.scheme),m)}
        <div class="tt">
          <div class="name">
            ${e.name(t)}${o?a` <span class="badge warn">ungespeichert</span>`:u}${h?a` <span class="badge ex">${g("pencil")}heute geändert</span>`:f&&r?a` <span class="badge ex">${g("calendar-star")}${f}</span>`:u}${s.attributes.window_open?a` <span class="badge win">${g("window-open-variant")}Fenster offen</span>`:u}
          </div>
          <div class="status">${ii(e,t)}</div>
        </div>
      </div>
      <div class="temps" @click=${x}>
        <span class="big">${A(s.attributes.current_temperature)}°</span>
        <span class="sub"
          >Soll
          ${A(s.attributes.temperature)}°${d!=="none"?` · ${de(d)}`:""}</span
        >
      </div>
      ${ft(e,t)?a`<button
              class="icon boostbtn head-only"
              title="Boost für ${v.toFixed(0)} min"
              aria-label="Boost"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${g("rocket-launch")}
            </button>`:u}
      ${_e({checked:c,label:"Plan aktiv",title:r?c?"Plan pausieren":"Plan aktivieren":"Erst Plan anlegen",disabled:!r,onChange:()=>{let b=e.stored(t);if(!b)return;b.enabled=!b.enabled;let $=e.drafts[t];$&&($.enabled=b.enabled),e.save(t,b,!1)}})}
      <button
        class="icon chev"
        aria-label=${l?"zuklappen":"aufklappen"}
        aria-expanded=${l?"true":"false"}
        @click=${x}
      >
        ${g(l?"chevron-up":"chevron-down")}
      </button>
    </div>
    ${l?e.edit[t]?vs(e,t,i,n):Us(e,t,i):a`<div class="mini" @click=${x}>
            ${se(e.timeline,t,i,p,{live:!0,big:!1})}
            ${re()}
          </div>`}
  </div>`}function It(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:at}function vt(e,t,n,s){return{now:it(),scheme:n,width:s,holidays:It(t),presetTemps:r=>e?tt(e,r):{},absences:r=>t?.rooms[r]?t.absences:null}}var Xt=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function oi(e){let t="version"in e&&Xt(e.data)?e.data:e;return Xt(t.rooms)?Object.keys(t.rooms):null}function Ys(e){try{let t=JSON.parse(e);return Xt(t)?t:null}catch{return null}}function qs(e){let t=e?oi(e):null;return e&&t?{rooms:t,data:e}:null}function ai(e){let t=qs(Ys(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let s=n.indexOf("{");if(s<0)continue;let r=qs(Ys(n.slice(s)));if(r)return r}return null}async function Zs(e,t){try{let n=await e.api.exportData(),s=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(s),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=s,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/json"})),r.download=`heizplan-sicherung-${y(e.now)}.json`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(r.href),r.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${G(n)}`}e.requestUpdate()}function Gs(e,t){e.importPreview=ai(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function li(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${G(n)}`}e.importing=!1,e.requestUpdate()}}var Is="/config/heizplan_backup",Jt=`${Is}/heizplan_sicherung.log`;async function pi(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${G(t)}`}e.requestUpdate()}async function ci(e){try{await navigator.clipboard.writeText(Jt),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${Jt}`}e.requestUpdate()}function di(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function ui(e){return a`<div class="setup">
    <b>Noch keine Sicherungsdatei eingerichtet.</b> So geht's (einmalig):
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${Is}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${Jt}</code>
        <button class="link" @click=${()=>{ci(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?a`<button class="primary small" @click=${di}>
            File-Integration hinzufügen
          </button>`:u}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </div>`}function mi(e){if(!e)return"noch keine seit dem Start";let t=M(e);return Number.isNaN(t.getTime())?e:`${D(t)}${t.getFullYear()} ${I(e)}`}function Xs(e,t,n){let s=e.importPreview,r=new Set(e.entities),i=e.hass?Vn(e.hass):[];return a`
    <div class="chips">
      <button class="chip" @click=${()=>{Zs(e,!1)}}>
        ${g("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{Zs(e,!0)}}>
        ${g("content-copy")}Kopieren
      </button>
      ${e.isAdmin?a`<label class="chip filebtn"
              >${g("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${o=>{let l=o.target,p=l.files?.[0];l.value="",p&&p.text().then(c=>{Gs(e,c)})}}
            /></label>`:u}
    </div>
    ${e.isAdmin?a`<details ?open=${e.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export oder Inhalt der Sicherungsdatei"
              .value=${e.pasteText}
              @input=${o=>{e.pasteText=o.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Gs(e,e.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:u}
    ${s?a`<div class="imp">
            <div><b>${s.rooms.length} Pläne</b></div>
            <div class="chips">
              ${s.rooms.map(o=>a`<span
                    class="chip ${r.has(o)?"":"missing"}"
                    title=${r.has(o)?"":"Thermostat aktuell nicht gefunden – wird trotzdem übernommen"}
                    >${r.has(o)?e.name(o):o}</span
                  >`)}
            </div>
            <div class="sub">
              Ersetzt alle Pläne, Ausnahmen und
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
                @click=${()=>{li(e)}}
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
          </div>`:u}
    <div class="srow">
      <span>Automatisch in Datei sichern</span
      >${W(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?a`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${ge(e,"backup_target",i,"– bitte wählen –")}
          </div>`:ui(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${mi(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{pi(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var hi={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function fi(e,t,n){let s=r=>r?"an":"aus";switch(e){case"abw":return`${s(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return hi[t.override_mode]??`${A(t.override_hours)} h`;case"pre":return t.preheat?`an · ${A(t.preheat_km)} km`:"aus";case"win":{let r=[t.window_notice?"Fenster":"",t.outage_notice?"Ausfall":""].filter(Boolean);return r.length?r.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${C[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function gi(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function ie(e,t,n,s,r){let i=gi(e,n);return a`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${s}</span
      ><span class="sinfo">${fi(n,t.settings,t.order)}</span
      >${g("chevron-down","gchev")}
    </button>
    <div class="sbody">${r}</div>
  </div>`}function bi(e,t){let n=e.hass,s=n?st(n):[],r=t.persons.filter(l=>s.includes(l)),i=r.length?r:s,o=l=>{let p=i.includes(l)?i.filter(c=>c!==l):[...i,l];p.length&&fe(e,{persons:p.length===s.length?[]:p})};return a`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${W(e,"presence_auto","Abwesenheit automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${s.length?s.map(l=>{let p=i.includes(l);return a`<button
                  class="chip person ${p?"on":""}"
                  title=${p?"zählt für Abwesenheit":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(l)}}
                >
                  <span class="pdot ${n?.states[l]?.state==="home"?"home":""}"></span>${n?.states[l]?.attributes.friendly_name??l}
                </button>`}):a`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${r.length?u:a`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${F(e,"away_delay_minutes","min",5,0,240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${mt(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?a`<div class="srow">
            <span>Absenktemperatur</span>${F(e,"away_temperature","°C",.5,5,22)}
          </div>`:u}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function vi(e,t){return a`
    <div class="srow col">
      <span>Gilt</span>${mt(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?a`<div class="srow">
            <span>Dauer</span>${F(e,"override_hours","h",.5,.5,48)}
          </div>`:u}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function xi(e,t){let n=e.hass,s=n?Dn(n):[],r=s.map(p=>({value:p,label:n?.states[p]?.attributes.friendly_name??p})),i=n?.states[t.preheat_sensor],o=e.data?.preheat_direction_sensor??"",l=n?.states[o]?.state;return a`
    <div class="srow">
      <span>Aktiv</span>${W(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?u:a`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${ge(e,"preheat_sensor",r,"– bitte wählen –")}
      ${i?a`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${kn[l??""]??l??"–"}</span
            >`:s.length?u:a`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?a`<span class="sub">Richtung: <code>${o}</code></span>`:u}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${F(e,"preheat_km","km",.5,.5,50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function yi(e,t){let n=e.hass,s=n?zn(n):[],r=n?Nn(n):[],i=n?.states[t.outdoor_sensor],o=i?t.outdoor_sensor.startsWith("weather.")?i.attributes.temperature:i.state:void 0;return a`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${ge(e,"notify_action",n?Ln(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(l=>{let p=t.notify_entities.includes(l.value);return a`<button
                  class="chip ${p?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{fe(e,{notify_entities:p?t.notify_entities.filter(c=>c!==l.value):[...t.notify_entities,l.value]})}}
                >
                  ${l.label}
                </button>`}):a`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">${g("window-open-variant")} Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${W(e,"window_notice","Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${F(e,"window_minutes","min",1,1,120)}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span
      >${F(e,"window_snooze_minutes","min",5,5,120)}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${ge(e,"outdoor_sensor",r,"keine – immer melden")}
      ${o!==void 0?a`<span class="sub">aktuell ${A(Number(o))} °C</span>`:u}
    </div>
    ${t.outdoor_sensor?a`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span
            >${F(e,"window_outdoor_max","°C",1,-20,30)}
          </div>`:u}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">${g("alert")} Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${W(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${F(e,"outage_minutes","min",15,15,720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function $i(e,t){let n=t.settings,s=e.hass?On(e.hass):[],r=y(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=r).sort(([o],[l])=>o.localeCompare(l)).slice(0,4).map(([o,l])=>`${Le(P(o),e.now)} ${l}`).join(" · ");return a`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${W(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${ge(e,"holiday_calendar",s,"– bitte wählen –")}
      ${s.length?u:a`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${mt(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?a`<div class="sub">Nächste: ${i}</div>`:u}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function wi(e){return a`
    <div class="srow">
      <span>Dauer</span>${F(e,"boost_minutes","min",5,5,180)}
    </div>
    <div class="srow">
      <span>Temperatur</span>${F(e,"boost_temperature","°C",.5,15,30)}
    </div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function _i(e,t){if(Array.isArray(e.config.entities))return a`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,s=n?.list??e.entities,r=(o,l)=>{e.setOrder(qn(s,o,l))},i=(o,l)=>{let p=o.currentTarget,c=p.closest(".olist");if(!c||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault(),p.setPointerCapture(o.pointerId);let m=[...s];e.orderDrag={entityId:l,list:m},e.requestUpdate();let d=f=>{let x=[...c.querySelectorAll(".orow")].map($=>{let w=$.getBoundingClientRect();return w.top+w.height/2}),b=Zn(e.orderDrag?.list??m,l,as(f.clientY,x));e.orderDrag&&b.some(($,w)=>$!==e.orderDrag?.list[w])&&(e.orderDrag={entityId:l,list:b},e.requestUpdate())},h=()=>{p.removeEventListener("pointermove",d),p.removeEventListener("pointerup",h),p.removeEventListener("pointercancel",h);let f=e.orderDrag?.list??m;e.orderDrag=null,f.some((v,x)=>v!==m[x])?e.setOrder(f):e.requestUpdate()};p.addEventListener("pointermove",d),p.addEventListener("pointerup",h),p.addEventListener("pointercancel",h)};return a`<div class="olist" role="list">
      ${s.map((o,l)=>a`<div
            class="orow ${n?.entityId===o?"lift":""}"
            role="listitem"
            data-entity=${o}
          >
            <button
              class="ohandle"
              aria-label="${e.name(o)} verschieben (Pfeiltasten oder ziehen)"
              aria-keyshortcuts="ArrowUp ArrowDown"
              @pointerdown=${p=>{i(p,o)}}
              @keydown=${p=>{let c=p.key==="ArrowUp"?-1:p.key==="ArrowDown"?1:0;c&&(p.preventDefault(),r(o,c))}}
            >
              ${g("drag")}
            </button>
            <span class="oname">${e.name(o)}</span>
            ${n?.entityId===o?a`<span class="sub">wird verschoben …</span>`:u}
            <span class="oact">
              <button
                class="icon"
                title="nach oben"
                aria-label="nach oben"
                ?disabled=${l===0}
                @click=${()=>{r(o,-1)}}
              >
                ${g("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${l===s.length-1}
                @click=${()=>{r(o,1)}}
              >
                ${g("arrow-down")}
              </button>
            </span>
          </div>`)}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!t.order.length} @click=${()=>{e.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function Js(e,t){let n=t.settings;return a`<div class="settings">
    ${e.isAdmin?u:a`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${ie(e,t,"abw","Abwesenheit",bi(e,n))}
    ${ie(e,t,"man","Manuelle Änderungen",vi(e,n))}
    ${ie(e,t,"pre","Vorheizen bei Heimkehr",xi(e,n))}
    ${ie(e,t,"win","Benachrichtigungen",yi(e,n))}
    ${ie(e,t,"ft","Feiertage",$i(e,t))}
    ${ie(e,t,"boost","Boost",wi(e))}
    ${ie(e,t,"ord","Reihenfolge der Räume",_i(e,t))}
    ${ie(e,t,"bak","Sicherung",Xs(e,t,n))}
  </div>`}var Qt=class{constructor(t,n=Sn){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Set;this.close=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t){return this.listeners.add(t),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{this.publish({state:t.state,error:null})},error:t=>{this.publish({state:this.snapshot.state,error:t})}}))}disconnect(){this.close?.(),this.close=null}publish(t){this.snapshot=t;for(let n of[...this.listeners])n(t)}},Qs=new WeakMap;function oe(e){let t=Qs.get(e.connection);return t||(t=new Qt(e),Qs.set(e.connection,t)),t.hass=e,t}var xt=Ce`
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
    --hp-exception: #d9a000;
    --hp-holiday: #c28a00;
    --hp-touch: 40px;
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
    font-size: 1.25rem;
    font-weight: 600;
  }
  .gear {
    font-size: 1.15rem;
  }
  .gear.on {
    background: color-mix(in srgb, var(--hp-primary) 15%, transparent);
    color: var(--hp-primary);
  }
  .pill {
    padding: 5px 12px;
    border-radius: 16px;
    border: 1px solid var(--hp-divider);
    font-size: 0.85rem;
    background: var(--hp-surface);
  }
  .pill.away {
    background: rgba(120, 144, 156, 0.18);
    border-color: #78909c;
  }
  .alert {
    background: color-mix(in srgb, var(--hp-danger) 12%, transparent);
    color: var(--hp-text);
    border-radius: 8px;
    padding: 8px 12px;
    margin: 0 4px 10px;
    font-size: 0.9rem;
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
  .settings {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 10px;
    margin: 0 0 12px;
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
    font-size: 0.8rem;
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
    font-size: 0.9rem;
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
  .head {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .title {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    min-width: 0;
  }
  .tt {
    min-width: 0;
  }
  .name {
    font-weight: 600;
    font-size: 1rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .status {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 2px;
  }
  .sub {
    color: var(--hp-text-2);
    font-size: 0.82rem;
  }
  .temps {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    cursor: pointer;
    line-height: 1.15;
    text-align: right;
  }
  .big {
    font-size: 1.35rem;
    font-weight: 600;
  }
  .ic {
    --mdc-icon-size: 1.2em;
    width: 1.2em;
    height: 1.2em;
    fill: currentColor;
    flex: none;
    vertical-align: -0.2em;
    display: inline-block;
  }
  .badge .ic,
  .curpill .ic {
    --mdc-icon-size: 1.05em;
    width: 1.05em;
    height: 1.05em;
    margin-right: 3px;
    vertical-align: -0.17em;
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
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--hp-text-2);
    font-size: 1.1rem;
    transition: color 0.4s;
  }
  .ring .flame .ic {
    vertical-align: 0;
  }
  .badge {
    font-size: 0.72rem;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 10px;
    vertical-align: middle;
    white-space: nowrap;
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
    font-size: 0.85rem;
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
    font-size: 0.85rem;
  }
  .sbars {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    height: 44px;
  }
  .sbar {
    width: 18px;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    gap: 2px;
  }
  .sbar .sfill {
    width: 100%;
    border-radius: 3px 3px 0 0;
    opacity: 0.55;
  }
  .sbar .sfill.today {
    opacity: 1;
  }
  .sbar span {
    font-size: 0.6rem;
    color: var(--hp-text-2);
    line-height: 1;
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
  .link {
    color: var(--hp-primary);
    font-size: 0.8rem;
    font-weight: 600;
    padding: 0 2px;
  }
  .icon {
    width: var(--hp-touch);
    height: var(--hp-touch);
    border-radius: 50%;
    font-size: 1rem;
    color: var(--hp-text-2);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
  }
  .icon .ic {
    --mdc-icon-size: 22px;
    width: 22px;
    height: 22px;
    vertical-align: 0;
  }
  .icon:hover {
    background: var(--hp-surface-2);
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
    border-radius: 11px;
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
    border-radius: 6px;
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
    border-radius: 5px;
  }
  .seg {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 0.72rem;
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
  .seg.pre {
    background-image: repeating-linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.14) 0 6px,
      transparent 6px 12px
    ) !important;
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
  .seg.dark.pre {
    background-image: repeating-linear-gradient(
      135deg,
      rgba(0, 0, 0, 0.06) 0 6px,
      transparent 6px 12px
    ) !important;
  }
  .bar.live .seg.cur {
    z-index: 1;
    box-shadow:
      inset 0 0 0 2px rgba(255, 255, 255, 0.75),
      0 0 0 1px rgba(0, 0, 0, 0.08);
    font-weight: 700;
  }
  .bar.live .seg.cur.dark {
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.25);
  }
  .mini .bar.live .seg.cur {
    box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.75);
  }
  .curpill {
    font-size: 0.78rem;
    font-weight: 700;
    padding: 1px 8px;
    border-radius: 10px;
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
  @media (prefers-reduced-motion: reduce) {
    .now,
    .seg,
    .ring .arc {
      transition: none;
    }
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
  .ticks {
    flex: 1;
    display: flex;
    justify-content: space-between;
    font-size: 0.7rem;
    color: var(--hp-text-2);
  }
  .ticks2 {
    flex: 1;
    position: relative;
    height: 14px;
    font-size: 0.68rem;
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
    flex-direction: column;
    align-items: center;
    line-height: 1.05;
    overflow: hidden;
    max-width: 100%;
    padding: 0 2px;
    box-sizing: border-box;
  }
  .seg .sl small {
    font-size: 0.6rem;
    font-weight: 500;
    opacity: 0.85;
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
    border-radius: 0 8px 8px 0;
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
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 8px;
    background: var(--hp-surface);
  }
  .seg-ctl button {
    padding: 5px 12px;
    font-size: 0.85rem;
  }
  .seg-ctl button.on {
    background: var(--hp-primary);
    color: var(--hp-on-primary);
    font-weight: 600;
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
    border-radius: 14px;
    background: var(--hp-surface);
  }
  .seg-ctl.wrap button.on {
    border-color: var(--hp-primary);
    background: var(--hp-primary);
    color: var(--hp-on-primary);
  }
  .slot {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 0;
    flex-wrap: wrap;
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
    border-radius: 8px;
    padding: 6px 8px;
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
    font-size: 0.8rem;
    color: var(--hp-text-2);
    margin-left: 4px;
  }
  select.kind {
    max-width: 190px;
  }
  .pname {
    font-size: 0.9rem;
    font-weight: 500;
    padding: 0 4px;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 2px;
  }
  .stepper button {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
    font-size: 1.1rem;
  }
  .tval {
    width: 46px;
    text-align: center;
    padding: 6px 2px;
  }
  .unit {
    font-size: 0.8rem;
    color: var(--hp-text-2);
    margin-right: 2px;
  }
  .del {
    margin-left: auto;
  }
  .ghost {
    padding: 6px 12px;
    border-radius: 8px;
    color: var(--hp-primary);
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
    border-radius: 8px;
    background: var(--hp-primary);
    color: var(--hp-on-primary);
    font-weight: 600;
  }
  .primary.small {
    padding: 4px 12px;
    font-size: 0.85rem;
  }
  .copy {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed var(--hp-divider);
  }
  .lbl {
    font-size: 0.8rem;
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
    border-radius: 14px;
    border: 1px solid var(--hp-divider);
    background: var(--hp-surface);
    font-size: 0.82rem;
  }
  .chip.on {
    background: var(--hp-primary);
    color: var(--hp-on-primary);
    border-color: var(--hp-primary);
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
    font-size: 0.82rem;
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
    border-radius: 8px;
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
    border-radius: 8px;
    flex: none;
  }
  .orow.lift .ohandle {
    cursor: grabbing;
  }
  .ohandle .ic {
    --mdc-icon-size: 22px;
    width: 22px;
    height: 22px;
    vertical-align: 0;
  }
  .orow .oname {
    flex: 1;
    font-size: 1rem;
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
  .setup {
    background: var(--hp-surface);
    border: 1px dashed var(--hp-divider);
    border-radius: 8px;
    padding: 8px 10px;
    font-size: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .setup ol {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .setup code {
    font-size: 0.8rem;
    overflow-wrap: anywhere;
  }
  textarea.paste {
    width: 100%;
    box-sizing: border-box;
    font: 0.8rem monospace;
    margin-top: 6px;
    border: 1px solid var(--hp-divider);
    border-radius: 8px;
    padding: 6px;
    background: var(--hp-surface);
    color: var(--hp-text);
  }
  details summary {
    cursor: pointer;
  }
  .imp {
    border: 1px solid var(--hp-primary);
    border-radius: 8px;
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
  .spacer {
    flex: 1;
  }
  .hint {
    color: var(--hp-text-2);
    font-size: 0.85rem;
    padding: 4px 0;
  }
  .hint.pad {
    padding: 16px 8px;
  }

  /* ---------- week view (read-only) ---------- */
  .wk {
    position: relative;
    display: grid;
    grid-template-columns: 52px 1fr;
    column-gap: 10px;
    row-gap: 7px;
    align-items: center;
    margin-top: 4px;
  }
  .wk .d {
    grid-column: 1;
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    font-size: 0.88rem;
    font-weight: 500;
    color: var(--hp-text-2);
    min-height: 28px;
    white-space: nowrap;
    cursor: default;
    outline-offset: 2px;
  }
  .wk .d.today {
    color: var(--hp-primary);
    font-weight: 700;
  }
  .wk .mk {
    display: inline-flex;
    font-size: 0.75rem;
  }
  .wk .mk .ic {
    --mdc-icon-size: 14px;
    width: 14px;
    height: 14px;
    vertical-align: 0;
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
    z-index: 3;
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
    border-radius: 8px;
    background: var(--hp-text);
    color: var(--hp-surface);
    font-size: 0.8rem;
    font-weight: 500;
    line-height: 1.3;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    display: none;
    pointer-events: none;
  }
  .wk .d:hover .tip,
  .wk .d:focus .tip,
  .wk .d:focus-visible .tip {
    display: block;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--hp-touch);
    padding: 0 16px;
    border-radius: 20px;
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
    --mdc-icon-size: 18px;
    width: 18px;
    height: 18px;
    vertical-align: 0;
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
    font-size: 10.5px;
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
    font-size: 11px;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 14px;
    font-size: 0.78rem;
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

  /* ---------- edit mode ---------- */
  .tabs {
    display: inline-flex;
    border: 1px solid var(--hp-divider);
    border-radius: 10px;
    overflow: hidden;
    background: var(--hp-surface);
    margin: 4px 0 16px;
    max-width: 100%;
  }
  .tab {
    min-width: 44px;
    min-height: var(--hp-touch);
    padding: 0 8px;
    font-weight: 500;
  }
  .tab.on {
    background: var(--hp-primary);
    color: var(--hp-on-primary);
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
    border-radius: 4px;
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
    font-size: 0.8rem;
    color: var(--hp-text-2);
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .dhint .ic {
    --mdc-icon-size: 14px;
    width: 14px;
    height: 14px;
    vertical-align: 0;
  }

  /* ---------- schmale Karten / Handy ---------- */
  @container (max-width: 560px) {
    ha-card {
      padding: 10px 8px 4px;
    }
    .room {
      padding: 10px;
    }
    .head {
      gap: 6px;
    }
    .head-only {
      display: none;
    }
    .big {
      font-size: 1.2rem;
    }
    .temps .sub {
      font-size: 0.74rem;
    }
    .chev {
      width: 28px;
    }
    .icon {
      width: 36px;
      height: 36px;
    }
    .status .sub {
      font-size: 0.78rem;
    }
    .settings {
      grid-template-columns: 1fr;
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
      border-radius: 0 8px 8px 0;
    }
    .seg-ctl {
      display: flex;
    }
    .seg-ctl:not(.wrap) button {
      flex: 1;
      padding: 8px 6px;
    }
    .slot {
      display: grid;
      grid-template-columns: 12px auto 1fr 36px;
      gap: 6px 8px;
      padding: 6px 0;
      border-bottom: 1px solid var(--hp-divider);
    }
    .slot .del {
      grid-column: 4;
      grid-row: 1;
      margin: 0;
    }
    .slot .stepper {
      grid-column: 2 / 4;
      grid-row: 2;
    }
    .slot .pname,
    .uhr {
      display: none;
    }
    select.kind {
      max-width: none;
      width: 100%;
      font-size: 0.9rem;
      padding: 6px 2px 6px 6px;
    }
    .stepper button {
      width: 38px;
      height: 38px;
    }
    .hhmm select {
      min-width: 56px;
      padding: 8px 4px;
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
    .actions .savebtn {
      order: -1;
      flex: 1 1 100%;
      padding: 11px;
      font-size: 1rem;
    }
    .actions select {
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
    font-size: 1.05rem;
  }
  .suit.active {
    background: rgba(120, 144, 156, 0.22);
  }
  .suit .cnt {
    position: absolute;
    top: 2px;
    right: 0;
    min-width: 15px;
    height: 15px;
    border-radius: 8px;
    background: var(--hp-primary);
    color: var(--hp-on-primary);
    font-size: 0.62rem;
    font-weight: 700;
    line-height: 15px;
    text-align: center;
    padding: 0 3px;
    box-sizing: border-box;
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
    font-size: 1.02rem;
  }
  .urow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 8px;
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
    border-radius: 8px;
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
    border-radius: 8px;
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
    border-radius: 8px;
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
  .foot {
    text-align: right;
    font-size: 0.65rem;
    color: var(--hp-text-2);
    opacity: 0.6;
    padding: 2px 4px;
  }
`;var en="0.1.0",er={title:"Heizplan",min_temp:5,max_temp:30,step:.5},yt=class extends O{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...er};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.orderDrag=null;this.chartHover={};this.dragging=null;this.dragHint={};this.api=new Ge(()=>this.hass);this.unsubscribe=null;this.signature=[]}static{this.styles=xt}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...er,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>{this.requestUpdate()},6e4),this.resizeObserver=new ResizeObserver(n=>{let s=n[0]?.contentRect.width;s&&Math.abs(s-this.width)>1&&(this.width=s)}),this.resizeObserver.observe(this),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=oe(this.hass).subscribe(n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&Si(this.localOrder,n.state.order)&&(this.localOrder=null)),this.requestUpdate()}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let s=this.currentSignature();return!(s.length===this.signature.length&&s.every((r,i)=>r===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&(rt(this.hass.config.time_zone),oe(this.hass),this.subscribe())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&Ds(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),s=[...this.entities,...n],r=this.data?.settings;return this.showSettings&&this.hass&&r&&(s.push(...st(this.hass),r.preheat_sensor,this.data?.preheat_direction_sensor??""),s.push(r.outdoor_sensor)),s.filter(Boolean)}get scheme(){return Qe(this.config.farbschema)}get now(){return it()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){return It(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=Pn(this.hass,this.config);return Array.isArray(this.config.entities)?n:Yn(n,this.order,s=>this.name(s))}name(n){return this.hass?Mn(this.hass,n):n}presetTemps(n){return this.hass?tt(this.hass,n):{}}get timeline(){return vt(this.hass,this.data,this.scheme,this.width)}stored(n){let s=this.data?.rooms[n];return s?Ve(s,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??ot()}draft(n){return this.drafts[n]??=Oe(this.plan(n)),this.drafts[n]}editSlots(n){let s=this.edit[n],r=this.draft(n);return s?s.date?(r.exceptions[s.date]??=Oe(he(r,P(s.date),this.holidays)),r.exceptions[s.date]??[]):r.days[s.day]??[]:[]}openEdit(n,s,r){this.expanded[n]=!0,this.edit[n]={day:s,date:r},this.copyTargets[n]=new Set,delete this.dragHint[n],r&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return y(B(n,this.now))}async run(n,s){s&&(this.busy[s]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(r){return this.error=`Fehlgeschlagen: ${G(r)}`,!1}finally{s&&(this.busy[s]=!1),this.requestUpdate()}}async save(n,s,r=!0){await this.run(()=>s?this.api.setPlan(n,Ve(s,this.now)):this.api.deletePlan(n),n)&&r&&(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null,this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,s=n?_n(n)?this.renderBody(n):a`<div class="alert">
            Die Karte passt nicht zur Version der Integration (Schnittstelle ${n.api_version},
            erwartet ${1}). Seite neu laden – in der App: Einstellungen → Companion App →
            Frontend-Cache zurücksetzen.
          </div>`:a`<div class="hint pad">${this.connectionError??"Verbinde mit Heizplan …"}</div>`;return a`<ha-card>
      ${ss(this)} ${s}
      <div class="foot">
        heizplan-card ${en}${n?` · Integration ${n.version}`:""}
      </div>
    </ha-card>`}renderBody(n){let s=this.entities;return a`
      ${this.showAbsences?ts(this,n):u}
      ${this.showSettings?Js(this,n):u} ${rs(this,n)}
      ${s.length?s.map(r=>Ws(this,r,s)):a`<div class="hint pad">
              Keine Better-Thermostat-Entitäten gefunden. Mit <code>all_climate: true</code> werden
              alle Thermostate angezeigt.
            </div>`}
    `}};function Si(e,t){return e.length===t.length&&e.every((n,s)=>n===t[s])}var ki=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Ie).map(([e,t])=>({value:e,label:t.name}))}}}],Ai={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},tn=class extends O{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){return!this.hass||!this.config?u:a`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${ki}
      .computeLabel=${t=>Ai[t.name]??t.name}
      @value-changed=${t=>{let n={...t.detail.value};for(let[s,r]of Object.entries(n))(r===""||Array.isArray(r)&&!r.length)&&delete n[s];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",tn);var be="heizplan-timeline";function tr(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let r=oe(e).current.state;return r?n in r.rooms:!0}var $t=class extends O{constructor(){super(...arguments);this.config={type:`custom:${be}`};this.unsubscribe=null}static{this.styles=[xt,Ce`
      :host {
        display: block;
        padding: 0 12px 12px;
      }
      .tf .mini {
        margin-top: 0;
        cursor: default;
      }
      .tf .meta {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        margin-top: 4px;
        font-size: 0.8rem;
        color: var(--hp-text-2);
      }
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${be}`}}setConfig(n){this.config=n}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>{this.requestUpdate()},6e4),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.unsubscribe?.(),this.unsubscribe=null}willUpdate(n){n.has("hass")&&this.hass&&(rt(this.hass.config.time_zone),oe(this.hass),this.subscribe())}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=oe(this.hass).subscribe(n=>{this.data=n.state}))}render(){let n=this.context?.entity_id,s=this.data,r=this.hass,i=n?s?.rooms[n]:void 0,o=n?r?.states[n]:void 0;if(!n||!s||!r||!i||!o)return u;let l=vt(r,s,Qe(this.config.farbschema),400),p=Ve(i,l.now),c=s.decisions[n],m=gt(c,{hasPlan:!0,offlineSince:s.thermostats_offline[n],unavailableSince:Q.includes(o.state)?o.last_changed:void 0,now:l.now,presetTemps:l.presetTemps(n)}),d=m.next?`Plan · ${m.next.replace(/^→\s*/,"")}`:"Plan";return a`<div class="tf">
      <div class="mini">
        ${se(l,n,p,l.now,{live:!0,big:!1})}${re()}
      </div>
      <div class="meta">
        <span>${d}</span><span>Status: ${$s(c?.status??"plan")}</span>
      </div>
    </div>`}};customElements.get("heizplan-card")||(customElements.define("heizplan-card",yt),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${en} `,"background:#ff6f00;color:#fff;font-weight:700",""));customElements.get(be)||(customElements.define(be,$t),window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.push({type:be,name:"Heizplan-Zeitstrahl",supported:tr,configurable:!1}));
