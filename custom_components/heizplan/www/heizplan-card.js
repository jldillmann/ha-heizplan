/* heizplan-card 1.2.3 – built from frontend/, do not edit */
var ft=globalThis,gt=ft.ShadowRoot&&(ft.ShadyCSS===void 0||ft.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,hn=Symbol(),or=new WeakMap,Ge=class{constructor(t,n,r){if(this._$cssResult$=!0,r!==hn)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(gt&&t===void 0){let r=n!==void 0&&n.length===1;r&&(t=or.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&or.set(n,t))}return t}toString(){return this.cssText}},ar=e=>new Ge(typeof e=="string"?e:e+"",void 0,hn),ae=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((r,s,i)=>r+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[i+1],e[0]);return new Ge(n,e,hn)},lr=(e,t)=>{if(gt)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let r=document.createElement("style"),s=ft.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=n.cssText,e.appendChild(r)}},fn=gt?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let r of t.cssRules)n+=r.cssText;return ar(n)})(e):e;var{is:qi,defineProperty:Zi,getOwnPropertyDescriptor:Gi,getOwnPropertyNames:Ii,getOwnPropertySymbols:Xi,getPrototypeOf:Ji}=Object,bt=globalThis,pr=bt.trustedTypes,Qi=pr?pr.emptyScript:"",eo=bt.reactiveElementPolyfillSupport,Ie=(e,t)=>e,gn={toAttribute(e,t){switch(t){case Boolean:e=e?Qi:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ur=(e,t)=>!qi(e,t),cr={attribute:!0,type:String,converter:gn,reflect:!1,useDefault:!1,hasChanged:ur};Symbol.metadata??=Symbol("metadata"),bt.litPropertyMetadata??=new WeakMap;var le=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=cr){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,n);s!==void 0&&Zi(this.prototype,t,s)}}static getPropertyDescriptor(t,n,r){let{get:s,set:i}=Gi(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:s,set(o){let a=s?.call(this);i?.call(this,o),this.requestUpdate(t,a,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??cr}static _$Ei(){if(this.hasOwnProperty(Ie("elementProperties")))return;let t=Ji(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ie("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ie("properties"))){let n=this.properties,r=[...Ii(n),...Xi(n)];for(let s of r)this.createProperty(s,n[s])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[r,s]of n)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[n,r]of this.elementProperties){let s=this._$Eu(n,r);s!==void 0&&this._$Eh.set(s,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)n.unshift(fn(s))}else t!==void 0&&n.push(fn(t));return n}static _$Eu(t,n){let r=n.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let r of n.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return lr(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,r){this._$AK(t,r)}_$ET(t,n){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let i=(r.converter?.toAttribute!==void 0?r.converter:gn).toAttribute(n,r.type);this._$Em=t,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(t,n){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let i=r.getPropertyOptions(s),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:gn;this._$Em=s;let a=o.fromAttribute(n,i.type);this[s]=a??this._$Ej?.get(s)??a,this._$Em=null}}requestUpdate(t,n,r,s=!1,i){if(t!==void 0){let o=this.constructor;if(s===!1&&(i=this[t]),r??=o.getPropertyOptions(t),!((r.hasChanged??ur)(i,n)||r.useDefault&&r.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,r))))return;this.C(t,n,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:r,reflect:s,wrapped:i},o){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(n=void 0),this._$AL.set(t,n)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,i]of r){let{wrapped:o}=i,a=this[s];o!==!0||this._$AL.has(s)||a===void 0||this.C(s,void 0,i,a)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(n)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};le.elementStyles=[],le.shadowRootOptions={mode:"open"},le[Ie("elementProperties")]=new Map,le[Ie("finalized")]=new Map,eo?.({ReactiveElement:le}),(bt.reactiveElementVersions??=[]).push("2.1.2");var vn=globalThis,dr=e=>e,vt=vn.trustedTypes,mr=vt?vt.createPolicy("lit-html",{createHTML:e=>e}):void 0,xn="$lit$",pe=`lit$${Math.random().toFixed(9).slice(2)}$`,yn="?"+pe,to=`<${yn}>`,we=document,Je=()=>we.createComment(""),Qe=e=>e===null||typeof e!="object"&&typeof e!="function",wn=Array.isArray,xr=e=>wn(e)||typeof e?.[Symbol.iterator]=="function",bn=`[ 	
\f\r]`,Xe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,hr=/-->/g,fr=/>/g,xe=RegExp(`>|${bn}(?:([^\\s"'>=/]+)(${bn}*=${bn}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gr=/'/g,br=/"/g,yr=/^(?:script|style|textarea|title)$/i,$n=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),l=$n(1),V=$n(2),il=$n(3),K=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),vr=new WeakMap,ye=we.createTreeWalker(we,129);function wr(e,t){if(!wn(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return mr!==void 0?mr.createHTML(t):t}var $r=(e,t)=>{let n=e.length-1,r=[],s,i=t===2?"<svg>":t===3?"<math>":"",o=Xe;for(let a=0;a<n;a++){let p=e[a],c,u,m=-1,h=0;for(;h<p.length&&(o.lastIndex=h,u=o.exec(p),u!==null);)h=o.lastIndex,o===Xe?u[1]==="!--"?o=hr:u[1]!==void 0?o=fr:u[2]!==void 0?(yr.test(u[2])&&(s=RegExp("</"+u[2],"g")),o=xe):u[3]!==void 0&&(o=xe):o===xe?u[0]===">"?(o=s??Xe,m=-1):u[1]===void 0?m=-2:(m=o.lastIndex-u[2].length,c=u[1],o=u[3]===void 0?xe:u[3]==='"'?br:gr):o===br||o===gr?o=xe:o===hr||o===fr?o=Xe:(o=xe,s=void 0);let f=o===xe&&e[a+1].startsWith("/>")?" ":"";i+=o===Xe?p+to:m>=0?(r.push(c),p.slice(0,m)+xn+p.slice(m)+pe+f):p+pe+(m===-2?a:f)}return[wr(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},et=class e{constructor({strings:t,_$litType$:n},r){let s;this.parts=[];let i=0,o=0,a=t.length-1,p=this.parts,[c,u]=$r(t,n);if(this.el=e.createElement(c,r),ye.currentNode=this.el.content,n===2||n===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(s=ye.nextNode())!==null&&p.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let m of s.getAttributeNames())if(m.endsWith(xn)){let h=u[o++],f=s.getAttribute(m).split(pe),g=/([.?@])?(.*)/.exec(h);p.push({type:1,index:i,name:g[2],strings:f,ctor:g[1]==="."?yt:g[1]==="?"?wt:g[1]==="@"?$t:_e}),s.removeAttribute(m)}else m.startsWith(pe)&&(p.push({type:6,index:i}),s.removeAttribute(m));if(yr.test(s.tagName)){let m=s.textContent.split(pe),h=m.length-1;if(h>0){s.textContent=vt?vt.emptyScript:"";for(let f=0;f<h;f++)s.append(m[f],Je()),ye.nextNode(),p.push({type:2,index:++i});s.append(m[h],Je())}}}else if(s.nodeType===8)if(s.data===yn)p.push({type:2,index:i});else{let m=-1;for(;(m=s.data.indexOf(pe,m+1))!==-1;)p.push({type:7,index:i}),m+=pe.length-1}i++}}static createElement(t,n){let r=we.createElement("template");return r.innerHTML=t,r}};function $e(e,t,n=e,r){if(t===K)return t;let s=r!==void 0?n._$Co?.[r]:n._$Cl,i=Qe(t)?void 0:t._$litDirective$;return s?.constructor!==i&&(s?._$AO?.(!1),i===void 0?s=void 0:(s=new i(e),s._$AT(e,n,r)),r!==void 0?(n._$Co??=[])[r]=s:n._$Cl=s),s!==void 0&&(t=$e(e,s._$AS(e,t.values),s,r)),t}var xt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:r}=this._$AD,s=(t?.creationScope??we).importNode(n,!0);ye.currentNode=s;let i=ye.nextNode(),o=0,a=0,p=r[0];for(;p!==void 0;){if(o===p.index){let c;p.type===2?c=new Me(i,i.nextSibling,this,t):p.type===1?c=new p.ctor(i,p.name,p.strings,this,t):p.type===6&&(c=new _t(i,this,t)),this._$AV.push(c),p=r[++a]}o!==p?.index&&(i=ye.nextNode(),o++)}return ye.currentNode=we,s}p(t){let n=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,n),n+=r.strings.length-2):r._$AI(t[n])),n++}},Me=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,r,s){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=$e(this,t,n),Qe(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==K&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):xr(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&Qe(this._$AH)?this._$AA.nextSibling.data=t:this.T(we.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=et.createElement(wr(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(n);else{let i=new xt(s,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=vr.get(t.strings);return n===void 0&&vr.set(t.strings,n=new et(t)),n}k(t){wn(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,s=0;for(let i of t)s===n.length?n.push(r=new e(this.O(Je()),this.O(Je()),this,this.options)):r=n[s],r._$AI(i),s++;s<n.length&&(this._$AR(r&&r._$AB.nextSibling,s),n.length=s)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let r=dr(t).nextSibling;dr(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},_e=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,r,s,i){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=n,this._$AM=s,this.options=i,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=d}_$AI(t,n=this,r,s){let i=this.strings,o=!1;if(i===void 0)t=$e(this,t,n,0),o=!Qe(t)||t!==this._$AH&&t!==K,o&&(this._$AH=t);else{let a=t,p,c;for(t=i[0],p=0;p<i.length-1;p++)c=$e(this,a[r+p],n,p),c===K&&(c=this._$AH[p]),o||=!Qe(c)||c!==this._$AH[p],c===d?t=d:t!==d&&(t+=(c??"")+i[p+1]),this._$AH[p]=c}o&&!s&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},yt=class extends _e{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}},wt=class extends _e{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}},$t=class extends _e{constructor(t,n,r,s,i){super(t,n,r,s,i),this.type=5}_$AI(t,n=this){if((t=$e(this,t,n,0)??d)===K)return;let r=this._$AH,s=t===d&&r!==d||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,i=t!==d&&(r===d||s);s&&this.element.removeEventListener(this.name,this,r),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},_t=class{constructor(t,n,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){$e(this,t)}},_r={M:xn,P:pe,A:yn,C:1,L:$r,R:xt,D:xr,V:$e,I:Me,H:_e,N:wt,U:$t,B:yt,F:_t},no=vn.litHtmlPolyfillSupport;no?.(et,Me),(vn.litHtmlVersions??=[]).push("3.3.3");var Sr=(e,t,n)=>{let r=n?.renderBefore??t,s=r._$litPart$;if(s===void 0){let i=n?.renderBefore??null;r._$litPart$=s=new Me(t.insertBefore(Je(),i),i,void 0,n??{})}return s._$AI(e),s};var _n=globalThis,z=class extends le{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Sr(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return K}};z._$litElement$=!0,z.finalized=!0,_n.litElementHydrateSupport?.({LitElement:z});var ro=_n.litElementPolyfillSupport;ro?.({LitElement:z});(_n.litElementVersions??=[]).push("4.2.2");var St={flow_min:{default:30,minimum:20,maximum:60,step:.5,unit:"°C"},flow_max:{default:60,minimum:30,maximum:80,step:.5,unit:"°C"},flow_base:{default:40,minimum:20,maximum:70,step:.5,unit:"°C"},curve_slope:{default:1,minimum:.2,maximum:3,step:.1,unit:"K/K"},gain:{default:10,minimum:0,maximum:30,step:.5,unit:"K/K"},rise_lead:{default:30,minimum:0,maximum:180,step:5,unit:"min"}},Le=["unavailable","unknown"];var tt=["flow_min","flow_max","flow_base","curve_slope","gain","rise_lead"],kr={mode:["off","observe"],reason:["inactive","no_demand","demand","rise"],recommendation:["short_cycling","low_spread"]};var Ar="heizplan",Er=2e3,so=3e4;function Y(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function I(e){return e.api_version===1}function Hr(e,t){let n=!1,r=null,s,i=Er,o=()=>{n||(clearTimeout(s),s=setTimeout(()=>{p()},i),i=Math.min(i*2,so))},a=c=>{if("stopped"in c){r=null,t.error("Heizplan wird neu geladen …"),o();return}i=Er,t.update(c)},p=async()=>{try{let c=await e.connection.subscribeMessage(a,{type:"heizplan/subscribe",partial:!0});if(n){await c().catch(()=>{});return}r=c}catch(c){t.error(Y(c)),o()}};return p(),()=>{n=!0,clearTimeout(s);let c=r;r=null,c&&c().catch(()=>{})}}function Cr(e){return e.callWS({type:"heizplan/state"})}var ze=class{constructor(t){this.hass=t}action(t,n,r){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:r})}call(t,n={}){return this.action(Ar,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Ar,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}setHeatSourceMode(t,n){return this.action("select","select_option",{entity_id:t,option:n})}setHeatSourceParams(t){return this.call("set_heat_source_params",t)}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var io={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Rr={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function A(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function De(e){return`${Number.isInteger(e)?String(e):A(e)}°`}function ce(e){return e?io[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var D=e=>"preset"in e;function N(e,t={}){if(!e)return"–";if(!D(e))return De(e.temp);let n=t[e.preset];return n!==void 0?`${ce(e.preset)} ${De(n)}`:ce(e.preset)}var oo={sleep:"weather-night",eco:"leaf",away:"home-export-outline",boost:"rocket-launch",comfort:"sofa",home:"home-outline",activity:"run",baby:"baby-face-outline"};function Tr(e,t){if(!e)return[];if(!D(e))return[{text:De(e.temp)}];let n=t[e.preset],r=ce(e.preset),s=oo[e.preset],i=n!==void 0?De(n):void 0;return s?i?[{icon:s,text:i},{text:i},{icon:s,text:""}]:[{icon:s,text:r},{icon:s,text:""}]:i?[{text:`${r} ${i}`},{text:i},{text:r}]:[{text:r}]}var kn=17,Pr=(e,t,n=6.6)=>t>=e.text.length*n+(e.icon?kn:0)+8;var Mr={stops:[[16,"#55769f"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#b5555f"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#62749a",activity:"#ebcb8b",baby:"#b48ead"}},Lr={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#b93a44"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},At={nord:{name:"Nordisch",...Mr,active:Lr},nord_kraeftig:{name:"Nordisch (kräftig)",...Lr},nord_sanft:{name:"Nordisch (sanft)",...Mr},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#dc3431",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#c93f52"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#c93f52",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},zr="nord",Et="var(--divider-color, #ccc)",ao="#8d6e63";function Ct(e){return At[e??zr]??At[zr]}var Ht=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],Or=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function lo(e,t){if(e==null)return Et;let n=t.stops,r=n[0],s=n[n.length-1];if(!r||!s)return Et;if(e<=r[0])return r[1];if(e>=s[0])return s[1];for(let i=1;i<n.length;i++){let[o,a]=n[i];if(e<=o){let[p,c]=n[i-1],u=(e-p)/(o-p),m=Ht(c),h=Ht(a);return Or(m.map((f,g)=>f+((h[g]??f)-f)*u))}}return s[1]}function Se(e,t){return e?D(e)?t.presets[e.preset]??ao:lo(e.temp,t):Et}function po(e){if(!e.startsWith("#"))return e;let[t,n,r]=Ht(e).map(g=>g/255),s=Math.max(t,n,r),i=Math.min(t,n,r),o=0,a=0,p=(s+i)/2;if(s!==i){let g=s-i;a=p>.5?g/(2-s-i):g/(s+i),o=s===t?(n-r)/g+(n<r?6:0):s===n?(r-t)/g+2:(t-n)/g+4,o/=6}let c=Math.min(1,a*1.45+.12),u=Math.max(.28,Math.min(.62,p*.94)),m=u<.5?u*(1+c):u+c-u*c,h=2*u-m,f=g=>{let y=(g+1)%1;return y<1/6?h+(m-h)*6*y:y<1/2?m:y<2/3?h+(m-h)*(2/3-y)*6:h};return Or([f(o+1/3),f(o),f(o-1/3)].map(g=>g*255))}function Ve(e,t){return e?t.active?Se(e,t.active):po(Se(e,t)):Et}var kt="#ffffff",Dr="#000000";function Vr(e){let[t,n,r]=Ht(e).map(s=>{let i=s/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*r}function Nr(e,t){let[n,r]=[Vr(e),Vr(t)].sort((s,i)=>i-s);return(n+.05)/(r+.05)}function nt(e){return e.startsWith("#")?Nr(e,kt)>=Nr(e,Dr)?kt:Dr:kt}var An=e=>e===kt;var R=["Mo","Di","Mi","Do","Fr","Sa","So"],Q=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],Br=null,En=null,Ur=null;function Kr(e){Br=e??null}function T(e,t=Br){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(Ur!==t||!En)&&(En=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),Ur=t);let r={};for(let s of En.formatToParts(n))r[s.type]=Number(s.value);return new Date(r.year??1970,(r.month??1)-1,r.day??1,(r.hour??0)%24,r.minute??0,r.second??0)}catch{return new Date(n.getTime())}}var Rt=()=>T(new Date(Date.now())),C=e=>String(e).padStart(2,"0");function q(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function j(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${C(Math.floor(t/60))}:${C(t%60)}`}var jr=e=>e.getHours()*60+e.getMinutes(),_=e=>`${e.getFullYear()}-${C(e.getMonth()+1)}-${C(e.getDate())}`;function O(e){let[t,n,r]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,r??1)}var H=e=>(e.getDay()+6)%7;function F(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var Z=(e,t)=>F(t,(e-H(t)+7)%7),W=e=>`${C(e.getDate())}.${C(e.getMonth()+1)}.`,Hn=(e,t)=>Math.round((O(_(e)).getTime()-O(_(t)).getTime())/864e5);function rt(e,t){let n=Hn(e,t);return`${n===0?"heute":n===1?"morgen":R[H(e)]}, ${W(e)}`}var ee=e=>`${_(e)}T${C(e.getHours())}:${C(e.getMinutes())}`;function Cn(e){let[t="1970-01-01",n="00:00"]=e.split("T"),r=O(t),[s,i]=n.split(":").map(Number);return r.setHours(s??0,i??0,0,0),r}function st(e){let t=Cn(e);return`${R[H(t)]} ${W(t)} ${e.slice(11,16)}`}function J(e){let t=T(new Date(e));return Number.isNaN(t.getTime())?"":`${C(t.getHours())}:${C(t.getMinutes())}`}function me(e,t){let n=T(new Date(e));return Number.isNaN(n.getTime())?"":_(n)===_(t)?J(e):`${R[H(n)]} ${W(n)} ${J(e)}`}function it(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${C(t%60)} h`}function Fr(e){let t,n=setTimeout(()=>{e(),t=setInterval(e,6e4)},6e4-Date.now()%6e4);return()=>{clearTimeout(n),clearInterval(t)}}var Pt={dates:new Map,weekday:null},ke=e=>structuredClone(e);function Tt(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Mt=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function Wr(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let r=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(r)&&(typeof n.preset=="string"&&n.preset?t.push({t:r,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:r,temp:Number(n.temp)}))}return Mt(t)}function Ne(e,t){let n=e??Tt(),r=Array.isArray(n.days)&&n.days.length===7?n.days:Tt().days,s=_(t),i={};for(let[o,a]of Object.entries(n.exceptions))o>=s&&(i[o]=Wr(a));return{enabled:n.enabled,days:r.map(Wr),exceptions:i}}function Lt(e,t){return t.weekday!==null&&t.dates.has(_(e))}function Oe(e,t){return Lt(e,t)?t.dates.get(_(e))??null:null}function Ae(e,t,n){let r=Lt(t,n)?n.weekday:H(t);return e.days[r]??[]}function Yr(e,t,n){return e.exceptions[_(t)]??Ae(e,t,n)}function co(e,t,n){for(let r=1;r<=7;r++){let s=Yr(e,F(t,-r),n),i=s[s.length-1];if(i)return i}return null}function Ee(e,t,n){let r=[],s=0,i=co(e,t,n);for(let o of Yr(e,t,n)){let a=q(o.t);a>s&&r.push({from:s,to:a,slot:i}),s=Math.max(s,a),i=o}return r.push({from:s,to:1440,slot:i}),r.filter(o=>o.to>o.from)}function Ue(e,t){let n=ee(t);return e.filter(r=>r.end>n).sort((r,s)=>r.start.localeCompare(s.start))}function ot(e,t){let n=ee(t);return e.find(r=>r.start<=n&&n<r.end)??null}var he=(e,t)=>e.temps[t]??e.temp;function qr(e,t){let n=`${_(t)}T00:00`,r=`${_(F(t,1))}T00:00`;if(!(e.start<r&&e.end>n))return null;let s=e.start>n?q(e.start.slice(11)):0,i=e.end<r?q(e.end.slice(11)):1440;return i>s?{from:s,to:i}:null}function zt(e,t,n){let r=s=>{let i=t.indexOf(s);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((s,i)=>r(s)-r(i)||n(s).localeCompare(n(i),"de"))}function Zr(e,t,n){let r=[...e],s=r.indexOf(t),i=n==="top"?0:s+n;return s<0||i<0||i>=r.length||s===i||(r.splice(s,1),r.splice(i,0,t)),r}function Gr(e,t,n){let r=[...e],s=r.indexOf(t),i=Math.max(0,Math.min(r.length-1,n));return s<0||s===i||(r.splice(s,1),r.splice(i,0,t)),r}var uo="better_thermostat";function He(e,t,n){return e.find(r=>r?.platform==="heizplan"&&r.translation_key===n&&r.entity_id.startsWith(`${t}.`))?.entity_id}var Ir=new WeakMap;function Jr(e){let t=Ir.get(e);if(!t){t=new Map;for(let n of Object.values(e)){if(n?.platform!=="heizplan"||!n.translation_key)continue;let r=`${n.entity_id.split(".")[0]}.${n.translation_key}`;t.has(r)||t.set(r,n.entity_id)}Ir.set(e,t)}return t}function Rn(e,t){if(Array.isArray(t.entities))return t.entities;let n=t.exclude??[];return Object.keys(t.all_climate?e.states:e.entities).filter(r=>{if(!r.startsWith("climate."))return!1;let s=e.entities[r];return!t.all_climate&&s?.platform!==uo?!1:!n.includes(r)&&!s?.hidden})}function Qr(e,t){return Rn(e,t).filter(n=>e.states[n])}function te(e,t){let n=e.entities[t],r=n?.area_id;return!r&&n?.device_id&&(r=e.devices[n.device_id]?.area_id),(r?e.areas[r]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function Dt(e,t,n){let r=Object.keys(e.rooms).filter(s=>t(s)&&!e.orphaned.includes(s));return zt(r,e.order,n)}function Vt(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var mo={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]},ho=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;function es(e){let t;if(typeof e=="number")t=e;else if(typeof e=="string"&&ho.test(e.trim()))t=Number(e.trim());else return null;return Number.isFinite(t)?t:null}function fo(e){let t=e;if(typeof t=="string")try{t=JSON.parse(t)}catch{return{}}if(typeof t!="object"||t===null||Array.isArray(t))return{};let n={};for(let[r,s]of Object.entries(t)){let i=es(s);i!==null&&(n[r.toLowerCase()]=i)}return n}var go=(e,t,n)=>`${e} ${t??""} ${n??""}`.toLowerCase();function bo(e){let t={};for(let[n,r]of e){if(!n.includes("preset")&&!n.includes("voreinstellung"))continue;let s=es(r);if(s!==null)for(let[i,o]of Object.entries(mo))t[i]===void 0&&o.some(a=>n.includes(a))&&(t[i]=s)}return t}var Xr=new WeakMap;function vo(e,t){let n=Xr.get(e.entities);if(!n){n=new Map;for(let[r,s]of Object.entries(e.entities)){let i=s?.device_id;if(!r.startsWith("number.")||!i)continue;let o=n.get(i)??[];o.push(r),n.set(i,o)}Xr.set(e.entities,n)}return n.get(t)??[]}function xo(e,t){let n=fo(e.states[t]?.attributes.bt_preset_temperatures),r=e.entities[t]?.device_id;if(!r)return n;let s=[];for(let i of vo(e,r)){let o=e.states[i];o&&s.push([go(i,e.entities[i]?.translation_key,o.attributes.friendly_name),o.state])}return{...bo(s),...n}}function Be(e,t,n){let r=t?.heat[n];return r?r.preset_temperatures:e?xo(e,n):{}}var Nt=(e,t)=>e.states[t]?.attributes.friendly_name??t,yo=e=>e.includes("nearest")||e.includes("nachstgelegen");function ts(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let a=e.states[i]?.attributes;return a?.device_class==="distance"||["km","m","mi","ft"].includes(a?.unit_of_measurement??"")},r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));r.length||(r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let s=i=>t[i]?.translation_key==="nearest_dist_to_zone"||yo(i)?0:1;return r.sort((i,o)=>s(i)-s(o)||i.localeCompare(o))}function Ot(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function ns(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function wo(e){return e.replace(/ß/g,"ss").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"")}function rs(e,t,n){let r="notify.mobile_app_";if(!t.startsWith(r))return[];let s=t.slice(r.length);return n.filter(i=>{let o=e.entities[i]?.device_id,a=o?e.devices[o]?.name:void 0;return!!a&&wo(a)===s})}function ss(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:Nt(e,t)}))}function is(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:Nt(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function os(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:Nt(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function as(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:Nt(e,t)}))}var ls={away_delay_minutes:{min:0,max:240,step:5,unit:"min"},away_temperature:{min:5,max:22,step:.5,unit:"°C"},override_hours:{min:.5,max:48,step:.5,unit:"h"},preheat_km:{min:.5,max:50,step:.5,unit:"km"},window_minutes:{min:1,max:120,step:1,unit:"min"},window_snooze_minutes:{min:5,max:120,step:5,unit:"min"},window_outdoor_max:{min:-20,max:30,step:1,unit:"°C"},outage_minutes:{min:15,max:1440,step:15,unit:"min"},holiday_weekday:{min:0,max:6,step:1,unit:""},boost_minutes:{min:5,max:180,step:5,unit:"min"},boost_temperature:{min:15,max:30,step:.5,unit:"°C"}};var Tn=ls;function ps(e,t,n){let{min:r,max:s,step:i}=Tn[e],o=Math.round((t+n*i)*10)/10;return Math.max(r,Math.min(s,o))}var Ut="Ungültige Konfiguration: „Minimum“ darf nicht über „Maximum“ liegen.",Bt=(e,t)=>Number(e)>Number(t);var ue={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Kt=e=>(...t)=>({_$litDirective$:e,values:t}),Ke=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,r){this._$Ct=t,this._$AM=n,this._$Ci=r}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var{I:zl}=_r;var cs=e=>e.strings===void 0;var _o={},us=(e,t=_o)=>e._$AH=t;var ds=Kt(class extends Ke{constructor(e){if(super(e),e.type!==ue.PROPERTY&&e.type!==ue.ATTRIBUTE&&e.type!==ue.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!cs(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===K||t===d)return t;let n=e.element,r=e.name;if(e.type===ue.PROPERTY){if(t===n[r])return K}else if(e.type===ue.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return K}else if(e.type===ue.ATTRIBUTE&&n.getAttribute(r)===t+"")return K;return us(e),t}});var ms={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z","door-open":"M12 3C10.89 3 10 3.89 10 5H3V19H2V21H22V19H21V5C21 3.89 20.11 3 19 3H12M12 5H19V19H12V5M5 11H7V13H5V11Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","weather-night":"M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z","weather-sunny":"M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z","information-outline":"M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",leaf:"M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z",sofa:"M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",run:"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z","baby-face-outline":"M14.5,9.25A1.25,1.25 0 0,1 15.75,10.5A1.25,1.25 0 0,1 14.5,11.75A1.25,1.25 0 0,1 13.25,10.5A1.25,1.25 0 0,1 14.5,9.25M9.5,9.25A1.25,1.25 0 0,1 10.75,10.5A1.25,1.25 0 0,1 9.5,11.75A1.25,1.25 0 0,1 8.25,10.5A1.25,1.25 0 0,1 9.5,9.25M7.5,14H16.5C15.74,15.77 14,17 12,17C10,17 8.26,15.77 7.5,14M1,12C1,10.19 2.2,8.66 3.86,8.17C5.29,5.11 8.4,3 12,3C15.6,3 18.71,5.11 20.15,8.17C21.8,8.66 23,10.19 23,12C23,13.81 21.8,15.34 20.15,15.83C18.71,18.89 15.6,21 12,21C8.4,21 5.29,18.89 3.86,15.83C2.2,15.34 1,13.81 1,12M12,5C8.82,5 6.14,7.12 5.28,10H5A2,2 0 0,0 3,12A2,2 0 0,0 5,14H5.28C6.14,16.88 8.82,19 12,19C15.18,19 17.86,16.88 18.72,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H18.72C17.86,7.12 15.18,5 12,5Z","home-outline":"M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22","wifi-off":"M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z","home-export-outline":"M24 13L20 17V14H11V12H20V9L24 13M4 20V12H1L11 3L18 9.3V10H15.79L11 5.69L6 10.19V18H16V16H18V20H4Z","dots-horizontal":"M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z",reload:"M2 12C2 16.97 6.03 21 11 21C13.39 21 15.68 20.06 17.4 18.4L15.9 16.9C14.63 18.25 12.86 19 11 19C4.76 19 1.64 11.46 6.05 7.05C10.46 2.64 18 5.77 18 12H15L19 16H19.1L23 12H20C20 7.03 15.97 3 11 3C6.03 3 2 7.03 2 12Z","thermometer-lines":"M17 3H21V5H17V3M17 7H21V9H17V7M17 11H21V13H17.75L17 12.1V11M21 15V17H19C19 16.31 18.9 15.63 18.71 15H21M7 3V5H3V3H7M7 7V9H3V7H7M7 11V12.1L6.25 13H3V11H7M3 15H5.29C5.1 15.63 5 16.31 5 17H3V15M15 13V5C15 3.34 13.66 2 12 2S9 3.34 9 5V13C6.79 14.66 6.34 17.79 8 20S12.79 22.66 15 21 17.66 16.21 16 14C15.72 13.62 15.38 13.28 15 13M12 4C12.55 4 13 4.45 13 5V8H11V5C11 4.45 11.45 4 12 4Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};function at(e,t){e.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:t},bubbles:!0,composed:!0}))}var hs=e=>customElements.get(e)!==void 0;function b(e,t=""){if(hs("ha-icon"))return l`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=ms[e];return n?l`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:l`<span class="ic ${t}"></span>`}function je(e){return hs("ha-switch")?l`<span
      class="swwrap ${e.cls??""}"
      @click=${t=>{t.target===t.currentTarget&&!e.disabled&&e.onChange(!e.checked)}}
      ><ha-switch
        .checked=${ds(e.checked)}
        ?disabled=${e.disabled}
        aria-label=${e.label}
        title=${e.title??d}
        @change=${t=>{e.onChange(t.target.checked)}}
      ></ha-switch
    ></span>`:l`<span class="swwrap ${e.cls??""}"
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
  ></span>`}function Pn(e,t,n){let r=e.shadowRoot;return r?new Promise(s=>{let i=document.createElement("dialog");i.className="hpdialog",i.setAttribute("aria-label","Bitte bestätigen");let o=document.createElement("p");o.textContent=t;let a=document.createElement("div");a.className="actions";let p=(u,m,h)=>{let f=document.createElement("button");return f.className=`btn ${h}`,f.textContent=u,f.addEventListener("click",()=>{i.close(String(m))}),f},c=p("Abbrechen",!1,"");a.append(c,p(n,!0,"danger")),i.append(o,a),i.addEventListener("close",()=>{i.remove(),s(i.returnValue==="true")}),i.addEventListener("click",u=>{u.target===i&&i.close("false")}),r.append(i),i.showModal(),c.focus()}):Promise.resolve(confirm(t))}function Ce(e,t){e.run(()=>e.api.setSettings(t))}var lt=e=>!e.isAdmin;function ne(e,t,n){let r=e.data?.settings[t]??!1;return je({checked:r,label:n,disabled:lt(e),onChange:s=>{Ce(e,{[t]:s})}})}function jt(e,t,n){let r=e.data?.settings[t];return l`<div class="seg-ctl wrap">
    ${n.map(([s,i])=>l`<button
          class=${s===r?"on":""}
          aria-pressed=${s===r?"true":"false"}
          ?disabled=${lt(e)}
          @click=${()=>{Ce(e,{[t]:s})}}
        >
          ${i}
        </button>`)}
  </div>`}function X(e,t){let n=e.data?.settings[t]??0,{step:r,unit:s}=Tn[t],i=o=>{Ce(e,{[t]:ps(t,n,o)})};return l`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${lt(e)}
      @click=${()=>{i(-1)}}
    >
      ${b("minus")}
    </button>
    <span class="tnow">${Number.isInteger(r)?n.toFixed(0):A(n)} ${s}</span>
    <button
      aria-label="mehr"
      ?disabled=${lt(e)}
      @click=${()=>{i(1)}}
    >
      ${b("plus")}
    </button>
  </div>`}function Re(e,t,n,r){let s=e.data?.settings[t]??"",i=[...n];return s&&!i.some(o=>o.value===s)&&i.unshift({value:s,label:`${s} (nicht gefunden)`}),l`<select
    class="wide"
    ?disabled=${lt(e)}
    @change=${o=>{let a=o.target;a.blur(),Ce(e,{[t]:a.value})}}
  >
    <option value="" ?selected=${!s}>${r}</option>
    ${i.map(o=>l`<option value=${o.value} ?selected=${o.value===s}>${o.label}</option>`)}
  </select>`}var So=5,ko=25,fs=.5,Ao=400,gs=e=>Math.max(So,Math.min(ko,Math.round(e*10)/10));function Eo(e){let t=F(e.now,1);e.absenceDraft={id:"",name:"",start:`${_(t)}T08:00`,end:`${_(F(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Ho(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=ee(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function bs(e,t,n=!1){return l`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-fs)}}
    >
      −
    </button>
    <span class="tnow">${A(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(fs)}}
    >
      +
    </button>
  </span>`}function vs(e,t,n){let[r="",s="00:00"]=t[n].split("T"),[i="00",o="00"]=s.split(":"),a=(u,m,h)=>{t[n]=`${u}T${m}:${h}`,e.absenceError=null,e.requestUpdate()},p=new Set(Array.from({length:Ao},(u,m)=>_(F(e.now,m))));p.add(r);let c=new Set(Array.from({length:12},(u,m)=>C(m*5)));return c.add(o),l`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${u=>{a(u.target.value,i,o)}}
    >
      ${[...p].sort().map(u=>{let m=O(u);return l`<option value=${u} ?selected=${u===r}>
          ${R[H(m)]} ${W(m)}${m.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${u=>{a(r,u.target.value,o)}}
    >
      ${Array.from({length:24},(u,m)=>l`<option ?selected=${C(m)===i}>${C(m)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${u=>{a(r,i,u.target.value)}}
    >
      ${[...c].sort().map(u=>l`<option ?selected=${u===o}>${u}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Co(e,t){let n=e.entities.map(r=>{let s=t.temps[r]!==void 0,i=!!e.data?.rooms[r];return l`<div class="srow uroom">
      <span
        >${e.name(r)}${i?d:l` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${s?l`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([o])=>o!==r)),e.requestUpdate()}}
              >
                ↺
              </button>`:d}
        ${bs(he(t,r),o=>{t.temps={...t.temps,[r]:gs(he(t,r)+o)},e.requestUpdate()},!s)}
      </span>
    </div>`});return l`<div class="ueditor">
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
    <div class="srow col"><span>Von</span>${vs(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${vs(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${bs(t.temp,r=>{t.temp=gs(t.temp+r),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${e.absenceError?l`<div class="alert">${e.absenceError}</div>`:d}
    <div class="chips">
      <button class="primary" @click=${()=>{Ho(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function xs(e,t){let n=ee(e.now),r=Ue(t.absences,e.now),s=e.absenceDraft,i=r.map(o=>{let a=o.start<=n,p=Object.keys(o.temps).length;return l`<div class="urow ${a?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${b("bag-suitcase")} ${o.name||"Geplante Abwesenheit"}</b>
          <span class="badge ${a?"away":"muted"}">${a?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${st(o.start)} – ${st(o.end)} · ${A(o.temp)}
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
          @click=${()=>{(a||confirm(`Geplante Abwesenheit ${o.name?`„${o.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===o.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(o.id)))}}
        >
          ${a?"Abwesenheit beenden":"Löschen"}
        </button>
      </div>
    </div>`});return l`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${s?d:l`<button
              class="primary small"
              @click=${()=>{Eo(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:s?d:l`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${s?Co(e,s):d}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${ne(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesend automatisch erkennen“.
    </div>
  </div>`}function ws(e){let t=e.data,n=e.now,r=t?Ue(t.absences,n):[],s=t?ot(t.absences,n):null,i=t?.entities.active,o=t?.entities.away,a=e.entities.length>0;return l`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?l`${a?l`<button
                      class="icon gear suit ${e.showAbsences?"on":""} ${s?"active":""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${s?" (läuft gerade)":r.length?` (${r.length} geplant)`:""}"
                      aria-expanded=${e.showAbsences?"true":"false"}
                      @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
                    >
                      ${b("bag-suitcase")}${s?l`<span class="dot" aria-hidden="true"></span>`:d}
                    </button>`:d}
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${b("cog")}
              </button>`:d}
      ${t&&o&&a?l`<button
              class="pill ${t.away?"on away":""}"
              title="Zuhause/Abwesend von Hand umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${b(t.away?"home-export-outline":"home-outline")}${t.away?"Abwesend":"Zuhause"}
            </button>`:d}
      ${t&&i&&a?je({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(i))}}):d}
    </div>
  </div>`}function ys(e,t,n=""){return l`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${b("close")}</button>
  </div>`}var Ro={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function To(e,t){let n=[e.away_source?Ro[e.away_source]??e.away_source:"",e.away_since?`seit ${me(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function $s(e,t){let n=e.now,r=Object.keys(t.thermostats_offline),s=ot(t.absences,n);return l`
    ${e.connectionError?l`<div class="alert">${e.connectionError}</div>`:d}
    ${e.info?ys(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):d}
    ${e.error?ys(e.error,()=>{e.error=null,e.requestUpdate()}):d}
    ${r.length>1||r.some(i=>!e.entities.includes(i))?l`<div class="alert">
            <span
              >${b("alert")} Thermostate offline:
              ${r.map((i,o)=>l`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${me(t.thermostats_offline[i]??"",n)})`)}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`:d}
    ${t.orphaned.length?l`<div class="alert">
            ${b("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:d}
    ${t.active?d:l`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${s&&!e.showAbsences?l`<div class="alert info">
            <span
              >${b("bag-suitcase")} Geplante
              Abwesenheit${s.name?` „${s.name}“`:""} bis ${st(s.end)}
              – Räume mit aktivem Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(s.id))}}
            >
              Abwesenheit beenden
            </button>
          </div>`:d}
    ${t.away&&!s?l`<div class="alert info">
            ${To(t,n)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:d}
    ${!t.away&&t.away_due?l`<div class="alert info">
            Niemand zu Hause – ab ${me(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:d}
  `}var Po=600,Mo=1e4,Wt=(e,t)=>e.data?.decisions[t]?.can_boost??!1,pt=e=>typeof e=="number"&&Number.isFinite(e)?e:void 0;function _s(e,t){return{min:pt(e.min_temp)??t.min_temp,max:pt(e.max_temp)??t.max_temp}}function Lo(e,t){let n=pt(e.target_temp_step);return n!==void 0&&n>0?n:t.step}function zo(e,t,n,r){let s=Math.round((e+t*n)/n)*n,i=Math.round(s*100)/100;return Math.max(r.min,Math.min(r.max,i))}var Ft=class{constructor(t){this.host=t;this.pending=new Map;this.debounce=new Map;this.hold=new Map}attributes(t){return this.host.hass?.states[t]?.attributes}shown(t){return this.pending.get(t)??pt(this.attributes(t)?.temperature)}step(t,n){let r=this.attributes(t),s=this.shown(t);if(!r||s===void 0)return;let{config:i}=this.host,o=zo(s,n,Lo(r,i),_s(r,i));this.pending.set(t,o),this.stopHold(t),clearTimeout(this.debounce.get(t)),this.debounce.set(t,setTimeout(()=>{this.send(t)},Po)),this.host.requestUpdate()}send(t){this.debounce.delete(t);let n=this.pending.get(t);n!==void 0&&this.host.run(()=>this.host.api.setTemperature(t,n)).then(r=>{this.pending.get(t)!==n||this.debounce.has(t)||(r?this.reported(t,n)?this.pending.delete(t):this.hold.set(t,setTimeout(()=>{this.hold.delete(t),this.pending.get(t)===n&&this.pending.delete(t),this.host.requestUpdate()},Mo)):this.pending.delete(t),this.host.requestUpdate())})}reported(t,n){return pt(this.attributes(t)?.temperature)===n}stopHold(t){clearTimeout(this.hold.get(t)),this.hold.delete(t)}sync(){for(let[t,n]of this.pending)this.hold.has(t)&&this.reported(t,n)&&(this.stopHold(t),this.pending.delete(t))}flush(){for(let t of[...this.debounce.keys()])clearTimeout(this.debounce.get(t)),this.send(t);for(let t of[...this.hold.keys()])this.stopHold(t);this.pending.clear()}};function Yt(e,t,n){let r=e.name(t),s=e.manual.shown(t),i=e.hass?.states[t]?.attributes??{},o=_s(i,e.config),a=(p,c,u)=>l`<button
      class="qbtn"
      aria-label="${r} ${c}"
      title="Soll ${c}"
      ?disabled=${s===void 0||(p<0?s<=o.min:s>=o.max)}
      @click=${m=>{m.stopPropagation(),e.manual.step(t,p)}}
    >
      ${b(u)}
    </button>`;return l`<div class="qstep ${n}" role="group" aria-label="Soll ${r} jetzt">
    ${n==="top"?l`<span class="qlbl">Soll jetzt</span>`:d}
    ${a(-1,"kälter","minus")}
    ${n==="top"?l`<span class="tnow"
            ><span class="live-tgt" aria-live="polite">${A(s)}</span> °C</span
          >`:d}
    ${a(1,"wärmer","plus")}
  </div>`}function Ss(e,t){let n=e.hass?.states[t],r=Vt(e.hass,t),s=e.presetTemps(t),i=n?.attributes.preset_mode??"none";return r.length?l`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${o=>{let a=o.target;a.blur(),e.run(()=>e.api.setPreset(t,a.value))}}
    >
      ${["none",...r].map(o=>l`<option value=${o} ?selected=${i===o}>
            ${o==="none"?ce(o):N({t:"",preset:o},s)}
          </option>`)}
    </select>
  </div>`:l`<div class="nowctl"><span class="sub">Keine Presets</span></div>`}var Do=(e,t=15)=>Math.round(e/t)*t;function qt(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function ct(e,t,n=15){let r=e[t-1],s=e[t+1],i=r===void 0?n:Math.ceil((r+n)/n)*n,o=s===void 0?1440-n:Math.floor((s-n)/n)*n;return{min:i,max:o}}function Mn(e,t,n){let{min:r,max:s}=ct(e,t);return r>s?e[t]??0:Math.max(r,Math.min(s,Do(n)))}var ks=(e,t,n)=>Mn(e,t,(e[t]??0)+n);function As(e,t){let n=0;for(let r of t)e>r&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var Es="important",Vo=" !"+Es,Ln=Kt(class extends Ke{constructor(e){if(super(e),e.type!==ue.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${r};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let r of this.ft)t[r]==null&&(this.ft.delete(r),r.includes("-")?n.removeProperty(r):n[r]=null);for(let r in t){let s=t[r];if(s!=null){this.ft.add(r);let i=typeof s=="string"&&s.endsWith(Vo);r.includes("-")||i?n.setProperty(r,i?s.slice(0,-11):s,i?Es:""):n[r]=s}}return K}});var No="9999-12-31T23:59",zn=e=>`${e/1440*100}%`,Oo=e=>Math.max(200,e-(e<560?76:110));function Uo(e,t,n){let r=[],s=e;for(let i of n)i.to<=s||i.from>=t||(i.from>s&&r.push({from:s,to:i.from}),s=Math.max(s,i.to));return s<t&&r.push({from:s,to:t}),r}function Bo(e){let t=[];for(let n of[...e].sort((r,s)=>r.from-s.from)){let r=t[t.length-1];r&&n.from<=r.to?r.to=Math.max(r.to,n.to):t.push({...n})}return t}function Zt(e,t,n){let r=e.override?.(t)??null,s=ee(e.now),i=r?r.until?ee(T(r.until)):No:"";return Ue(e.absences(t)??[],e.now).flatMap(o=>(r?[{...o,end:o.end<s?o.end:s},{...o,start:o.start>i?o.start:i}].filter(p=>p.start<p.end):[o]).flatMap(p=>{let c=qr(p,n);return c?[{absence:p,part:c}]:[]}))}var Dn=e=>`${Number.isInteger(e)?e:A(e)} Grad`.replace(".",",");function Hs(e,t,n,r,s){let i=e.presetTemps(t),o=Ee(n,r,e.holidays),a=o.map((c,u)=>{let m=c.slot,h=m?D(m)?`${ce(m.preset)}${i[m.preset]!==void 0?` ${Dn(i[m.preset])}`:""}`:Dn(m.temp):"ohne Vorgabe";return u===o.length-1&&o.length>1?`ab ${j(c.from)} ${h}`:`bis ${c.to===1440?"24:00":j(c.to)} ${h}`}),p=Zt(e,t,r).map(({absence:c,part:u})=>`geplante Abwesenheit${c.name?` ${c.name}`:""} von ${j(u.from)} bis ${u.to===1440?"24:00":j(u.to)}, ${Dn(he(c,t))}`);return`${s}: ${[...a,...p].join(", ")}.`}function Ko(e){return l`${e.icon?b(e.icon):d}${e.text?l`<b>${e.text}</b>`:d}`}function fe(e,t,n,r,{live:s,big:i,labels:o=!0}){let a=e.now,p=jr(a),c=e.scheme,u=e.presetTemps(t),m=Oo(e.width),h=Zt(e,t,r),f=Bo(h.map(v=>v.part)),g=ee(a),y=s&&h.some(v=>v.absence.start<=g&&g<v.absence.end),$=Ee(n,r,e.holidays).map(v=>{let S=(v.to-v.from)/1440*100,w=N(v.slot,u),E=s&&!y&&p>=v.from&&p<v.to,x=o?Uo(v.from,v.to,f).sort((ht,ir)=>ir.to-ir.from-(ht.to-ht.from))[0]:void 0,P=x?(x.to-x.from)/1440*m:0,M=x?Tr(v.slot,u).find(ht=>Pr(ht,P)):void 0,L=x&&(x.from!==v.from||x.to!==v.to),mt=E&&v.slot?Ve(v.slot,c):Se(v.slot,c),sr=nt(mt),Fi=["seg",v.slot?"":"none",An(sr)?"":"dark",s?E?"cur":"rest":""].join(" "),Wi=v.to===1440?"24:00":j(v.to),Yi=x&&L?`left:${(x.from-v.from)/(v.to-v.from)*100}%;width:${(x.to-x.from)/(v.to-v.from)*100}%`:"";return l`<div
      class=${Fi}
      style=${Ln({left:zn(v.from),width:`${S}%`,background:mt,color:sr})}
      title="${j(v.from)}–${Wi} · ${w}${E?" (jetzt)":""}"
    >
      ${M?l`<span class="sl ${L?"part":""}" style=${Yi||d}>${Ko(M)}</span>`:d}
    </div>`}),k=h.map(({absence:v,part:S})=>{let w=(S.to-S.from)/1440*100,E=he(v,t),x=s&&v.start<=g&&g<v.end,P=x?Ve({t:"00:00",temp:E},c):Se({t:"00:00",temp:E},c),M=nt(P),L=De(E),mt=o&&(S.to-S.from)/1440*m>=L.length*6.6+kn+12;return l`<div
      class="seg uov ${An(M)?"":"dark"} ${x?"cur":""}"
      style=${Ln({left:zn(S.from),width:`${w}%`,backgroundColor:P,color:M})}
      title="${v.name||"Geplante Abwesenheit"} · ${A(E)} °C"
    >
      ${mt?l`<span class="sl">${b("bag-suitcase")}<b>${L}</b></span>`:d}
    </div>`});return l`<div class="bar ${s?"live":""} ${i?"big":""}">
    <div class="segs">${$}${k}</div>
    ${s?l`<div class="now" style="left:${zn(p)}"></div>`:d}
  </div>`}function Fe(){return l`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>l`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var jo={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},Cs=e=>`${e/1440*100}%`;function Fo(e,t){return`${e.t} · ${N(e,t)}`}function Rs(e,t,n,r){let i=e.editSlots(t)[n];if(!i||q(i.t)===r)return;let o=e.dragHint[t]?.before??i.t;i.t=j(r),e.dragHint[t]={t:i.t,before:o},e.requestUpdate()}function Ts(e,t){return e.editSlots(t).map(n=>q(n.t))}function Ps(e,t,n,r,s,i){let o=e.presetTemps(t),a=e.dragging?.entityId===t?e.dragging.index:-1,p=(h,f)=>{let g=h.currentTarget,y=g.parentElement?.getBoundingClientRect();if(!y||h.pointerType==="mouse"&&h.button!==0)return;h.preventDefault(),g.setPointerCapture(h.pointerId),g.focus(),e.dragging={entityId:t,index:f},e.requestUpdate();let $=v=>{let S=Ts(e,t);Rs(e,t,f,Mn(S,f,qt(v.clientX,y.left,y.width)))},k=()=>{g.removeEventListener("pointermove",$),g.removeEventListener("pointerup",k),g.removeEventListener("pointercancel",k),g.removeEventListener("lostpointercapture",k),e.dragging&&(e.dragging=null,e.requestUpdate())};g.addEventListener("pointermove",$),g.addEventListener("pointerup",k),g.addEventListener("pointercancel",k),g.addEventListener("lostpointercapture",k)},c=(h,f)=>{let g=Ts(e,t),y,$=jo[h.key];$!==void 0?y=ks(g,f,$):h.key==="Home"?y=ct(g,f).min:h.key==="End"&&(y=ct(g,f).max),y!==void 0&&(h.preventDefault(),Rs(e,t,f,y))},u=i[a],m=u?q(u.t):null;return l`<div class="daybar">
    <div class="track">
      ${fe(r,t,n,s,{live:!1,big:!0})}
      ${m!==null?Array.from({length:9},(h,f)=>m-60+f*15).filter(h=>h>0&&h<1440).map(h=>l`<i class="snap" style="left:${Cs(h)}"></i>`):d}
      ${i.map((h,f)=>{let g=q(h.t);if(g<=0)return d;let{min:y,max:$}=ct(i.map(v=>q(v.t)),f),k=Fo(h,o);return l`<div
          class="knob ${a===f?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${f+1}"
          aria-orientation="horizontal"
          aria-valuemin=${y}
          aria-valuemax=${$}
          aria-valuenow=${g}
          aria-valuetext="${h.t} Uhr"
          style="left:${Cs(g)}"
          @pointerdown=${v=>{p(v,f)}}
          @keydown=${v=>{c(v,f)}}
        >
          <span class="tip live" role="tooltip">${k}</span>
        </div>`})}
    </div>
    ${Fe()}
  </div>`}var Wo={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Ls=20,Ms=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Yo(e){let t=new Set(Array.from({length:12},(n,r)=>C(r*5)));return t.add(e),[...t].sort()}function We(e,t,n,r){let s=e.editSlots(t);r?s[n]=r:s.splice(n,1),Mt(s),e.requestUpdate()}function qo(e,t,n,r){let s=Vt(e.hass,t),i=e.presetTemps(t),[o="00",a="00"]=n.t.split(":"),p=(h,f)=>{We(e,t,r,{...n,t:`${h}:${f}`})},c=h=>{D(n)||We(e,t,r,{t:n.t,temp:Ms(e,n.temp+h)})},u=e.dragHint[t],m=()=>{u&&(We(e,t,r,{...n,t:u.before}),delete e.dragHint[t],e.requestUpdate())};return l`<div class="slot ${D(n)?"preset":""}">
    <span class="dot" style="background:${Se(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${h=>{p(h.target.value,a)}}
      >
        ${Array.from({length:24},(h,f)=>l`<option ?selected=${C(f)===o}>${C(f)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${h=>{p(o,h.target.value)}}
      >
        ${Yo(a).map(h=>l`<option ?selected=${h===a}>${h}</option>`)}
      </select>
    </span>
    ${s.length?l`<select
            class="kind"
            aria-label="Art"
            @change=${h=>{let f=h.target.value;We(e,t,r,f==="__temp"?{t:n.t,temp:D(n)?Ls:n.temp}:{t:n.t,preset:f})}}
          >
            <option value="__temp" ?selected=${!D(n)}>Temperatur</option>
            ${s.map(h=>l`<option value=${h} ?selected=${D(n)&&n.preset===h}>
                  ${N({t:"",preset:h},i)}
                </option>`)}
          </select>`:d}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${o}:${a} löschen"
      @click=${()=>{We(e,t,r,null)}}
    >
      ${b("close")}
    </button>
    ${D(n)?d:l`<span class="slbl">Temperatur</span>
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
                @change=${h=>{let f=parseFloat(h.target.value.replace(",","."));Number.isNaN(f)?e.requestUpdate():We(e,t,r,{t:n.t,temp:Ms(e,f)})}}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${()=>{c(e.config.step)}}
              >
                ${b("plus")}
              </button>
            </div>`}
    ${u?.t===n.t?l`<div class="dhint">
            ${b("pencil")}<span>gezogen, vorher ${u.before}</span>
            <button class="link small" @click=${m}>Rückgängig</button>
          </div>`:d}
  </div>`}function Zo(e,t){let n=e.editSlots(t),r=n[n.length-1],s=r?j(Math.min(q(r.t)+60,1439)):"12:00";n.push(r&&D(r)?{t:s,preset:r.preset}:{t:s,temp:r&&!D(r)?r.temp:Ls}),Mt(n),e.requestUpdate()}function Go(e,t,n){let r=e.copyTargets[t]??=new Set;return l`<div class="copy">
    <span class="lbl">${R[n]} kopieren nach</span>
    <div class="chips">
      ${R.map((s,i)=>l`<button
            class="chip ${r.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{r.has(i)?r.delete(i):r.add(i),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Wo).map(([s,i])=>l`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!r.size}
        @click=${()=>{let s=e.draft(t),i=s.days[n]??[];for(let o of r)s.days[o]=ke(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function Vn(e,t,n){let r=e.edit[t];if(!r)return l``;let s=e.now,{day:i}=r,o=r.date!==null,a=r.date?O(r.date):Z(i,s),p=_(Z(i,s))===_(a),c=Oe(a,e.holidays),u=o?n.exceptions[r.date??""]??Ae(n,a,e.holidays):n.days[i]??[],m=p?l`<div class="seg-ctl">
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
          @click=${()=>{e.openEdit(t,i,_(Z(i,s)))}}
        >
          Nur ${rt(a,s)}
        </button>
      </div>`:l`<div class="ed-title">
        Ausnahme ${Q[H(a)]}, ${W(a)}${a.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${b("close")}
        </button>
      </div>`,h=o?l`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${Q[H(a)]},
          ${W(a)}${c?` (Feiertag: ${c})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let f=r.date??"",g=e.draft(t).exceptions;delete g[f],e.edit[t]=_(Z(i,s))===f?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Go(e,t,i);return l`<div class="editor ${o?"ex":""}">
    ${m}
    ${!o&&e.holidays.weekday===i?l`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:d}
    ${u.length?u.map((f,g)=>qo(e,t,f,g)):l`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{Zo(e,t)}}
    >
      ${b("plus")}Zeitfenster
    </button>
    ${h}
  </div>`}function zs(e,t,n){let r=e.edit[t],s=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(p,c)=>F(i,c)).filter(p=>!s.includes(_(p))),a=r?.date&&_(Z(r.day,i))!==r.date;return l`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${s.length?s.map(p=>l`<button
                  class="chip exchip ${r?.date===p?"on":""}"
                  @click=${()=>{e.openEdit(t,H(O(p)),p)}}
                >
                  ${b("pencil")}${rt(O(p),i)}
                </button>`):l`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${p=>{let c=p.target,u=c.value;c.value="",u&&e.openEdit(t,H(O(u)),u)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(p=>l`<option value=${_(p)}>
              ${R[H(p)]}, ${W(p)}${Lt(p,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${a?Vn(e,t,n):d}`}function Ds(e,t,n,r){let s=e.edit[t];if(!s)return l``;let i=e.now,o=e.data?.rooms[t],a=e.isDirty(t),p=e.busy[t]??!1,c=s.date?O(s.date):Z(s.day,i),u=s.date?n.exceptions[s.date]??Ae(n,c,e.holidays):n.days[s.day]??[],m=s.date?H(c):s.day,h=s.date?n:{...n,exceptions:{}},f=s.date?e.timeline:{...e.timeline,holidays:Pt},g=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()},y=()=>{if(!a){g();return}Pn(e,`Änderungen am Plan für ${e.name(t)} verwerfen?`,"Änderungen verwerfen").then($=>{$&&g()})};return l`<div class="week editing">
    <div class="tabs" role="tablist" aria-label="Wochentag">
      ${R.map(($,k)=>l`<button
            role="tab"
            class="tab ${k===m?"on":""}"
            aria-selected=${k===m?"true":"false"}
            aria-label=${Q[k]??$}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:k,date:null},e.requestUpdate()}}
          >
            ${$}
          </button>`)}
    </div>
    ${Ps(e,t,h,f,c,u)}
    ${Vn(e,t,n)} ${zs(e,t,n)}
    <details class="more">
      <summary>${b("dots-horizontal")}Mehr</summary>
      <div class="morebody">
        <select
          aria-label="Wochenplan übernehmen"
          @change=${$=>{let k=$.target;k.value&&(e.draft(t).days=structuredClone(e.plan(k.value).days)),k.value="",e.requestUpdate()}}
        >
          <option value="">Wochenplan übernehmen von …</option>
          ${r.filter($=>$!==t).map($=>l`<option value=${$}>${e.name($)}</option>`)}
        </select>
        ${o&&e.isAdmin?l`<button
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
        ?disabled=${!(a||!o)||p}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${p?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}var Vs="Vorlage – nicht aktiv";function ut(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function Gt(e,t,n,r,s){return{hasPlan:!!e.rooms[n],offlineSince:e.thermostats_offline[n],unavailableSince:Le.includes(t.state)?t.last_changed:void 0,absenceEnd:ot(e.absences,r)?.end,now:r,presetTemps:s}}function Ns(e,t){let n=T(e);return`bis ${_(n)===_(t)?"":`${R[H(n)]} `}${J(e)}`}function Os(e,t){return{badge:{kind:"offline",icon:"alert",text:`offline seit ${me(e,t)}`,hint:"Thermostat offline – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist."}}}function Io(e,t){let n=Cn(e);return`bis ${_(n)===_(t)?"":`${R[H(n)]} `}${e.slice(11,16)}`}function Us(e,t){if(t.absenceEnd)return e===null?"Geplante Abwesenheit gilt erst nach „Manuell beenden“":`danach geplante Abwesenheit ${Io(t.absenceEnd,t.now)}`}function It(e,t){let{now:n,presetTemps:r}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return Os(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:Vs}};switch(e.status){case"offline":return Os(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:Vs}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{note:Us(e.until,t),badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${J(e.until??"")}`},reset:"Boost beenden"};case"manual":return{note:Us(e.until,t),badge:{kind:"hand",icon:"hand-back-right",text:e.until===null?"Manuell, ohne Ende":`Manuell ${Ns(e.until,n)}`},reset:"Manuell beenden"};case"absence":{let s=ut(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:e.until?Ns(e.until,n):"Geplante Abwesenheit"},current:{slot:s,label:N(s,r)}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let s=ut(e.target),i={current:{slot:s,label:N(s,r)}};if(e.next_at){let o=T(e.next_at),a=Hn(o,n)>0?`${R[H(o)]} `:"ab ";i.next=`${a}${J(e.next_at)} ${N(ut(e.next_target),r)}`}return i}}}var Xo={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Geplante Abwesenheit",away:"Abwesend",offline:"Offline",paused:"Pausiert",no_plan:"Kein Plan"},Nn=e=>Xo[e]??e;var Ye=864e5,Bs=36e5,Ks=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function G(e){let t=e-Ks(T(e));for(let n=0;n<2;n++){let r=T(t),s=r.getHours()*60+r.getMinutes();if(s===0&&r.getSeconds()===0)break;s>720&&(s-=1440),t-=s*6e4}return t}function On(e){return G(G(e)-6*Ye+2*Bs)}var Un=e=>G(G(e)+Ye+2*Bs);function Te(e,t){if(t>=1440)return Un(e);let n=e+t*6e4;for(let r=0;r<2;r++){let s=T(n),i=t-(s.getHours()*60+s.getMinutes());if(i===0)break;n+=i*6e4}return n}function js(e,t,n){let r={},s=(p,c)=>{let u=Math.max(p,t);for(;u<c;){let m=T(u),h=Ye-Ks(m),f=Math.min(c,u+Math.max(h,1e3)),g=_(m);r[g]=(r[g]??0)+(f-u),u=f}},i=null,o=!1,a=null;for(let p of e){let c=p.lu!==void 0?p.lu*1e3:Date.parse(p.last_updated??p.last_changed??""),u=p.a??p.attributes;u&&"hvac_action"in u&&(a=u.hvac_action);let m=p.s??p.state??"",h=a==="heating"&&!Le.includes(m)&&m!=="off";i!==null&&o&&s(i,c),i=c,o=h}return i!==null&&o&&s(i,n),{days:r,rows:e.length}}function Fs(e,t){return Array.from({length:7},(n,r)=>{let s=F(t,r-6);return{date:s,ms:e.days[_(s)]??0}})}var Jo=["temperature","current_temperature","hvac_action"];function Qo(e){return e.map(t=>{let n=t.a??t.attributes??{},r={};for(let i of Jo)i in n&&(r[i]=n[i]);return{lu:t.lu??Date.parse(t.last_updated??t.last_changed??"")/1e3,s:t.s??t.state??"",a:r}})}async function Ws(e,t,n,r){let s=r==="7d"?On(n):G(n),i=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return{rows:Qo(i[t]??[]),start:s}}function qs(e,t){return{from:e==="today"?G(t):On(t),to:Un(t)}}var ea=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),Ys=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function Bn(e,t,n,r){let s=Math.max(e,n),i=Math.min(t,r);return i>s?[s,i]:null}function ta(e,t,n,r){let s=Math.min(n,r),i=[],o=[],a=[],p=null,c=0,u=null,m=[],h=null,f=null,g=null,y=v=>{if(p===null)return;let S=Bn(c,v,t,s);S&&i.push({from:S[0],to:S[1],v:p})},$=v=>{if(u===null)return;let S=Bn(u,v,t,s);S&&a.push(S),u=null},k=v=>{let S=m[m.length-1];S&&(S.t<v&&m.push({t:v,v:S.v}),o.push(m)),m=[]};for(let v of e){let S=ea(v);if(Number.isNaN(S)||S>s)continue;let w=v.a??v.attributes??{};"temperature"in w&&(h=w.temperature),"current_temperature"in w&&(f=w.current_temperature),"hvac_action"in w&&(g=w.hvac_action);let E=v.s??v.state??"",x=Le.includes(E),P=x?null:Ys(h);P!==p&&(y(S),p=P,c=S);let M=!x&&E!=="off"&&g==="heating";M&&u===null?u=S:M||$(S);let L=x?null:Ys(f);L===null?k(S):S>=t?m[m.length-1]?.v!==L&&m.push({t:S,v:L}):m=[{t,v:L}]}return y(s),$(s),k(s),{from:t,to:n,now:r,soll:i,ist:o,heating:a}}function Zs(e,t,n,r,s,i,o){if(!e)return[];let a=[];for(let p of Ee(e,t,r)){let c=p.slot;if(!c)continue;let u=D(c)?s[c.preset]:c.temp;if(u===void 0)continue;let m=Bn(Te(n,p.from),Te(n,p.to),i,o);m&&a.push({from:m[0],to:m[1],v:u})}return a}function Gs(e,t,n,r,s=[]){let i=ta(e,t,n,r),o=[...i.soll.map(a=>a.v),...s.map(a=>a.v),...i.ist.flatMap(a=>a.map(p=>p.v))];return{...i,planned:s,min:o.length?Math.min(...o):18,max:o.length?Math.max(...o):22}}function Xt(e,t){let n=Math.floor(e-.5),r=Math.ceil(t+.5);if(r-n<4){let o=4-(r-n);n-=Math.floor(o/2),r+=Math.ceil(o/2)}let s=r-n>8?2:1;n=Math.floor(n/s)*s,r=Math.ceil(r/s)*s;let i=[];for(let o=n;o<=r;o+=s)i.push(o);return{lo:n,hi:r,ticks:i}}function Is(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function Xs(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!r||!s||t<r.t||t>s.t)continue;let i=r.v;for(let o of n){if(o.t>t)break;i=o.v}return i}return null}var re=ae`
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
`;var Kn=36e5,na=6e4,U={left:34,right:12,top:12,bottom:46},ra=[{id:"today",label:"Heute"},{id:"7d",label:"7 Tage"}],jn=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function Js(e,t,n){let r="",s=null;for(let i of e){let o=s!==null&&Math.abs(s-i.from)<1e3;r+=`${o?"L":r?" M":"M"}${t(i.from).toFixed(1)},${n(i.v).toFixed(1)} L${t(i.to).toFixed(1)},${n(i.v).toFixed(1)}`,s=i.to}return r}function sa(e){let t=T(e);return`${R[H(t)]} ${C(t.getHours())}:${C(t.getMinutes())}`}var Jt=class extends z{constructor(){super(...arguments);this.history=[];this.range="today";this.planned=[];this.width=300;this.hover=null;this.memoKey="";this.data=null;this.memoNow=0;this.frame=0;this.pending=null;this.current={from:0,to:1}}static{this.styles=re}static get properties(){return{history:{attribute:!1},range:{attribute:!1},planned:{attribute:!1},width:{type:Number},hover:{state:!0}}}willUpdate(n){let s=`${Math.floor(Date.now()/na)}|${this.range}|${JSON.stringify(this.planned)}`;if(n.has("history")||s!==this.memoKey||!this.data){let i=Date.now(),{from:o,to:a}=qs(this.range,i);this.current={from:o,to:a},this.memoNow=i,this.memoKey=s,this.data=Gs(this.history,o,a,i,this.planned)}}disconnectedCallback(){super.disconnectedCallback(),cancelAnimationFrame(this.frame)}moveHover(n){this.pending=n,!this.frame&&(this.frame=requestAnimationFrame(()=>{this.frame=0,this.hover=this.pending}))}render(){let n=this.data;if(!n)return l``;let{from:r,to:s}=this.current,i=this.memoNow,o=this.range,a=Math.max(260,this.width),p=a<420?190:210,c=a-U.left-U.right,u=p-U.top-U.bottom,m=Xt(n.min,n.max),h=x=>U.left+(x-r)/(s-r)*c,f=x=>U.top+(1-(x-m.lo)/(m.hi-m.lo))*u,g=this.hover,y=[];if(o==="today")for(let x=0;x<=8;x++){let P=x*3,M=Te(r,P*60);y.push(V`<line class="cg" x1=${h(M)} x2=${h(M)} y1=${U.top} y2=${U.top+u} />
        <text class="cx" x=${h(M)} y=${p-26} text-anchor="middle">${P}</text>`)}else for(let x=0;x<=7;x++){let P=x===7?s:Te(G(r+x*Ye+2*Kn),0);if(y.push(V`<line class="cg" x1=${h(P)} x2=${h(P)} y1=${U.top} y2=${U.top+u} />`),x<7){let M=x===6?s:Te(G(r+(x+1)*Ye+2*Kn),0),L=R[H(T(P+12*Kn))];y.push(V`<text class="cx" x=${h((P+M)/2)} y=${p-26} text-anchor="middle">${L}</text>`)}}let $=m.ticks.map(x=>V`<text class="cy" x=${U.left-6} y=${f(x)+3.5} text-anchor="end">${x}°</text>`),k=n.ist.map(x=>V`<path class="ist" d=${jn(x.map(P=>({x:h(P.t),y:f(P.v)})))} />`),v=p-16,S=n.heating.map(([x,P])=>V`<rect class="heat" x=${h(x)} y=${v} width=${Math.max(2,h(P)-h(x))} height="4" rx="2"><title>Thermostat heizt</title></rect>`),w=i>=r&&i<=s,E=`Soll und Ist ${o==="today"?"heute":"der letzten 7 Tage"}`;return l`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${ra.map(x=>l`<button
                class=${o===x.id?"on":""}
                aria-pressed=${o===x.id?"true":"false"}
                @click=${()=>{this.dispatchEvent(new CustomEvent("range-change",{detail:x.id}))}}
              >
                ${x.label}
              </button>`)}
        </div>
      </div>
      <svg
        class="csvg"
        viewBox="0 0 ${a} ${p}"
        width=${a}
        height=${p}
        role="img"
        aria-label=${E}
        @pointermove=${x=>{let P=x.currentTarget.getBoundingClientRect(),M=(x.clientX-P.left)/P.width*a,L=r+(M-U.left)/c*(s-r);this.moveHover(L>=r&&L<=Math.min(s,i)?L:null)}}
        @pointerleave=${()=>{this.moveHover(null)}}
      >
        ${y}${$}
        <path class="soll plan" d=${Js(n.planned,h,f)} />
        <path class="soll" d=${Js(n.soll,h,f)} />
        ${k}${S}
        ${w?V`<line class="cnow" x1=${h(i)} x2=${h(i)} y1=${U.top} y2=${U.top+u} />`:d}
        ${g!==null?ia(n,g,h,a,U.top,u):d}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${n.planned.length?l`<span><i class="lplan"></i>Plan (noch kommend)</span>`:d}
      </div>
      ${this.history.length?d:l`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`}
    </div>`}};function ia(e,t,n,r,s,i){let o=Is(e.soll,t),a=Xs(e.ist,t),p=`${sa(t)} · Soll ${A(o)}° · Ist ${A(a)}°`,c=p.length*7+14,u=Math.max(2,Math.min(r-c-2,n(t)-c/2));return V`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${s} y2=${s+i} />
    <g class="ctip"><rect x=${u} y="0" width=${c} height="20" rx="6" />
    <text x=${u+7} y="14">${p}</text></g>`}var oa=600*1e3;function Qs(e,t){let n=e.stats[t],r=e.chartRange[t]??"today",s=n?.range==="7d"||n?.range===r;if(!e.hass||n&&(n.loading||s&&Date.now()-n.at<oa))return;e.stats[t]={...n,loading:!0,at:n?.at??0};let i=Date.now();Ws(e.hass,t,i,r).then(({rows:o,start:a})=>{e.stats[t]={loading:!1,at:Date.now(),range:r,history:o,stats:js(o,a,i)},e.requestUpdate()},o=>{e.stats[t]={loading:!1,at:Date.now(),range:r,error:Y(o)},e.requestUpdate()})}function ei(e,t){let n=e.stats[t];if(n?.error)return l`<div class="stats sub">
      ${b("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let r=n?.stats,s=e.chartRange[t]??"today";if(!r||s==="7d"&&n.range!=="7d")return l`<div class="stats sub">${b("fire")} Heizdauer wird geladen …</div>`;if(!r.rows)return l`<div class="stats sub">
      ${b("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let i=Fs(r,e.now);if(s==="today")return l`<div class="stats">
      <div class="stxt">
        ${b("fire")} Heizdauer heute <b>${it(i[i.length-1]?.ms??0)}</b>
      </div>
    </div>`;let o=i.reduce((p,c)=>p+c.ms,0),a=i[i.length-1]?.ms??0;return l`<div class="stats">
    <div class="stxt">
      ${b("fire")} Heizdauer heute <b>${it(a)}</b> · 7 Tage <b>${it(o)}</b>
      <span class="sub">(Ø ${it(o/7)}/Tag)</span>
    </div>
  </div>`}function ti(e,t){let n=e.stats[t],r=Date.now(),s=l`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;if(n?.error)s=d;else if(n?.stats&&n.history){let i=Zs(e.stored(t),e.now,G(r),e.holidays,e.presetTemps(t),r,Number.MAX_SAFE_INTEGER);s=l`<heizplan-chart
      .history=${n.history}
      .range=${e.chartRange[t]??"today"}
      .planned=${i}
      .width=${e.width-52}
      @range-change=${o=>{e.chartRange[t]=o.detail,e.requestUpdate()}}
    ></heizplan-chart>`}return l`${s}${ei(e,t)}`}function ni(e,t,n){let r=H(e);return R.map((s,i)=>{let o=Z(i,e),a=_(o);return{day:i,date:o,key:a,isToday:i===r,holiday:Oe(o,n),exception:t.exceptions[a]!==void 0}})}function ri(e,t){let n=[`${R[e.day]} ${W(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${Q[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}function si(e,t,n,r,s,i,o){for(let{absence:c,part:u}of s)if(o>=u.from&&o<u.to){let m=`${A(he(c,i))} °C`;return c.name?`${c.name} · ${m} (geplante Abwesenheit)`:`Geplante Abwesenheit · ${m}`}let a=Ee(t,e.date,n).find(c=>o>=c.from&&o<c.to);if(!a)return null;let p=a.to===1440?"24:00":j(a.to);return`${j(a.from)}–${p} · ${N(a.slot,r)}`}var aa=(e,t)=>`tip-${e.replace(/\W/g,"_")}-${t}`,la=[3,6,9,12,15,18,21];function ii(e,t,n,r){let s=e.folds[t]??!1;return l`<details
    class="fold"
    ?open=${s}
    @toggle=${i=>{let o=i.currentTarget.open;o!==(e.folds[t]??!1)&&(e.folds[t]=o,e.requestUpdate())}}
  >
    <summary>${n}${b("chevron-down","fchev")}</summary>
    ${s?r():d}
  </details>`}function oi(e,t,n,r){let s=e.now,i=e.data?.rooms[t],o=ni(s,n,e.holidays),a=F(s,1),p=e.data?.settings.boost_minutes??30;return l`<div class="week">
    ${r?Yt(e,t,"top"):d}
    <div class="wk">
      ${o.map((c,u)=>{let m=ri(c,e.holidays),h=Zt(e.timeline,t,c.date),f=h.length>0,g=e.weekPick?.entityId===t&&e.weekPick.day===c.day?e.weekPick:null,y=c.isToday?"Heute":Q[c.day]??"",$=g&&g.minute!==null?si(c,n,e.holidays,e.presetTemps(t),h,t,g.minute):null,k=g&&g.minute!==null?g.minute/1440:0,v=()=>e.weekPick?.entityId===t&&e.weekPick.day===c.day,S=x=>{e.weekPick={entityId:t,day:c.day,minute:x},e.requestUpdate()},w=()=>{e.weekPick=null,e.requestUpdate()},E=x=>{let M=x.currentTarget.querySelector(".b")?.getBoundingClientRect(),L=M&&x.clientX>=M.left&&x.clientX<=M.right?Math.floor(qt(x.clientX,M.left,M.width)/15)*15:null;x.type==="pointerdown"&&x.pointerType!=="mouse"&&v()&&L===null?w():v()&&e.weekPick?.minute===L||S(L)};return l`<div
          class="wrow"
          @pointerdown=${E}
          @pointermove=${x=>{x.pointerType==="mouse"&&E(x)}}
          @pointerleave=${x=>{x.pointerType==="mouse"&&v()&&w()}}
        >
          <span
            class="d ${c.isToday?"today":""}"
            style="grid-row:${u+1}"
            tabindex="0"
            role="button"
            aria-label="${y}, ${m}"
            aria-expanded=${g?"true":"false"}
            @focus=${()=>{v()||S(null)}}
            @blur=${()=>{v()&&w()}}
            @keydown=${x=>{x.key==="Escape"&&e.weekPick?w():(x.key==="Enter"||x.key===" ")&&(x.preventDefault(),v()?w():S(null))}}
            >${R[c.day]}${c.holiday?l`<span class="mk hol">${b("calendar-star")}</span>`:d}${c.exception?l`<span class="mk exc">${b("pencil")}</span>`:d}${f?l`<span class="mk away">${b("bag-suitcase")}</span>`:d}</span
          >
          <div
            class="b ${c.isToday?"today":""}"
            style="grid-row:${u+1}"
            role="img"
            aria-label=${Hs(e.timeline,t,n,c.date,y)}
          >
            ${fe(e.timeline,t,n,c.date,{live:c.isToday,big:!0})}
            ${g?l`<span
                    class="tip rowtip"
                    id=${aa(t,c.day)}
                    role="tooltip"
                    style="left:${k*100}%;transform:translateX(-${k*100}%)"
                    >${m}${$?l`<br /><b>${$}</b>`:d}</span
                  >`:d}
          </div>
        </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${la.map(c=>l`<i class="gl" style="left:${c/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${Fe()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,H(s),null)}}
      >
        ${b("pencil")}${i?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,H(s),_(s))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,H(a),_(a))}}
      >
        Morgen ändern
      </button>
      ${Wt(e,t)?l`<button
              class="btn"
              title="Boost für ${p.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${b("rocket-launch")}Boost
            </button>`:d}
    </div>
    ${ii(e,`${t}|history`,l`${b("chart-line")}Verlauf Soll/Ist`,()=>ti(e,t))}
    ${ii(e,`${t}|manual`,l`${b("thermometer")}Preset jetzt wählen`,()=>Ss(e,t))}
  </div>`}var Fn=17,ai=2*Math.PI*Fn,pi=3;function pa(e,t){let n=Number(e),r=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(r)?0:Math.max(0,Math.min(1,(r-n)/pi))}var li="no_call_for_heat",ca=["heating","preheating"];function ci(e,t,n=!1){if(e)return{demand:Math.max(0,Math.min(1,e.demand/pi)),flame:e.heating,target:e.target_temperature??t.temperature??null,summer:e.blocked_by===li};let r=t.temperature??null,s=t.heating_blocked_by,i=t.call_for_heat===!1||s===li,o=!i&&!t.window_open&&!n&&!s;return{demand:o?pa(t.current_temperature,r):0,flame:o&&ca.includes(t.hvac_action),target:r,summer:i}}function ui(e,t,n,r=!1){return l`<span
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
        stroke-dasharray="${ai*e} ${ai}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${n?`color:${t}`:""}
      >${b(r?"wifi-off":"fire")}</span
    >
  </span>`}function ua(e,t){return l`<span class="curpill" style="background:${t};color:${nt(t)}">${e}</span>`}function da(e,t,n,r){let s=n.reset?l`<button
        class="endbtn"
        title=${n.reset}
        aria-label="${n.reset}: ${e.name(t)}"
        @click=${i=>{i.stopPropagation(),e.run(()=>e.api.resetOverride(t),t)}}
      >
        <span class="endbody">${b("close")}Beenden</span>
      </button>`:d;return l`${r}${n.badge?l`<span class="badge ${n.badge.kind}" title=${n.badge.hint??d}
          >${n.badge.icon?b(n.badge.icon):d}${n.badge.text}</span
        >`:d}${s}${n.note?l`<span class="sub">${n.note}</span>`:d}${n.current?ua(n.current.label,Ve(n.current.slot,e.scheme)):d}${n.next?l`<span class="sub">→ ${n.next}</span>`:d}`}async function ma(e,t){let n=e.drafts[t],r=n?.enabled,s={...ke(e.plan(t)),enabled:!0};n&&(n.enabled=!0),await e.save(t,s,!e.edit[t]),e.error?(n&&r!==void 0&&(n.enabled=r),e.requestUpdate()):(e.info=n?`Plan für ${e.name(t)} übernommen und aktiviert.`:`Standardplan für ${e.name(t)} übernommen und aktiviert. Anpassen mit „Wochenplan bearbeiten“.`,e.requestUpdate())}function di(e,t,n){let r=e.hass?.states[t];if(!r||!e.data)return l``;let s=e.data.rooms[t],i=e.plan(t),o=e.isDirty(t),a=!!e.expanded[t],p=e.now,c=s?.enabled??!1,u=ci(e.data.heat[t],r.attributes,r.state==="off"),m=r.attributes.preset_mode??"none",h=i.exceptions[_(p)]!==void 0,f=Oe(p,e.holidays),g=e.data.settings.boost_minutes,y=()=>{e.expanded[t]=!a,e.requestUpdate()},$=It(e.data.decisions[t],Gt(e.data,r,t,e.now,e.presetTemps(t))),k=$.badge?.kind==="offline",v=!k&&e.manual.shown(t)!==void 0,S=l`${o?l`<span class="badge warn">ungespeichert</span>`:d}${h?l`<span class="badge ex">${b("pencil")}heute geändert</span>`:f&&s?l`<span class="badge ex">${b("calendar-star")}${f}</span>`:d}${r.attributes.window_open?l`<span class="badge win">${b("window-open-variant")}Fenster offen</span>`:d}${r.attributes.door_open?l`<span class="badge win">${b("door-open")}Tür offen</span>`:d}${u.summer?l`<span class="badge muted" title="Better Thermostat heizt nicht: draußen zu warm"
          >${b("weather-sunny")}Sommerbetrieb</span
        >`:d}`,w=e.name(t);return l`<div
    class="room ${a?"open":""} ${s&&!c?"paused":""} ${k?"offline":""} ${s?"":"template"}"
    data-room=${t}
  >
    <div class="head">
      <div class="ringcell" @click=${y}>
        ${ui(u.demand,Ve({t:"00:00",temp:u.target??20},e.scheme),u.flame&&!k,k)}
      </div>
      <div class="tt" @click=${y}>
        <div class="name" title=${w}>${w}</div>
      </div>
      <div class="temps" @click=${y}>
        <span class="big">${A(r.attributes.current_temperature)}°</span>
        <span class="sub"
          >${k?"zuletzt ":"Soll "}${A(k?r.attributes.temperature:e.manual.shown(t))}°${m!=="none"&&!k?` · ${ce(m)}`:""}</span
        >
      </div>
      <div class="status" @click=${y}>${da(e,t,$,S)}</div>
      ${v?Yt(e,t,"head"):d}
      <div class="ctl">
        ${Wt(e,t)?l`<button
                class="icon boostbtn head-only"
                title="Boost für ${g.toFixed(0)} min"
                aria-label="Boost für ${w}"
                @click=${()=>{e.run(()=>e.api.boost(t),t)}}
              >
                ${b("rocket-launch")}
              </button>`:l`<span class="icon head-only slot-ph" aria-hidden="true"></span>`}
        ${je({checked:c,label:`Plan aktiv: ${w}`,title:s?c?"Plan pausieren":"Plan aktivieren":"Vorlage als Plan übernehmen und aktivieren",disabled:!!e.busy[t],onChange:()=>{let E=e.stored(t);if(!E){ma(e,t);return}E.enabled=!E.enabled;let x=e.drafts[t];x&&(x.enabled=E.enabled),e.save(t,E,!1)}})}
        <button
          class="icon chev"
          aria-label="${w} ${a?"zuklappen":"aufklappen"}"
          aria-expanded=${a?"true":"false"}
          @click=${y}
        >
          ${b(a?"chevron-up":"chevron-down")}
        </button>
      </div>
    </div>
    ${a?e.edit[t]?Ds(e,t,i,n):oi(e,t,i,v):l`<div class="mini" @click=${y}>
            ${fe(e.timeline,t,i,p,{live:!0,big:!1,labels:!1})}
            ${Fe()}
          </div>`}
  </div>`}function Wn(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:Pt}function Qt(e,t,n,r){return{now:Rt(),scheme:n,width:r,holidays:Wn(t),presetTemps:s=>Be(e,t,s),absences:s=>t?.rooms[s]?.enabled?t.absences:null,override:s=>{let i=t?.decisions[s];return i?.status==="boost"||i?.status==="manual"?{until:i.until}:null}}}var Yn=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function ha(e){let t="version"in e&&Yn(e.data)?e.data:e;return Yn(t.rooms)?Object.keys(t.rooms):null}function mi(e){try{let t=JSON.parse(e);return Yn(t)?t:null}catch{return null}}function hi(e){let t=e?ha(e):null;return e&&t?{rooms:t,data:e}:null}function fa(e){let t=hi(mi(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let r=n.indexOf("{");if(r<0)continue;let s=hi(mi(n.slice(r)));if(s)return s}return null}async function fi(e,t){try{let n=await e.api.exportData(),r=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(r),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=r,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([r],{type:"application/json"})),s.download=`heizplan-sicherung-${_(e.now)}.json`,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${Y(n)}`}e.requestUpdate()}function gi(e,t){e.importPreview=fa(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function ga(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${Y(n)}`}e.importing=!1,e.requestUpdate()}}var bi="/config/heizplan_backup",qn=`${bi}/heizplan_sicherung.log`;async function ba(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${Y(t)}`}e.requestUpdate()}async function va(e){try{await navigator.clipboard.writeText(qn),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${qn}`}e.requestUpdate()}function xa(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function ya(e){return l`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${bi}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${qn}</code>
        <button class="link" @click=${()=>{va(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?l`<button class="primary small" @click=${xa}>
            File-Integration hinzufügen
          </button>`:d}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </details>`}function wa(e){if(!e)return"noch keine seit dem Start";let t=T(e);return Number.isNaN(t.getTime())?e:`${W(t)}${t.getFullYear()} ${J(e)}`}function vi(e,t,n){let r=e.importPreview,s=new Set(e.entities),i=e.hass?as(e.hass):[];return l`
    <div class="chips">
      <button class="chip" @click=${()=>{fi(e,!1)}}>
        ${b("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{fi(e,!0)}}>
        ${b("content-copy")}Kopieren
      </button>
      ${e.isAdmin?l`<label class="chip filebtn"
              >${b("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${o=>{let a=o.target,p=a.files?.[0];a.value="",p&&p.text().then(c=>{gi(e,c)})}}
            /></label>`:d}
    </div>
    ${e.isAdmin?l`<details ?open=${e.showPaste}>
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
              @click=${()=>{gi(e,e.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:d}
    ${r?l`<div class="imp">
            <div><b>${r.rooms.length} Pläne</b></div>
            <div class="chips">
              ${r.rooms.map(o=>l`<span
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
                @click=${()=>{ga(e)}}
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
      >${ne(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?l`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${Re(e,"backup_target",i,"– bitte wählen –")}
          </div>`:ya(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${wa(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{ba(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var se="1.2.3";function xi(e){let t=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(e.trim());return t?{core:[Number(t[1]),Number(t[2]),Number(t[3])],pre:t[4]?t[4].split("."):[]}:null}function $a(e,t){let n=xi(e),r=xi(t);if(!n||!r)return null;for(let s=0;s<3;s++){let i=n.core[s]??0,o=r.core[s]??0;if(i!==o)return i<o?-1:1}if(n.pre.length===0||r.pre.length===0)return n.pre.length===r.pre.length?0:n.pre.length===0?1:-1;for(let s=0;s<Math.max(n.pre.length,r.pre.length);s++){let i=n.pre[s],o=r.pre[s];if(i===void 0)return-1;if(o===void 0)return 1;if(i===o)continue;return(/^\d+$/.test(i)&&/^\d+$/.test(o)?Number(i)<Number(o):i<o)?-1:1}return 0}function yi(e,t=se){if(t==="dev"||e==="")return null;let n=$a(t,e);return n===null||n===0?null:n<0?"reload":"restart"}var _a={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function Sa(e,t,n){let r=s=>s?"an":"aus";switch(e){case"abw":return`${r(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return _a[t.override_mode]??`${A(t.override_hours)} h`;case"pre":return t.preheat?`an · ${A(t.preheat_km)} km`:"aus";case"win":{let s=[t.window_notice?"Fenster/Türen":"",t.outage_notice?"Ausfall":""].filter(Boolean);return s.length?s.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${R[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function ka(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function be(e,t,n,r,s){let i=ka(e,n);return l`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${r}</span
      ><span class="sinfo">${Sa(n,t.settings,t.order)}</span
      >${b("chevron-down","gchev")}
    </button>
    <div class="sbody">${s}</div>
  </div>`}function Aa(e,t){let n=e.hass,r=n?Ot(n):[],s=t.persons.filter(a=>r.includes(a)),i=s.length?s:r,o=a=>{let p=i.includes(a)?i.filter(c=>c!==a):[...i,a];p.length&&Ce(e,{persons:p.length===r.length?[]:p})};return l`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${ne(e,"presence_auto","Abwesend automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${r.length?r.map(a=>{let p=i.includes(a);return l`<button
                  class="chip person ${p?"on":""}"
                  title=${p?"zählt für „Abwesend“":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(a)}}
                >
                  <span class="pdot ${n?.states[a]?.state==="home"?"home":""}"></span>${n?.states[a]?.attributes.friendly_name??a}
                </button>`}):l`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${s.length?d:l`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${X(e,"away_delay_minutes")}
    </div>
    <div class="srow col">
      <span>Wenn abwesend</span>${jt(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?l`<div class="srow">
            <span>Absenktemperatur</span>${X(e,"away_temperature")}
          </div>`:d}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function Ea(e,t){return l`
    <div class="srow col">
      <span>Gilt</span>${jt(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?l`<div class="srow"><span>Dauer</span>${X(e,"override_hours")}</div>`:d}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function Ha(e,t){let n=e.hass,r=n?ts(n):[],s=r.map(p=>({value:p,label:n?.states[p]?.attributes.friendly_name??p})),i=n?.states[t.preheat_sensor],o=e.data?.preheat_direction_sensor??"",a=n?.states[o]?.state;return l`
    <div class="srow">
      <span>Aktiv</span>${ne(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?d:l`<div class="sub warnt">Wirkt nur mit „Abwesend automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${Re(e,"preheat_sensor",s,"– bitte wählen –")}
      ${i?l`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${Rr[a??""]??a??"–"}</span
            >`:r.length?d:l`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?l`<span class="sub">Richtung: <code>${o}</code></span>`:d}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${X(e,"preheat_km")}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function Ca(e,t){let n=e.hass,r=n?ss(n):[],s=n?is(n):[],i=n?.states[t.outdoor_sensor],o=i?t.outdoor_sensor.startsWith("weather.")?i.attributes.temperature:i.state:void 0,a=n?rs(n,t.notify_action,t.notify_entities):[];return l`
    <div class="sub">
      Aktion: Nachricht mit Tasten, wird zurückgezogen. Entitäten: einfache Nachricht, z. B. für
      Telegram/E-Mail.
    </div>
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${Re(e,"notify_action",n?ns(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${r.length?r.map(p=>{let c=t.notify_entities.includes(p.value);return l`<button
                  class="chip ${c?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{Ce(e,{notify_entities:c?t.notify_entities.filter(u=>u!==p.value):[...t.notify_entities,p.value]})}}
                >
                  ${p.label}
                </button>`}):l`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
      ${a.length?l`<span class="sub warnt" role="alert"
              >${b("alert")}
              ${r.filter(p=>a.includes(p.value)).map(p=>p.label).join(", ")}
              gehört zum selben Telefon wie die Aktion. Dorthin sendet Heizplan nur die Aktion,
              damit nichts doppelt ankommt.</span
            >`:d}
    </div>
    <div class="sub2">${b("window-open-variant")} Fenster und Türen offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster oder offener Tür</span
      >${ne(e,"window_notice","Hinweis bei offenem Fenster oder offener Tür")}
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
      ${o!==void 0?l`<span class="sub">aktuell ${A(Number(o))} °C</span>`:d}
    </div>
    ${t.outdoor_sensor?l`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span>${X(e,"window_outdoor_max")}
          </div>`:d}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster oder die Tür zu ist.
    </div>
    <div class="sub2">${b("alert")} Thermostat offline</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${ne(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${X(e,"outage_minutes")}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function Ra(e,t){let n=t.settings,r=e.hass?os(e.hass):[],s=_(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=s).sort(([o],[a])=>o.localeCompare(a)).slice(0,4).map(([o,a])=>`${rt(O(o),e.now)} ${a}`).join(" · ");return l`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${ne(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${Re(e,"holiday_calendar",r,"– bitte wählen –")}
      ${r.length?d:l`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${jt(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?l`<div class="sub">Nächste: ${i}</div>`:d}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function Ta(e){return l`
    <div class="srow"><span>Dauer</span>${X(e,"boost_minutes")}</div>
    <div class="srow"><span>Temperatur</span>${X(e,"boost_temperature")}</div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function Pa(e,t){if(Array.isArray(e.config.entities))return l`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,r=n?.list??e.entities,s=(o,a)=>{e.setOrder(Zr(r,o,a))},i=(o,a)=>{let p=o.currentTarget,c=p.closest(".olist");if(!c||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault(),p.setPointerCapture(o.pointerId);let u=[...r];e.orderDrag={entityId:a,list:u},e.requestUpdate();let m=f=>{let y=[...c.querySelectorAll(".orow")].map(k=>{let v=k.getBoundingClientRect();return v.top+v.height/2}),$=Gr(e.orderDrag?.list??u,a,As(f.clientY,y));e.orderDrag&&$.some((k,v)=>k!==e.orderDrag?.list[v])&&(e.orderDrag={entityId:a,list:$},e.requestUpdate())},h=()=>{if(p.removeEventListener("pointermove",m),p.removeEventListener("pointerup",h),p.removeEventListener("pointercancel",h),p.removeEventListener("lostpointercapture",h),!e.orderDrag)return;let f=e.orderDrag.list;e.orderDrag=null,f.some((g,y)=>g!==u[y])?e.setOrder(f):e.requestUpdate()};p.addEventListener("pointermove",m),p.addEventListener("pointerup",h),p.addEventListener("pointercancel",h),p.addEventListener("lostpointercapture",h)};return l`<div class="olist" role="list">
      ${r.map((o,a)=>l`<div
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
            ${n?.entityId===o?l`<span class="sub">wird verschoben …</span>`:d}
            <span class="oact">
              <button
                class="icon"
                title="nach oben"
                aria-label="nach oben"
                ?disabled=${a===0}
                @click=${()=>{s(o,-1)}}
              >
                ${b("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${a===r.length-1}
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
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function wi(e,t){let n=t.settings;return l`<div class="settings">
    ${e.isAdmin?d:l`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${be(e,t,"abw","Abwesend",Aa(e,n))}
    ${be(e,t,"man","Manuelle Änderungen",Ea(e,n))}
    ${be(e,t,"pre","Vorheizen bei Heimkehr",Ha(e,n))}
    ${be(e,t,"win","Benachrichtigungen",Ca(e,n))}
    ${be(e,t,"ft","Feiertage",Ra(e,t))}
    ${be(e,t,"boost","Boost",Ta(e))}
    ${be(e,t,"ord","Reihenfolge der Räume",Pa(e,t))}
    ${be(e,t,"bak","Sicherung",vi(e,t,n))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${se} · Integration ${t.version}</span>
      <button
        class="btn primary"
        @click=${()=>{e.showSettings=!1,e.requestUpdate()}}
      >
        ${b("check")}Fertig
      </button>
    </div>
  </div>`}var Ma={reload:"Neue Version installiert – bitte Seite neu laden.",restart:"Neue Version installiert – bitte Home Assistant neu starten."},La="In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.";function en(e,t=!0){return l`<div class="alert">
    <span>${e}</span>
    ${t?l`<button
            class="btn"
            @click=${()=>{location.reload()}}
          >
            ${b("reload")}Seite neu laden
          </button>`:d}
  </div>`}function ve(e,t=se){let n=yi(e.version,t),r=n==="restart";if(I(e))return n?en(Ma[n],!r):d;let s=r?"Bitte Home Assistant neu starten.":`Lade die Seite neu. ${La}`;return en(`Die Karte passt nicht zur Version der Integration (Schnittstelle ${e.api_version}, erwartet ${1}). ${s}`,!r)}function za(e,t){return"state"in t?t.state:e?{...e,...t.patch}:void 0}var Zn=class{constructor(t,n=Hr){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Map;this.close=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t,n=!1){return this.listeners.set(t,n),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{let n=za(this.snapshot.state,t);n&&this.publish({state:n,error:null},t.kinds.join()==="heat_source")},error:t=>{this.publish({state:this.snapshot.state,error:t})}}))}disconnect(){this.close?.(),this.close=null}publish(t,n=!1){this.snapshot=t;for(let[r,s]of[...this.listeners])(s||!n)&&r(t)}},$i=new WeakMap;function dt(e){let t=$i.get(e.connection);return t||(t=new Zn(e),$i.set(e.connection,t)),t.hass=e,t}var ie=class{constructor(t,n){this.host=t;this.options=n;this.unsubscribe=null;t.addController(this)}hostConnected(){this.options.clock&&(this.stopClock=Fr(()=>{this.host.requestUpdate()}));let t=this.options.onResize;t&&(this.resizeObserver=new ResizeObserver(n=>{t(n)}),this.resizeObserver.observe(this.host)),this.subscribe()}hostDisconnected(){this.stopClock?.(),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}observe(t){this.resizeObserver?.observe(t)}hassUpdate(t){let n=this.host.hass;return!t.has("hass")||!n?!1:(Kr(n.config.time_zone),dt(n),this.subscribe())}subscribe(){let t=this.host.hass;return this.unsubscribe||!t||!this.host.isConnected?!1:(this.unsubscribe=dt(t).subscribe(n=>{this.options.onSnapshot(n)},this.options.heatSource),!0)}};var _i={title:"Heizplan",min_temp:5,max_temp:30,step:.5},tn=class extends z{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",..._i};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.manual=new Ft(this);this.orderDrag=null;this.dragging=null;this.weekPick=null;this.dragHint={};this.api=new ze(()=>this.hass);this.store=new ie(this,{clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&Da(this.localOrder,n.state.order)&&(this.localOrder=null)),this.requestUpdate()}});this.signature=[];this.closeWeekPick=n=>{!this.weekPick||n.composedPath().some(s=>s instanceof Element&&s.classList.contains("wrow"))||(this.weekPick=null,this.requestUpdate())}}static{this.styles=re}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");let r={..._i,...n};if(Bt(r.min_temp,r.max_temp))throw new Error(Ut);this.config=r}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),document.addEventListener("pointerdown",this.closeWeekPick,!0)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("pointerdown",this.closeWeekPick,!0),this.manual.flush()}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.hass)return!0;let r=this.currentSignature();return!(r.length===this.signature.length&&r.every((s,i)=>s===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&this.manual.sync()}currentSignature(){let n=this.hass;return[n?.entities,n?.areas,n?.devices,...this.watchedEntities().map(r=>n?.states[r])]}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&this.folds[`${n}|history`]&&Qs(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),r=[...this.entities,...n],s=this.data?.settings;return this.showSettings&&this.hass&&s&&(r.push(...Ot(this.hass),s.preheat_sensor,this.data?.preheat_direction_sensor??""),r.push(s.outdoor_sensor)),r.filter(Boolean)}get scheme(){return Ct(this.config.farbschema)}get now(){return Rt()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){return Wn(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){let n=this.hass;if(!n)return[];let r=this.thermostatCandidates(n).filter(i=>n.states[i]);if(Array.isArray(this.config.entities))return r;let s=[this.candidates,this.order.join(),r.join()];return(!this.sorted||s.some((i,o)=>i!==this.sorted?.keys[o]))&&(this.sorted={keys:s,list:zt(r,this.order,i=>this.name(i))}),this.sorted.list}thermostatCandidates(n){let r=[this.config,n.entities,n.areas,n.devices],s=!this.candidates||r.some((i,o)=>i!==this.candidates?.keys[o]);if(this.config.all_climate&&!Array.isArray(this.config.entities)){let i=Qr(n,this.config);(s||i.join()!==this.candidates?.list.join())&&(this.candidates={keys:r,list:i})}else s&&(this.candidates={keys:r,list:Rn(n,this.config)});return this.candidates?.list??[]}name(n){return this.hass?te(this.hass,n):n}presetTemps(n){return Be(this.hass,this.data,n)}get timeline(){return Qt(this.hass,this.data,this.scheme,this.width)}stored(n){let r=this.data?.rooms[n];return r?Ne(r,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Tt()}draft(n){return this.drafts[n]??=ke(this.plan(n)),this.drafts[n]}isDirty(n){let r=this.drafts[n];if(!r)return!1;let s=this.stored(n);return!s||JSON.stringify(Ne(r,this.now))!==JSON.stringify(s)}editSlots(n){let r=this.edit[n],s=this.draft(n);return r?r.date?(s.exceptions[r.date]??=ke(Ae(s,O(r.date),this.holidays)),s.exceptions[r.date]??[]):s.days[r.day]??[]:[]}openEdit(n,r,s){this.expanded[n]=!0,this.edit[n]={day:r,date:s},this.copyTargets[n]=new Set,delete this.dragHint[n],s&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return _(Z(n,this.now))}async run(n,r){r&&(this.busy[r]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(s){return this.error=`Fehlgeschlagen: ${Y(s)}`,!1}finally{r&&(this.busy[r]=!1),this.requestUpdate()}}async save(n,r,s=!0){await this.run(()=>r?this.api.setPlan(n,Ne(r,this.now)):this.api.deletePlan(n),n)&&s&&(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null,this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,r=n?l`${ve(n)}${I(n)?this.renderBody(n):d}`:this.connectionError?en(this.connectionError):this.renderLoading();return l`<ha-card> ${ws(this)} ${r} </ha-card>`}renderLoading(){return l`<div
      class="loading"
      role="status"
      aria-busy="true"
      aria-label="Heizplan wird geladen"
    >
      ${[0,1,2].map(()=>l`<div class="room skel" aria-hidden="true">
            <span class="sk ring"></span>
            <span class="sk line"></span>
            <span class="sk temp"></span>
          </div>`)}
    </div>`}renderEmpty(){return l`<div class="empty">
      <span class="eicon">${b("fire")}</span>
      <div class="etitle">Noch keine Thermostate</div>
      <p>
        Der Heizplan steuert Thermostate von Better Thermostat. Richte dort mindestens einen Raum
        ein, dann erscheint er hier automatisch.
      </p>
      ${this.isAdmin?l`<button
              class="btn primary"
              @click=${()=>{history.pushState(null,"","/config/integrations/dashboard/add?domain=better_thermostat"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}}
            >
              Better Thermostat einrichten
            </button>`:d}
      <div class="sub">
        Andere Thermostate zeigen: in der Kartenkonfiguration „Alle Klima-Entitäten statt nur Better
        Thermostat“ einschalten.
      </div>
    </div>`}renderBody(n){let r=this.entities;return l`
      ${this.showAbsences?xs(this,n):d}
      ${this.showSettings?wi(this,n):d} ${$s(this,n)}
      ${r.length?r.map(s=>di(this,s,r)):this.renderEmpty()}
    `}};function Da(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}var Va=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(At).map(([e,t])=>({value:e,label:t.name}))}}}],Na={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},nn=class extends z{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return d;let{min_temp:t=5,max_temp:n=30}=this.config;return l`${Bt(t,n)?l`<ha-alert alert-type="error" role="alert">${Ut}</ha-alert>`:d}<ha-form
        .hass=${this.hass}
        .data=${this.config}
        .schema=${Va}
        .computeLabel=${r=>Na[r.name]??r.name}
        @value-changed=${r=>{let s={...r.detail.value};for(let[i,o]of Object.entries(s))(o===""||Array.isArray(o)&&!o.length)&&delete s[i];this.config=s,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}}
      ></ha-form>`}};var Pe="heizplan-timeline";function Si(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let s=dt(e).current.state;return s?n in s.rooms:!0}function Oa(e,t,n,r){let s={};for(let i of new Set([...Object.keys(e),...Object.keys(t)])){let o=t[i],a=e[i]??[],p=a;if(o?.length){let u=a.filter(h=>(h.lu??0)*1e3<n),m=u.length&&o[0]?.s===u[u.length-1]?.s;p=[...u,...m?o.slice(1):o]}let c=0;for(;(p[c+1]?.lu??1/0)*1e3<=r;)c+=1;s[i]=p.slice(c)}return s}var qe=class{constructor(t){this.host=t;this.request=null}ensure(t,n,r,s){let i=`${r} ${n.join()}`,o=this.request;o?.scope===i&&Date.now()-o.at<3e5&&(o.failed||o.trigger===s)||this.load(t,n,r,{scope:i,trigger:s,at:Date.now(),failed:!1})}async load(t,n,r,s){this.request=s;let{scope:i,at:o}=s,a=o-r,p=this.data?.scope===i&&this.data.rows?this.data:void 0,c=p?Math.max(a,p.end-6e4):a,u;try{let m=await t.callWS({type:"history/history_during_period",start_time:new Date(c).toISOString(),end_time:new Date(o).toISOString(),entity_ids:n,minimal_response:!0,no_attributes:!0,significant_changes_only:!1}),h=p?.rows?Oa(p.rows,m,c,a):m;u={windowMs:r,scope:i,end:o,rows:h}}catch(m){s.failed=!0,console.warn("Heizplan: history not available",m),u=p??{windowMs:r,scope:i,end:o,rows:null}}this.request===s&&(this.data=u,this.host.requestUpdate())}};var rn=36e5,Gn=12*rn;function sn(e,t,n){let r=[],s=(a,p,c)=>{if(p<=a)return;let u=r[r.length-1];u?.on===c?u.to=p:r.push({from:a,to:p,on:c})},i=t,o=null;for(let a of e){let p=Math.min(n,Math.max(t,(a.lu??0)*1e3));s(i,p,o),i=Math.max(i,p),o=a.s==="on"?!0:a.s==="off"?!1:null}return s(i,n,o),r}function on(e,t){if(!t)return e;let n=Date.parse(t.last_changed)/1e3;return n>(e[e.length-1]?.lu??0)?[...e,{s:t.state,lu:n}]:e}function Ua(e){let t=0,n=[];e.forEach((s,i)=>{!s.on||e[i-1]?.on!==!1||(t+=1,e[i+1]?.on===!1&&n.push(s.to-s.from))});let r=n.reduce((s,i)=>s+i,0);return{starts:t,averageMinutes:n.length?r/n.length/6e4:null}}function Ai(e){let{starts:t,averageMinutes:n}=Ua(e),r=n===null?"":` · Ø ${Math.round(n)} min`;return`${t} ${t===1?"Start":"Starts"}${r}`}function Ei(e,t){let n=[];for(let r=Math.ceil(e/rn)*rn;r<=t;r+=rn){let s=T(r).getHours();s%3===0&&n.push({at:r,label:`${String(s).padStart(2,"0")}:00`})}return n}var Ba={hvac_off:"Ausgeschaltet",window:"Fenster offen",door:"Tür offen",no_call_for_heat:"Sommerbetrieb",devices_released:"Geräte freigegeben",valve_maintenance:"Ventilwartung",startup:"Startet"},ki=(e,t)=>Math.max(0,Math.floor((t-Date.parse(e))/6e4));function Hi(e,t,n){let r=e.thermostats_offline[t];if(r)return{tone:"offline",text:`offline seit ${me(r,T(n))}`};let s=e.windows_open[t];if(s)return{tone:"open",text:`Fenster offen · seit ${ki(s,n)} min`};let i=e.doors_open[t];if(i)return{tone:"open",text:`Tür offen · seit ${ki(i,n)} min`};let o=e.heat[t];return o?o.heating?{tone:"heat",text:o.demand>0?`heizt · ${A(o.demand)} K`:"heizt"}:o.blocked_by?{tone:"idle",text:Ba[o.blocked_by]??o.blocked_by}:o.demand>0?{tone:"idle",text:`ruht · ${A(o.demand)} K unter Soll`}:o.target_temperature===null?{tone:"idle",text:"ruht"}:{tone:"ok",text:"Soll erreicht"}:{tone:"idle",text:"–"}}function In(e,t){return t?t.values.pump??t.values.flame===!0:e}function Ci(e,t){let n=t[0];if(!n)return null;let r=e.top+e.height,s=n.top>=r,i=(h,f)=>Math.round(h.top+h.height*f);if(s){let[h,f]=[e.left+14,e.left+28],g=i(n,.38),y=i(n,.62);return{stacked:s,main:{supply:`M${h} ${r}V${g}`,ret:`M${f} ${y}V${r}`},branches:t.map($=>({supply:`M${h} ${g}V${i($,.38)}H${$.left}`,ret:`M${$.left} ${i($,.62)}H${f}V${y}`})),pump:{x:h,y:r+16},labels:null}}let o=e.left+e.width,a=n.left-o,p=Math.round(o+a*.74),c=Math.round(o+a*.86),u=Math.round(e.top+e.height*.35),m=Math.round(e.top+e.height-30);return{stacked:s,main:{supply:`M${o} ${u}H${p}`,ret:`M${c} ${m}H${o}`},branches:t.map(h=>({supply:`M${p} ${u}V${i(h,.38)}H${h.left}`,ret:`M${h.left} ${i(h,.66)}H${c}V${m}`})),pump:{x:Math.round(o+a*.4),y:u},labels:{x:o+10,supplyY:u-22,returnY:m+10}}}var Xn={4:1,12:2,24:4},an={off:"Aus",observe:"Beobachten"},Jn={flow_min:"Vorlauf mindestens",flow_max:"Vorlauf höchstens",flow_base:"Grundwert des Vorlaufs (ohne Außentemperatur)",curve_slope:"Steigung der Heizkurve (mit Außentemperatur)",gain:"Zuschlag je Kelvin Raumbedarf",rise_lead:"Vorlaufzeit vor geplantem Anstieg"},Ri=e=>Object.fromEntries(tt.map(t=>[t,String(e[t])]));function Ti(e,t,n){let r={};for(let i of tt){let o=n[i].trim().replace(",","."),a=Number(o);if(o!==""&&a===e[i])continue;let p=Jn[i];if(o===""||!Number.isFinite(a))return{error:`„${p}“: Bitte eine Zahl eingeben.`};let{minimum:c,maximum:u}=St[i];if(a<c||a>u)return{error:`„${p}“ muss zwischen ${c.toLocaleString("de-DE")} und ${u.toLocaleString("de-DE")} liegen.`};r[i]=a}let s={...t,...r};return s.flow_min>s.flow_max?{error:"„Vorlauf mindestens“ darf nicht über „Vorlauf höchstens“ liegen."}:{values:r}}var Pi={proposal:["Vorschlag","Der Vorlauf, den Heizplan aus dem Wärmebedarf der Räume berechnet. Er wird nur angezeigt, nicht an die Therme geschickt."],foreign:["Raumregler","Lila Linie im Verlauf: der Vorlauf-Sollwert, den der Raumregler am eBUS (z. B. calorMATIC/VRT 350) per SetMode an die Therme schickt. Lücken bedeuten: der Raumregler sperrt das Heizen."],modulation:["Modulation","Angeforderte Brennerleistung in Prozent; 100 % ist die volle Heizleistung bis d.00. Bei ausgeschalteter Flamme ohne Bedeutung."],spread:["Spreizung","Vorlauf minus Rücklauf. Ist sie klein, nehmen die Heizkörper wenig Wärme ab: ein niedrigerer Vorlauf reicht."],block_time:["Sperrzeit d.02","Nach dem Abschalten wartet die Therme bis zu dieser Zeit, bevor der Brenner wieder zünden darf – ein Schutz gegen Takten. Die tatsächliche Dauer hängt vom Vorlauf-Sollwert ab."],postrun:["Pumpennachlauf","Nach Ende der Wärmeanforderung läuft die Pumpe so lange weiter und verteilt die Restwärme."],pump_mode:["Betriebsart der Pumpe","Bei „post_run“ läuft die Pumpe nur, wenn Wärme angefordert wird, und danach noch den Nachlauf."],knob:["Drehknopf","Vorlauf am Drehknopf der Therme. Wirksam ist der kleinere Wert aus Drehknopf und eBUS-Vorgabe."],flowset_max:["Max. Vorlauf d.71","Der höchste Vorlauf, der sich für den Heizbetrieb einstellen lässt."],partload:["Teillast d.00","Die maximale Leistung der Therme im Heizbetrieb."],starts:["Brennerstarts und kurze Läufe","Zündet der Brenner oft und läuft jeweils nur wenige Minuten, nennt man das Takten. Es kostet Gas und belastet die Therme."]};function B(e,t){return e==null?"–":`${A(e)} ${t}`}function Mi(e){if(!e)return"Noch kein Vorschlag";if(e.reason==="inactive")return"Heizplan ist aus";if(e.flow===null)return"Vorschlag: Therme sperren (kein Bedarf)";let t=e.reason==="rise"?" (vor geplantem Anstieg)":"";return`Vorschlag: Vorlauf ${B(e.flow,"°C")}${t}`}function Li(e){return e?`Raumregler: ${e.blocked?"gesperrt":B(e.flow,"°C")}`:"Kein Raumregler am Bus"}function zi(e,t){switch(e){case"short_cycling":{let n=t.device.partload_kw;return`Der Brenner taktet: viele kurze Läufe. Die Teillast (d.00${n===void 0?"":`, aktuell ${n.toLocaleString("de-DE")} kW`}) zu senken kann helfen – von Hand oder durch den Heizungsbauer.`}case"low_spread":return`Vor- und Rücklauf liegen nah beieinander (${A(t.spread)} K): ein niedrigerer Vorlauf reicht wahrscheinlich.`}}var Qn={flow:["sensor","boiler_flow"],return:["sensor","boiler_return"],proposal:["sensor","flow_proposal"],foreign:["sensor","controller_flow"],flame:["binary_sensor","burner"]},Ka={"°C":e=>e,"°F":e=>(e-32)*5/9};function Di(e,t,n,r,s){let i=u=>on(t[u]??[],n[u]),o=[],a=u=>{let m=e[u],h=m?n[m]?.attributes.unit_of_measurement:void 0,f=Ka[h??"°C"],g=[],y=null,$=0;for(let k of m&&f?i(m):[]){let v=Math.min(s,Math.max(r,(k.lu??0)*1e3));y?.push({t:v,v:$});let S=f?.(Number.parseFloat(k.s??""))??NaN;if(!Number.isFinite(S)||u==="foreign"&&S===0){y=null;continue}o.push(S),y||g.push(y=[]),y.push({t:v,v:S}),$=S}return y?.push({t:s,v:$}),g},p={flow:a("flow"),return:a("return"),proposal:a("proposal"),foreign:a("foreign")},c=e.flame?sn(i(e.flame),r,s).filter(u=>u.on).map(u=>[u.from,u.to]):[];return{from:r,to:s,lines:p,flame:c,min:o.length?Math.min(...o):30,max:o.length?Math.max(...o):50}}var Ze=36e5,oe={left:34,right:8,top:8,bottom:22},ln=190,Vi=[{id:"flow",label:"Vorlauf"},{id:"return",label:"Rücklauf"},{id:"proposal",label:"Vorschlag"},{id:"foreign",label:"Raumregler"}],ja=ae`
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
  .value {
    text-decoration: underline dotted var(--hp-text-2);
    text-underline-offset: 3px;
  }
  .value:hover {
    text-decoration-style: solid;
  }
  @media (pointer: coarse) {
    .value {
      min-height: 44px;
      margin: 0;
    }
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
`,pn=class extends z{constructor(){super(...arguments);this.heading="Therme";this.width=360;this.connectionError=null;this.error=null;this.range=4;this.history=new qe(this);this.signature=[];this.form=null;this.api=new ze(()=>this.hass);this.store=new ie(this,{heatSource:!0,clock:!0,onResize:n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.entityOf=(n,r)=>this.hass&&Jr(this.hass.entities).get(`${n}.${r}`)}static{this.styles=[re,ja]}static get properties(){return{hass:{attribute:!1},heading:{state:!0},data:{state:!0},width:{state:!0},connectionError:{state:!0},error:{state:!0},form:{state:!0},range:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.heading=n.title??"Therme"}static getStubConfig(){return{}}getCardSize(){return 10}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}shouldUpdate(n){return this.store.hassUpdate(n)||n.size!==1||!n.has("hass")||!this.data?!0:this.currentSignature().some((r,s)=>r!==this.signature[s])}currentSignature(){let n=this.curveEntities();return[this.hass?.entities,...Object.keys(Qn).map(r=>{let s=n[r];return s?this.hass?.states[s]:void 0})]}updated(){this.signature=this.currentSignature();let n=this.hass,r=this.data&&I(this.data)?this.data.heat_source:void 0;if(!n||!r||r.mode==="off")return;let s=this.curveEntities(),i=Object.values(s);i.length&&this.history.ensure(n,i,this.range*Ze,s.flame?n.states[s.flame]?.state:void 0)}curveEntities(){let n={};for(let[r,[s,i]]of Object.entries(Qn)){let o=this.entityOf(s,i);o&&(n[r]=o)}return n}render(){let n=this.data,r=!n||I(n),s=r?n?.heat_source:void 0,i=this.error??this.connectionError;return l`<ha-card>
      <div class="top">
        <div class="h1">${this.heading}</div>
        ${s?this.renderControls(s):d}
      </div>
      ${i?l`<div class="alert" role="alert">${i}</div>`:d}
      ${s&&this.isAdmin?this.renderForm(s):d}
      ${r&&this.data?ve(this.data):d}
      ${this.renderBody(r,s)}
    </ha-card>`}get isAdmin(){return this.hass?.user?.is_admin??!1}renderForm(n){let r=this.form;return r?l`<form
      class="params"
      novalidate
      aria-label="Vorlauf-Parameter"
      @submit=${s=>{s.preventDefault(),this.saveParams(n.params)}}
    >
      <h3>Vorlauf-Parameter</h3>
      ${tt.map(s=>{let i=Jn[s],{minimum:o,maximum:a,step:p,unit:c}=St[s];return l`<label>
          <span>${i}</span>
          <input
            type="number"
            inputmode="decimal"
            name=${s}
            min=${o}
            max=${a}
            step=${p}
            .value=${r.draft[s]}
            @input=${u=>{r.draft[s]=u.target.value}}
          />
          <span class="unit">${c}</span>
        </label>`})}
      ${r.error?l`<div class="alert" role="alert">${r.error}</div>`:d}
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
    </form>`:d}async saveParams(n){let r=this.form;if(!r)return;let s=Ti(r.initial,n,r.draft);if("error"in s){this.form={...r,error:s.error};return}if(!Object.keys(s.values).length){this.form=null;return}let i={...r,error:null,saving:!0};this.form=i;try{await this.api.setHeatSourceParams(s.values),this.form===i&&(this.form=null)}catch(o){this.form===i&&(this.form={...i,saving:!1,error:`Fehlgeschlagen: ${Y(o)}`})}}renderBody(n,r){return this.data?n?r?r.mode==="off"?l`<div class="sub">Heizplan liest und steuert die Therme nicht.</div>`:l`${this.renderProposal(r)}${Fa(r,this.entityOf)}
    ${this.renderChart()}${Wa(r,this.entityOf)}${Ya(r,this.entityOf)}
    ${r.recommendations.length?l`<h3>Empfehlungen</h3>
            <ul>
              ${r.recommendations.map(s=>l`<li>${zi(s,r)}</li>`)}
            </ul>`:d}`:l`<div class="sub">
        Keine Therme eingerichtet – unter Einstellungen → Geräte &amp; Dienste → Heizplan → „Therme
        hinzufügen“.
      </div>`:ve(this.data):l`<div class="sub">Lädt …</div>`}renderControls(n){let r=this.entityOf("select","heat_source_mode");return l`<div class="topctl">
      ${n.mode==="off"?d:l`<span class="badge ${n.connected?"muted":"offline"}"
              >${n.connected?"Verbunden":"Keine Verbindung"}</span
            >`}
      ${this.isAdmin?l`<button
              class="icon gear ${this.form?"on":""}"
              title="Vorlauf-Parameter ändern"
              aria-label="Vorlauf-Parameter ändern"
              aria-expanded=${this.form?"true":"false"}
              @click=${()=>{this.form=this.form?null:{initial:n.params,draft:Ri(n.params),error:null,saving:!1}}}
            >
              ${b("cog")}
            </button>`:d}
      <div class="seg-ctl" role="group" aria-label="Thermensteuerung">
        ${kr.mode.map(s=>l`<button
              class=${n.mode===s?"on":""}
              aria-pressed=${n.mode===s?"true":"false"}
              ?disabled=${!r}
              @click=${()=>{r&&n.mode!==s&&this.setMode(r,s)}}
            >
              ${an[s]}
            </button>`)}
      </div>
    </div>`}async setMode(n,r){this.error=null;try{await this.api.setHeatSourceMode(n,r)}catch(s){this.error=`Fehlgeschlagen: ${Y(s)}`}}renderProposal(n){let r=this.hass,s=n.proposal,i=r&&s?s.rooms.map(o=>te(r,o)):[];return l`<div class="proposal">
      <div class="big">
        ${tr(Mi(s),this.entityOf("sensor","flow_proposal"))}
        ${er("proposal")}
      </div>
      ${i.length?l`<div class="sub">
              Bedarf: ${i.join(", ")} · größter Bedarf ${A(s?.kelvin)} K
            </div>`:d}
      <div>
        ${tr(Li(n.foreign),this.entityOf("sensor","controller_flow"))}
        ${er("foreign")}
      </div>
    </div>`}renderChart(){let n=this.curveEntities(),r=l`<div class="vhead">
      <h3>Verlauf</h3>
      <div class="seg-ctl" role="group" aria-label="Zeitraum des Verlaufs">
        ${Object.keys(Xn).map(w=>{let E=Number(w);return l`<button
            type="button"
            class=${this.range===E?"on":""}
            aria-pressed=${this.range===E?"true":"false"}
            @click=${()=>{this.range=E}}
          >
            ${E} h
          </button>`})}
      </div>
    </div>`,s=this.history.data,i=Object.keys(n).length?s?.windowMs!==this.range*Ze?"Lädt …":s.rows?null:"Verlauf nicht verfügbar":"Kein Verlauf verfügbar";if(i!==null||!s?.rows)return l`${r}
        <div class="sub">${i}</div>`;let o=Date.now(),a=Di(n,s.rows,this.hass?.states??{},o-this.range*Ze,o),{from:p}=a,c=Math.max(260,this.width-34),u=c-oe.left-oe.right,m=ln-oe.top-oe.bottom,h=Xt(a.min,a.max),f=h.hi-h.lo>24?10:h.hi-h.lo>8?4:2,g=h.ticks.filter(w=>w%f===0),y=w=>oe.left+(w-p)/(o-p)*u,$=w=>oe.top+(1-(w-h.lo)/(h.hi-h.lo))*m,k=[];for(let w=Math.ceil(p/Ze)*Ze;w<=o;w+=Ze)T(w).getHours()%Xn[this.range]===0&&k.push(w);let v=Vi.filter(w=>n[w.id]),S=[...v.map(w=>w.label),...n.flame?["Brenner"]:[]];return l`${r}
      <div class="chart">
        <svg
          class="csvg"
          viewBox="0 0 ${c} ${ln}"
          width=${c}
          height=${ln}
          role="img"
          aria-label="Verlauf der letzten ${this.range} Stunden: ${S.join(", ")}"
        >
          ${a.flame.map(([w,E])=>V`<rect class="hflame" x=${y(w)} y=${oe.top} width=${y(E)-y(w)} height=${m} />`)}
          ${k.map(w=>V`<line class="cg" x1=${y(w)} x2=${y(w)} y1=${oe.top} y2=${oe.top+m} />
                <text class="cx" x=${y(w)} y=${ln-6} text-anchor="middle">${C(T(w).getHours())}:00</text>`)}
          ${g.map(w=>V`<text class="cy" x=${oe.left-6} y=${$(w)+3.5} text-anchor="end">${w}°</text>`)}
          ${Vi.map(w=>a.lines[w.id].map(E=>V`<path class="h${w.id}" d=${jn(E.map(x=>({x:y(x.t),y:$(x.v)})))} />`))}
        </svg>
        <div class="legend">
          ${v.map(w=>l`<span><i class="h${w.id}"></i>${w.label}</span>`)}
          ${n.flame?l`<span><i class="hflame"></i>Brenner an</span>`:d}
        </div>
      </div>`}};function er(e){let[t,n]=Pi[e];return l`<button
      type="button"
      class="info"
      popovertarget="info-${e}"
      aria-label="Erklärung: ${t}"
    >
      ${b("information-outline")}
    </button>
    <div id="info-${e}" class="pop" popover role="note"><strong>${t}</strong>${n}</div>`}function tr(e,t,n){return t?l`<button
    type="button"
    class="value"
    aria-haspopup="dialog"
    aria-label=${n?`${n}: ${e}`:e}
    @click=${r=>{at(r.currentTarget,t)}}
  >
    ${e}
  </button>`:e}var nr=e=>l`<dl class="grid">
    ${e.map(([t,n,r,s])=>l`<div>
          <dt>${t} ${r?er(r):d}</dt>
          <dd>${tr(n,s,t)}</dd>
        </div>`)}
  </dl>`,de=(e,t="")=>e==null?"–":`${e.toLocaleString("de-DE",{maximumFractionDigits:1})} ${t}`.trim();function Fa({values:e,knob:t},n){let r=e.flow!==null&&e.return!==null?e.flow-e.return:null,s=a=>n("sensor",a),i=a=>n("binary_sensor",a),o=a=>a===null?"–":a?"an":"aus";return l`<h3>Aktuelle Werte</h3>
    ${nr([["Vorlauf",B(e.flow,"°C"),void 0,s("boiler_flow")],["Rücklauf",B(e.return,"°C"),void 0,s("boiler_return")],["Spreizung",B(r,"K"),"spread",s("boiler_spread")],["Brenner",o(e.flame),void 0,i("burner")],["Heizungspumpe",o(e.pump),void 0,i("heat_source_pump")],["Modulation",de(e.modulation,"%"),"modulation",s("boiler_modulation")],["Wasserdruck",B(e.pressure,"bar"),void 0,s("boiler_pressure")],["Status",e.state_number===null?"–":`S.${e.state_number}`,void 0,s("boiler_state")],["Vorlauf-Soll der Therme",B(e.flow_desired,"°C"),void 0,s("boiler_flow_desired")],...t===null?[]:[["Drehknopf",B(t,"°C"),"knob"]]])}`}function Wa({stats:e},t){let n=r=>t("sensor",r);return l`<h3>Statistik</h3>
    ${nr([["Brennerstarts (24 h)",de(e.starts),"starts",n("burner_starts")],["Mittlere Laufzeit (24 h)",B(e.average_minutes,"min"),void 0,n("burner_run_time")],["Kurze Läufe (24 h, < 5 min)",de(e.short)],["Beobachtungsdauer",B(e.hours_observed,"Std.")]])}
    ${e.hours_observed<24?l`<div class="sub">Noch keine 24 Stunden beobachtet.</div>`:d}`}function Ya({device:e},t){let n=r=>t("sensor",r);return l`<h3>Einstellungen der Therme</h3>
    <div class="sub">Nur gelesen – Heizplan ändert keine Einstellungen der Therme.</div>
    ${nr([["Teillast d.00",de(e.partload_kw,"kW"),"partload",n("boiler_partload")],["Sperrzeit d.02",de(e.block_time,"min"),"block_time",n("boiler_block_time")],["Max. Vorlauf d.71",de(e.flowset_max,"°C"),"flowset_max",n("boiler_flow_max")],["Pumpe",e.pump_mode??"–","pump_mode"],["Pumpennachlauf",de(e.postrun,"min"),"postrun"],["Brennerstunden",de(e.burner_hours,"h"),void 0,n("boiler_burner_hours")],["Brennerstarts gesamt",de(e.starts_total),void 0,n("boiler_starts_total")]])}`}var qa=ae`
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
`,Za=l`<svg class="fire" width="28" height="35" viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-7 4-9 0 3 1 5 3 6-1-5 0-10 2-14z" />
  <path class="core" d="M12 14c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" />
</svg>`,Ga=l`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="2" y="4" width="26" height="18" rx="3" />
  <path d="M9 4v18M15 4v18M21 4v18" />
</svg>`,Ia=l`<svg
  class="radiator"
  width="30"
  height="26"
  viewBox="0 0 30 26"
  aria-hidden="true"
>
  <rect x="3" y="2" width="24" height="22" rx="2" />
  <path d="M15 2v22M3 13h24" />
</svg>`,cn=class extends z{constructor(){super(...arguments);this.connectionError=null;this.pipes=null;this.store=new ie(this,{heatSource:!0,clock:!0,onResize:()=>{this.measure()},onSnapshot:n=>{this.connectionError=n.error,this.data=n.state}});this.layout="";this.signature=[];this.history=new qe(this)}static{this.styles=[re,qa]}static get properties(){return{hass:{attribute:!1},data:{state:!0},connectionError:{state:!0},pipes:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration")}static getStubConfig(){return{}}getCardSize(){return 12}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}disconnectedCallback(){super.disconnectedCallback(),this.layout=""}get lookup(){let n=this.hass,r=this.data;if(!n||!r)return{burner:void 0,flow:void 0,rooms:[]};let s=[r,n.entities,n.areas,n.devices];return(!this.cache||s.some((i,o)=>i!==this.cache?.keys[o]))&&(this.cache={keys:s,burner:r.heat_source?He(Object.values(n.entities),"binary_sensor","burner"):void 0,flow:r.heat_source?He(Object.values(n.entities),"sensor","boiler_flow"):void 0,rooms:Dt(r,()=>!0,i=>te(n,i))}),this.cache}get burnerEntity(){return this.lookup.burner}get rooms(){return this.lookup.rooms.filter(n=>this.hass?.states[n]!==void 0)}currentSignature(){return[this.data?.settings.outdoor_sensor,this.burnerEntity,...this.rooms].map(r=>r?this.hass?.states[r]:void 0)}shouldUpdate(n){if(this.store.hassUpdate(n)||n.size!==1||!n.has("hass"))return!0;let r=this.currentSignature();return r.length!==this.signature.length||r.some((s,i)=>s!==this.signature[i])}updated(){this.signature=this.currentSignature();let n=this.burnerEntity;this.hass&&n&&this.history.ensure(this.hass,[n],Gn,this.hass.states[n]?.state),this.followLayout()}followLayout(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=n?`boiler ${r.map(i=>i.dataset.room).join()}`:"";s!==this.layout&&(this.layout=s,n&&this.store.observe(n),this.measure())}measure(){let n=this.renderRoot.querySelector(".boiler"),r=[...this.renderRoot.querySelectorAll(".tile")],s=o=>({left:o.offsetLeft,top:o.offsetTop,width:o.offsetWidth,height:o.offsetHeight}),i=n?.offsetWidth?Ci(s(n),r.map(s)):null;JSON.stringify(i)!==JSON.stringify(this.pipes)&&(this.pipes=i)}render(){return l`<ha-card>${this.renderContent()}</ha-card>`}renderContent(){let n=this.data,r=this.connectionError?l`<div class="alert" role="alert">${this.connectionError}</div>`:d;if(!n)return l`${r}
        <div class="dim-text">Lädt …</div>`;if(!I(n))return l`${ve(n)}`;let s=n.heat_source;return l`${r}${ve(n)}${this.renderChips(n)}${s?this.renderBurner():d}
    ${this.renderPlant(n,s)}`}renderChips(n){let r=n.settings.outdoor_sensor,s=r?this.hass?.states[r]:void 0,i=Number.parseFloat(String(r.startsWith("weather.")?s?.attributes.temperature:s?.state)),o=n.heat_source,a=(p,c="")=>l`<span class="ovchip ${c}">${p}</span>`;return l`<div class="ovchips">
      ${Number.isFinite(i)?a(`Außen ${A(i)} °C`):d}
      ${n.active?a("Heizplan aktiv","ok"):a("Heizplan aus","warn")}
      ${n.away?a("Abwesend","warn"):d}
      ${o?a(`Therme · ${an[o.mode]}`,o.mode==="off"||!o.connected?"warn":""):d}
      ${n.next_change?a(this.nextText(n.next_change)):d}
    </div>`}nextText(n){let r=T(n.at),s=_(r)===_(T(Date.now()))?"":`${R[H(r)]} `,i=n.entity_id,o=i?Be(this.hass,this.data,i):{},a=N(ut(n.target),o),p=i&&this.hass?`${te(this.hass,i)} `:"";return`Nächster Wechsel ${s}${J(n.at)} · ${p}${a}`}renderBurner(){let n=this.history.data,r=Date.now(),s=r-Gn,i=this.burnerEntity,o=i?this.hass?.states[i]:void 0,a=n?.rows&&i?n.rows[i]??[]:null,p=a?sn(on(a,o),s,r):null,c=m=>`${((m-s)/(r-s)*100).toFixed(2)}%`,u=p?Ai(p):n?"Verlauf nicht verfügbar":i?"Lädt …":"Brenner-Sensor nicht gefunden";return l`<section class="burner">
      <div class="bhead"><span>Brenner · letzte 12 Stunden</span><span>${u}</span></div>
      <div class="timeline" role="img" aria-label="Brennerläufe der letzten 12 Stunden: ${u}">
        ${p?.map(m=>m.on===!1?d:l`<i
                class=${m.on?"on":"gap"}
                style="left:${c(m.from)};width:${c(s+m.to-m.from)}"
              ></i>`)}
      </div>
      <div class="axis" aria-hidden="true">
        ${Ei(s,r).map(m=>{let h=(m.at-s)/(r-s);return h<.02||h>.98?d:l`<span style="left:${c(m.at)}">${m.label}</span>`})}
      </div>
    </section>`}renderPlant(n,r){let s=this.rooms,i=s.map(o=>n.heat[o]?.heating===!0);return l`<section class="plant ${r?"piped":""}">
      ${r?this.renderPipes(r,i):d}
      ${r?Xa(r,this.lookup.flow):d}
      <div class="rooms">${s.map(o=>this.renderRoom(n,o))}</div>
      ${s.length?d:l`<div class="dim-text">Noch kein Raum mit Heizplan.</div>`}
      ${r?l`<div class="key">
              <span><b class="supply-text">╍</b>Vorlauf</span>
              <span><b class="return-text">╍</b>Rücklauf</span>
              <span>bewegt sich, solange Wasser fließt</span>
            </div>`:d}
    </section>`}renderPipes(n,r){let s=this.pipes;if(!s)return d;let i=r.includes(!0),o=(m,h,f,g)=>{let y=`${f?"flows":""} ${g}`;return V`<path class="${h?"supply":""} ${y}" d=${m.supply} />
        <path class="${h?"return":""} ${y}" d=${m.ret} />`},a=r.map((m,h)=>h).sort((m,h)=>Number(r[m])-Number(r[h])),{labels:p,pump:c}=s,u=n.values;return l`<svg class="pipes" width="1" height="1" aria-hidden="true">
        ${a.map(m=>{let h=s.branches[m],f=!!r[m];return h?o(h,f,In(f,n),"branch"):d})}
        ${o(s.main,i,In(i,n),"main")}
        <g transform="translate(${c.x} ${c.y})">
          <circle r=${s.stacked?10:15} />
          <path
            class="rotor ${u.pump===!0?"spin":""}"
            d=${s.stacked?"M0 -6L5 3H-5Z":"M0 -10L9 5H-9Z"}
          />
        </g>
      </svg>
      ${p?l`<span class="ptemp supply-text" style="left:${p.x}px;top:${p.supplyY}px"
                >${B(u.flow,"°C")}</span
              ><span class="ptemp return-text" style="left:${p.x}px;top:${p.returnY}px"
                >${B(u.return,"°C")}</span
              >`:d}`}renderRoom(n,r){let s=this.hass,i=s.states[r]?.attributes,o=n.heat[r],a=Hi(n,r,Date.now()),p=a.tone==="offline"?null:o?.current_temperature??i?.current_temperature,c=o?.target_temperature??i?.temperature;return l`<button
      type="button"
      class="tile ${a.tone}"
      data-room=${r}
      @click=${()=>{at(this,r)}}
    >
      ${n.windows_open[r]?Ia:Ga}
      <span class="tmain">
        <span class="tname">${te(s,r)}</span>
        <span class="tline">${a.text}</span>
      </span>
      <span class="tvals">
        <b>${typeof p=="number"?`${A(p)}°`:"–"}</b>
        <span>${typeof c=="number"?`Soll ${A(c)}°`:"Soll –"}</span>
      </span>
    </button>`}};function Xa({mode:e,connected:t,values:n},r){let s=e==="off",i=!s&&!t,o=!s&&!i&&n.flame===!0,a=n.flow!==null&&n.return!==null?n.flow-n.return:null,p=s?"wird nicht gelesen":i?"Keine Verbindung":n.flame===null?"Brenner unbekannt":`Brenner ${n.flame?"an":"aus"}`,c=l`<span class="bname">
      ${Za}
      <span>Therme<small>${p}</small></span>
    </span>
    ${s||i?d:l`<span class="temps2">
              <span>
                Vorlauf<b class="supply-text">${n.flow===null?"–":`${A(n.flow)}°`}</b>
              </span>
              <span>
                Rücklauf<b class="return-text">${n.return===null?"–":`${A(n.return)}°`}</b>
              </span>
            </span>
            <span class="bfacts">
              ${o&&n.modulation!==null?`Modulation ${Math.round(n.modulation)} % · `:""}Spreizung
              ${B(a,"K")}
            </span>`}`,u=`boiler ${o?"burning":""} ${s||i?"lost":""}`;return r?l`<button
    type="button"
    class=${u}
    @click=${m=>{at(m.currentTarget,r)}}
  >
    ${c}
  </button>`:l`<div class=${u}>${c}</div>`}function Ni(e,t){let n=0;for(let[r,s]of t)try{if(e.get(r))continue;try{e.define(r,s)}catch{e.define(r,class extends s{})}n+=1}catch(i){console.warn(`Heizplan: could not register <${r}>`,i)}return n}function Oi(e,t,n=globalThis){Ni(t(),e);let r=0,s=n.setInterval(()=>{r+=250,Ni(t(),e),r>=6e4&&n.clearInterval(s)},250);return()=>{n.clearInterval(s)}}function Ui(e,t){let n=e.__heizplanVersion??"unbekannt";n===t||e.__heizplanWarned||(e.__heizplanWarned=!0,console.warn(`Heizplan: Die Karte ist doppelt eingebunden (Version ${n} ist aktiv, ${t} wird ignoriert). Prüfe die Dashboard-Ressourcen.`))}var un="heizplan",Ki=`ll-strategy-dashboard-${un}`,Bi=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,tap_action:{action:"toggle"}}),rr=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,visibility:[{condition:"numeric_state",entity:e,above:0}]}),Ja=()=>({title:"Übersicht",path:"uebersicht",icon:"mdi:home-thermometer",type:"panel",cards:[{type:"custom:heizplan-overview-card"}]}),Qa=()=>({title:"Therme",path:"therme",icon:"mdi:water-boiler",type:"sections",max_columns:2,sections:[{type:"grid",column_span:2,cards:[{type:"custom:heizplan-heat-source-card",grid_options:{columns:"full"}}]}]});function el(){return{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:[{type:"grid",cards:[{type:"markdown",content:`## Heizplan ist nicht eingerichtet oder nicht geladen

Dieses Dashboard braucht die Integration **Heizplan**. Prüfe unter **Einstellungen → Geräte & Dienste → Heizplan**, ob sie eingerichtet und geladen ist ([Integration öffnen](/config/integrations/integration/heizplan)), und lade diese Seite danach neu.`}]}]}}function ji(e,t,n,r={}){if(!e)return{title:"Heizung",views:[el()]};let s=[];e.entities.active&&s.push(Bi(e.entities.active,"Aktiv","green")),e.entities.away&&s.push(Bi(e.entities.away,"Abwesend","blue-grey"));let i=He(t,"sensor","window_open");i&&s.push(rr(i,"Fenster offen","light-blue"));let o=He(t,"sensor","doors_open");o&&s.push(rr(o,"Türen offen","cyan"));let a=He(t,"sensor","thermostats_offline");a&&s.push(rr(a,"Offline","red"));let p=[{type:"grid",column_span:2,cards:[{type:"heading",heading:"Heizung",heading_style:"title",icon:"mdi:radiator",grid_options:{columns:"full"},badges:s},{type:"custom:heizplan-card",title:"Wochenplan",grid_options:{columns:"full"}}]}],c=Dt(e,u=>n.exists(u),u=>n.name(u));return(r.show_rooms??!0)&&c.length&&p.push({type:"grid",cards:[{type:"heading",heading:"Räume",heading_style:"subtitle"},...c.map(u=>({type:"tile",entity:u,grid_options:{columns:6},features:[{type:"target-temperature"},{type:"custom:heizplan-timeline"},...n.hasPresets(u)?[{type:"climate-preset-modes",style:"dropdown"}]:[]]}))]}),{title:"Heizung",views:[Ja(),{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:p},...e.heat_source?[Qa()]:[]]}}var dn=class extends HTMLElement{static{this.noEditor=!0}static getCreateSuggestions(){return{title:"Heizung",icon:"mdi:radiator"}}static async generate(t,n){let r=await Cr(n).catch(()=>null),s=Object.values(n.entities).filter(i=>i!==void 0);return ji(r,s,{exists:i=>n.states[i]!==void 0,name:i=>te(n,i),hasPresets:i=>(n.states[i]?.attributes.preset_modes??[]).length>0},t)}};var mn=class extends z{constructor(){super(...arguments);this.config={type:`custom:${Pe}`};this.store=new ie(this,{clock:!0,onSnapshot:n=>{this.data=n.state}});this.shown=!1}static{this.styles=[re,ae`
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
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${Pe}`}}setConfig(n){this.config=n}shouldUpdate(n){if(this.store.hassUpdate(n))return!0;if(n.size===1&&n.has("hass")){let r=this.context?.entity_id;if((r?this.hass?.states[r]:void 0)===this.seenState)return!1}return!0}updated(){this.toggleAttribute("empty",!this.shown)}render(){this.shown=!1;let n=this.context?.entity_id,r=this.data,s=this.hass,i=n?r?.rooms[n]:void 0,o=n?s?.states[n]:void 0;if(this.seenState=o,!n||!r||!I(r)||!s||!i||!o)return d;this.shown=!0;let a=Qt(s,r,Ct(this.config.farbschema),400),p=Ne(i,a.now),c=r.decisions[n],u=It(c,Gt(r,o,n,a.now,a.presetTemps(n))),m=c?.status??"plan",h=m==="absence",f=m==="plan"?u.next?`Plan · ${u.next}`:"Plan":h?`${Nn("absence")}${c?.until?` ${u.badge?.text??""}`:""}`.trim():u.badge?.text??Nn(m);return l`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${C(a.now.getHours())}:${C(a.now.getMinutes())}"
      >
        ${fe(a,n,p,a.now,{live:!0,big:!1,labels:!1})}
      </div>
      <div class="meta">
        <span>${h?b("bag-suitcase"):d}${f}</span>
      </div>
    </div>`}};if(window.__heizplanRegistered)Ui(window,se);else{window.__heizplanRegistered=!0,window.__heizplanVersion=se,Oi([[Ki,dn],["heizplan-card",tn],["heizplan-heat-source-card",pn],["heizplan-overview-card",cn],[Pe,mn],["heizplan-card-editor",nn],["heizplan-chart",Jt]],()=>window.customElements),window.customStrategies=window.customStrategies??[],window.customStrategies.some(e=>e.type===un)||window.customStrategies.push({type:un,strategyType:"dashboard",name:"Heizplan",description:"Heizung mit Wochenplan und allen Räumen",documentationURL:"https://github.com/jldillmann/ha-heizplan"}),window.customCards=window.customCards??[];for(let[e,t,n]of[["heizplan-card","Heizplan","Wochenplan-Editor für Better Thermostat"],["heizplan-heat-source-card","Heizplan Therme","Vorlauf-Vorschlag und Werte der Therme"],["heizplan-overview-card","Heizplan Übersicht","Therme und Räume: was gerade passiert"]])window.customCards.some(r=>r.type===e)||window.customCards.push({type:e,name:t,description:n,preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"});window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.some(e=>e.type===Pe)||window.customCardFeatures.push({type:Pe,name:"Heizplan-Zeitstrahl",supported:Si,configurable:!1}),console.info(`%c HEIZPLAN-CARD %c ${se} `,"background:#ff6f00;color:#fff;font-weight:700","")}
