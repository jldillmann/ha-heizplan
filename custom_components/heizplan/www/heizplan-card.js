/* heizplan-card 1.2.2 – built from frontend/, do not edit */
var ft=globalThis,gt=ft.ShadowRoot&&(ft.ShadyCSS===void 0||ft.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,hn=Symbol(),or=new WeakMap,Ze=class{constructor(t,n,r){if(this._$cssResult$=!0,r!==hn)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(gt&&t===void 0){let r=n!==void 0&&n.length===1;r&&(t=or.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&or.set(n,t))}return t}toString(){return this.cssText}},ar=e=>new Ze(typeof e=="string"?e:e+"",void 0,hn),le=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((r,s,i)=>r+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[i+1],e[0]);return new Ze(n,e,hn)},lr=(e,t)=>{if(gt)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let r=document.createElement("style"),s=ft.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=n.cssText,e.appendChild(r)}},fn=gt?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let r of t.cssRules)n+=r.cssText;return ar(n)})(e):e;var{is:Wi,defineProperty:Yi,getOwnPropertyDescriptor:qi,getOwnPropertyNames:Zi,getOwnPropertySymbols:Gi,getPrototypeOf:Ii}=Object,bt=globalThis,pr=bt.trustedTypes,Xi=pr?pr.emptyScript:"",Ji=bt.reactiveElementPolyfillSupport,Ge=(e,t)=>e,gn={toAttribute(e,t){switch(t){case Boolean:e=e?Xi:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ur=(e,t)=>!Wi(e,t),cr={attribute:!0,type:String,converter:gn,reflect:!1,useDefault:!1,hasChanged:ur};Symbol.metadata??=Symbol("metadata"),bt.litPropertyMetadata??=new WeakMap;var pe=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=cr){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,n);s!==void 0&&Yi(this.prototype,t,s)}}static getPropertyDescriptor(t,n,r){let{get:s,set:i}=qi(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:s,set(o){let l=s?.call(this);i?.call(this,o),this.requestUpdate(t,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??cr}static _$Ei(){if(this.hasOwnProperty(Ge("elementProperties")))return;let t=Ii(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ge("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ge("properties"))){let n=this.properties,r=[...Zi(n),...Gi(n)];for(let s of r)this.createProperty(s,n[s])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[r,s]of n)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[n,r]of this.elementProperties){let s=this._$Eu(n,r);s!==void 0&&this._$Eh.set(s,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)n.unshift(fn(s))}else t!==void 0&&n.push(fn(t));return n}static _$Eu(t,n){let r=n.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let r of n.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return lr(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,r){this._$AK(t,r)}_$ET(t,n){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let i=(r.converter?.toAttribute!==void 0?r.converter:gn).toAttribute(n,r.type);this._$Em=t,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(t,n){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let i=r.getPropertyOptions(s),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:gn;this._$Em=s;let l=o.fromAttribute(n,i.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(t,n,r,s=!1,i){if(t!==void 0){let o=this.constructor;if(s===!1&&(i=this[t]),r??=o.getPropertyOptions(t),!((r.hasChanged??ur)(i,n)||r.useDefault&&r.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,r))))return;this.C(t,n,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:r,reflect:s,wrapped:i},o){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(n=void 0),this._$AL.set(t,n)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,i]of r){let{wrapped:o}=i,l=this[s];o!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,i,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(n)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};pe.elementStyles=[],pe.shadowRootOptions={mode:"open"},pe[Ge("elementProperties")]=new Map,pe[Ge("finalized")]=new Map,Ji?.({ReactiveElement:pe}),(bt.reactiveElementVersions??=[]).push("2.1.2");var vn=globalThis,dr=e=>e,vt=vn.trustedTypes,mr=vt?vt.createPolicy("lit-html",{createHTML:e=>e}):void 0,xn="$lit$",ce=`lit$${Math.random().toFixed(9).slice(2)}$`,yn="?"+ce,Qi=`<${yn}>`,$e=document,Xe=()=>$e.createComment(""),Je=e=>e===null||typeof e!="object"&&typeof e!="function",wn=Array.isArray,xr=e=>wn(e)||typeof e?.[Symbol.iterator]=="function",bn=`[ 	
\f\r]`,Ie=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,hr=/-->/g,fr=/>/g,ye=RegExp(`>|${bn}(?:([^\\s"'>=/]+)(${bn}*=${bn}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gr=/'/g,br=/"/g,yr=/^(?:script|style|textarea|title)$/i,$n=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),a=$n(1),V=$n(2),tl=$n(3),K=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),vr=new WeakMap,we=$e.createTreeWalker($e,129);function wr(e,t){if(!wn(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return mr!==void 0?mr.createHTML(t):t}var $r=(e,t)=>{let n=e.length-1,r=[],s,i=t===2?"<svg>":t===3?"<math>":"",o=Ie;for(let l=0;l<n;l++){let p=e[l],c,u,h=-1,m=0;for(;m<p.length&&(o.lastIndex=m,u=o.exec(p),u!==null);)m=o.lastIndex,o===Ie?u[1]==="!--"?o=hr:u[1]!==void 0?o=fr:u[2]!==void 0?(yr.test(u[2])&&(s=RegExp("</"+u[2],"g")),o=ye):u[3]!==void 0&&(o=ye):o===ye?u[0]===">"?(o=s??Ie,h=-1):u[1]===void 0?h=-2:(h=o.lastIndex-u[2].length,c=u[1],o=u[3]===void 0?ye:u[3]==='"'?br:gr):o===br||o===gr?o=ye:o===hr||o===fr?o=Ie:(o=ye,s=void 0);let f=o===ye&&e[l+1].startsWith("/>")?" ":"";i+=o===Ie?p+Qi:h>=0?(r.push(c),p.slice(0,h)+xn+p.slice(h)+ce+f):p+ce+(h===-2?l:f)}return[wr(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},Qe=class e{constructor({strings:t,_$litType$:n},r){let s;this.parts=[];let i=0,o=0,l=t.length-1,p=this.parts,[c,u]=$r(t,n);if(this.el=e.createElement(c,r),we.currentNode=this.el.content,n===2||n===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=we.nextNode())!==null&&p.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(xn)){let m=u[o++],f=s.getAttribute(h).split(ce),g=/([.?@])?(.*)/.exec(m);p.push({type:1,index:i,name:g[2],strings:f,ctor:g[1]==="."?yt:g[1]==="?"?wt:g[1]==="@"?$t:Se}),s.removeAttribute(h)}else h.startsWith(ce)&&(p.push({type:6,index:i}),s.removeAttribute(h));if(yr.test(s.tagName)){let h=s.textContent.split(ce),m=h.length-1;if(m>0){s.textContent=vt?vt.emptyScript:"";for(let f=0;f<m;f++)s.append(h[f],Xe()),we.nextNode(),p.push({type:2,index:++i});s.append(h[m],Xe())}}}else if(s.nodeType===8)if(s.data===yn)p.push({type:2,index:i});else{let h=-1;for(;(h=s.data.indexOf(ce,h+1))!==-1;)p.push({type:7,index:i}),h+=ce.length-1}i++}}static createElement(t,n){let r=$e.createElement("template");return r.innerHTML=t,r}};function _e(e,t,n=e,r){if(t===K)return t;let s=r!==void 0?n._$Co?.[r]:n._$Cl,i=Je(t)?void 0:t._$litDirective$;return s?.constructor!==i&&(s?._$AO?.(!1),i===void 0?s=void 0:(s=new i(e),s._$AT(e,n,r)),r!==void 0?(n._$Co??=[])[r]=s:n._$Cl=s),s!==void 0&&(t=_e(e,s._$AS(e,t.values),s,r)),t}var xt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:r}=this._$AD,s=(t?.creationScope??$e).importNode(n,!0);we.currentNode=s;let i=we.nextNode(),o=0,l=0,p=r[0];for(;p!==void 0;){if(o===p.index){let c;p.type===2?c=new Me(i,i.nextSibling,this,t):p.type===1?c=new p.ctor(i,p.name,p.strings,this,t):p.type===6&&(c=new _t(i,this,t)),this._$AV.push(c),p=r[++l]}o!==p?.index&&(i=we.nextNode(),o++)}return we.currentNode=$e,s}p(t){let n=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,n),n+=r.strings.length-2):r._$AI(t[n])),n++}},Me=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,r,s){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=_e(this,t,n),Je(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==K&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):xr(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&Je(this._$AH)?this._$AA.nextSibling.data=t:this.T($e.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=Qe.createElement(wr(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(n);else{let i=new xt(s,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=vr.get(t.strings);return n===void 0&&vr.set(t.strings,n=new Qe(t)),n}k(t){wn(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,s=0;for(let i of t)s===n.length?n.push(r=new e(this.O(Xe()),this.O(Xe()),this,this.options)):r=n[s],r._$AI(i),s++;s<n.length&&(this._$AR(r&&r._$AB.nextSibling,s),n.length=s)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let r=dr(t).nextSibling;dr(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Se=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,r,s,i){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=n,this._$AM=s,this.options=i,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=d}_$AI(t,n=this,r,s){let i=this.strings,o=!1;if(i===void 0)t=_e(this,t,n,0),o=!Je(t)||t!==this._$AH&&t!==K,o&&(this._$AH=t);else{let l=t,p,c;for(t=i[0],p=0;p<i.length-1;p++)c=_e(this,l[r+p],n,p),c===K&&(c=this._$AH[p]),o||=!Je(c)||c!==this._$AH[p],c===d?t=d:t!==d&&(t+=(c??"")+i[p+1]),this._$AH[p]=c}o&&!s&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},yt=class extends Se{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}},wt=class extends Se{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}},$t=class extends Se{constructor(t,n,r,s,i){super(t,n,r,s,i),this.type=5}_$AI(t,n=this){if((t=_e(this,t,n,0)??d)===K)return;let r=this._$AH,s=t===d&&r!==d||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,i=t!==d&&(r===d||s);s&&this.element.removeEventListener(this.name,this,r),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},_t=class{constructor(t,n,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){_e(this,t)}},_r={M:xn,P:ce,A:yn,C:1,L:$r,R:xt,D:xr,V:_e,I:Me,H:Se,N:wt,U:$t,B:yt,F:_t},eo=vn.litHtmlPolyfillSupport;eo?.(Qe,Me),(vn.litHtmlVersions??=[]).push("3.3.3");var Sr=(e,t,n)=>{let r=n?.renderBefore??t,s=r._$litPart$;if(s===void 0){let i=n?.renderBefore??null;r._$litPart$=s=new Me(t.insertBefore(Xe(),i),i,void 0,n??{})}return s._$AI(e),s};var _n=globalThis,z=class extends pe{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Sr(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return K}};z._$litElement$=!0,z.finalized=!0,_n.litElementHydrateSupport?.({LitElement:z});var to=_n.litElementPolyfillSupport;to?.({LitElement:z});(_n.litElementVersions??=[]).push("4.2.2");var St={flow_min:{default:30,minimum:20,maximum:60,step:.5,unit:"°C"},flow_max:{default:60,minimum:30,maximum:80,step:.5,unit:"°C"},flow_base:{default:40,minimum:20,maximum:70,step:.5,unit:"°C"},curve_slope:{default:1,minimum:.2,maximum:3,step:.1,unit:"K/K"},gain:{default:10,minimum:0,maximum:30,step:.5,unit:"K/K"},rise_lead:{default:30,minimum:0,maximum:180,step:5,unit:"min"}},Le=["unavailable","unknown"];var et=["flow_min","flow_max","flow_base","curve_slope","gain","rise_lead"],kr={mode:["off","observe"],reason:["inactive","no_demand","demand","rise"],recommendation:["short_cycling","low_spread"]};var Ar="heizplan",Hr=2e3,no=3e4;function Y(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function I(e){return e.api_version===1}function Er(e,t){let n=!1,r=null,s,i=Hr,o=()=>{n||(clearTimeout(s),s=setTimeout(()=>{p()},i),i=Math.min(i*2,no))},l=c=>{if("stopped"in c){r=null,t.error("Heizplan wird neu geladen …"),o();return}i=Hr,t.update(c)},p=async()=>{try{let c=await e.connection.subscribeMessage(l,{type:"heizplan/subscribe",partial:!0});if(n){await c().catch(()=>{});return}r=c}catch(c){t.error(Y(c)),o()}};return p(),()=>{n=!0,clearTimeout(s);let c=r;r=null,c&&c().catch(()=>{})}}function Cr(e){return e.callWS({type:"heizplan/state"})}var ze=class{constructor(t){this.hass=t}action(t,n,r){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:r})}call(t,n={}){return this.action(Ar,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Ar,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}setHeatSourceMode(t,n){return this.action("select","select_option",{entity_id:t,option:n})}setHeatSourceParams(t){return this.call("set_heat_source_params",t)}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var ro={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Rr={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function A(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function De(e){return`${Number.isInteger(e)?String(e):A(e)}°`}function ue(e){return e?ro[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var D=e=>"preset"in e;function N(e,t={}){if(!e)return"–";if(!D(e))return De(e.temp);let n=t[e.preset];return n!==void 0?`${ue(e.preset)} ${De(n)}`:ue(e.preset)}var so={sleep:"weather-night",eco:"leaf",away:"home-export-outline",boost:"rocket-launch",comfort:"sofa",home:"home-outline",activity:"run",baby:"baby-face-outline"};function Tr(e,t){if(!e)return[];if(!D(e))return[{text:De(e.temp)}];let n=t[e.preset],r=ue(e.preset),s=so[e.preset],i=n!==void 0?De(n):void 0;return s?i?[{icon:s,text:i},{text:i},{icon:s,text:""}]:[{icon:s,text:r},{icon:s,text:""}]:i?[{text:`${r} ${i}`},{text:i},{text:r}]:[{text:r}]}var kn=17,Pr=(e,t,n=6.6)=>t>=e.text.length*n+(e.icon?kn:0)+8;var Mr={stops:[[16,"#55769f"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#b5555f"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#62749a",activity:"#ebcb8b",baby:"#b48ead"}},Lr={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#b93a44"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},At={nord:{name:"Nordisch",...Mr,active:Lr},nord_kraeftig:{name:"Nordisch (kräftig)",...Lr},nord_sanft:{name:"Nordisch (sanft)",...Mr},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#dc3431",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#c93f52"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#c93f52",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},zr="nord",Ht="var(--divider-color, #ccc)",io="#8d6e63";function Ct(e){return At[e??zr]??At[zr]}var Et=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],Or=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function oo(e,t){if(e==null)return Ht;let n=t.stops,r=n[0],s=n[n.length-1];if(!r||!s)return Ht;if(e<=r[0])return r[1];if(e>=s[0])return s[1];for(let i=1;i<n.length;i++){let[o,l]=n[i];if(e<=o){let[p,c]=n[i-1],u=(e-p)/(o-p),h=Et(c),m=Et(l);return Or(h.map((f,g)=>f+((m[g]??f)-f)*u))}}return s[1]}function ke(e,t){return e?D(e)?t.presets[e.preset]??io:oo(e.temp,t):Ht}function ao(e){if(!e.startsWith("#"))return e;let[t,n,r]=Et(e).map(g=>g/255),s=Math.max(t,n,r),i=Math.min(t,n,r),o=0,l=0,p=(s+i)/2;if(s!==i){let g=s-i;l=p>.5?g/(2-s-i):g/(s+i),o=s===t?(n-r)/g+(n<r?6:0):s===n?(r-t)/g+2:(t-n)/g+4,o/=6}let c=Math.min(1,l*1.45+.12),u=Math.max(.28,Math.min(.62,p*.94)),h=u<.5?u*(1+c):u+c-u*c,m=2*u-h,f=g=>{let y=(g+1)%1;return y<1/6?m+(h-m)*6*y:y<1/2?h:y<2/3?m+(h-m)*(2/3-y)*6:m};return Or([f(o+1/3),f(o),f(o-1/3)].map(g=>g*255))}function Ve(e,t){return e?t.active?ke(e,t.active):ao(ke(e,t)):Ht}var kt="#ffffff",Dr="#000000";function Vr(e){let[t,n,r]=Et(e).map(s=>{let i=s/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*r}function Nr(e,t){let[n,r]=[Vr(e),Vr(t)].sort((s,i)=>i-s);return(n+.05)/(r+.05)}function tt(e){return e.startsWith("#")?Nr(e,kt)>=Nr(e,Dr)?kt:Dr:kt}var An=e=>e===kt;var R=["Mo","Di","Mi","Do","Fr","Sa","So"],Q=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],Br=null,Hn=null,Ur=null;function Kr(e){Br=e??null}function T(e,t=Br){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(Ur!==t||!Hn)&&(Hn=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),Ur=t);let r={};for(let s of Hn.formatToParts(n))r[s.type]=Number(s.value);return new Date(r.year??1970,(r.month??1)-1,r.day??1,(r.hour??0)%24,r.minute??0,r.second??0)}catch{return new Date(n.getTime())}}var Rt=()=>T(new Date(Date.now())),C=e=>String(e).padStart(2,"0");function q(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function j(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${C(Math.floor(t/60))}:${C(t%60)}`}var jr=e=>e.getHours()*60+e.getMinutes(),S=e=>`${e.getFullYear()}-${C(e.getMonth()+1)}-${C(e.getDate())}`;function O(e){let[t,n,r]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,r??1)}var E=e=>(e.getDay()+6)%7;function F(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var Z=(e,t)=>F(t,(e-E(t)+7)%7),W=e=>`${C(e.getDate())}.${C(e.getMonth()+1)}.`,En=(e,t)=>Math.round((O(S(e)).getTime()-O(S(t)).getTime())/864e5);function nt(e,t){let n=En(e,t);return`${n===0?"heute":n===1?"morgen":R[E(e)]}, ${W(e)}`}var ee=e=>`${S(e)}T${C(e.getHours())}:${C(e.getMinutes())}`;function Cn(e){let[t="1970-01-01",n="00:00"]=e.split("T"),r=O(t),[s,i]=n.split(":").map(Number);return r.setHours(s??0,i??0,0,0),r}function rt(e){let t=Cn(e);return`${R[E(t)]} ${W(t)} ${e.slice(11,16)}`}function J(e){let t=T(new Date(e));return Number.isNaN(t.getTime())?"":`${C(t.getHours())}:${C(t.getMinutes())}`}function he(e,t){let n=T(new Date(e));return Number.isNaN(n.getTime())?"":S(n)===S(t)?J(e):`${R[E(n)]} ${W(n)} ${J(e)}`}function st(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${C(t%60)} h`}function Fr(e){let t,n=setTimeout(()=>{e(),t=setInterval(e,6e4)},6e4-Date.now()%6e4);return()=>{clearTimeout(n),clearInterval(t)}}var Pt={dates:new Map,weekday:null},Ae=e=>structuredClone(e);function Tt(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Mt=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function Wr(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let r=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(r)&&(typeof n.preset=="string"&&n.preset?t.push({t:r,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:r,temp:Number(n.temp)}))}return Mt(t)}function Ne(e,t){let n=e??Tt(),r=Array.isArray(n.days)&&n.days.length===7?n.days:Tt().days,s=S(t),i={};for(let[o,l]of Object.entries(n.exceptions))o>=s&&(i[o]=Wr(l));return{enabled:n.enabled,days:r.map(Wr),exceptions:i}}function Lt(e,t){return t.weekday!==null&&t.dates.has(S(e))}function Oe(e,t){return Lt(e,t)?t.dates.get(S(e))??null:null}function He(e,t,n){let r=Lt(t,n)?n.weekday:E(t);return e.days[r]??[]}function Yr(e,t,n){return e.exceptions[S(t)]??He(e,t,n)}function lo(e,t,n){for(let r=1;r<=7;r++){let s=Yr(e,F(t,-r),n),i=s[s.length-1];if(i)return i}return null}function Ee(e,t,n){let r=[],s=0,i=lo(e,t,n);for(let o of Yr(e,t,n)){let l=q(o.t);l>s&&r.push({from:s,to:l,slot:i}),s=Math.max(s,l),i=o}return r.push({from:s,to:1440,slot:i}),r.filter(o=>o.to>o.from)}function Ue(e,t){let n=ee(t);return e.filter(r=>r.end>n).sort((r,s)=>r.start.localeCompare(s.start))}function it(e,t){let n=ee(t);return e.find(r=>r.start<=n&&n<r.end)??null}var fe=(e,t)=>e.temps[t]??e.temp;function qr(e,t){let n=`${S(t)}T00:00`,r=`${S(F(t,1))}T00:00`;if(!(e.start<r&&e.end>n))return null;let s=e.start>n?q(e.start.slice(11)):0,i=e.end<r?q(e.end.slice(11)):1440;return i>s?{from:s,to:i}:null}function zt(e,t,n){let r=s=>{let i=t.indexOf(s);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((s,i)=>r(s)-r(i)||n(s).localeCompare(n(i),"de"))}function Zr(e,t,n){let r=[...e],s=r.indexOf(t),i=n==="top"?0:s+n;return s<0||i<0||i>=r.length||s===i||(r.splice(s,1),r.splice(i,0,t)),r}function Gr(e,t,n){let r=[...e],s=r.indexOf(t),i=Math.max(0,Math.min(r.length-1,n));return s<0||s===i||(r.splice(s,1),r.splice(i,0,t)),r}var po="better_thermostat";function te(e,t,n){return e.find(r=>r?.platform==="heizplan"&&r.translation_key===n&&r.entity_id.startsWith(`${t}.`))?.entity_id}function Rn(e,t){if(Array.isArray(t.entities))return t.entities;let n=t.exclude??[];return Object.keys(t.all_climate?e.states:e.entities).filter(r=>{if(!r.startsWith("climate."))return!1;let s=e.entities[r];return!t.all_climate&&s?.platform!==po?!1:!n.includes(r)&&!s?.hidden})}function Xr(e,t){return Rn(e,t).filter(n=>e.states[n])}function ne(e,t){let n=e.entities[t],r=n?.area_id;return!r&&n?.device_id&&(r=e.devices[n.device_id]?.area_id),(r?e.areas[r]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function Dt(e,t,n){let r=Object.keys(e.rooms).filter(s=>t(s)&&!e.orphaned.includes(s));return zt(r,e.order,n)}function Vt(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var co={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]},uo=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;function Jr(e){let t;if(typeof e=="number")t=e;else if(typeof e=="string"&&uo.test(e.trim()))t=Number(e.trim());else return null;return Number.isFinite(t)?t:null}function mo(e){let t=e;if(typeof t=="string")try{t=JSON.parse(t)}catch{return{}}if(typeof t!="object"||t===null||Array.isArray(t))return{};let n={};for(let[r,s]of Object.entries(t)){let i=Jr(s);i!==null&&(n[r.toLowerCase()]=i)}return n}var ho=(e,t,n)=>`${e} ${t??""} ${n??""}`.toLowerCase();function fo(e){let t={};for(let[n,r]of e){if(!n.includes("preset")&&!n.includes("voreinstellung"))continue;let s=Jr(r);if(s!==null)for(let[i,o]of Object.entries(co))t[i]===void 0&&o.some(l=>n.includes(l))&&(t[i]=s)}return t}var Ir=new WeakMap;function go(e,t){let n=Ir.get(e.entities);if(!n){n=new Map;for(let[r,s]of Object.entries(e.entities)){let i=s?.device_id;if(!r.startsWith("number.")||!i)continue;let o=n.get(i)??[];o.push(r),n.set(i,o)}Ir.set(e.entities,n)}return n.get(t)??[]}function bo(e,t){let n=mo(e.states[t]?.attributes.bt_preset_temperatures),r=e.entities[t]?.device_id;if(!r)return n;let s=[];for(let i of go(e,r)){let o=e.states[i];o&&s.push([ho(i,e.entities[i]?.translation_key,o.attributes.friendly_name),o.state])}return{...fo(s),...n}}function Be(e,t,n){let r=t?.heat[n];return r?r.preset_temperatures:e?bo(e,n):{}}var Nt=(e,t)=>e.states[t]?.attributes.friendly_name??t,vo=e=>e.includes("nearest")||e.includes("nachstgelegen");function Qr(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let l=e.states[i]?.attributes;return l?.device_class==="distance"||["km","m","mi","ft"].includes(l?.unit_of_measurement??"")},r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));r.length||(r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let s=i=>t[i]?.translation_key==="nearest_dist_to_zone"||vo(i)?0:1;return r.sort((i,o)=>s(i)-s(o)||i.localeCompare(o))}function Ot(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function es(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function xo(e){return e.replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function ts(e,t,n){let r="notify.mobile_app_";if(!t.startsWith(r))return[];let s=t.slice(r.length);return n.filter(i=>{let o=e.entities[i]?.device_id,l=o?e.devices[o]?.name:void 0;return!!l&&xo(l)===s})}function ns(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:Nt(e,t)}))}function rs(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:Nt(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function ss(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:Nt(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function is(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:Nt(e,t)}))}var os={away_delay_minutes:{min:0,max:240,step:5,unit:"min"},away_temperature:{min:5,max:22,step:.5,unit:"°C"},override_hours:{min:.5,max:48,step:.5,unit:"h"},preheat_km:{min:.5,max:50,step:.5,unit:"km"},window_minutes:{min:1,max:120,step:1,unit:"min"},window_snooze_minutes:{min:5,max:120,step:5,unit:"min"},window_outdoor_max:{min:-20,max:30,step:1,unit:"°C"},outage_minutes:{min:15,max:1440,step:15,unit:"min"},holiday_weekday:{min:0,max:6,step:1,unit:""},boost_minutes:{min:5,max:180,step:5,unit:"min"},boost_temperature:{min:15,max:30,step:.5,unit:"°C"}};var Tn=os;function as(e,t,n){let{min:r,max:s,step:i}=Tn[e],o=Math.round((t+n*i)*10)/10;return Math.max(r,Math.min(s,o))}var Ut="Ungültige Konfiguration: „Minimum“ darf nicht über „Maximum“ liegen.",Bt=(e,t)=>Number(e)>Number(t);var de={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Kt=e=>(...t)=>({_$litDirective$:e,values:t}),Ke=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,r){this._$Ct=t,this._$AM=n,this._$Ci=r}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var{I:Tl}=_r;var ls=e=>e.strings===void 0;var wo={},ps=(e,t=wo)=>e._$AH=t;var cs=Kt(class extends Ke{constructor(e){if(super(e),e.type!==de.PROPERTY&&e.type!==de.ATTRIBUTE&&e.type!==de.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!ls(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===K||t===d)return t;let n=e.element,r=e.name;if(e.type===de.PROPERTY){if(t===n[r])return K}else if(e.type===de.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return K}else if(e.type===de.ATTRIBUTE&&n.getAttribute(r)===t+"")return K;return ps(e),t}});var us={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z","door-open":"M12 3C10.89 3 10 3.89 10 5H3V19H2V21H22V19H21V5C21 3.89 20.11 3 19 3H12M12 5H19V19H12V5M5 11H7V13H5V11Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","weather-night":"M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z","weather-sunny":"M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z","information-outline":"M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",leaf:"M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z",sofa:"M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",run:"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z","baby-face-outline":"M14.5,9.25A1.25,1.25 0 0,1 15.75,10.5A1.25,1.25 0 0,1 14.5,11.75A1.25,1.25 0 0,1 13.25,10.5A1.25,1.25 0 0,1 14.5,9.25M9.5,9.25A1.25,1.25 0 0,1 10.75,10.5A1.25,1.25 0 0,1 9.5,11.75A1.25,1.25 0 0,1 8.25,10.5A1.25,1.25 0 0,1 9.5,9.25M7.5,14H16.5C15.74,15.77 14,17 12,17C10,17 8.26,15.77 7.5,14M1,12C1,10.19 2.2,8.66 3.86,8.17C5.29,5.11 8.4,3 12,3C15.6,3 18.71,5.11 20.15,8.17C21.8,8.66 23,10.19 23,12C23,13.81 21.8,15.34 20.15,15.83C18.71,18.89 15.6,21 12,21C8.4,21 5.29,18.89 3.86,15.83C2.2,15.34 1,13.81 1,12M12,5C8.82,5 6.14,7.12 5.28,10H5A2,2 0 0,0 3,12A2,2 0 0,0 5,14H5.28C6.14,16.88 8.82,19 12,19C15.18,19 17.86,16.88 18.72,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H18.72C17.86,7.12 15.18,5 12,5Z","home-outline":"M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22","wifi-off":"M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z","home-export-outline":"M24 13L20 17V14H11V12H20V9L24 13M4 20V12H1L11 3L18 9.3V10H15.79L11 5.69L6 10.19V18H16V16H18V20H4Z","dots-horizontal":"M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z",reload:"M2 12C2 16.97 6.03 21 11 21C13.39 21 15.68 20.06 17.4 18.4L15.9 16.9C14.63 18.25 12.86 19 11 19C4.76 19 1.64 11.46 6.05 7.05C10.46 2.64 18 5.77 18 12H15L19 16H19.1L23 12H20C20 7.03 15.97 3 11 3C6.03 3 2 7.03 2 12Z","thermometer-lines":"M17 3H21V5H17V3M17 7H21V9H17V7M17 11H21V13H17.75L17 12.1V11M21 15V17H19C19 16.31 18.9 15.63 18.71 15H21M7 3V5H3V3H7M7 7V9H3V7H7M7 11V12.1L6.25 13H3V11H7M3 15H5.29C5.1 15.63 5 16.31 5 17H3V15M15 13V5C15 3.34 13.66 2 12 2S9 3.34 9 5V13C6.79 14.66 6.34 17.79 8 20S12.79 22.66 15 21 17.66 16.21 16 14C15.72 13.62 15.38 13.28 15 13M12 4C12.55 4 13 4.45 13 5V8H11V5C11 4.45 11.45 4 12 4Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};function ot(e,t){e.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}var ds=e=>customElements.get(e)!==void 0;function b(e,t=""){if(ds("ha-icon"))return a`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=us[e];return n?a`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:a`<span class="ic ${t}"></span>`}function je(e){return ds("ha-switch")?a`<span
      class="swwrap ${e.cls??""}"
      @click=${t=>{t.target===t.currentTarget&&!e.disabled&&e.onChange(!e.checked)}}
      ><ha-switch
        .checked=${cs(e.checked)}
        ?disabled=${e.disabled}
        aria-label=${e.label}
        title=${e.title??d}
        @change=${t=>{e.onChange(t.target.checked)}}
      ></ha-switch
    ></span>`:a`<span class="swwrap ${e.cls??""}"
    ><button
      class="switch ${e.checked?"on":""}"
      role="switch"
      aria-checked=${e.checked?"true":"false"}
      aria-label=${e.label}
      title=${e.title??d}
      ?disabled=${e.disabled}
      @click=${()=>{e.onChange(!e.checked)}}
    >
      <span></span></button
  ></span>`}function Pn(e,t,n){let r=e.shadowRoot;return r?new Promise(s=>{let i=document.createElement("dialog");i.className="hpdialog",i.setAttribute("aria-label","Bitte bestätigen");let o=document.createElement("p");o.textContent=t;let l=document.createElement("div");l.className="actions";let p=(u,h,m)=>{let f=document.createElement("button");return f.className=`btn ${m}`,f.textContent=u,f.addEventListener("click",()=>{i.close(String(h))}),f},c=p("Abbrechen",!1,"");l.append(c,p(n,!0,"danger")),i.append(o,l),i.addEventListener("close",()=>{i.remove(),s(i.returnValue==="true")}),i.addEventListener("click",u=>{u.target===i&&i.close("false")}),r.append(i),i.showModal(),c.focus()}):Promise.resolve(confirm(t))}function Ce(e,t){e.run(()=>e.api.setSettings(t))}var at=e=>!e.isAdmin;function re(e,t,n){let r=e.data?.settings[t]??!1;return je({checked:r,label:n,disabled:at(e),onChange:s=>{Ce(e,{[t]:s})}})}function jt(e,t,n){let r=e.data?.settings[t];return a`<div class="seg-ctl wrap">
    ${n.map(([s,i])=>a`<button
          class=${s===r?"on":""}
          aria-pressed=${s===r?"true":"false"}
          ?disabled=${at(e)}
          @click=${()=>{Ce(e,{[t]:s})}}
        >
          ${i}
        </button>`)}
  </div>`}function X(e,t){let n=e.data?.settings[t]??0,{step:r,unit:s}=Tn[t],i=o=>{Ce(e,{[t]:as(t,n,o)})};return a`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${at(e)}
      @click=${()=>{i(-1)}}
    >
      ${b("minus")}
    </button>
    <span class="tnow">${Number.isInteger(r)?n.toFixed(0):A(n)} ${s}</span>
    <button
      aria-label="mehr"
      ?disabled=${at(e)}
      @click=${()=>{i(1)}}
    >
      ${b("plus")}
    </button>
  </div>`}function Re(e,t,n,r){let s=e.data?.settings[t]??"",i=[...n];return s&&!i.some(o=>o.value===s)&&i.unshift({value:s,label:`${s} (nicht gefunden)`}),a`<select
    class="wide"
    ?disabled=${at(e)}
    @change=${o=>{let l=o.target;l.blur(),Ce(e,{[t]:l.value})}}
  >
    <option value="" ?selected=${!s}>${r}</option>
    ${i.map(o=>a`<option value=${o.value} ?selected=${o.value===s}>${o.label}</option>`)}
  </select>`}var $o=5,_o=25,ms=.5,So=400,hs=e=>Math.max($o,Math.min(_o,Math.round(e*10)/10));function ko(e){let t=F(e.now,1);e.absenceDraft={id:"",name:"",start:`${S(t)}T08:00`,end:`${S(F(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Ao(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=ee(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function fs(e,t,n=!1){return a`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-ms)}}
    >
      −
    </button>
    <span class="tnow">${A(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(ms)}}
    >
      +
    </button>
  </span>`}function gs(e,t,n){let[r="",s="00:00"]=t[n].split("T"),[i="00",o="00"]=s.split(":"),l=(u,h,m)=>{t[n]=`${u}T${h}:${m}`,e.absenceError=null,e.requestUpdate()},p=new Set(Array.from({length:So},(u,h)=>S(F(e.now,h))));p.add(r);let c=new Set(Array.from({length:12},(u,h)=>C(h*5)));return c.add(o),a`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${u=>{l(u.target.value,i,o)}}
    >
      ${[...p].sort().map(u=>{let h=O(u);return a`<option value=${u} ?selected=${u===r}>
          ${R[E(h)]} ${W(h)}${h.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${u=>{l(r,u.target.value,o)}}
    >
      ${Array.from({length:24},(u,h)=>a`<option ?selected=${C(h)===i}>${C(h)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${u=>{l(r,i,u.target.value)}}
    >
      ${[...c].sort().map(u=>a`<option ?selected=${u===o}>${u}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Ho(e,t){let n=e.entities.map(r=>{let s=t.temps[r]!==void 0,i=!!e.data?.rooms[r];return a`<div class="srow uroom">
      <span
        >${e.name(r)}${i?d:a` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${s?a`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([o])=>o!==r)),e.requestUpdate()}}
              >
                ↺
              </button>`:d}
        ${fs(fe(t,r),o=>{t.temps={...t.temps,[r]:hs(fe(t,r)+o)},e.requestUpdate()},!s)}
      </span>
    </div>`});return a`<div class="ueditor">
    <div class="shead">
      ${t.isNew?"Neue geplante Abwesenheit":"Geplante Abwesenheit bearbeiten"}
    </div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        value=${t.name}
        @input=${r=>{t.name=r.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${gs(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${gs(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${fs(t.temp,r=>{t.temp=hs(t.temp+r),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${e.absenceError?a`<div class="alert">${e.absenceError}</div>`:d}
    <div class="chips">
      <button class="primary" @click=${()=>{Ao(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function bs(e,t){let n=ee(e.now),r=Ue(t.absences,e.now),s=e.absenceDraft,i=r.map(o=>{let l=o.start<=n,p=Object.keys(o.temps).length;return a`<div class="urow ${l?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${b("bag-suitcase")} ${o.name||"Geplante Abwesenheit"}</b>
          <span class="badge ${l?"away":"muted"}">${l?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${rt(o.start)} – ${rt(o.end)} · ${A(o.temp)}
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
          @click=${()=>{(l||confirm(`Geplante Abwesenheit ${o.name?`„${o.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===o.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(o.id)))}}
        >
          ${l?"Abwesenheit beenden":"Löschen"}
        </button>
      </div>
    </div>`});return a`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${s?d:a`<button
              class="primary small"
              @click=${()=>{ko(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:s?d:a`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${s?Ho(e,s):d}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${re(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesend automatisch erkennen“.
    </div>
  </div>`}function xs(e){let t=e.data,n=e.now,r=t?Ue(t.absences,n):[],s=t?it(t.absences,n):null,i=t?.entities.active,o=t?.entities.away,l=e.entities.length>0;return a`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?a`${l?a`<button
                      class="icon gear suit ${e.showAbsences?"on":""} ${s?"active":""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${s?" (läuft gerade)":r.length?` (${r.length} geplant)`:""}"
                      aria-expanded=${e.showAbsences?"true":"false"}
                      @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
                    >
                      ${b("bag-suitcase")}${s?a`<span class="dot" aria-hidden="true"></span>`:d}
                    </button>`:d}
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${b("cog")}
              </button>`:d}
      ${t&&o&&l?a`<button
              class="pill ${t.away?"on away":""}"
              title="Zuhause/Abwesend von Hand umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${b(t.away?"home-export-outline":"home-outline")}${t.away?"Abwesend":"Zuhause"}
            </button>`:d}
      ${t&&i&&l?je({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(i))}}):d}
    </div>
  </div>`}function vs(e,t,n=""){return a`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${b("close")}</button>
  </div>`}var Eo={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function Co(e,t){let n=[e.away_source?Eo[e.away_source]??e.away_source:"",e.away_since?`seit ${he(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function ys(e,t){let n=e.now,r=Object.keys(t.thermostats_offline),s=it(t.absences,n);return a`
    ${e.connectionError?a`<div class="alert">${e.connectionError}</div>`:d}
    ${e.info?vs(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):d}
    ${e.error?vs(e.error,()=>{e.error=null,e.requestUpdate()}):d}
    ${r.length>1||r.some(i=>!e.entities.includes(i))?a`<div class="alert">
            <span
              >${b("alert")} Thermostate offline:
              ${r.map((i,o)=>a`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${he(t.thermostats_offline[i]??"",n)})`)}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`:d}
    ${t.orphaned.length?a`<div class="alert">
            ${b("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:d}
    ${t.active?d:a`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${s&&!e.showAbsences?a`<div class="alert info">
            <span
              >${b("bag-suitcase")} Geplante
              Abwesenheit${s.name?` „${s.name}“`:""} bis ${rt(s.end)}
              – Räume mit aktivem Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(s.id))}}
            >
              Abwesenheit beenden
            </button>
          </div>`:d}
    ${t.away&&!s?a`<div class="alert info">
            ${Co(t,n)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:d}
    ${!t.away&&t.away_due?a`<div class="alert info">
            Niemand zu Hause – ab ${he(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:d}
  `}var Ro=600,To=1e4,Wt=(e,t)=>e.data?.decisions[t]?.can_boost??!1,lt=e=>typeof e=="number"&&Number.isFinite(e)?e:void 0;function ws(e,t){return{min:lt(e.min_temp)??t.min_temp,max:lt(e.max_temp)??t.max_temp}}function Po(e,t){let n=lt(e.target_temp_step);return n!==void 0&&n>0?n:t.step}function Mo(e,t,n,r){let s=Math.round((e+t*n)/n)*n,i=Math.round(s*100)/100;return Math.max(r.min,Math.min(r.max,i))}var Ft=class{constructor(t){this.host=t;this.pending=new Map;this.debounce=new Map;this.hold=new Map}attributes(t){return this.host.hass?.states[t]?.attributes}shown(t){return this.pending.get(t)??lt(this.attributes(t)?.temperature)}step(t,n){let r=this.attributes(t),s=this.shown(t);if(!r||s===void 0)return;let{config:i}=this.host,o=Mo(s,n,Po(r,i),ws(r,i));this.pending.set(t,o),this.stopHold(t),clearTimeout(this.debounce.get(t)),this.debounce.set(t,setTimeout(()=>{this.send(t)},Ro)),this.host.requestUpdate()}send(t){this.debounce.delete(t);let n=this.pending.get(t);n!==void 0&&this.host.run(()=>this.host.api.setTemperature(t,n)).then(r=>{this.pending.get(t)!==n||this.debounce.has(t)||(r?this.reported(t,n)?this.pending.delete(t):this.hold.set(t,setTimeout(()=>{this.hold.delete(t),this.pending.get(t)===n&&this.pending.delete(t),this.host.requestUpdate()},To)):this.pending.delete(t),this.host.requestUpdate())})}reported(t,n){return lt(this.attributes(t)?.temperature)===n}stopHold(t){clearTimeout(this.hold.get(t)),this.hold.delete(t)}sync(){for(let[t,n]of this.pending)this.hold.has(t)&&this.reported(t,n)&&(this.stopHold(t),this.pending.delete(t))}flush(){for(let t of[...this.debounce.keys()])clearTimeout(this.debounce.get(t)),this.send(t);for(let t of[...this.hold.keys()])this.stopHold(t);this.pending.clear()}};function Yt(e,t,n){let r=e.name(t),s=e.manual.shown(t),i=e.hass?.states[t]?.attributes??{},o=ws(i,e.config),l=(p,c,u)=>a`<button
      class="qbtn"
      aria-label="${r} ${c}"
      title="Soll ${c}"
      ?disabled=${s===void 0||(p<0?s<=o.min:s>=o.max)}
      @click=${h=>{h.stopPropagation(),e.manual.step(t,p)}}
    >
      ${b(u)}
    </button>`;return a`<div class="qstep ${n}" role="group" aria-label="Soll ${r} jetzt">
    ${n==="top"?a`<span class="qlbl">Soll jetzt</span>`:d}
    ${l(-1,"kälter","minus")}
    ${n==="top"?a`<span class="tnow"
            ><span class="live-tgt" aria-live="polite">${A(s)}</span> °C</span
          >`:d}
    ${l(1,"wärmer","plus")}
  </div>`}function $s(e,t){let n=e.hass?.states[t],r=Vt(e.hass,t),s=e.presetTemps(t),i=n?.attributes.preset_mode??"none";return r.length?a`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${o=>{let l=o.target;l.blur(),e.run(()=>e.api.setPreset(t,l.value))}}
    >
      ${["none",...r].map(o=>a`<option value=${o} ?selected=${i===o}>
            ${o==="none"?ue(o):N({t:"",preset:o},s)}
          </option>`)}
    </select>
  </div>`:a`<div class="nowctl"><span class="sub">Keine Presets</span></div>`}var Lo=(e,t=15)=>Math.round(e/t)*t;function qt(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function pt(e,t,n=15){let r=e[t-1],s=e[t+1],i=r===void 0?n:Math.ceil((r+n)/n)*n,o=s===void 0?1440-n:Math.floor((s-n)/n)*n;return{min:i,max:o}}function Mn(e,t,n){let{min:r,max:s}=pt(e,t);return r>s?e[t]??0:Math.max(r,Math.min(s,Lo(n)))}var _s=(e,t,n)=>Mn(e,t,(e[t]??0)+n);function Ss(e,t){let n=0;for(let r of t)e>r&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var ks="important",zo=" !"+ks,Ln=Kt(class extends Ke{constructor(e){if(super(e),e.type!==de.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${r};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let r of this.ft)t[r]==null&&(this.ft.delete(r),r.includes("-")?n.removeProperty(r):n[r]=null);for(let r in t){let s=t[r];if(s!=null){this.ft.add(r);let i=typeof s=="string"&&s.endsWith(zo);r.includes("-")||i?n.setProperty(r,i?s.slice(0,-11):s,i?ks:""):n[r]=s}}return K}});var Do="9999-12-31T23:59",zn=e=>`${e/1440*100}%`,Vo=e=>Math.max(200,e-(e<560?76:110));function No(e,t,n){let r=[],s=e;for(let i of n)i.to<=s||i.from>=t||(i.from>s&&r.push({from:s,to:i.from}),s=Math.max(s,i.to));return s<t&&r.push({from:s,to:t}),r}function Oo(e){let t=[];for(let n of[...e].sort((r,s)=>r.from-s.from)){let r=t[t.length-1];r&&n.from<=r.to?r.to=Math.max(r.to,n.to):t.push({...n})}return t}function Zt(e,t,n){let r=e.override?.(t)??null,s=ee(e.now),i=r?r.until?ee(T(r.until)):Do:"";return Ue(e.absences(t)??[],e.now).flatMap(o=>(r?[{...o,end:o.end<s?o.end:s},{...o,start:o.start>i?o.start:i}].filter(p=>p.start<p.end):[o]).flatMap(p=>{let c=qr(p,n);return c?[{absence:p,part:c}]:[]}))}var Dn=e=>`${Number.isInteger(e)?e:A(e)} Grad`.replace(".",",");function As(e,t,n,r,s){let i=e.presetTemps(t),o=Ee(n,r,e.holidays),l=o.map((c,u)=>{let h=c.slot,m=h?D(h)?`${ue(h.preset)}${i[h.preset]!==void 0?` ${Dn(i[h.preset])}`:""}`:Dn(h.temp):"ohne Vorgabe";return u===o.length-1&&o.length>1?`ab ${j(c.from)} ${m}`:`bis ${c.to===1440?"24:00":j(c.to)} ${m}`}),p=Zt(e,t,r).map(({absence:c,part:u})=>`geplante Abwesenheit${c.name?` ${c.name}`:""} von ${j(u.from)} bis ${u.to===1440?"24:00":j(u.to)}, ${Dn(fe(c,t))}`);return`${s}: ${[...l,...p].join(", ")}.`}function Uo(e){return a`${e.icon?b(e.icon):d}${e.text?a`<b>${e.text}</b>`:d}`}function ge(e,t,n,r,{live:s,big:i,labels:o=!0}){let l=e.now,p=jr(l),c=e.scheme,u=e.presetTemps(t),h=Vo(e.width),m=Zt(e,t,r),f=Oo(m.map(x=>x.part)),g=ee(l),y=s&&m.some(x=>x.absence.start<=g&&g<x.absence.end),$=Ee(n,r,e.holidays).map(x=>{let k=(x.to-x.from)/1440*100,w=N(x.slot,u),H=s&&!y&&p>=x.from&&p<x.to,v=o?No(x.from,x.to,f).sort((ht,ir)=>ir.to-ir.from-(ht.to-ht.from))[0]:void 0,P=v?(v.to-v.from)/1440*h:0,M=v?Tr(x.slot,u).find(ht=>Pr(ht,P)):void 0,L=v&&(v.from!==x.from||v.to!==x.to),mt=H&&x.slot?Ve(x.slot,c):ke(x.slot,c),sr=tt(mt),Ki=["seg",x.slot?"":"none",An(sr)?"":"dark",s?H?"cur":"rest":""].join(" "),ji=x.to===1440?"24:00":j(x.to),Fi=v&&L?`left:${(v.from-x.from)/(x.to-x.from)*100}%;width:${(v.to-v.from)/(x.to-x.from)*100}%`:"";return a`<div
      class=${Ki}
      style=${Ln({left:zn(x.from),width:`${k}%`,background:mt,color:sr})}
      title="${j(x.from)}–${ji} · ${w}${H?" (jetzt)":""}"
    >
      ${M?a`<span class="sl ${L?"part":""}" style=${Fi||d}>${Uo(M)}</span>`:d}
    </div>`}),_=m.map(({absence:x,part:k})=>{let w=(k.to-k.from)/1440*100,H=fe(x,t),v=s&&x.start<=g&&g<x.end,P=v?Ve({t:"00:00",temp:H},c):ke({t:"00:00",temp:H},c),M=tt(P),L=De(H),mt=o&&(k.to-k.from)/1440*h>=L.length*6.6+kn+12;return a`<div
      class="seg uov ${An(M)?"":"dark"} ${v?"cur":""}"
      style=${Ln({left:zn(k.from),width:`${w}%`,backgroundColor:P,color:M})}
      title="${x.name||"Geplante Abwesenheit"} · ${A(H)} °C"
    >
      ${mt?a`<span class="sl">${b("bag-suitcase")}<b>${L}</b></span>`:d}
    </div>`});return a`<div class="bar ${s?"live":""} ${i?"big":""}">
    <div class="segs">${$}${_}</div>
    ${s?a`<div class="now" style="left:${zn(p)}"></div>`:d}
  </div>`}function Fe(){return a`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>a`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var Bo={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},Hs=e=>`${e/1440*100}%`;function Ko(e,t){return`${e.t} · ${N(e,t)}`}function Es(e,t,n,r){let i=e.editSlots(t)[n];if(!i||q(i.t)===r)return;let o=e.dragHint[t]?.before??i.t;i.t=j(r),e.dragHint[t]={t:i.t,before:o},e.requestUpdate()}function Cs(e,t){return e.editSlots(t).map(n=>q(n.t))}function Rs(e,t,n,r,s,i){let o=e.presetTemps(t),l=e.dragging?.entityId===t?e.dragging.index:-1,p=(m,f)=>{let g=m.currentTarget,y=g.parentElement?.getBoundingClientRect();if(!y||m.pointerType==="mouse"&&m.button!==0)return;m.preventDefault(),g.setPointerCapture(m.pointerId),g.focus(),e.dragging={entityId:t,index:f},e.requestUpdate();let $=x=>{let k=Cs(e,t);Es(e,t,f,Mn(k,f,qt(x.clientX,y.left,y.width)))},_=()=>{g.removeEventListener("pointermove",$),g.removeEventListener("pointerup",_),g.removeEventListener("pointercancel",_),g.removeEventListener("lostpointercapture",_),e.dragging&&(e.dragging=null,e.requestUpdate())};g.addEventListener("pointermove",$),g.addEventListener("pointerup",_),g.addEventListener("pointercancel",_),g.addEventListener("lostpointercapture",_)},c=(m,f)=>{let g=Cs(e,t),y,$=Bo[m.key];$!==void 0?y=_s(g,f,$):m.key==="Home"?y=pt(g,f).min:m.key==="End"&&(y=pt(g,f).max),y!==void 0&&(m.preventDefault(),Es(e,t,f,y))},u=i[l],h=u?q(u.t):null;return a`<div class="daybar">
    <div class="track">
      ${ge(r,t,n,s,{live:!1,big:!0})}
      ${h!==null?Array.from({length:9},(m,f)=>h-60+f*15).filter(m=>m>0&&m<1440).map(m=>a`<i class="snap" style="left:${Hs(m)}"></i>`):d}
      ${i.map((m,f)=>{let g=q(m.t);if(g<=0)return d;let{min:y,max:$}=pt(i.map(x=>q(x.t)),f),_=Ko(m,o);return a`<div
          class="knob ${l===f?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${f+1}"
          aria-orientation="horizontal"
          aria-valuemin=${y}
          aria-valuemax=${$}
          aria-valuenow=${g}
          aria-valuetext="${m.t} Uhr"
          style="left:${Hs(g)}"
          @pointerdown=${x=>{p(x,f)}}
          @keydown=${x=>{c(x,f)}}
        >
          <span class="tip live" role="tooltip">${_}</span>
        </div>`})}
    </div>
    ${Fe()}
  </div>`}var jo={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Ps=20,Ts=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Fo(e){let t=new Set(Array.from({length:12},(n,r)=>C(r*5)));return t.add(e),[...t].sort()}function We(e,t,n,r){let s=e.editSlots(t);r?s[n]=r:s.splice(n,1),Mt(s),e.requestUpdate()}function Wo(e,t,n,r){let s=Vt(e.hass,t),i=e.presetTemps(t),[o="00",l="00"]=n.t.split(":"),p=(m,f)=>{We(e,t,r,{...n,t:`${m}:${f}`})},c=m=>{D(n)||We(e,t,r,{t:n.t,temp:Ts(e,n.temp+m)})},u=e.dragHint[t],h=()=>{u&&(We(e,t,r,{...n,t:u.before}),delete e.dragHint[t],e.requestUpdate())};return a`<div class="slot ${D(n)?"preset":""}">
    <span class="dot" style="background:${ke(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${m=>{p(m.target.value,l)}}
      >
        ${Array.from({length:24},(m,f)=>a`<option ?selected=${C(f)===o}>${C(f)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${m=>{p(o,m.target.value)}}
      >
        ${Fo(l).map(m=>a`<option ?selected=${m===l}>${m}</option>`)}
      </select>
    </span>
    ${s.length?a`<select
            class="kind"
            aria-label="Art"
            @change=${m=>{let f=m.target.value;We(e,t,r,f==="__temp"?{t:n.t,temp:D(n)?Ps:n.temp}:{t:n.t,preset:f})}}
          >
            <option value="__temp" ?selected=${!D(n)}>Temperatur</option>
            ${s.map(m=>a`<option value=${m} ?selected=${D(n)&&n.preset===m}>
                  ${N({t:"",preset:m},i)}
                </option>`)}
          </select>`:d}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${o}:${l} löschen"
      @click=${()=>{We(e,t,r,null)}}
    >
      ${b("close")}
    </button>
    ${D(n)?d:a`<span class="slbl">Temperatur</span>
            <div class="stepper">
              <button
                aria-label="kälter"
                @click=${()=>{c(-e.config.step)}}
              >
                ${b("minus")}
              </button>
              <input
                class="tval"
                inputmode="decimal"
                aria-label="Temperatur"
                value=${A(n.temp)}
                @change=${m=>{let f=parseFloat(m.target.value.replace(",","."));Number.isNaN(f)?e.requestUpdate():We(e,t,r,{t:n.t,temp:Ts(e,f)})}}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${()=>{c(e.config.step)}}
              >
                ${b("plus")}
              </button>
            </div>`}
    ${u?.t===n.t?a`<div class="dhint">
            ${b("pencil")}<span>gezogen, vorher ${u.before}</span>
            <button class="link small" @click=${h}>Rückgängig</button>
          </div>`:d}
  </div>`}function Yo(e,t){let n=e.editSlots(t),r=n[n.length-1],s=r?j(Math.min(q(r.t)+60,1439)):"12:00";n.push(r&&D(r)?{t:s,preset:r.preset}:{t:s,temp:r&&!D(r)?r.temp:Ps}),Mt(n),e.requestUpdate()}function qo(e,t,n){let r=e.copyTargets[t]??=new Set;return a`<div class="copy">
    <span class="lbl">${R[n]} kopieren nach</span>
    <div class="chips">
      ${R.map((s,i)=>a`<button
            class="chip ${r.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{r.has(i)?r.delete(i):r.add(i),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(jo).map(([s,i])=>a`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!r.size}
        @click=${()=>{let s=e.draft(t),i=s.days[n]??[];for(let o of r)s.days[o]=Ae(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function Vn(e,t,n){let r=e.edit[t];if(!r)return a``;let s=e.now,{day:i}=r,o=r.date!==null,l=r.date?O(r.date):Z(i,s),p=S(Z(i,s))===S(l),c=Oe(l,e.holidays),u=o?n.exceptions[r.date??""]??He(n,l,e.holidays):n.days[i]??[],h=p?a`<div class="seg-ctl">
        <button
          class=${o?"":"on"}
          aria-pressed=${o?"false":"true"}
          @click=${()=>{e.edit[t]={day:i,date:null},e.requestUpdate()}}
        >
          Jeden ${Q[i]}
        </button>
        <button
          class=${o?"on":""}
          aria-pressed=${o?"true":"false"}
          @click=${()=>{e.openEdit(t,i,S(Z(i,s)))}}
        >
          Nur ${nt(l,s)}
        </button>
      </div>`:a`<div class="ed-title">
        Ausnahme ${Q[E(l)]}, ${W(l)}${l.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${b("close")}
        </button>
      </div>`,m=o?a`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${Q[E(l)]},
          ${W(l)}${c?` (Feiertag: ${c})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let f=r.date??"",g=e.draft(t).exceptions;delete g[f],e.edit[t]=S(Z(i,s))===f?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:qo(e,t,i);return a`<div class="editor ${o?"ex":""}">
    ${h}
    ${!o&&e.holidays.weekday===i?a`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:d}
    ${u.length?u.map((f,g)=>Wo(e,t,f,g)):a`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{Yo(e,t)}}
    >
      ${b("plus")}Zeitfenster
    </button>
    ${m}
  </div>`}function Ms(e,t,n){let r=e.edit[t],s=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(p,c)=>F(i,c)).filter(p=>!s.includes(S(p))),l=r?.date&&S(Z(r.day,i))!==r.date;return a`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${s.length?s.map(p=>a`<button
                  class="chip exchip ${r?.date===p?"on":""}"
                  @click=${()=>{e.openEdit(t,E(O(p)),p)}}
                >
                  ${b("pencil")}${nt(O(p),i)}
                </button>`):a`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${p=>{let c=p.target,u=c.value;c.value="",u&&e.openEdit(t,E(O(u)),u)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(p=>a`<option value=${S(p)}>
              ${R[E(p)]}, ${W(p)}${Lt(p,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${l?Vn(e,t,n):d}`}function Ls(e,t,n,r){let s=e.edit[t];if(!s)return a``;let i=e.now,o=e.data?.rooms[t],l=e.isDirty(t),p=e.busy[t]??!1,c=s.date?O(s.date):Z(s.day,i),u=s.date?n.exceptions[s.date]??He(n,c,e.holidays):n.days[s.day]??[],h=s.date?E(c):s.day,m=s.date?n:{...n,exceptions:{}},f=s.date?e.timeline:{...e.timeline,holidays:Pt},g=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()},y=()=>{if(!l){g();return}Pn(e,`Änderungen am Plan für ${e.name(t)} verwerfen?`,"Änderungen verwerfen").then($=>{$&&g()})};return a`<div class="week editing">
    <div class="tabs" role="tablist" aria-label="Wochentag">
      ${R.map(($,_)=>a`<button
            role="tab"
            class="tab ${_===h?"on":""}"
            aria-selected=${_===h?"true":"false"}
            aria-label=${Q[_]??$}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:_,date:null},e.requestUpdate()}}
          >
            ${$}
          </button>`)}
    </div>
    ${Rs(e,t,m,f,c,u)}
    ${Vn(e,t,n)} ${Ms(e,t,n)}
    <details class="more">
      <summary>${b("dots-horizontal")}Mehr</summary>
      <div class="morebody">
        <select
          aria-label="Wochenplan übernehmen"
          @change=${$=>{let _=$.target;_.value&&(e.draft(t).days=structuredClone(e.plan(_.value).days)),_.value="",e.requestUpdate()}}
        >
          <option value="">Wochenplan übernehmen von …</option>
          ${r.filter($=>$!==t).map($=>a`<option value=${$}>${e.name($)}</option>`)}
        </select>
        ${o&&e.isAdmin?a`<button
                class="btn danger"
                @click=${()=>{Pn(e,`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,"Plan löschen").then($=>{$&&(delete e.drafts[t],e.save(t,null))})}}
              >
                ${b("delete-outline")}Plan löschen
              </button>`:d}
      </div>
    </details>
    <div class="footbar">
      <button class="btn" @click=${y}>Abbrechen</button>
      <button
        class="btn primary savebtn"
        ?disabled=${!(l||!o)||p}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${p?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}var zs="Vorlage – nicht aktiv";function ct(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function Gt(e,t,n,r,s){return{hasPlan:!!e.rooms[n],offlineSince:e.thermostats_offline[n],unavailableSince:Le.includes(t.state)?t.last_changed:void 0,absenceEnd:it(e.absences,r)?.end,now:r,presetTemps:s}}function Ds(e,t){let n=T(e);return`bis ${S(n)===S(t)?"":`${R[E(n)]} `}${J(e)}`}function Vs(e,t){return{badge:{kind:"offline",icon:"alert",text:`offline seit ${he(e,t)}`,hint:"Thermostat offline – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist."}}}function Zo(e,t){let n=Cn(e);return`bis ${S(n)===S(t)?"":`${R[E(n)]} `}${e.slice(11,16)}`}function Ns(e,t){if(t.absenceEnd)return e===null?"Geplante Abwesenheit gilt erst nach „Manuell beenden“":`danach geplante Abwesenheit ${Zo(t.absenceEnd,t.now)}`}function It(e,t){let{now:n,presetTemps:r}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return Vs(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:zs}};switch(e.status){case"offline":return Vs(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:zs}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{note:Ns(e.until,t),badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${J(e.until??"")}`},reset:"Boost beenden"};case"manual":return{note:Ns(e.until,t),badge:{kind:"hand",icon:"hand-back-right",text:e.until===null?"Manuell, ohne Ende":`Manuell ${Ds(e.until,n)}`},reset:"Manuell beenden"};case"absence":{let s=ct(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:e.until?Ds(e.until,n):"Geplante Abwesenheit"},current:{slot:s,label:N(s,r)}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let s=ct(e.target),i={current:{slot:s,label:N(s,r)}};if(e.next_at){let o=T(e.next_at),l=En(o,n)>0?`${R[E(o)]} `:"ab ";i.next=`${l}${J(e.next_at)} ${N(ct(e.next_target),r)}`}return i}}}var Go={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Geplante Abwesenheit",away:"Abwesend",offline:"Offline",paused:"Pausiert",no_plan:"Kein Plan"},Nn=e=>Go[e]??e;var Ye=864e5,Os=36e5,Us=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function G(e){let t=e-Us(T(e));for(let n=0;n<2;n++){let r=T(t),s=r.getHours()*60+r.getMinutes();if(s===0&&r.getSeconds()===0)break;s>720&&(s-=1440),t-=s*6e4}return t}function On(e){return G(G(e)-6*Ye+2*Os)}var Un=e=>G(G(e)+Ye+2*Os);function Te(e,t){if(t>=1440)return Un(e);let n=e+t*6e4;for(let r=0;r<2;r++){let s=T(n),i=t-(s.getHours()*60+s.getMinutes());if(i===0)break;n+=i*6e4}return n}function Bs(e,t,n){let r={},s=(p,c)=>{let u=Math.max(p,t);for(;u<c;){let h=T(u),m=Ye-Us(h),f=Math.min(c,u+Math.max(m,1e3)),g=S(h);r[g]=(r[g]??0)+(f-u),u=f}},i=null,o=!1,l=null;for(let p of e){let c=p.lu!==void 0?p.lu*1e3:Date.parse(p.last_updated??p.last_changed??""),u=p.a??p.attributes;u&&"hvac_action"in u&&(l=u.hvac_action);let h=p.s??p.state??"",m=l==="heating"&&!Le.includes(h)&&h!=="off";i!==null&&o&&s(i,c),i=c,o=m}return i!==null&&o&&s(i,n),{days:r,rows:e.length}}function Ks(e,t){return Array.from({length:7},(n,r)=>{let s=F(t,r-6);return{date:s,ms:e.days[S(s)]??0}})}var Io=["temperature","current_temperature","hvac_action"];function Xo(e){return e.map(t=>{let n=t.a??t.attributes??{},r={};for(let i of Io)i in n&&(r[i]=n[i]);return{lu:t.lu??Date.parse(t.last_updated??t.last_changed??"")/1e3,s:t.s??t.state??"",a:r}})}async function js(e,t,n,r){let s=r==="7d"?On(n):G(n),i=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return{rows:Xo(i[t]??[]),start:s}}function Ws(e,t){return{from:e==="today"?G(t):On(t),to:Un(t)}}var Jo=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),Fs=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function Bn(e,t,n,r){let s=Math.max(e,n),i=Math.min(t,r);return i>s?[s,i]:null}function Qo(e,t,n,r){let s=Math.min(n,r),i=[],o=[],l=[],p=null,c=0,u=null,h=[],m=null,f=null,g=null,y=x=>{if(p===null)return;let k=Bn(c,x,t,s);k&&i.push({from:k[0],to:k[1],v:p})},$=x=>{if(u===null)return;let k=Bn(u,x,t,s);k&&l.push(k),u=null},_=x=>{let k=h[h.length-1];k&&(k.t<x&&h.push({t:x,v:k.v}),o.push(h)),h=[]};for(let x of e){let k=Jo(x);if(Number.isNaN(k)||k>s)continue;let w=x.a??x.attributes??{};"temperature"in w&&(m=w.temperature),"current_temperature"in w&&(f=w.current_temperature),"hvac_action"in w&&(g=w.hvac_action);let H=x.s??x.state??"",v=Le.includes(H),P=v?null:Fs(m);P!==p&&(y(k),p=P,c=k);let M=!v&&H!=="off"&&g==="heating";M&&u===null?u=k:M||$(k);let L=v?null:Fs(f);L===null?_(k):k>=t?h[h.length-1]?.v!==L&&h.push({t:k,v:L}):h=[{t,v:L}]}return y(s),$(s),_(s),{from:t,to:n,now:r,soll:i,ist:o,heating:l}}function Ys(e,t,n,r,s,i,o){if(!e)return[];let l=[];for(let p of Ee(e,t,r)){let c=p.slot;if(!c)continue;let u=D(c)?s[c.preset]:c.temp;if(u===void 0)continue;let h=Bn(Te(n,p.from),Te(n,p.to),i,o);h&&l.push({from:h[0],to:h[1],v:u})}return l}function qs(e,t,n,r,s=[]){let i=Qo(e,t,n,r),o=[...i.soll.map(l=>l.v),...s.map(l=>l.v),...i.ist.flatMap(l=>l.map(p=>p.v))];return{...i,planned:s,min:o.length?Math.min(...o):18,max:o.length?Math.max(...o):22}}function Xt(e,t){let n=Math.floor(e-.5),r=Math.ceil(t+.5);if(r-n<4){let o=4-(r-n);n-=Math.floor(o/2),r+=Math.ceil(o/2)}let s=r-n>8?2:1;n=Math.floor(n/s)*s,r=Math.ceil(r/s)*s;let i=[];for(let o=n;o<=r;o+=s)i.push(o);return{lo:n,hi:r,ticks:i}}function Zs(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function Gs(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!r||!s||t<r.t||t>s.t)continue;let i=r.v;for(let o of n){if(o.t>t)break;i=o.v}return i}return null}var se=le`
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
`;var Kn=36e5,ea=6e4,U={left:34,right:12,top:12,bottom:46},ta=[{id:"today",label:"Heute"},{id:"7d",label:"7 Tage"}],jn=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function Is(e,t,n){let r="",s=null;for(let i of e){let o=s!==null&&Math.abs(s-i.from)<1e3;r+=`${o?"L":r?" M":"M"}${t(i.from).toFixed(1)},${n(i.v).toFixed(1)} L${t(i.to).toFixed(1)},${n(i.v).toFixed(1)}`,s=i.to}return r}function na(e){let t=T(e);return`${R[E(t)]} ${C(t.getHours())}:${C(t.getMinutes())}`}var Jt=class extends z{constructor(){super(...arguments);this.history=[];this.range="today";this.planned=[];this.width=300;this.hover=null;this.memoKey="";this.data=null;this.memoNow=0;this.frame=0;this.pending=null;this.current={from:0,to:1}}static{this.styles=se}static get properties(){return{history:{attribute:!1},range:{attribute:!1},planned:{attribute:!1},width:{type:Number},hover:{state:!0}}}willUpdate(n){let s=`${Math.floor(Date.now()/ea)}|${this.range}|${JSON.stringify(this.planned)}`;if(n.has("history")||s!==this.memoKey||!this.data){let i=Date.now(),{from:o,to:l}=Ws(this.range,i);this.current={from:o,to:l},this.memoNow=i,this.memoKey=s,this.data=qs(this.history,o,l,i,this.planned)}}disconnectedCallback(){super.disconnectedCallback(),cancelAnimationFrame(this.frame)}moveHover(n){this.pending=n,!this.frame&&(this.frame=requestAnimationFrame(()=>{this.frame=0,this.hover=this.pending}))}render(){let n=this.data;if(!n)return a``;let{from:r,to:s}=this.current,i=this.memoNow,o=this.range,l=Math.max(260,this.width),p=l<420?190:210,c=l-U.left-U.right,u=p-U.top-U.bottom,h=Xt(n.min,n.max),m=v=>U.left+(v-r)/(s-r)*c,f=v=>U.top+(1-(v-h.lo)/(h.hi-h.lo))*u,g=this.hover,y=[];if(o==="today")for(let v=0;v<=8;v++){let P=v*3,M=Te(r,P*60);y.push(V`<line class="cg" x1=${m(M)} x2=${m(M)} y1=${U.top} y2=${U.top+u} />
        <text class="cx" x=${m(M)} y=${p-26} text-anchor="middle">${P}</text>`)}else for(let v=0;v<=7;v++){let P=v===7?s:Te(G(r+v*Ye+2*Kn),0);if(y.push(V`<line class="cg" x1=${m(P)} x2=${m(P)} y1=${U.top} y2=${U.top+u} />`),v<7){let M=v===6?s:Te(G(r+(v+1)*Ye+2*Kn),0),L=R[E(T(P+12*Kn))];y.push(V`<text class="cx" x=${m((P+M)/2)} y=${p-26} text-anchor="middle">${L}</text>`)}}let $=h.ticks.map(v=>V`<text class="cy" x=${U.left-6} y=${f(v)+3.5} text-anchor="end">${v}°</text>`),_=n.ist.map(v=>V`<path class="ist" d=${jn(v.map(P=>({x:m(P.t),y:f(P.v)})))} />`),x=p-16,k=n.heating.map(([v,P])=>V`<rect class="heat" x=${m(v)} y=${x} width=${Math.max(2,m(P)-m(v))} height="4" rx="2"><title>Thermostat heizt</title></rect>`),w=i>=r&&i<=s,H=`Soll und Ist ${o==="today"?"heute":"der letzten 7 Tage"}`;return a`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${ta.map(v=>a`<button
                class=${o===v.id?"on":""}
                aria-pressed=${o===v.id?"true":"false"}
                @click=${()=>{this.dispatchEvent(new CustomEvent("range-change",{detail:v.id}))}}
              >
                ${v.label}
              </button>`)}
        </div>
      </div>
      <svg
        class="csvg"
        viewBox="0 0 ${l} ${p}"
        width=${l}
        height=${p}
        role="img"
        aria-label=${H}
        @pointermove=${v=>{let P=v.currentTarget.getBoundingClientRect(),M=(v.clientX-P.left)/P.width*l,L=r+(M-U.left)/c*(s-r);this.moveHover(L>=r&&L<=Math.min(s,i)?L:null)}}
        @pointerleave=${()=>{this.moveHover(null)}}
      >
        ${y}${$}
        <path class="soll plan" d=${Is(n.planned,m,f)} />
        <path class="soll" d=${Is(n.soll,m,f)} />
        ${_}${k}
        ${w?V`<line class="cnow" x1=${m(i)} x2=${m(i)} y1=${U.top} y2=${U.top+u} />`:d}
        ${g!==null?ra(n,g,m,l,U.top,u):d}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${n.planned.length?a`<span><i class="lplan"></i>Plan (noch kommend)</span>`:d}
      </div>
      ${this.history.length?d:a`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`}
    </div>`}};function ra(e,t,n,r,s,i){let o=Zs(e.soll,t),l=Gs(e.ist,t),p=`${na(t)} · Soll ${A(o)}° · Ist ${A(l)}°`,c=p.length*7+14,u=Math.max(2,Math.min(r-c-2,n(t)-c/2));return V`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${s} y2=${s+i} />
    <g class="ctip"><rect x=${u} y="0" width=${c} height="20" rx="6" />
    <text x=${u+7} y="14">${p}</text></g>`}var sa=600*1e3;function Xs(e,t){let n=e.stats[t],r=e.chartRange[t]??"today",s=n?.range==="7d"||n?.range===r;if(!e.hass||n&&(n.loading||s&&Date.now()-n.at<sa))return;e.stats[t]={...n,loading:!0,at:n?.at??0};let i=Date.now();js(e.hass,t,i,r).then(({rows:o,start:l})=>{e.stats[t]={loading:!1,at:Date.now(),range:r,history:o,stats:Bs(o,l,i)},e.requestUpdate()},o=>{e.stats[t]={loading:!1,at:Date.now(),range:r,error:Y(o)},e.requestUpdate()})}function Js(e,t){let n=e.stats[t];if(n?.error)return a`<div class="stats sub">
      ${b("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let r=n?.stats,s=e.chartRange[t]??"today";if(!r||s==="7d"&&n.range!=="7d")return a`<div class="stats sub">${b("fire")} Heizdauer wird geladen …</div>`;if(!r.rows)return a`<div class="stats sub">
      ${b("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let i=Ks(r,e.now);if(s==="today")return a`<div class="stats">
      <div class="stxt">
        ${b("fire")} Heizdauer heute <b>${st(i[i.length-1]?.ms??0)}</b>
      </div>
    </div>`;let o=i.reduce((p,c)=>p+c.ms,0),l=i[i.length-1]?.ms??0;return a`<div class="stats">
    <div class="stxt">
      ${b("fire")} Heizdauer heute <b>${st(l)}</b> · 7 Tage <b>${st(o)}</b>
      <span class="sub">(Ø ${st(o/7)}/Tag)</span>
    </div>
  </div>`}function Qs(e,t){let n=e.stats[t],r=Date.now(),s=a`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;if(n?.error)s=d;else if(n?.stats&&n.history){let i=Ys(e.stored(t),e.now,G(r),e.holidays,e.presetTemps(t),r,Number.MAX_SAFE_INTEGER);s=a`<heizplan-chart
      .history=${n.history}
      .range=${e.chartRange[t]??"today"}
      .planned=${i}
      .width=${e.width-52}
      @range-change=${o=>{e.chartRange[t]=o.detail,e.requestUpdate()}}
    ></heizplan-chart>`}return a`${s}${Js(e,t)}`}function ei(e,t,n){let r=E(e);return R.map((s,i)=>{let o=Z(i,e),l=S(o);return{day:i,date:o,key:l,isToday:i===r,holiday:Oe(o,n),exception:t.exceptions[l]!==void 0}})}function ti(e,t){let n=[`${R[e.day]} ${W(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${Q[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}function ni(e,t,n,r,s,i,o){for(let{absence:c,part:u}of s)if(o>=u.from&&o<u.to){let h=`${A(fe(c,i))} °C`;return c.name?`${c.name} · ${h} (geplante Abwesenheit)`:`Geplante Abwesenheit · ${h}`}let l=Ee(t,e.date,n).find(c=>o>=c.from&&o<c.to);if(!l)return null;let p=l.to===1440?"24:00":j(l.to);return`${j(l.from)}–${p} · ${N(l.slot,r)}`}var ia=(e,t)=>`tip-${e.replace(/\W/g,"_")}-${t}`,oa=[3,6,9,12,15,18,21];function ri(e,t,n,r){let s=e.folds[t]??!1;return a`<details
    class="fold"
    ?open=${s}
    @toggle=${i=>{let o=i.currentTarget.open;o!==(e.folds[t]??!1)&&(e.folds[t]=o,e.requestUpdate())}}
  >
    <summary>${n}${b("chevron-down","fchev")}</summary>
    ${s?r():d}
  </details>`}function si(e,t,n,r){let s=e.now,i=e.data?.rooms[t],o=ei(s,n,e.holidays),l=F(s,1),p=e.data?.settings.boost_minutes??30;return a`<div class="week">
    ${r?Yt(e,t,"top"):d}
    <div class="wk">
      ${o.map((c,u)=>{let h=ti(c,e.holidays),m=Zt(e.timeline,t,c.date),f=m.length>0,g=e.weekPick?.entityId===t&&e.weekPick.day===c.day?e.weekPick:null,y=c.isToday?"Heute":Q[c.day]??"",$=g&&g.minute!==null?ni(c,n,e.holidays,e.presetTemps(t),m,t,g.minute):null,_=g&&g.minute!==null?g.minute/1440:0,x=()=>e.weekPick?.entityId===t&&e.weekPick.day===c.day,k=v=>{e.weekPick={entityId:t,day:c.day,minute:v},e.requestUpdate()},w=()=>{e.weekPick=null,e.requestUpdate()},H=v=>{let M=v.currentTarget.querySelector(".b")?.getBoundingClientRect(),L=M&&v.clientX>=M.left&&v.clientX<=M.right?Math.floor(qt(v.clientX,M.left,M.width)/15)*15:null;v.type==="pointerdown"&&v.pointerType!=="mouse"&&x()&&L===null?w():x()&&e.weekPick?.minute===L||k(L)};return a`<div
          class="wrow"
          @pointerdown=${H}
          @pointermove=${v=>{v.pointerType==="mouse"&&H(v)}}
          @pointerleave=${v=>{v.pointerType==="mouse"&&x()&&w()}}
        >
          <span
            class="d ${c.isToday?"today":""}"
            style="grid-row:${u+1}"
            tabindex="0"
            role="button"
            aria-label="${y}, ${h}"
            aria-expanded=${g?"true":"false"}
            @focus=${()=>{x()||k(null)}}
            @blur=${()=>{x()&&w()}}
            @keydown=${v=>{v.key==="Escape"&&e.weekPick?w():(v.key==="Enter"||v.key===" ")&&(v.preventDefault(),x()?w():k(null))}}
            >${R[c.day]}${c.holiday?a`<span class="mk hol">${b("calendar-star")}</span>`:d}${c.exception?a`<span class="mk exc">${b("pencil")}</span>`:d}${f?a`<span class="mk away">${b("bag-suitcase")}</span>`:d}</span
          >
          <div
            class="b ${c.isToday?"today":""}"
            style="grid-row:${u+1}"
            role="img"
            aria-label=${As(e.timeline,t,n,c.date,y)}
          >
            ${ge(e.timeline,t,n,c.date,{live:c.isToday,big:!0})}
            ${g?a`<span
                    class="tip rowtip"
                    id=${ia(t,c.day)}
                    role="tooltip"
                    style="left:${_*100}%;transform:translateX(-${_*100}%)"
                    >${h}${$?a`<br /><b>${$}</b>`:d}</span
                  >`:d}
          </div>
        </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${oa.map(c=>a`<i class="gl" style="left:${c/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${Fe()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,E(s),null)}}
      >
        ${b("pencil")}${i?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,E(s),S(s))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,E(l),S(l))}}
      >
        Morgen ändern
      </button>
      ${Wt(e,t)?a`<button
              class="btn"
              title="Boost für ${p.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${b("rocket-launch")}Boost
            </button>`:d}
    </div>
    ${ri(e,`${t}|history`,a`${b("chart-line")}Verlauf Soll/Ist`,()=>Qs(e,t))}
    ${ri(e,`${t}|manual`,a`${b("thermometer")}Preset jetzt wählen`,()=>$s(e,t))}
  </div>`}var Fn=17,ii=2*Math.PI*Fn,ai=3;function aa(e,t){let n=Number(e),r=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(r)?0:Math.max(0,Math.min(1,(r-n)/ai))}var oi="no_call_for_heat",la=["heating","preheating"];function li(e,t,n=!1){if(e)return{demand:Math.max(0,Math.min(1,e.demand/ai)),flame:e.heating,target:e.target_temperature??t.temperature??null,summer:e.blocked_by===oi};let r=t.temperature??null,s=t.heating_blocked_by,i=t.call_for_heat===!1||s===oi,o=!i&&!t.window_open&&!n&&!s;return{demand:o?aa(t.current_temperature,r):0,flame:o&&la.includes(t.hvac_action),target:r,summer:i}}function pi(e,t,n,r=!1){return a`<span
    class="ring ${n?"heating":""} ${r?"off":""}"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${Fn} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${Fn}
        stroke=${t}
        opacity=${e>0&&!r?1:0}
        stroke-dasharray="${ii*e} ${ii}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${n?`color:${t}`:""}
      >${b(r?"wifi-off":"fire")}</span
    >
  </span>`}function pa(e,t){return a`<span class="curpill" style="background:${t};color:${tt(t)}">${e}</span>`}function ca(e,t,n,r){let s=n.reset?a`<button
        class="endbtn"
        title=${n.reset}
        aria-label="${n.reset}: ${e.name(t)}"
        @click=${i=>{i.stopPropagation(),e.run(()=>e.api.resetOverride(t),t)}}
      >
        <span class="endbody">${b("close")}Beenden</span>
      </button>`:d;return a`${r}${n.badge?a`<span class="badge ${n.badge.kind}" title=${n.badge.hint??d}
          >${n.badge.icon?b(n.badge.icon):d}${n.badge.text}</span
        >`:d}${s}${n.note?a`<span class="sub">${n.note}</span>`:d}${n.current?pa(n.current.label,Ve(n.current.slot,e.scheme)):d}${n.next?a`<span class="sub">→ ${n.next}</span>`:d}`}async function ua(e,t){let n=e.drafts[t],r=n?.enabled,s={...Ae(e.plan(t)),enabled:!0};n&&(n.enabled=!0),await e.save(t,s,!e.edit[t]),e.error?(n&&r!==void 0&&(n.enabled=r),e.requestUpdate()):(e.info=n?`Plan für ${e.name(t)} übernommen und aktiviert.`:`Standardplan für ${e.name(t)} übernommen und aktiviert. Anpassen mit „Wochenplan bearbeiten“.`,e.requestUpdate())}function ci(e,t,n){let r=e.hass?.states[t];if(!r||!e.data)return a``;let s=e.data.rooms[t],i=e.plan(t),o=e.isDirty(t),l=!!e.expanded[t],p=e.now,c=s?.enabled??!1,u=li(e.data.heat[t],r.attributes,r.state==="off"),h=r.attributes.preset_mode??"none",m=i.exceptions[S(p)]!==void 0,f=Oe(p,e.holidays),g=e.data.settings.boost_minutes,y=()=>{e.expanded[t]=!l,e.requestUpdate()},$=It(e.data.decisions[t],Gt(e.data,r,t,e.now,e.presetTemps(t))),_=$.badge?.kind==="offline",x=!_&&e.manual.shown(t)!==void 0,k=a`${o?a`<span class="badge warn">ungespeichert</span>`:d}${m?a`<span class="badge ex">${b("pencil")}heute geändert</span>`:f&&s?a`<span class="badge ex">${b("calendar-star")}${f}</span>`:d}${r.attributes.window_open?a`<span class="badge win">${b("window-open-variant")}Fenster offen</span>`:d}${r.attributes.door_open?a`<span class="badge win">${b("door-open")}Tür offen</span>`:d}${u.summer?a`<span class="badge muted" title="Better Thermostat heizt nicht: draußen zu warm"
          >${b("weather-sunny")}Sommerbetrieb</span
        >`:d}`,w=e.name(t);return a`<div
    class="room ${l?"open":""} ${s&&!c?"paused":""} ${_?"offline":""} ${s?"":"template"}"
    data-room=${t}
  >
    <div class="head">
      <div class="ringcell" @click=${y}>
        ${pi(u.demand,Ve({t:"00:00",temp:u.target??20},e.scheme),u.flame&&!_,_)}
      </div>
      <div class="tt" @click=${y}>
        <div class="name" title=${w}>${w}</div>
      </div>
      <div class="temps" @click=${y}>
        <span class="big">${A(r.attributes.current_temperature)}°</span>
        <span class="sub"
          >${_?"zuletzt ":"Soll "}${A(_?r.attributes.temperature:e.manual.shown(t))}°${h!=="none"&&!_?` · ${ue(h)}`:""}</span
        >
      </div>
      <div class="status" @click=${y}>${ca(e,t,$,k)}</div>
      ${x?Yt(e,t,"head"):d}
      <div class="ctl">
        ${Wt(e,t)?a`<button
                class="icon boostbtn head-only"
                title="Boost für ${g.toFixed(0)} min"
                aria-label="Boost für ${w}"
                @click=${()=>{e.run(()=>e.api.boost(t),t)}}
              >
                ${b("rocket-launch")}
              </button>`:a`<span class="icon head-only slot-ph" aria-hidden="true"></span>`}
        ${je({checked:c,label:`Plan aktiv: ${w}`,title:s?c?"Plan pausieren":"Plan aktivieren":"Vorlage als Plan übernehmen und aktivieren",disabled:!!e.busy[t],onChange:()=>{let H=e.stored(t);if(!H){ua(e,t);return}H.enabled=!H.enabled;let v=e.drafts[t];v&&(v.enabled=H.enabled),e.save(t,H,!1)}})}
        <button
          class="icon chev"
          aria-label="${w} ${l?"zuklappen":"aufklappen"}"
          aria-expanded=${l?"true":"false"}
          @click=${y}
        >
          ${b(l?"chevron-up":"chevron-down")}
        </button>
      </div>
    </div>
    ${l?e.edit[t]?Ls(e,t,i,n):si(e,t,i,x):a`<div class="mini" @click=${y}>
            ${ge(e.timeline,t,i,p,{live:!0,big:!1,labels:!1})}
            ${Fe()}
          </div>`}
  </div>`}function Wn(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:Pt}function Qt(e,t,n,r){return{now:Rt(),scheme:n,width:r,holidays:Wn(t),presetTemps:s=>Be(e,t,s),absences:s=>t?.rooms[s]?.enabled?t.absences:null,override:s=>{let i=t?.decisions[s];return i?.status==="boost"||i?.status==="manual"?{until:i.until}:null}}}var Yn=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function da(e){let t="version"in e&&Yn(e.data)?e.data:e;return Yn(t.rooms)?Object.keys(t.rooms):null}function ui(e){try{let t=JSON.parse(e);return Yn(t)?t:null}catch{return null}}function di(e){let t=e?da(e):null;return e&&t?{rooms:t,data:e}:null}function ma(e){let t=di(ui(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let r=n.indexOf("{");if(r<0)continue;let s=di(ui(n.slice(r)));if(s)return s}return null}async function mi(e,t){try{let n=await e.api.exportData(),r=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(r),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=r,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([r],{type:"application/json"})),s.download=`heizplan-sicherung-${S(e.now)}.json`,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${Y(n)}`}e.requestUpdate()}function hi(e,t){e.importPreview=ma(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function ha(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${Y(n)}`}e.importing=!1,e.requestUpdate()}}var fi="/config/heizplan_backup",qn=`${fi}/heizplan_sicherung.log`;async function fa(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${Y(t)}`}e.requestUpdate()}async function ga(e){try{await navigator.clipboard.writeText(qn),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${qn}`}e.requestUpdate()}function ba(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function va(e){return a`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${fi}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${qn}</code>
        <button class="link" @click=${()=>{ga(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?a`<button class="primary small" @click=${ba}>
            File-Integration hinzufügen
          </button>`:d}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </details>`}function xa(e){if(!e)return"noch keine seit dem Start";let t=T(e);return Number.isNaN(t.getTime())?e:`${W(t)}${t.getFullYear()} ${J(e)}`}function gi(e,t,n){let r=e.importPreview,s=new Set(e.entities),i=e.hass?is(e.hass):[];return a`
    <div class="chips">
      <button class="chip" @click=${()=>{mi(e,!1)}}>
        ${b("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{mi(e,!0)}}>
        ${b("content-copy")}Kopieren
      </button>
      ${e.isAdmin?a`<label class="chip filebtn"
              >${b("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${o=>{let l=o.target,p=l.files?.[0];l.value="",p&&p.text().then(c=>{hi(e,c)})}}
            /></label>`:d}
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
              @click=${()=>{hi(e,e.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:d}
    ${r?a`<div class="imp">
            <div><b>${r.rooms.length} Pläne</b></div>
            <div class="chips">
              ${r.rooms.map(o=>a`<span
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
                @click=${()=>{ha(e)}}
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
          </div>`:d}
    <div class="srow">
      <span>Automatisch in Datei sichern</span
      >${re(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?a`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${Re(e,"backup_target",i,"– bitte wählen –")}
          </div>`:va(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${xa(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{fa(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var ie="1.2.2";function bi(e){let t=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(e.trim());return t?{core:[Number(t[1]),Number(t[2]),Number(t[3])],pre:t[4]?t[4].split("."):[]}:null}function ya(e,t){let n=bi(e),r=bi(t);if(!n||!r)return null;for(let s=0;s<3;s++){let i=n.core[s]??0,o=r.core[s]??0;if(i!==o)return i<o?-1:1}if(n.pre.length===0||r.pre.length===0)return n.pre.length===r.pre.length?0:n.pre.length===0?1:-1;for(let s=0;s<Math.max(n.pre.length,r.pre.length);s++){let i=n.pre[s],o=r.pre[s];if(i===void 0)return-1;if(o===void 0)return 1;if(i===o)continue;return(/^\d+$/.test(i)&&/^\d+$/.test(o)?Number(i)<Number(o):i<o)?-1:1}return 0}function vi(e,t=ie){if(t==="dev"||e==="")return null;let n=ya(t,e);return n===null||n===0?null:n<0?"reload":"restart"}var wa={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function $a(e,t,n){let r=s=>s?"an":"aus";switch(e){case"abw":return`${r(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return wa[t.override_mode]??`${A(t.override_hours)} h`;case"pre":return t.preheat?`an · ${A(t.preheat_km)} km`:"aus";case"win":{let s=[t.window_notice?"Fenster/Türen":"",t.outage_notice?"Ausfall":""].filter(Boolean);return s.length?s.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${R[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function _a(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function ve(e,t,n,r,s){let i=_a(e,n);return a`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${r}</span
      ><span class="sinfo">${$a(n,t.settings,t.order)}</span
      >${b("chevron-down","gchev")}
    </button>
    <div class="sbody">${s}</div>
  </div>`}function Sa(e,t){let n=e.hass,r=n?Ot(n):[],s=t.persons.filter(l=>r.includes(l)),i=s.length?s:r,o=l=>{let p=i.includes(l)?i.filter(c=>c!==l):[...i,l];p.length&&Ce(e,{persons:p.length===r.length?[]:p})};return a`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${re(e,"presence_auto","Abwesend automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${r.length?r.map(l=>{let p=i.includes(l);return a`<button
                  class="chip person ${p?"on":""}"
                  title=${p?"zählt für „Abwesend“":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(l)}}
                >
                  <span class="pdot ${n?.states[l]?.state==="home"?"home":""}"></span>${n?.states[l]?.attributes.friendly_name??l}
                </button>`}):a`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${s.length?d:a`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${X(e,"away_delay_minutes")}
    </div>
    <div class="srow col">
      <span>Wenn abwesend</span>${jt(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?a`<div class="srow">
            <span>Absenktemperatur</span>${X(e,"away_temperature")}
          </div>`:d}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function ka(e,t){return a`
    <div class="srow col">
      <span>Gilt</span>${jt(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?a`<div class="srow"><span>Dauer</span>${X(e,"override_hours")}</div>`:d}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function Aa(e,t){let n=e.hass,r=n?Qr(n):[],s=r.map(p=>({value:p,label:n?.states[p]?.attributes.friendly_name??p})),i=n?.states[t.preheat_sensor],o=e.data?.preheat_direction_sensor??"",l=n?.states[o]?.state;return a`
    <div class="srow">
      <span>Aktiv</span>${re(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?d:a`<div class="sub warnt">Wirkt nur mit „Abwesend automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${Re(e,"preheat_sensor",s,"– bitte wählen –")}
      ${i?a`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${Rr[l??""]??l??"–"}</span
            >`:r.length?d:a`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?a`<span class="sub">Richtung: <code>${o}</code></span>`:d}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${X(e,"preheat_km")}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function Ha(e,t){let n=e.hass,r=n?ns(n):[],s=n?rs(n):[],i=n?.states[t.outdoor_sensor],o=i?t.outdoor_sensor.startsWith("weather.")?i.attributes.temperature:i.state:void 0,l=n?ts(n,t.notify_action,t.notify_entities):[];return a`
    <div class="sub">
      Aktion: Nachricht mit Tasten, wird zurückgezogen. Entitäten: einfache Nachricht, z. B. für
      Telegram/E-Mail.
    </div>
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${Re(e,"notify_action",n?es(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${r.length?r.map(p=>{let c=t.notify_entities.includes(p.value);return a`<button
                  class="chip ${c?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{Ce(e,{notify_entities:c?t.notify_entities.filter(u=>u!==p.value):[...t.notify_entities,p.value]})}}
                >
                  ${p.label}
                </button>`}):a`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
      ${l.length?a`<span class="sub warnt" role="alert"
              >${b("alert")}
              ${r.filter(p=>l.includes(p.value)).map(p=>p.label).join(", ")}
              gehört zum selben Telefon wie die Aktion. Dorthin sendet Heizplan nur die Aktion,
              damit nichts doppelt ankommt.</span
            >`:d}
    </div>
    <div class="sub2">${b("window-open-variant")} Fenster und Türen offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster oder offener Tür</span
      >${re(e,"window_notice","Hinweis bei offenem Fenster oder offener Tür")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${X(e,"window_minutes")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span>${X(e,"window_snooze_minutes")}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${Re(e,"outdoor_sensor",s,"keine – immer melden")}
      ${o!==void 0?a`<span class="sub">aktuell ${A(Number(o))} °C</span>`:d}
    </div>
    ${t.outdoor_sensor?a`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span>${X(e,"window_outdoor_max")}
          </div>`:d}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster oder die Tür zu ist.
    </div>
    <div class="sub2">${b("alert")} Thermostat offline</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${re(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${X(e,"outage_minutes")}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function Ea(e,t){let n=t.settings,r=e.hass?ss(e.hass):[],s=S(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=s).sort(([o],[l])=>o.localeCompare(l)).slice(0,4).map(([o,l])=>`${nt(O(o),e.now)} ${l}`).join(" · ");return a`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${re(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${Re(e,"holiday_calendar",r,"– bitte wählen –")}
      ${r.length?d:a`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${jt(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?a`<div class="sub">Nächste: ${i}</div>`:d}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function Ca(e){return a`
    <div class="srow"><span>Dauer</span>${X(e,"boost_minutes")}</div>
    <div class="srow"><span>Temperatur</span>${X(e,"boost_temperature")}</div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function Ra(e,t){if(Array.isArray(e.config.entities))return a`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,r=n?.list??e.entities,s=(o,l)=>{e.setOrder(Zr(r,o,l))},i=(o,l)=>{let p=o.currentTarget,c=p.closest(".olist");if(!c||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault(),p.setPointerCapture(o.pointerId);let u=[...r];e.orderDrag={entityId:l,list:u},e.requestUpdate();let h=f=>{let y=[...c.querySelectorAll(".orow")].map(_=>{let x=_.getBoundingClientRect();return x.top+x.height/2}),$=Gr(e.orderDrag?.list??u,l,Ss(f.clientY,y));e.orderDrag&&$.some((_,x)=>_!==e.orderDrag?.list[x])&&(e.orderDrag={entityId:l,list:$},e.requestUpdate())},m=()=>{if(p.removeEventListener("pointermove",h),p.removeEventListener("pointerup",m),p.removeEventListener("pointercancel",m),p.removeEventListener("lostpointercapture",m),!e.orderDrag)return;let f=e.orderDrag.list;e.orderDrag=null,f.some((g,y)=>g!==u[y])?e.setOrder(f):e.requestUpdate()};p.addEventListener("pointermove",h),p.addEventListener("pointerup",m),p.addEventListener("pointercancel",m),p.addEventListener("lostpointercapture",m)};return a`<div class="olist" role="list">
      ${r.map((o,l)=>a`<div
            class="orow ${n?.entityId===o?"lift":""}"
            role="listitem"
            data-entity=${o}
          >
            <button
              class="ohandle"
              aria-label="${e.name(o)} verschieben (Pfeiltasten oder ziehen)"
              aria-keyshortcuts="ArrowUp ArrowDown"
              @pointerdown=${p=>{i(p,o)}}
              @keydown=${p=>{let c=p.key==="ArrowUp"?-1:p.key==="ArrowDown"?1:0;c&&(p.preventDefault(),s(o,c))}}
            >
              ${b("drag")}
            </button>
            <span class="oname">${e.name(o)}</span>
            ${n?.entityId===o?a`<span class="sub">wird verschoben …</span>`:d}
            <span class="oact">
              <button
                class="icon"
                title="nach oben"
                aria-label="nach oben"
                ?disabled=${l===0}
                @click=${()=>{s(o,-1)}}
              >
                ${b("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${l===r.length-1}
                @click=${()=>{s(o,1)}}
              >
                ${b("arrow-down")}
              </button>
            </span>
          </div>`)}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!t.order.length} @click=${()=>{e.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function xi(e,t){let n=t.settings;return a`<div class="settings">
    ${e.isAdmin?d:a`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${ve(e,t,"abw","Abwesend",Sa(e,n))}
    ${ve(e,t,"man","Manuelle Änderungen",ka(e,n))}
    ${ve(e,t,"pre","Vorheizen bei Heimkehr",Aa(e,n))}
    ${ve(e,t,"win","Benachrichtigungen",Ha(e,n))}
    ${ve(e,t,"ft","Feiertage",Ea(e,t))}
    ${ve(e,t,"boost","Boost",Ca(e))}
    ${ve(e,t,"ord","Reihenfolge der Räume",Ra(e,t))}
    ${ve(e,t,"bak","Sicherung",gi(e,t,n))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${ie} · Integration ${t.version}</span>
      <button
        class="btn primary"
        @click=${()=>{e.showSettings=!1,e.requestUpdate()}}
      >
        ${b("check")}Fertig
      </button>
    </div>
  </div>`}var Ta={reload:"Neue Version installiert – bitte Seite neu laden.",restart:"Neue Version installiert – bitte Home Assistant neu starten."},Pa="In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.";function en(e,t=!0){return a`<div class="alert">
    <span>${e}</span>
    ${t?a`<button
            class="btn"
            @click=${()=>{location.reload()}}
          >
            ${b("reload")}Seite neu laden
          </button>`:d}
  </div>`}function xe(e,t=ie){let n=vi(e.version,t),r=n==="restart";if(I(e))return n?en(Ta[n],!r):d;let s=r?"Bitte Home Assistant neu starten.":`Lade die Seite neu. ${Pa}`;return en(`Die Karte passt nicht zur Version der Integration (Schnittstelle ${e.api_version}, erwartet ${1}). ${s}`,!r)}function Ma(e,t){return"state"in t?t.state:e?{...e,...t.patch}:void 0}var Zn=class{constructor(t,n=Er){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Map;this.close=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t,n=!1){return this.listeners.set(t,n),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{let n=Ma(this.snapshot.state,t);n&&this.publish({state:n,error:null},t.kinds.join()==="heat_source")},error:t=>{this.publish({state:this.snapshot.state,error:t})}}))}disconnect(){this.close?.(),this.close=null}publish(t,n=!1){this.snapshot=t;for(let[r,s]of[...this.listeners])(s||!n)&&r(t)}},yi=new WeakMap;function ut(e){let t=yi.get(e.connection);return t||(t=new Zn(e),yi.set(e.connection,t)),t.hass=e,t}var oe=class{constructor(t,n){this.host=t;this.options=n;this.unsubscribe=null;t.addController(this)}hostConnected(){this.options.clock&&(this.stopClock=Fr(()=>{this.host.requestUpdate()}));let t=this.options.onResize;t&&(this.resizeObserver=new ResizeObserver(n=>{t(n)}),this.resizeObserver.observe(this.host)),this.subscribe()}hostDisconnected(){this.stopClock?.(),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}observe(t){this.resizeObserver?.observe(t)}hassUpdate(t){let n=this.host.hass;return!t.has("hass")||!n?!1:(Kr(n.config.time_zone),ut(n),this.subscribe())}subscribe(){let t=this.host.hass;return this.unsubscribe||!t||!this.host.isConnected?!1:(this.unsubscribe=ut(t).subscribe(n=>{this.options.onSnapshot(n)},this.options.heatSource),!0)}};var wi={title:"Heizplan",min_temp:5,max_temp:30,step:.5},tn=class extends z{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...wi};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.manual=new Ft(this);this.orderDrag=null;this.dragging=null;this.weekPick=null;this.dragHint={};this.api=new ze(()=>this.hass);this.store=new oe(this,{clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&La(this.localOrder,n.state.order)&&(this.localOrder=null)),this.requestUpdate()}});this.signature=[];this.closeWeekPick=n=>{!this.weekPick||n.composedPath().some(s=>s instanceof Element&&s.classList.contains("wrow"))||(this.weekPick=null,this.requestUpdate())}}static{this.styles=se}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");let r={...wi,...n};if(Bt(r.min_temp,r.max_temp))throw new Error(Ut);this.config=r}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.closeWeekPick,!0)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("pointerdown",this.closeWeekPick,!0),this.manual.flush()}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.hass)return!0;let r=this.currentSignature();return!(r.length===this.signature.length&&r.every((s,i)=>s===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&this.manual.sync()}currentSignature(){let n=this.hass;return[n?.entities,n?.areas,n?.devices,...this.watchedEntities().map(r=>n?.states[r])]}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&this.folds[`${n}|history`]&&Xs(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),r=[...this.entities,...n],s=this.data?.settings;return this.showSettings&&this.hass&&s&&(r.push(...Ot(this.hass),s.preheat_sensor,this.data?.preheat_direction_sensor??""),r.push(s.outdoor_sensor)),r.filter(Boolean)}get scheme(){return Ct(this.config.farbschema)}get now(){return Rt()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){return Wn(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){let n=this.hass;if(!n)return[];let r=this.thermostatCandidates(n).filter(i=>n.states[i]);if(Array.isArray(this.config.entities))return r;let s=[this.candidates,this.order.join(),r.join()];return(!this.sorted||s.some((i,o)=>i!==this.sorted?.keys[o]))&&(this.sorted={keys:s,list:zt(r,this.order,i=>this.name(i))}),this.sorted.list}thermostatCandidates(n){let r=[this.config,n.entities,n.areas,n.devices],s=!this.candidates||r.some((i,o)=>i!==this.candidates?.keys[o]);if(this.config.all_climate&&!Array.isArray(this.config.entities)){let i=Xr(n,this.config);(s||i.join()!==this.candidates?.list.join())&&(this.candidates={keys:r,list:i})}else s&&(this.candidates={keys:r,list:Rn(n,this.config)});return this.candidates?.list??[]}name(n){return this.hass?ne(this.hass,n):n}presetTemps(n){return Be(this.hass,this.data,n)}get timeline(){return Qt(this.hass,this.data,this.scheme,this.width)}stored(n){let r=this.data?.rooms[n];return r?Ne(r,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Tt()}draft(n){return this.drafts[n]??=Ae(this.plan(n)),this.drafts[n]}isDirty(n){let r=this.drafts[n];if(!r)return!1;let s=this.stored(n);return!s||JSON.stringify(Ne(r,this.now))!==JSON.stringify(s)}editSlots(n){let r=this.edit[n],s=this.draft(n);return r?r.date?(s.exceptions[r.date]??=Ae(He(s,O(r.date),this.holidays)),s.exceptions[r.date]??[]):s.days[r.day]??[]:[]}openEdit(n,r,s){this.expanded[n]=!0,this.edit[n]={day:r,date:s},this.copyTargets[n]=new Set,delete this.dragHint[n],s&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return S(Z(n,this.now))}async run(n,r){r&&(this.busy[r]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(s){return this.error=`Fehlgeschlagen: ${Y(s)}`,!1}finally{r&&(this.busy[r]=!1),this.requestUpdate()}}async save(n,r,s=!0){await this.run(()=>r?this.api.setPlan(n,Ne(r,this.now)):this.api.deletePlan(n),n)&&s&&(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null,this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,r=n?a`${xe(n)}${I(n)?this.renderBody(n):d}`:this.connectionError?en(this.connectionError):this.renderLoading();return a`<ha-card> ${xs(this)} ${r} </ha-card>`}renderLoading(){return a`<div
      class="loading"
      role="status"
      aria-busy="true"
      aria-label="Heizplan wird geladen"
    >
      ${[0,1,2].map(()=>a`<div class="room skel" aria-hidden="true">
            <span class="sk ring"></span>
            <span class="sk line"></span>
            <span class="sk temp"></span>
          </div>`)}
    </div>`}renderEmpty(){return a`<div class="empty">
      <span class="eicon">${b("fire")}</span>
      <div class="etitle">Noch keine Thermostate</div>
      <p>
        Der Heizplan steuert Thermostate von Better Thermostat. Richte dort mindestens einen Raum
        ein, dann erscheint er hier automatisch.
      </p>
      ${this.isAdmin?a`<button
              class="btn primary"
              @click=${()=>{history.pushState(null,"","/config/integrations/dashboard/add?domain=better_thermostat"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}}
            >
              Better Thermostat einrichten
            </button>`:d}
      <div class="sub">
        Andere Thermostate zeigen: in der Kartenkonfiguration „Alle Klima-Entitäten statt nur Better
        Thermostat“ einschalten.
      </div>
    </div>`}renderBody(n){let r=this.entities;return a`
      ${this.showAbsences?bs(this,n):d}
      ${this.showSettings?xi(this,n):d} ${ys(this,n)}
      ${r.length?r.map(s=>ci(this,s,r)):this.renderEmpty()}
    `}};function La(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}var za=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(At).map(([e,t])=>({value:e,label:t.name}))}}}],Da={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},nn=class extends z{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return d;let{min_temp:t=5,max_temp:n=30}=this.config;return a`${Bt(t,n)?a`<ha-alert alert-type="error" role="alert">${Ut}</ha-alert>`:d}<ha-form
        .hass=${this.hass}
        .data=${this.config}
        .schema=${za}
        .computeLabel=${r=>Da[r.name]??r.name}
        @value-changed=${r=>{let s={...r.detail.value};for(let[i,o]of Object.entries(s))(o===""||Array.isArray(o)&&!o.length)&&delete s[i];this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}}
      ></ha-form>`}};var Pe="heizplan-timeline";function $i(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let s=ut(e).current.state;return s?n in s.rooms:!0}var qe=class{constructor(t){this.host=t;this.request=null}ensure(t,n,r,s){let i=`${r} ${n.join()}`,o=this.request;o?.scope===i&&Date.now()-o.at<3e5&&(o.failed||o.trigger===s)||this.load(t,n,r,{scope:i,trigger:s,at:Date.now(),failed:!1})}async load(t,n,r,s){this.request=s;let i=null;try{i=await t.callWS({type:"history/history_during_period",start_time:new Date(s.at-r).toISOString(),end_time:new Date(s.at).toISOString(),entity_ids:n,minimal_response:!0,no_attributes:!0,significant_changes_only:!1})}catch(o){s.failed=!0,console.warn("Heizplan: history not available",o)}this.request===s&&(this.data={rows:i},this.host.requestUpdate())}};var rn=36e5,Gn=12*rn;function sn(e,t,n){let r=[],s=(l,p,c)=>{if(p<=l)return;let u=r[r.length-1];u?.on===c?u.to=p:r.push({from:l,to:p,on:c})},i=t,o=null;for(let l of e){let p=Math.min(n,Math.max(t,(l.lu??0)*1e3));s(i,p,o),i=Math.max(i,p),o=l.s==="on"?!0:l.s==="off"?!1:null}return s(i,n,o),r}function on(e,t){if(!t)return e;let n=Date.parse(t.last_changed)/1e3;return n>(e[e.length-1]?.lu??0)?[...e,{s:t.state,lu:n}]:e}function Va(e){let t=0,n=[];e.forEach((s,i)=>{!s.on||e[i-1]?.on!==!1||(t+=1,e[i+1]?.on===!1&&n.push(s.to-s.from))});let r=n.reduce((s,i)=>s+i,0);return{starts:t,averageMinutes:n.length?r/n.length/6e4:null}}function Si(e){let{starts:t,averageMinutes:n}=Va(e),r=n===null?"":` · Ø ${Math.round(n)} min`;return`${t} ${t===1?"Start":"Starts"}${r}`}function ki(e,t){let n=[];for(let r=Math.ceil(e/rn)*rn;r<=t;r+=rn){let s=T(r).getHours();s%3===0&&n.push({at:r,label:`${String(s).padStart(2,"0")}:00`})}return n}var Na={hvac_off:"Ausgeschaltet",window:"Fenster offen",door:"Tür offen",no_call_for_heat:"Sommerbetrieb",devices_released:"Geräte freigegeben",valve_maintenance:"Ventilwartung",startup:"Startet"},_i=(e,t)=>Math.max(0,Math.floor((t-Date.parse(e))/6e4));function Ai(e,t,n){let r=e.thermostats_offline[t];if(r)return{tone:"offline",text:`offline seit ${he(r,T(n))}`};let s=e.windows_open[t];if(s)return{tone:"open",text:`Fenster offen · seit ${_i(s,n)} min`};let i=e.doors_open[t];if(i)return{tone:"open",text:`Tür offen · seit ${_i(i,n)} min`};let o=e.heat[t];return o?o.heating?{tone:"heat",text:o.demand>0?`heizt · ${A(o.demand)} K`:"heizt"}:o.blocked_by?{tone:"idle",text:Na[o.blocked_by]??o.blocked_by}:o.demand>0?{tone:"idle",text:`ruht · ${A(o.demand)} K unter Soll`}:o.target_temperature===null?{tone:"idle",text:"ruht"}:{tone:"ok",text:"Soll erreicht"}:{tone:"idle",text:"–"}}function In(e,t){return t?t.values.pump??t.values.flame===!0:e}function Hi(e,t){let n=t[0];if(!n)return null;let r=e.top+e.height,s=n.top>=r,i=(m,f)=>Math.round(m.top+m.height*f);if(s){let[m,f]=[e.left+14,e.left+28],g=i(n,.38),y=i(n,.62);return{stacked:s,main:{supply:`M${m} ${r}V${g}`,ret:`M${f} ${y}V${r}`},branches:t.map($=>({supply:`M${m} ${g}V${i($,.38)}H${$.left}`,ret:`M${$.left} ${i($,.62)}H${f}V${y}`})),pump:{x:m,y:r+16},labels:null}}let o=e.left+e.width,l=n.left-o,p=Math.round(o+l*.74),c=Math.round(o+l*.86),u=Math.round(e.top+e.height*.35),h=Math.round(e.top+e.height-30);return{stacked:s,main:{supply:`M${o} ${u}H${p}`,ret:`M${c} ${h}H${o}`},branches:t.map(m=>({supply:`M${p} ${u}V${i(m,.38)}H${m.left}`,ret:`M${m.left} ${i(m,.66)}H${c}V${h}`})),pump:{x:Math.round(o+l*.4),y:u},labels:{x:o+10,supplyY:u-22,returnY:h+10}}}var Xn={4:1,12:2,24:4},an={off:"Aus",observe:"Beobachten"},Jn={flow_min:"Vorlauf mindestens",flow_max:"Vorlauf höchstens",flow_base:"Grundwert des Vorlaufs (ohne Außentemperatur)",curve_slope:"Steigung der Heizkurve (mit Außentemperatur)",gain:"Zuschlag je Kelvin Raumbedarf",rise_lead:"Vorlaufzeit vor geplantem Anstieg"},Ei=e=>Object.fromEntries(et.map(t=>[t,String(e[t])]));function Ci(e,t,n){let r={};for(let i of et){let o=n[i].trim().replace(",","."),l=Number(o);if(o!==""&&l===e[i])continue;let p=Jn[i];if(o===""||!Number.isFinite(l))return{error:`„${p}“: Bitte eine Zahl eingeben.`};let{minimum:c,maximum:u}=St[i];if(l<c||l>u)return{error:`„${p}“ muss zwischen ${c.toLocaleString("de-DE")} und ${u.toLocaleString("de-DE")} liegen.`};r[i]=l}let s={...t,...r};return s.flow_min>s.flow_max?{error:"„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen."}:{values:r}}var Ri={proposal:["Vorschlag","Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Er wird nur angezeigt, nicht an die Therme geschickt."],foreign:["Raumregler","Lila Linie im Verlauf: der Vorlauf-Sollwert, den der Raumregler am eBUS (z. B. calorMATIC/VRT 350) per SetMode an die Therme schickt. Lücken bedeuten: der Raumregler sperrt das Heizen."],modulation:["Modulation","Angeforderte Brennerleistung in Prozent; 100 % ist die volle Heizleistung bis d.00. Bei ausgeschalteter Flamme ohne Bedeutung."],spread:["Spreizung","Vorlauf minus Rücklauf. Ist sie klein, nehmen die Heizkörper wenig Wärme ab: ein niedrigerer Vorlauf reicht."],block_time:["Sperrzeit d.02","Nach dem Abschalten wartet die Therme bis zu dieser Zeit, bevor der Brenner wieder zünden darf – ein Schutz gegen Takten. Die tatsächliche Dauer hängt vom Vorlauf-Sollwert ab."],postrun:["Pumpennachlauf","Nach Ende der Wärmeanforderung läuft die Pumpe so lange weiter und verteilt die Restwärme."],pump_mode:["Betriebsart der Pumpe","Bei „post_run“ läuft die Pumpe nur, wenn Wärme angefordert wird, und danach noch den Nachlauf."],knob:["Drehknopf","Vorlauf am Drehknopf der Therme. Wirksam ist der kleinere Wert aus Drehknopf und eBUS-Vorgabe."],flowset_max:["Max. Vorlauf d.71","Der höchste Vorlauf, der sich für den Heizbetrieb einstellen lässt."],partload:["Teillast d.00","Die maximale Leistung der Therme im Heizbetrieb."],starts:["Brennerstarts und kurze Läufe","Zündet der Brenner oft und läuft jeweils nur wenige Minuten, nennt man das Takten. Es kostet Gas und belastet die Therme."]};function B(e,t){return e==null?"–":`${A(e)} ${t}`}function Ti(e){if(!e)return"Noch kein Vorschlag";if(e.reason==="inactive")return"Heizplan ist aus";if(e.flow===null)return"Vorschlag: Therme sperren (kein Bedarf)";let t=e.reason==="rise"?" (vor geplantem Anstieg)":"";return`Vorschlag: Vorlauf ${B(e.flow,"°C")}${t}`}function Pi(e){return e?`Raumregler: ${e.blocked?"gesperrt":B(e.flow,"°C")}`:"Kein Raumregler am Bus"}function Mi(e,t){switch(e){case"short_cycling":{let n=t.device.partload_kw;return`Der Brenner taktet: viele kurze Läufe. Die Teillast (d.00${n===void 0?"":`, aktuell ${n.toLocaleString("de-DE")} kW`}) zu senken kann helfen – von Hand oder durch den Heizungsbauer.`}case"low_spread":return`Vor- und Rücklauf liegen nah beieinander (${A(t.spread)} K): ein niedrigerer Vorlauf reicht wahrscheinlich.`}}var Qn={flow:["sensor","boiler_flow"],return:["sensor","boiler_return"],proposal:["sensor","flow_proposal"],foreign:["sensor","controller_flow"],flame:["binary_sensor","burner"]};function Li(e,t,n,r,s){let i=u=>on(t[u]??[],n[u]),o=[],l=u=>{let h=e[u],m=[],f=null,g=0;for(let y of h?i(h):[]){let $=Math.min(s,Math.max(r,(y.lu??0)*1e3));f?.push({t:$,v:g});let _=Number.parseFloat(y.s??"");if(!Number.isFinite(_)||u==="foreign"&&_===0){f=null;continue}o.push(_),f||m.push(f=[]),f.push({t:$,v:_}),g=_}return f?.push({t:s,v:g}),m},p={flow:l("flow"),return:l("return"),proposal:l("proposal"),foreign:l("foreign")},c=e.flame?sn(i(e.flame),r,s).filter(u=>u.on).map(u=>[u.from,u.to]):[];return{from:r,to:s,lines:p,flame:c,min:o.length?Math.min(...o):30,max:o.length?Math.max(...o):50}}var dt=36e5,ae={left:34,right:8,top:8,bottom:22},ln=190,zi=[{id:"flow",label:"Vorlauf"},{id:"return",label:"Rücklauf"},{id:"proposal",label:"Vorschlag"},{id:"foreign",label:"Raumregler"}],Oa=le`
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
  .value:hover {
    text-decoration: underline;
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
  .csvg path {
    fill: none;
    stroke-width: 2;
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
  .params {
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
`,pn=class extends z{constructor(){super(...arguments);this.heading="Therme";this.width=360;this.connectionError=null;this.error=null;this.range=4;this.history=new qe(this);this.signature=[];this.form=null;this.api=new ze(()=>this.hass);this.store=new oe(this,{heatSource:!0,clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.entityOf=(n,r)=>{let s=this.hass?.entities;if(s)return this.lookup?.registry!==s&&(this.lookup={registry:s,entries:Object.values(s)}),te(this.lookup.entries,n,r)}}static{this.styles=[se,Oa]}static get properties(){return{hass:{attribute:!1},heading:{state:!0},data:{state:!0},width:{state:!0},connectionError:{state:!0},error:{state:!0},form:{state:!0},range:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.heading=n.title??"Therme"}static getStubConfig(){return{}}getCardSize(){return 10}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}shouldUpdate(n){return this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.data?!0:this.currentSignature().some((r,s)=>r!==this.signature[s])}currentSignature(){let n=this.curveEntities();return[this.hass?.entities,...Object.keys(Qn).map(r=>{let s=n[r];return s?this.hass?.states[s]:void 0})]}updated(){this.signature=this.currentSignature();let n=this.hass,r=this.data&&I(this.data)?this.data.heat_source:void 0;if(!n||!r||r.mode==="off")return;let s=this.curveEntities(),i=Object.values(s);i.length&&this.history.ensure(n,i,this.range*dt,s.flame?n.states[s.flame]?.state:void 0)}curveEntities(){let n={};for(let[r,[s,i]]of Object.entries(Qn)){let o=this.entityOf(s,i);o&&(n[r]=o)}return n}render(){let n=this.data,r=!n||I(n),s=r?n?.heat_source:void 0,i=this.error??this.connectionError;return a`<ha-card>
      <div class="top">
        <div class="h1">${this.heading}</div>
        ${s?this.renderControls(s):d}
      </div>
      ${i?a`<div class="alert" role="alert">${i}</div>`:d}
      ${s&&this.isAdmin?this.renderForm(s):d}
      ${r&&this.data?xe(this.data):d}
      ${this.renderBody(r,s)}
    </ha-card>`}get isAdmin(){return this.hass?.user?.is_admin??!1}renderForm(n){let r=this.form;return r?a`<form
      class="params"
      novalidate
      aria-label="Vorlauf-Parameter"
      @submit=${s=>{s.preventDefault(),this.saveParams(n.params)}}
    >
      <h3>Vorlauf-Parameter</h3>
      ${et.map(s=>{let i=Jn[s],{minimum:o,maximum:l,step:p,unit:c}=St[s];return a`<label>
          <span>${i}</span>
          <input
            type="number"
            inputmode="decimal"
            name=${s}
            min=${o}
            max=${l}
            step=${p}
            .value=${r.draft[s]}
            @input=${u=>{r.draft[s]=u.target.value}}
          />
          <span class="unit">${c}</span>
        </label>`})}
      ${r.error?a`<div class="alert" role="alert">${r.error}</div>`:d}
      <div class="actions">
        <button
          type="button"
          class="btn"
          @click=${()=>{this.form=null}}
        >
          Abbrechen
        </button>
        <button type="submit" class="btn primary" ?disabled=${r.saving}>Speichern</button>
      </div>
    </form>`:d}async saveParams(n){let r=this.form;if(!r)return;let s=Ci(r.initial,n,r.draft);if("error"in s){this.form={...r,error:s.error};return}if(!Object.keys(s.values).length){this.form=null;return}let i={...r,error:null,saving:!0};this.form=i;try{await this.api.setHeatSourceParams(s.values),this.form===i&&(this.form=null)}catch(o){this.form===i&&(this.form={...i,saving:!1,error:`Fehlgeschlagen: ${Y(o)}`})}}renderBody(n,r){return this.data?n?r?r.mode==="off"?a`<div class="sub">Heizplan liest und steuert die Therme nicht.</div>`:a`${this.renderProposal(r)}${Ua(r,this.entityOf)}
    ${this.renderChart()}${Ba(r,this.entityOf)}${Ka(r,this.entityOf)}
    ${r.recommendations.length?a`<h3>Empfehlungen</h3>
            <ul>
              ${r.recommendations.map(s=>a`<li>${Mi(s,r)}</li>`)}
            </ul>`:d}`:a`<div class="sub">
        Keine Therme eingerichtet – unter Einstellungen → Geräte &amp; Dienste → Heizplan → „Therme
        hinzufügen“.
      </div>`:xe(this.data):a`<div class="sub">Lädt …</div>`}renderControls(n){let r=te(Object.values(this.hass?.entities??{}),"select","heat_source_mode");return a`<div class="topctl">
      ${n.mode==="off"?d:a`<span class="badge ${n.connected?"muted":"offline"}"
              >${n.connected?"Verbunden":"Keine Verbindung"}</span
            >`}
      ${this.isAdmin?a`<button
              class="icon gear ${this.form?"on":""}"
              title="Vorlauf-Parameter ändern"
              aria-label="Vorlauf-Parameter ändern"
              aria-expanded=${this.form?"true":"false"}
              @click=${()=>{this.form=this.form?null:{initial:n.params,draft:Ei(n.params),error:null,saving:!1}}}
            >
              ${b("cog")}
            </button>`:d}
      <div class="seg-ctl" role="group" aria-label="Thermensteuerung">
        ${kr.mode.map(s=>a`<button
              class=${n.mode===s?"on":""}
              aria-pressed=${n.mode===s?"true":"false"}
              ?disabled=${!r}
              @click=${()=>{r&&n.mode!==s&&this.setMode(r,s)}}
            >
              ${an[s]}
            </button>`)}
      </div>
    </div>`}async setMode(n,r){this.error=null;try{await this.api.setHeatSourceMode(n,r)}catch(s){this.error=`Fehlgeschlagen: ${Y(s)}`}}renderProposal(n){let r=this.hass,s=n.proposal,i=r&&s?s.rooms.map(o=>ne(r,o)):[];return a`<div class="proposal">
      <div class="big">
        ${tr(Ti(s),this.entityOf("sensor","flow_proposal"))}
        ${er("proposal")}
      </div>
      ${i.length?a`<div class="sub">
              Bedarf: ${i.join(", ")} · größter Bedarf ${A(s?.kelvin)} K
            </div>`:d}
      <div>
        ${tr(Pi(n.foreign),this.entityOf("sensor","controller_flow"))}
        ${er("foreign")}
      </div>
    </div>`}renderChart(){let n=this.curveEntities(),r=a`<div class="vhead">
      <h3>Verlauf</h3>
      <div class="seg-ctl" role="group" aria-label="Zeitraum des Verlaufs">
        ${Object.keys(Xn).map(w=>{let H=Number(w);return a`<button
            type="button"
            class=${this.range===H?"on":""}
            aria-pressed=${this.range===H?"true":"false"}
            @click=${()=>{this.range=H}}
          >
            ${H} h
          </button>`})}
      </div>
    </div>`,s=this.history.data,i=Object.keys(n).length?s?s.rows?null:"Verlauf nicht verfügbar":"Lädt …":"Kein Verlauf verfügbar";if(i!==null||!s?.rows)return a`${r}
        <div class="sub">${i}</div>`;let o=Date.now(),l=Li(n,s.rows,this.hass?.states??{},o-this.range*dt,o),{from:p}=l,c=Math.max(260,this.width-34),u=c-ae.left-ae.right,h=ln-ae.top-ae.bottom,m=Xt(l.min,l.max),f=m.hi-m.lo>24?10:m.hi-m.lo>8?4:2,g=m.ticks.filter(w=>w%f===0),y=w=>ae.left+(w-p)/(o-p)*u,$=w=>ae.top+(1-(w-m.lo)/(m.hi-m.lo))*h,_=[];for(let w=Math.ceil(p/dt)*dt;w<=o;w+=dt)T(w).getHours()%Xn[this.range]===0&&_.push(w);let x=zi.filter(w=>n[w.id]),k=[...x.map(w=>w.label),...n.flame?["Brenner"]:[]];return a`${r}
      <div class="chart">
        <svg
          class="csvg"
          viewBox="0 0 ${c} ${ln}"
          width=${c}
          height=${ln}
          role="img"
          aria-label="Verlauf der letzten ${this.range} Stunden: ${k.join(", ")}"
        >
          ${l.flame.map(([w,H])=>V`<rect class="hflame" x=${y(w)} y=${ae.top} width=${y(H)-y(w)} height=${h} />`)}
          ${_.map(w=>V`<line class="cg" x1=${y(w)} x2=${y(w)} y1=${ae.top} y2=${ae.top+h} />
                <text class="cx" x=${y(w)} y=${ln-6} text-anchor="middle">${C(T(w).getHours())}:00</text>`)}
          ${g.map(w=>V`<text class="cy" x=${ae.left-6} y=${$(w)+3.5} text-anchor="end">${w}°</text>`)}
          ${zi.map(w=>l.lines[w.id].map(H=>V`<path class="h${w.id}" d=${jn(H.map(v=>({x:y(v.t),y:$(v.v)})))} />`))}
        </svg>
        <div class="legend">
          ${x.map(w=>a`<span><i class="h${w.id}"></i>${w.label}</span>`)}
          ${n.flame?a`<span><i class="hflame"></i>Brenner an</span>`:d}
        </div>
      </div>`}};function er(e){let[t,n]=Ri[e];return a`<button
      type="button"
      class="info"
      popovertarget="info-${e}"
      aria-label="Erklärung: ${t}"
    >
      ${b("information-outline")}
    </button>
    <div id="info-${e}" class="pop" popover role="note"><strong>${t}</strong>${n}</div>`}function tr(e,t,n){return t?a`<button
    type="button"
    class="value"
    aria-label=${n?`${n}: ${e}`:e}
    @click=${r=>{ot(r.currentTarget,t)}}
  >
    ${e}
  </button>`:e}var nr=e=>a`<dl class="grid">
    ${e.map(([t,n,r,s])=>a`<div>
          <dt>${t} ${r?er(r):d}</dt>
          <dd>${tr(n,s,t)}</dd>
        </div>`)}
  </dl>`,me=(e,t="")=>e==null?"–":`${e.toLocaleString("de-DE",{maximumFractionDigits:1})} ${t}`.trim();function Ua({values:e,knob:t},n){let r=e.flow!==null&&e.return!==null?e.flow-e.return:null,s=l=>n("sensor",l),i=l=>n("binary_sensor",l),o=l=>l===null?"–":l?"an":"aus";return a`<h3>Aktuelle Werte</h3>
    ${nr([["Vorlauf",B(e.flow,"°C"),void 0,s("boiler_flow")],["Rücklauf",B(e.return,"°C"),void 0,s("boiler_return")],["Spreizung",B(r,"K"),"spread",s("boiler_spread")],["Brenner",o(e.flame),void 0,i("burner")],["Heizungspumpe",o(e.pump),void 0,i("heat_source_pump")],["Modulation",me(e.modulation,"%"),"modulation",s("boiler_modulation")],["Wasserdruck",B(e.pressure,"bar"),void 0,s("boiler_pressure")],["Status",e.state_number===null?"–":`S.${e.state_number}`,void 0,s("boiler_state")],["Vorlauf-Soll der Therme",B(e.flow_desired,"°C"),void 0,s("boiler_flow_desired")],...t===null?[]:[["Drehknopf",B(t,"°C"),"knob"]]])}`}function Ba({stats:e},t){let n=r=>t("sensor",r);return a`<h3>Statistik</h3>
    ${nr([["Brennerstarts (24 h)",me(e.starts),"starts",n("burner_starts")],["Mittlere Laufzeit (24 h)",B(e.average_minutes,"min"),void 0,n("burner_run_time")],["Kurze Läufe (24 h, < 5 min)",me(e.short)],["Beobachtungsdauer",B(e.hours_observed,"Std.")]])}
    ${e.hours_observed<24?a`<div class="sub">Noch keine 24 Stunden beobachtet.</div>`:d}`}function Ka({device:e},t){let n=r=>t("sensor",r);return a`<h3>Einstellungen der Therme</h3>
    <div class="sub">Nur gelesen – Heizplan ändert keine Einstellungen der Therme.</div>
    ${nr([["Teillast d.00",me(e.partload_kw,"kW"),"partload",n("boiler_partload")],["Sperrzeit d.02",me(e.block_time,"min"),"block_time",n("boiler_block_time")],["Max. Vorlauf d.71",me(e.flowset_max,"°C"),"flowset_max",n("boiler_flow_max")],["Pumpe",e.pump_mode??"–","pump_mode"],["Pumpennachlauf",me(e.postrun,"min"),"postrun"],["Brennerstunden",me(e.burner_hours,"h"),void 0,n("boiler_burner_hours")],["Brennerstarts gesamt",me(e.starts_total),void 0,n("boiler_starts_total")]])}`}var ja=le`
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
  .pipes .flows {
    animation: flow 1s linear infinite;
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
    animation: spin 2s linear infinite;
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
`,Fa=a`<svg class="fire" width="28" height="35" viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 6-1-5 0-10 2-14z" />
  <path class="core" d="M12 14c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" />
</svg>`,Wa=a`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="2" y="4" width="26" height="18" rx="3" />
  <path d="M9 4v18M15 4v18M21 4v18" />
</svg>`,Ya=a`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="3" y="2" width="24" height="22" rx="2" />
  <path d="M15 2v22M3 13h24" />
</svg>`,cn=class extends z{constructor(){super(...arguments);this.connectionError=null;this.pipes=null;this.store=new oe(this,{heatSource:!0,clock:!0,onResize:()=>{this.measure()},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.layout="";this.signature=[];this.history=new qe(this)}static{this.styles=[se,ja]}static get properties(){return{hass:{attribute:!1},data:{state:!0},connectionError:{state:!0},pipes:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration")}static getStubConfig(){return{}}getCardSize(){return 12}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}disconnectedCallback(){super.disconnectedCallback(),this.layout=""}get lookup(){let n=this.hass,r=this.data;if(!n||!r)return{burner:void 0,flow:void 0,rooms:[]};let s=[r,n.entities,n.areas,n.devices];return(!this.cache||s.some((i,o)=>i!==this.cache?.keys[o]))&&(this.cache={keys:s,burner:r.heat_source?te(Object.values(n.entities),"binary_sensor","burner"):void 0,flow:r.heat_source?te(Object.values(n.entities),"sensor","boiler_flow"):void 0,rooms:Dt(r,()=>!0,i=>ne(n,i))}),this.cache}get burnerEntity(){return this.lookup.burner}get rooms(){return this.lookup.rooms.filter(n=>this.hass?.states[n]!==void 0)}currentSignature(){return[this.data?.settings.outdoor_sensor,this.burnerEntity,...this.rooms].map(r=>r?this.hass?.states[r]:void 0)}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass"))return!0;let r=this.currentSignature();return r.length!==this.signature.length||r.some((s,i)=>s!==this.signature[i])}updated(){this.signature=this.currentSignature();let n=this.burnerEntity;this.hass&&n&&this.history.ensure(this.hass,[n],Gn,this.hass.states[n]?.state),this.followLayout()}followLayout(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=n?`boiler ${r.map(i=>i.dataset.room).join()}`:"";s!==this.layout&&(this.layout=s,n&&this.store.observe(n),this.measure())}measure(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=o=>({left:o.offsetLeft,top:o.offsetTop,width:o.offsetWidth,height:o.offsetHeight}),i=n?.offsetWidth?Hi(s(n),r.map(s)):null;JSON.stringify(i)!==JSON.stringify(this.pipes)&&(this.pipes=i)}render(){return a`<ha-card>${this.renderContent()}</ha-card>`}renderContent(){let n=this.data,r=this.connectionError?a`<div class="alert" role="alert">${this.connectionError}</div>`:d;if(!n)return a`${r}
        <div class="dim-text">Lädt …</div>`;if(!I(n))return a`${xe(n)}`;let s=n.heat_source;return a`${r}${xe(n)}${this.renderChips(n)}${s?this.renderBurner():d}
    ${this.renderPlant(n,s)}`}renderChips(n){let r=n.settings.outdoor_sensor,s=r?this.hass?.states[r]:void 0,i=Number.parseFloat(String(r.startsWith("weather.")?s?.attributes.temperature:s?.state)),o=n.heat_source,l=(p,c="")=>a`<span class="ovchip ${c}">${p}</span>`;return a`<div class="ovchips">
      ${Number.isFinite(i)?l(`Außen ${A(i)} °C`):d}
      ${n.active?l("Heizplan aktiv","ok"):l("Heizplan aus","warn")}
      ${n.away?l("Abwesend","warn"):d}
      ${o?l(`Therme · ${an[o.mode]}`,o.mode==="off"||!o.connected?"warn":""):d}
      ${n.next_change?l(this.nextText(n.next_change)):d}
    </div>`}nextText(n){let r=T(n.at),s=S(r)===S(T(Date.now()))?"":`${R[E(r)]} `,i=n.entity_id,o=i?Be(this.hass,this.data,i):{},l=N(ct(n.target),o),p=i&&this.hass?`${ne(this.hass,i)} `:"";return`Nächster Wechsel ${s}${J(n.at)} · ${p}${l}`}renderBurner(){let n=this.history.data,r=Date.now(),s=r-Gn,i=this.burnerEntity,o=i?this.hass?.states[i]:void 0,l=n?.rows&&i?n.rows[i]??[]:null,p=l?sn(on(l,o),s,r):null,c=h=>`${((h-s)/(r-s)*100).toFixed(2)}%`,u=p?Si(p):n?"Verlauf nicht verfügbar":i?"Lädt …":"Brenner-Sensor nicht gefunden";return a`<section class="burner">
      <div class="bhead"><span>Brenner · letzte 12 Stunden</span><span>${u}</span></div>
      <div class="timeline" role="img" aria-label="Brennerläufe der letzten 12 Stunden: ${u}">
        ${p?.map(h=>h.on===!1?d:a`<i
                class=${h.on?"on":"gap"}
                style="left:${c(h.from)};width:${c(s+h.to-h.from)}"
              ></i>`)}
      </div>
      <div class="axis" aria-hidden="true">
        ${ki(s,r).map(h=>{let m=(h.at-s)/(r-s);return m<.02||m>.98?d:a`<span style="left:${c(h.at)}">${h.label}</span>`})}
      </div>
    </section>`}renderPlant(n,r){let s=this.rooms,i=s.map(o=>n.heat[o]?.heating===!0);return a`<section class="plant ${r?"piped":""}">
      ${r?this.renderPipes(r,i):d}
      ${r?qa(r,this.lookup.flow):d}
      <div class="rooms">${s.map(o=>this.renderRoom(n,o))}</div>
      ${s.length?d:a`<div class="dim-text">Noch kein Raum mit Heizplan.</div>`}
      ${r?a`<div class="key">
              <span><b class="supply-text">╍</b>Vorlauf</span>
              <span><b class="return-text">╍</b>Rücklauf</span>
              <span>bewegt sich, solange Wasser fließt</span>
            </div>`:d}
    </section>`}renderPipes(n,r){let s=this.pipes;if(!s)return d;let i=r.includes(!0),o=(h,m,f,g)=>{let y=`${f?"flows":""} ${g}`;return V`<path class="${m?"supply":""} ${y}" d=${h.supply} />
        <path class="${m?"return":""} ${y}" d=${h.ret} />`},l=r.map((h,m)=>m).sort((h,m)=>Number(r[h])-Number(r[m])),{labels:p,pump:c}=s,u=n.values;return a`<svg class="pipes" width="1" height="1" aria-hidden="true">
        ${l.map(h=>{let m=s.branches[h],f=!!r[h];return m?o(m,f,In(f,n),"branch"):d})}
        ${o(s.main,i,In(i,n),"main")}
        <g transform="translate(${c.x} ${c.y})">
          <circle r=${s.stacked?10:15} />
          <path
            class="rotor ${u.pump===!0?"spin":""}"
            d=${s.stacked?"M0 -6L5 3H-5Z":"M0 -10L9 5H-9Z"}
          />
        </g>
      </svg>
      ${p?a`<span class="ptemp supply-text" style="left:${p.x}px;top:${p.supplyY}px"
                >${B(u.flow,"°C")}</span
              ><span class="ptemp return-text" style="left:${p.x}px;top:${p.returnY}px"
                >${B(u.return,"°C")}</span
              >`:d}`}renderRoom(n,r){let s=this.hass,i=s.states[r]?.attributes,o=n.heat[r],l=Ai(n,r,Date.now()),p=l.tone==="offline"?null:o?.current_temperature??i?.current_temperature,c=o?.target_temperature??i?.temperature;return a`<button
      type="button"
      class="tile ${l.tone}"
      data-room=${r}
      @click=${()=>{ot(this,r)}}
    >
      ${n.windows_open[r]?Ya:Wa}
      <span class="tmain">
        <span class="tname">${ne(s,r)}</span>
        <span class="tline">${l.text}</span>
      </span>
      <span class="tvals">
        <b>${typeof p=="number"?`${A(p)}°`:"–"}</b>
        <span>${typeof c=="number"?`Soll ${A(c)}°`:"Soll –"}</span>
      </span>
    </button>`}};function qa({mode:e,connected:t,values:n},r){let s=e==="off",i=!s&&!t,o=!s&&!i&&n.flame===!0,l=n.flow!==null&&n.return!==null?n.flow-n.return:null,p=s?"wird nicht gelesen":i?"Keine Verbindung":n.flame===null?"Brenner unbekannt":`Brenner ${n.flame?"an":"aus"}`,c=a`<span class="bname">
      ${Fa}
      <span>Therme<small>${p}</small></span>
    </span>
    ${s||i?d:a`<span class="temps2">
              <span>
                Vorlauf<b class="supply-text">${n.flow===null?"–":`${A(n.flow)}°`}</b>
              </span>
              <span>
                Rücklauf<b class="return-text">${n.return===null?"–":`${A(n.return)}°`}</b>
              </span>
            </span>
            <span class="bfacts">
              ${o&&n.modulation!==null?`Modulation ${Math.round(n.modulation)} % · `:""}Spreizung
              ${B(l,"K")}
            </span>`}`,u=`boiler ${o?"burning":""} ${s||i?"lost":""}`;return r?a`<button
    type="button"
    class=${u}
    @click=${h=>{ot(h.currentTarget,r)}}
  >
    ${c}
  </button>`:a`<div class=${u}>${c}</div>`}function Di(e,t){let n=0;for(let[r,s]of t)try{if(e.get(r))continue;try{e.define(r,s)}catch{e.define(r,class extends s{})}n+=1}catch(i){console.warn(`Heizplan: could not register <${r}>`,i)}return n}function Vi(e,t,n=globalThis){Di(t(),e);let r=0,s=n.setInterval(()=>{r+=250,Di(t(),e),r>=6e4&&n.clearInterval(s)},250);return()=>{n.clearInterval(s)}}function Ni(e,t){let n=e.__heizplanVersion??"unbekannt";n===t||e.__heizplanWarned||(e.__heizplanWarned=!0,console.warn(`Heizplan: Die Karte ist doppelt eingebunden (Version ${n} ist aktiv, ${t} wird ignoriert). Prüfe die Dashboard-Ressourcen.`))}var un="heizplan",Ui=`ll-strategy-dashboard-${un}`,Oi=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,tap_action:{action:"toggle"}}),rr=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,visibility:[{condition:"numeric_state",entity:e,above:0}]}),Za=()=>({title:"Übersicht",path:"uebersicht",icon:"mdi:home-thermometer",type:"panel",cards:[{type:"custom:heizplan-overview-card"}]}),Ga=()=>({title:"Therme",path:"therme",icon:"mdi:water-boiler",type:"sections",max_columns:2,sections:[{type:"grid",column_span:2,cards:[{type:"custom:heizplan-heat-source-card",grid_options:{columns:"full"}}]}]});function Ia(){return{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:[{type:"grid",cards:[{type:"markdown",content:`## Heizplan ist nicht eingerichtet oder nicht geladen

Dieses Dashboard braucht die Integration **Heizplan**. Prüfe unter **Einstellungen → Geräte & Dienste → Heizplan**, ob sie eingerichtet und geladen ist ([Integration öffnen](/config/integrations/integration/heizplan)), und lade diese Seite danach neu.`}]}]}}function Bi(e,t,n,r={}){if(!e)return{title:"Heizung",views:[Ia()]};let s=[];e.entities.active&&s.push(Oi(e.entities.active,"Aktiv","green")),e.entities.away&&s.push(Oi(e.entities.away,"Abwesend","blue-grey"));let i=te(t,"sensor","window_open");i&&s.push(rr(i,"Fenster offen","light-blue"));let o=te(t,"sensor","doors_open");o&&s.push(rr(o,"Türen offen","cyan"));let l=te(t,"sensor","thermostats_offline");l&&s.push(rr(l,"Offline","red"));let p=[{type:"grid",column_span:2,cards:[{type:"heading",heading:"Heizung",heading_style:"title",icon:"mdi:radiator",grid_options:{columns:"full"},badges:s},{type:"custom:heizplan-card",title:"Wochenplan",grid_options:{columns:"full"}}]}],c=Dt(e,u=>n.exists(u),u=>n.name(u));return(r.show_rooms??!0)&&c.length&&p.push({type:"grid",cards:[{type:"heading",heading:"Räume",heading_style:"subtitle"},...c.map(u=>({type:"tile",entity:u,grid_options:{columns:6},features:[{type:"target-temperature"},{type:"custom:heizplan-timeline"},...n.hasPresets(u)?[{type:"climate-preset-modes",style:"dropdown"}]:[]]}))]}),{title:"Heizung",views:[Za(),{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:p},...e.heat_source?[Ga()]:[]]}}var dn=class extends HTMLElement{static{this.noEditor=!0}static getCreateSuggestions(){return{title:"Heizung",icon:"mdi:radiator"}}static async generate(t,n){let r=await Cr(n).catch(()=>null),s=Object.values(n.entities).filter(i=>i!==void 0);return Bi(r,s,{exists:i=>n.states[i]!==void 0,name:i=>ne(n,i),hasPresets:i=>(n.states[i]?.attributes.preset_modes??[]).length>0},t)}};var mn=class extends z{constructor(){super(...arguments);this.config={type:`custom:${Pe}`};this.store=new oe(this,{clock:!0,onSnapshot:n=>{this.data=n.state}});this.shown=!1}static{this.styles=[se,le`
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
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${Pe}`}}setConfig(n){this.config=n}shouldUpdate(n){if(this.store.hassUpdate(n))return!0;if(n.size===1&&n.has("hass")){let r=this.context?.entity_id;if((r?this.hass?.states[r]:void 0)===this.seenState)return!1}return!0}updated(){this.toggleAttribute("empty",!this.shown)}render(){this.shown=!1;let n=this.context?.entity_id,r=this.data,s=this.hass,i=n?r?.rooms[n]:void 0,o=n?s?.states[n]:void 0;if(this.seenState=o,!n||!r||!I(r)||!s||!i||!o)return d;this.shown=!0;let l=Qt(s,r,Ct(this.config.farbschema),400),p=Ne(i,l.now),c=r.decisions[n],u=It(c,Gt(r,o,n,l.now,l.presetTemps(n))),h=c?.status??"plan",m=h==="absence",f=h==="plan"?u.next?`Plan · ${u.next}`:"Plan":m?`${Nn("absence")}${c?.until?` ${u.badge?.text??""}`:""}`.trim():u.badge?.text??Nn(h);return a`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${C(l.now.getHours())}:${C(l.now.getMinutes())}"
      >
        ${ge(l,n,p,l.now,{live:!0,big:!1,labels:!1})}
      </div>
      <div class="meta">
        <span>${m?b("bag-suitcase"):d}${f}</span>
      </div>
    </div>`}};if(window.__heizplanRegistered)Ni(window,ie);else{window.__heizplanRegistered=!0,window.__heizplanVersion=ie,Vi([[Ui,dn],["heizplan-card",tn],["heizplan-heat-source-card",pn],["heizplan-overview-card",cn],[Pe,mn],["heizplan-card-editor",nn],["heizplan-chart",Jt]],()=>window.customElements),window.customStrategies=window.customStrategies??[],window.customStrategies.some(e=>e.type===un)||window.customStrategies.push({type:un,strategyType:"dashboard",name:"Heizplan",description:"Heizung mit Wochenplan und allen Räumen",documentationURL:"https://github.com/jldillmann/ha-heizplan"}),window.customCards=window.customCards??[];for(let[e,t,n]of[["heizplan-card","Heizplan","Wochenplan-Editor für Better Thermostat"],["heizplan-heat-source-card","Heizplan Therme","Vorlauf-Vorschlag und Werte der Therme"],["heizplan-overview-card","Heizplan Übersicht","Therme und Räume: was gerade passiert"]])window.customCards.some(r=>r.type===e)||window.customCards.push({type:e,name:t,description:n,preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"});window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.some(e=>e.type===Pe)||window.customCardFeatures.push({type:Pe,name:"Heizplan-Zeitstrahl",supported:$i,configurable:!1}),console.info(`%c HEIZPLAN-CARD %c ${ie} `,"background:#ff6f00;color:#fff;font-weight:700","")}
