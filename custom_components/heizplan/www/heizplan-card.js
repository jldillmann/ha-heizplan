/* heizplan-card 0.9.0-beta.2 – built from frontend/, do not edit */
var et=globalThis,tt=et.ShadowRoot&&(et.ShadyCSS===void 0||et.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Bt=Symbol(),En=new WeakMap,ze=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Bt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(tt&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=En.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&En.set(n,t))}return t}toString(){return this.cssText}},Hn=e=>new ze(typeof e=="string"?e:e+"",void 0,Bt),Ne=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,r,i)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+e[i+1],e[0]);return new ze(n,e,Bt)},Tn=(e,t)=>{if(tt)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),r=et.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=n.cssText,e.appendChild(s)}},jt=tt?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return Hn(n)})(e):e;var{is:Zr,defineProperty:Gr,getOwnPropertyDescriptor:Xr,getOwnPropertyNames:Ir,getOwnPropertySymbols:Jr,getPrototypeOf:Qr}=Object,nt=globalThis,Rn=nt.trustedTypes,ei=Rn?Rn.emptyScript:"",ti=nt.reactiveElementPolyfillSupport,Ve=(e,t)=>e,Kt={toAttribute(e,t){switch(t){case Boolean:e=e?ei:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Pn=(e,t)=>!Zr(e,t),Ln={attribute:!0,type:String,converter:Kt,reflect:!1,useDefault:!1,hasChanged:Pn};Symbol.metadata??=Symbol("metadata"),nt.litPropertyMetadata??=new WeakMap;var I=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Ln){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(t,s,n);r!==void 0&&Gr(this.prototype,t,r)}}static getPropertyDescriptor(t,n,s){let{get:r,set:i}=Xr(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:r,set(o){let l=r?.call(this);i?.call(this,o),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Ln}static _$Ei(){if(this.hasOwnProperty(Ve("elementProperties")))return;let t=Qr(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Ve("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Ve("properties"))){let n=this.properties,s=[...Ir(n),...Jr(n)];for(let r of s)this.createProperty(r,n[r])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,r]of n)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let r=this._$Eu(n,s);r!==void 0&&this._$Eh.set(r,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let r of s)n.unshift(jt(r))}else t!==void 0&&n.push(jt(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Tn(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,s);if(r!==void 0&&s.reflect===!0){let i=(s.converter?.toAttribute!==void 0?s.converter:Kt).toAttribute(n,s.type);this._$Em=t,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(t,n){let s=this.constructor,r=s._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let i=s.getPropertyOptions(r),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Kt;this._$Em=r;let l=o.fromAttribute(n,i.type);this[r]=l??this._$Ej?.get(r)??l,this._$Em=null}}requestUpdate(t,n,s,r=!1,i){if(t!==void 0){let o=this.constructor;if(r===!1&&(i=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??Pn)(i,n)||s.useDefault&&s.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:r,wrapped:i},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,i]of this._$Ep)this[r]=i;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,i]of s){let{wrapped:o}=i,l=this[r];o!==!0||this._$AL.has(r)||l===void 0||this.C(r,void 0,i,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};I.elementStyles=[],I.shadowRootOptions={mode:"open"},I[Ve("elementProperties")]=new Map,I[Ve("finalized")]=new Map,ti?.({ReactiveElement:I}),(nt.reactiveElementVersions??=[]).push("2.1.2");var qt=globalThis,Mn=e=>e,st=qt.trustedTypes,Dn=st?st.createPolicy("lit-html",{createHTML:e=>e}):void 0,Ft="$lit$",J=`lit$${Math.random().toFixed(9).slice(2)}$`,Yt="?"+J,ni=`<${Yt}>`,de=document,Ue=()=>de.createComment(""),Be=e=>e===null||typeof e!="object"&&typeof e!="function",Zt=Array.isArray,Bn=e=>Zt(e)||typeof e?.[Symbol.iterator]=="function",Wt=`[ 	
\f\r]`,Oe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,zn=/-->/g,Nn=/>/g,pe=RegExp(`>|${Wt}(?:([^\\s"'>=/]+)(${Wt}*=${Wt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Vn=/'/g,On=/"/g,jn=/^(?:script|style|textarea|title)$/i,Gt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),a=Gt(1),Q=Gt(2),jo=Gt(3),V=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Un=new WeakMap,ce=de.createTreeWalker(de,129);function Kn(e,t){if(!Zt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Dn!==void 0?Dn.createHTML(t):t}var Wn=(e,t)=>{let n=e.length-1,s=[],r,i=t===2?"<svg>":t===3?"<math>":"",o=Oe;for(let l=0;l<n;l++){let p=e[l],c,d,h=-1,m=0;for(;m<p.length&&(o.lastIndex=m,d=o.exec(p),d!==null);)m=o.lastIndex,o===Oe?d[1]==="!--"?o=zn:d[1]!==void 0?o=Nn:d[2]!==void 0?(jn.test(d[2])&&(r=RegExp("</"+d[2],"g")),o=pe):d[3]!==void 0&&(o=pe):o===pe?d[0]===">"?(o=r??Oe,h=-1):d[1]===void 0?h=-2:(h=o.lastIndex-d[2].length,c=d[1],o=d[3]===void 0?pe:d[3]==='"'?On:Vn):o===On||o===Vn?o=pe:o===zn||o===Nn?o=Oe:(o=pe,r=void 0);let f=o===pe&&e[l+1].startsWith("/>")?" ":"";i+=o===Oe?p+ni:h>=0?(s.push(c),p.slice(0,h)+Ft+p.slice(h)+J+f):p+J+(h===-2?l:f)}return[Kn(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},je=class e{constructor({strings:t,_$litType$:n},s){let r;this.parts=[];let i=0,o=0,l=t.length-1,p=this.parts,[c,d]=Wn(t,n);if(this.el=e.createElement(c,s),ce.currentNode=this.el.content,n===2||n===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(r=ce.nextNode())!==null&&p.length<l;){if(r.nodeType===1){if(r.hasAttributes())for(let h of r.getAttributeNames())if(h.endsWith(Ft)){let m=d[o++],f=r.getAttribute(h).split(J),g=/([.?@])?(.*)/.exec(m);p.push({type:1,index:i,name:g[2],strings:f,ctor:g[1]==="."?it:g[1]==="?"?ot:g[1]==="@"?at:me}),r.removeAttribute(h)}else h.startsWith(J)&&(p.push({type:6,index:i}),r.removeAttribute(h));if(jn.test(r.tagName)){let h=r.textContent.split(J),m=h.length-1;if(m>0){r.textContent=st?st.emptyScript:"";for(let f=0;f<m;f++)r.append(h[f],Ue()),ce.nextNode(),p.push({type:2,index:++i});r.append(h[m],Ue())}}}else if(r.nodeType===8)if(r.data===Yt)p.push({type:2,index:i});else{let h=-1;for(;(h=r.data.indexOf(J,h+1))!==-1;)p.push({type:7,index:i}),h+=J.length-1}i++}}static createElement(t,n){let s=de.createElement("template");return s.innerHTML=t,s}};function ue(e,t,n=e,s){if(t===V)return t;let r=s!==void 0?n._$Co?.[s]:n._$Cl,i=Be(t)?void 0:t._$litDirective$;return r?.constructor!==i&&(r?._$AO?.(!1),i===void 0?r=void 0:(r=new i(e),r._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=r:n._$Cl=r),r!==void 0&&(t=ue(e,r._$AS(e,t.values),r,s)),t}var rt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,r=(t?.creationScope??de).importNode(n,!0);ce.currentNode=r;let i=ce.nextNode(),o=0,l=0,p=s[0];for(;p!==void 0;){if(o===p.index){let c;p.type===2?c=new $e(i,i.nextSibling,this,t):p.type===1?c=new p.ctor(i,p.name,p.strings,this,t):p.type===6&&(c=new lt(i,this,t)),this._$AV.push(c),p=s[++l]}o!==p?.index&&(i=ce.nextNode(),o++)}return ce.currentNode=de,r}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},$e=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=ue(this,t,n),Be(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==V&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Bn(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&Be(this._$AH)?this._$AA.nextSibling.data=t:this.T(de.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,r=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=je.createElement(Kn(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(n);else{let i=new rt(r,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=Un.get(t.strings);return n===void 0&&Un.set(t.strings,n=new je(t)),n}k(t){Zt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,r=0;for(let i of t)r===n.length?n.push(s=new e(this.O(Ue()),this.O(Ue()),this,this.options)):s=n[r],s._$AI(i),r++;r<n.length&&(this._$AR(s&&s._$AB.nextSibling,r),n.length=r)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=Mn(t).nextSibling;Mn(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},me=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,r,i){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=n,this._$AM=r,this.options=i,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=u}_$AI(t,n=this,s,r){let i=this.strings,o=!1;if(i===void 0)t=ue(this,t,n,0),o=!Be(t)||t!==this._$AH&&t!==V,o&&(this._$AH=t);else{let l=t,p,c;for(t=i[0],p=0;p<i.length-1;p++)c=ue(this,l[s+p],n,p),c===V&&(c=this._$AH[p]),o||=!Be(c)||c!==this._$AH[p],c===u?t=u:t!==u&&(t+=(c??"")+i[p+1]),this._$AH[p]=c}o&&!r&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},it=class extends me{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},ot=class extends me{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},at=class extends me{constructor(t,n,s,r,i){super(t,n,s,r,i),this.type=5}_$AI(t,n=this){if((t=ue(this,t,n,0)??u)===V)return;let s=this._$AH,r=t===u&&s!==u||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,i=t!==u&&(s===u||r);r&&this.element.removeEventListener(this.name,this,s),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},lt=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){ue(this,t)}},qn={M:Ft,P:J,A:Yt,C:1,L:Wn,R:rt,D:Bn,V:ue,I:$e,H:me,N:ot,U:at,B:it,F:lt},si=qt.litHtmlPolyfillSupport;si?.(je,$e),(qt.litHtmlVersions??=[]).push("3.3.3");var Fn=(e,t,n)=>{let s=n?.renderBefore??t,r=s._$litPart$;if(r===void 0){let i=n?.renderBefore??null;s._$litPart$=r=new $e(t.insertBefore(Ue(),i),i,void 0,n??{})}return r._$AI(e),r};var Xt=globalThis,O=class extends I{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Fn(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return V}};O._$litElement$=!0,O.finalized=!0,Xt.litElementHydrateSupport?.({LitElement:O});var ri=Xt.litElementPolyfillSupport;ri?.({LitElement:O});(Xt.litElementVersions??=[]).push("4.2.2");var _e=["unavailable","unknown"];var Yn="heizplan",Zn=2e3,ii=3e4;function ee(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function Gn(e){return e.api_version===1}function Xn(e,t){let n=!1,s=null,r,i=Zn,o=()=>{n||(clearTimeout(r),r=setTimeout(()=>{p()},i),i=Math.min(i*2,ii))},l=c=>{if("stopped"in c){s=null,t.error("Heizplan wird neu geladen …"),o();return}i=Zn,t.update(c)},p=async()=>{try{let c=await e.connection.subscribeMessage(l,{type:"heizplan/subscribe"});if(n){await c().catch(()=>{});return}s=c}catch(c){t.error(ee(c)),o()}};return p(),()=>{n=!0,clearTimeout(r);let c=s;s=null,c&&c().catch(()=>{})}}function In(e){return e.callWS({type:"heizplan/state"})}var pt=class{constructor(t){this.hass=t}action(t,n,s){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:s})}call(t,n={}){return this.action(Yn,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Yn,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var oi={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Jn={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function A(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function ke(e){return`${Number.isInteger(e)?String(e):A(e)}°`}function te(e){return e?oi[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var D=e=>"preset"in e;function U(e,t={}){if(!e)return"–";if(!D(e))return ke(e.temp);let n=t[e.preset];return n!==void 0?`${te(e.preset)} ${ke(n)}`:te(e.preset)}var ai={sleep:"weather-night",eco:"leaf",away:"home-export-outline",boost:"rocket-launch",comfort:"sofa",home:"home-outline",activity:"run",baby:"baby-face-outline"};function Qn(e,t){if(!e)return[];if(!D(e))return[{text:ke(e.temp)}];let n=t[e.preset],s=te(e.preset),r=ai[e.preset],i=n!==void 0?ke(n):void 0;return r?i?[{icon:r,text:i},{text:i},{icon:r,text:""}]:[{icon:r,text:s},{icon:r,text:""}]:i?[{text:`${s} ${i}`},{text:i},{text:s}]:[{text:s}]}var Jt=17,es=(e,t,n=6.6)=>t>=e.text.length*n+(e.icon?Jt:0)+8;var ts={stops:[[16,"#55769f"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#b5555f"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#62749a",activity:"#ebcb8b",baby:"#b48ead"}},ns={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#b93a44"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},dt={nord:{name:"Nordisch",...ts,active:ns},nord_kraeftig:{name:"Nordisch (kräftig)",...ns},nord_sanft:{name:"Nordisch (sanft)",...ts},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#dc3431",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#c93f52"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#c93f52",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},ss="nord",ut="var(--divider-color, #ccc)",li="#8d6e63";function ht(e){return dt[e??ss]??dt[ss]}var mt=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],as=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function pi(e,t){if(e==null)return ut;let n=t.stops,s=n[0],r=n[n.length-1];if(!s||!r)return ut;if(e<=s[0])return s[1];if(e>=r[0])return r[1];for(let i=1;i<n.length;i++){let[o,l]=n[i];if(e<=o){let[p,c]=n[i-1],d=(e-p)/(o-p),h=mt(c),m=mt(l);return as(h.map((f,g)=>f+((m[g]??f)-f)*d))}}return r[1]}function he(e,t){return e?D(e)?t.presets[e.preset]??li:pi(e.temp,t):ut}function ci(e){if(!e.startsWith("#"))return e;let[t,n,s]=mt(e).map(g=>g/255),r=Math.max(t,n,s),i=Math.min(t,n,s),o=0,l=0,p=(r+i)/2;if(r!==i){let g=r-i;l=p>.5?g/(2-r-i):g/(r+i),o=r===t?(n-s)/g+(n<s?6:0):r===n?(s-t)/g+2:(t-n)/g+4,o/=6}let c=Math.min(1,l*1.45+.12),d=Math.max(.28,Math.min(.62,p*.94)),h=d<.5?d*(1+c):d+c-d*c,m=2*d-h,f=g=>{let w=(g+1)%1;return w<1/6?m+(h-m)*6*w:w<1/2?h:w<2/3?m+(h-m)*(2/3-w)*6:m};return as([f(o+1/3),f(o),f(o-1/3)].map(g=>g*255))}function Se(e,t){return e?t.active?he(e,t.active):ci(he(e,t)):ut}var ct="#ffffff",rs="#000000";function is(e){let[t,n,s]=mt(e).map(r=>{let i=r/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*s}function os(e,t){let[n,s]=[is(e),is(t)].sort((r,i)=>i-r);return(n+.05)/(s+.05)}function Ke(e){return e.startsWith("#")?os(e,ct)>=os(e,rs)?ct:rs:ct}var Qt=e=>e===ct;var di="better_thermostat";function ps(e,t){if(Array.isArray(t.entities))return t.entities.filter(s=>e.states[s]);let n=t.exclude??[];return Object.keys(e.states).filter(s=>{if(!s.startsWith("climate."))return!1;let r=e.entities[s];return!t.all_climate&&r?.platform!==di?!1:!n.includes(s)&&!r?.hidden})}function ft(e,t){let n=e.entities[t],s=n?.area_id;return!s&&n?.device_id&&(s=e.devices[n.device_id]?.area_id),(s?e.areas[s]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function gt(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var ui={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]},mi=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;function cs(e){let t;if(typeof e=="number")t=e;else if(typeof e=="string"&&mi.test(e.trim()))t=Number(e.trim());else return null;return Number.isFinite(t)?t:null}function hi(e){let t=e;if(typeof t=="string")try{t=JSON.parse(t)}catch{return{}}if(typeof t!="object"||t===null||Array.isArray(t))return{};let n={};for(let[s,r]of Object.entries(t)){let i=cs(r);i!==null&&(n[s.toLowerCase()]=i)}return n}var fi=(e,t,n)=>`${e} ${t??""} ${n??""}`.toLowerCase();function gi(e){let t={};for(let[n,s]of e){if(!n.includes("preset")&&!n.includes("voreinstellung"))continue;let r=cs(s);if(r!==null)for(let[i,o]of Object.entries(ui))t[i]===void 0&&o.some(l=>n.includes(l))&&(t[i]=r)}return t}var ls=new WeakMap;function bi(e,t){let n=ls.get(e.entities);if(!n){n=new Map;for(let[s,r]of Object.entries(e.entities)){let i=r?.device_id;if(!s.startsWith("number.")||!i)continue;let o=n.get(i)??[];o.push(s),n.set(i,o)}ls.set(e.entities,n)}return n.get(t)??[]}function vi(e,t){let n=hi(e.states[t]?.attributes.bt_preset_temperatures),s=e.entities[t]?.device_id;if(!s)return n;let r=[];for(let i of bi(e,s)){let o=e.states[i];o&&r.push([fi(i,e.entities[i]?.translation_key,o.attributes.friendly_name),o.state])}return{...gi(r),...n}}function bt(e,t,n){let s=t?.heat[n];return s?s.preset_temperatures:e?vi(e,n):{}}var vt=(e,t)=>e.states[t]?.attributes.friendly_name??t,xi=e=>e.includes("nearest")||e.includes("nachstgelegen");function ds(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let l=e.states[i]?.attributes;return l?.device_class==="distance"||["km","m","mi","ft"].includes(l?.unit_of_measurement??"")},s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));s.length||(s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let r=i=>t[i]?.translation_key==="nearest_dist_to_zone"||xi(i)?0:1;return s.sort((i,o)=>r(i)-r(o)||i.localeCompare(o))}function xt(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function us(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function ms(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:vt(e,t)}))}function hs(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:vt(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function fs(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:vt(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function gs(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:vt(e,t)}))}var E=["Mo","Di","Mi","Do","Fr","Sa","So"],Z=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],vs=null,en=null,bs=null;function yt(e){vs=e??null}function M(e,t=vs){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(bs!==t||!en)&&(en=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),bs=t);let s={};for(let r of en.formatToParts(n))s[r.type]=Number(r.value);return new Date(s.year??1970,(s.month??1)-1,s.day??1,(s.hour??0)%24,s.minute??0,s.second??0)}catch{return new Date(n.getTime())}}var wt=()=>M(new Date(Date.now())),C=e=>String(e).padStart(2,"0");function W(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function B(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${C(Math.floor(t/60))}:${C(t%60)}`}var xs=e=>e.getHours()*60+e.getMinutes(),y=e=>`${e.getFullYear()}-${C(e.getMonth()+1)}-${C(e.getDate())}`;function z(e){let[t,n,s]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,s??1)}var S=e=>(e.getDay()+6)%7;function j(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var q=(e,t)=>j(t,(e-S(t)+7)%7),K=e=>`${C(e.getDate())}.${C(e.getMonth()+1)}.`,tn=(e,t)=>Math.round((z(y(e)).getTime()-z(y(t)).getTime())/864e5);function We(e,t){let n=tn(e,t);return`${n===0?"heute":n===1?"morgen":E[S(e)]}, ${K(e)}`}var G=e=>`${y(e)}T${C(e.getHours())}:${C(e.getMinutes())}`;function nn(e){let[t="1970-01-01",n="00:00"]=e.split("T"),s=z(t),[r,i]=n.split(":").map(Number);return s.setHours(r??0,i??0,0,0),s}function qe(e){let t=nn(e);return`${E[S(t)]} ${K(t)} ${e.slice(11,16)}`}function se(e){let t=M(new Date(e));return Number.isNaN(t.getTime())?"":`${C(t.getHours())}:${C(t.getMinutes())}`}function Ae(e,t){let n=M(new Date(e));return Number.isNaN(n.getTime())?"":y(n)===y(t)?se(e):`${E[S(n)]} ${K(n)} ${se(e)}`}function Fe(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${C(t%60)} h`}function $t(e){let t,n=setTimeout(()=>{e(),t=setInterval(e,6e4)},6e4-Date.now()%6e4);return()=>{clearTimeout(n),clearInterval(t)}}var kt={dates:new Map,weekday:null},fe=e=>structuredClone(e);function _t(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var St=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function ys(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let s=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(s)&&(typeof n.preset=="string"&&n.preset?t.push({t:s,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:s,temp:Number(n.temp)}))}return St(t)}function Ce(e,t){let n=e??_t(),s=Array.isArray(n.days)&&n.days.length===7?n.days:_t().days,r=y(t),i={};for(let[o,l]of Object.entries(n.exceptions))o>=r&&(i[o]=ys(l));return{enabled:n.enabled,days:s.map(ys),exceptions:i}}function At(e,t){return t.weekday!==null&&t.dates.has(y(e))}function Ee(e,t){return At(e,t)?t.dates.get(y(e))??null:null}function ge(e,t,n){let s=At(t,n)?n.weekday:S(t);return e.days[s]??[]}function ws(e,t,n){return e.exceptions[y(t)]??ge(e,t,n)}function yi(e,t,n){for(let s=1;s<=7;s++){let r=ws(e,j(t,-s),n),i=r[r.length-1];if(i)return i}return null}function be(e,t,n){let s=[],r=0,i=yi(e,t,n);for(let o of ws(e,t,n)){let l=W(o.t);l>r&&s.push({from:r,to:l,slot:i}),r=Math.max(r,l),i=o}return s.push({from:r,to:1440,slot:i}),s.filter(o=>o.to>o.from)}function He(e,t){let n=G(t);return e.filter(s=>s.end>n).sort((s,r)=>s.start.localeCompare(r.start))}function Ye(e,t){let n=G(t);return e.find(s=>s.start<=n&&n<s.end)??null}var re=(e,t)=>e.temps[t]??e.temp;function $s(e,t){let n=`${y(t)}T00:00`,s=`${y(j(t,1))}T00:00`;if(!(e.start<s&&e.end>n))return null;let r=e.start>n?W(e.start.slice(11)):0,i=e.end<s?W(e.end.slice(11)):1440;return i>r?{from:r,to:i}:null}function Ct(e,t,n){let s=r=>{let i=t.indexOf(r);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((r,i)=>s(r)-s(i)||n(r).localeCompare(n(i),"de"))}function _s(e,t,n){let s=[...e],r=s.indexOf(t),i=n==="top"?0:r+n;return r<0||i<0||i>=s.length||r===i||(s.splice(r,1),s.splice(i,0,t)),s}function ks(e,t,n){let s=[...e],r=s.indexOf(t),i=Math.max(0,Math.min(s.length-1,n));return r<0||r===i||(s.splice(r,1),s.splice(i,0,t)),s}var ne={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Et=e=>(...t)=>({_$litDirective$:e,values:t}),Te=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,s){this._$Ct=t,this._$AM=n,this._$Ci=s}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var{I:ha}=qn;var Ss=e=>e.strings===void 0;var wi={},As=(e,t=wi)=>e._$AH=t;var Cs=Et(class extends Te{constructor(e){if(super(e),e.type!==ne.PROPERTY&&e.type!==ne.ATTRIBUTE&&e.type!==ne.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Ss(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===V||t===u)return t;let n=e.element,s=e.name;if(e.type===ne.PROPERTY){if(t===n[s])return V}else if(e.type===ne.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(s))return V}else if(e.type===ne.ATTRIBUTE&&n.getAttribute(s)===t+"")return V;return As(e),t}});var Es={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","weather-night":"M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z","weather-sunny":"M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",leaf:"M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z",sofa:"M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",run:"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z","baby-face-outline":"M14.5,9.25A1.25,1.25 0 0,1 15.75,10.5A1.25,1.25 0 0,1 14.5,11.75A1.25,1.25 0 0,1 13.25,10.5A1.25,1.25 0 0,1 14.5,9.25M9.5,9.25A1.25,1.25 0 0,1 10.75,10.5A1.25,1.25 0 0,1 9.5,11.75A1.25,1.25 0 0,1 8.25,10.5A1.25,1.25 0 0,1 9.5,9.25M7.5,14H16.5C15.74,15.77 14,17 12,17C10,17 8.26,15.77 7.5,14M1,12C1,10.19 2.2,8.66 3.86,8.17C5.29,5.11 8.4,3 12,3C15.6,3 18.71,5.11 20.15,8.17C21.8,8.66 23,10.19 23,12C23,13.81 21.8,15.34 20.15,15.83C18.71,18.89 15.6,21 12,21C8.4,21 5.29,18.89 3.86,15.83C2.2,15.34 1,13.81 1,12M12,5C8.82,5 6.14,7.12 5.28,10H5A2,2 0 0,0 3,12A2,2 0 0,0 5,14H5.28C6.14,16.88 8.82,19 12,19C15.18,19 17.86,16.88 18.72,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H18.72C17.86,7.12 15.18,5 12,5Z","home-outline":"M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22","wifi-off":"M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z","home-export-outline":"M24 13L20 17V14H11V12H20V9L24 13M4 20V12H1L11 3L18 9.3V10H15.79L11 5.69L6 10.19V18H16V16H18V20H4Z","dots-horizontal":"M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z",reload:"M2 12C2 16.97 6.03 21 11 21C13.39 21 15.68 20.06 17.4 18.4L15.9 16.9C14.63 18.25 12.86 19 11 19C4.76 19 1.64 11.46 6.05 7.05C10.46 2.64 18 5.77 18 12H15L19 16H19.1L23 12H20C20 7.03 15.97 3 11 3C6.03 3 2 7.03 2 12Z","thermometer-lines":"M17 3H21V5H17V3M17 7H21V9H17V7M17 11H21V13H17.75L17 12.1V11M21 15V17H19C19 16.31 18.9 15.63 18.71 15H21M7 3V5H3V3H7M7 7V9H3V7H7M7 11V12.1L6.25 13H3V11H7M3 15H5.29C5.1 15.63 5 16.31 5 17H3V15M15 13V5C15 3.34 13.66 2 12 2S9 3.34 9 5V13C6.79 14.66 6.34 17.79 8 20S12.79 22.66 15 21 17.66 16.21 16 14C15.72 13.62 15.38 13.28 15 13M12 4C12.55 4 13 4.45 13 5V8H11V5C11 4.45 11.45 4 12 4Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};var Hs=e=>customElements.get(e)!==void 0;function v(e,t=""){if(Hs("ha-icon"))return a`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=Es[e];return n?a`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:a`<span class="ic ${t}"></span>`}function Re(e){return Hs("ha-switch")?a`<span
      class="swwrap ${e.cls??""}"
      @click=${t=>{t.target===t.currentTarget&&!e.disabled&&e.onChange(!e.checked)}}
      ><ha-switch
        .checked=${Cs(e.checked)}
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
  ></span>`}function sn(e,t,n){let s=e.shadowRoot;return s?new Promise(r=>{let i=document.createElement("dialog");i.className="hpdialog",i.setAttribute("aria-label","Bitte bestätigen");let o=document.createElement("p");o.textContent=t;let l=document.createElement("div");l.className="actions";let p=(d,h,m)=>{let f=document.createElement("button");return f.className=`btn ${m}`,f.textContent=d,f.addEventListener("click",()=>{i.close(String(h))}),f},c=p("Abbrechen",!1,"");l.append(c,p(n,!0,"danger")),i.append(o,l),i.addEventListener("close",()=>{i.remove(),r(i.returnValue==="true")}),i.addEventListener("click",d=>{d.target===i&&i.close("false")}),s.append(i),i.showModal(),c.focus()}):Promise.resolve(confirm(t))}var Ts={away_delay_minutes:{min:0,max:240,step:5,unit:"min"},away_temperature:{min:5,max:22,step:.5,unit:"°C"},override_hours:{min:.5,max:48,step:.5,unit:"h"},preheat_km:{min:.5,max:50,step:.5,unit:"km"},window_minutes:{min:1,max:120,step:1,unit:"min"},window_snooze_minutes:{min:5,max:120,step:5,unit:"min"},window_outdoor_max:{min:-20,max:30,step:1,unit:"°C"},outage_minutes:{min:15,max:1440,step:15,unit:"min"},holiday_weekday:{min:0,max:6,step:1,unit:""},boost_minutes:{min:5,max:180,step:5,unit:"min"},boost_temperature:{min:15,max:30,step:.5,unit:"°C"}};var rn=Ts;function Rs(e,t,n){let{min:s,max:r,step:i}=rn[e],o=Math.round((t+n*i)*10)/10;return Math.max(s,Math.min(r,o))}function ve(e,t){e.run(()=>e.api.setSettings(t))}var Ze=e=>!e.isAdmin;function X(e,t,n){let s=e.data?.settings[t]??!1;return Re({checked:s,label:n,disabled:Ze(e),onChange:r=>{ve(e,{[t]:r})}})}function Ht(e,t,n){let s=e.data?.settings[t];return a`<div class="seg-ctl wrap">
    ${n.map(([r,i])=>a`<button
          class=${r===s?"on":""}
          aria-pressed=${r===s?"true":"false"}
          ?disabled=${Ze(e)}
          @click=${()=>{ve(e,{[t]:r})}}
        >
          ${i}
        </button>`)}
  </div>`}function Y(e,t){let n=e.data?.settings[t]??0,{step:s,unit:r}=rn[t],i=o=>{ve(e,{[t]:Rs(t,n,o)})};return a`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Ze(e)}
      @click=${()=>{i(-1)}}
    >
      ${v("minus")}
    </button>
    <span class="tnow">${Number.isInteger(s)?n.toFixed(0):A(n)} ${r}</span>
    <button
      aria-label="mehr"
      ?disabled=${Ze(e)}
      @click=${()=>{i(1)}}
    >
      ${v("plus")}
    </button>
  </div>`}function xe(e,t,n,s){let r=e.data?.settings[t]??"",i=[...n];return r&&!i.some(o=>o.value===r)&&i.unshift({value:r,label:`${r} (nicht gefunden)`}),a`<select
    class="wide"
    ?disabled=${Ze(e)}
    @change=${o=>{let l=o.target;l.blur(),ve(e,{[t]:l.value})}}
  >
    <option value="" ?selected=${!r}>${s}</option>
    ${i.map(o=>a`<option value=${o.value} ?selected=${o.value===r}>${o.label}</option>`)}
  </select>`}var _i=5,ki=25,Ls=.5,Si=400,Ps=e=>Math.max(_i,Math.min(ki,Math.round(e*10)/10));function Ai(e){let t=j(e.now,1);e.absenceDraft={id:"",name:"",start:`${y(t)}T08:00`,end:`${y(j(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Ci(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=G(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function Ms(e,t,n=!1){return a`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-Ls)}}
    >
      −
    </button>
    <span class="tnow">${A(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(Ls)}}
    >
      +
    </button>
  </span>`}function Ds(e,t,n){let[s="",r="00:00"]=t[n].split("T"),[i="00",o="00"]=r.split(":"),l=(d,h,m)=>{t[n]=`${d}T${h}:${m}`,e.absenceError=null,e.requestUpdate()},p=new Set(Array.from({length:Si},(d,h)=>y(j(e.now,h))));p.add(s);let c=new Set(Array.from({length:12},(d,h)=>C(h*5)));return c.add(o),a`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${d=>{l(d.target.value,i,o)}}
    >
      ${[...p].sort().map(d=>{let h=z(d);return a`<option value=${d} ?selected=${d===s}>
          ${E[S(h)]} ${K(h)}${h.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${d=>{l(s,d.target.value,o)}}
    >
      ${Array.from({length:24},(d,h)=>a`<option ?selected=${C(h)===i}>${C(h)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${d=>{l(s,i,d.target.value)}}
    >
      ${[...c].sort().map(d=>a`<option ?selected=${d===o}>${d}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Ei(e,t){let n=e.entities.map(s=>{let r=t.temps[s]!==void 0,i=!!e.data?.rooms[s];return a`<div class="srow uroom">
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
        ${Ms(re(t,s),o=>{t.temps={...t.temps,[s]:Ps(re(t,s)+o)},e.requestUpdate()},!r)}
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
        @input=${s=>{t.name=s.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${Ds(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${Ds(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${Ms(t.temp,s=>{t.temp=Ps(t.temp+s),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${e.absenceError?a`<div class="alert">${e.absenceError}</div>`:u}
    <div class="chips">
      <button class="primary" @click=${()=>{Ci(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function zs(e,t){let n=G(e.now),s=He(t.absences,e.now),r=e.absenceDraft,i=s.map(o=>{let l=o.start<=n,p=Object.keys(o.temps).length;return a`<div class="urow ${l?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${v("bag-suitcase")} ${o.name||"Geplante Abwesenheit"}</b>
          <span class="badge ${l?"away":"muted"}">${l?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${qe(o.start)} – ${qe(o.end)} · ${A(o.temp)}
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
      ${r?u:a`<button
              class="primary small"
              @click=${()=>{Ai(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:r?u:a`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${r?Ei(e,r):u}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${X(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesend automatisch erkennen“.
    </div>
  </div>`}function Vs(e){let t=e.data,n=e.now,s=t?He(t.absences,n):[],r=t?Ye(t.absences,n):null,i=t?.entities.active,o=t?.entities.away,l=e.entities.length>0;return a`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?a`${l?a`<button
                      class="icon gear suit ${e.showAbsences?"on":""} ${r?"active":""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${r?" (läuft gerade)":s.length?` (${s.length} geplant)`:""}"
                      aria-expanded=${e.showAbsences?"true":"false"}
                      @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
                    >
                      ${v("bag-suitcase")}${r?a`<span class="dot" aria-hidden="true"></span>`:u}
                    </button>`:u}
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${v("cog")}
              </button>`:u}
      ${t&&o&&l?a`<button
              class="pill ${t.away?"on away":""}"
              title="Zuhause/Abwesend von Hand umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${v(t.away?"home-export-outline":"home-outline")}${t.away?"Abwesend":"Zuhause"}
            </button>`:u}
      ${t&&i&&l?Re({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(i))}}):u}
    </div>
  </div>`}function Ns(e,t,n=""){return a`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${v("close")}</button>
  </div>`}var Hi={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function Ti(e,t){let n=[e.away_source?Hi[e.away_source]??e.away_source:"",e.away_since?`seit ${Ae(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function Os(e,t){let n=e.now,s=Object.keys(t.thermostats_offline),r=Ye(t.absences,n);return a`
    ${e.connectionError?a`<div class="alert">${e.connectionError}</div>`:u}
    ${e.info?Ns(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):u}
    ${e.error?Ns(e.error,()=>{e.error=null,e.requestUpdate()}):u}
    ${s.length>1||s.some(i=>!e.entities.includes(i))?a`<div class="alert">
            <span
              >${v("alert")} Thermostate offline:
              ${s.map((i,o)=>a`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${Ae(t.thermostats_offline[i]??"",n)})`)}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`:u}
    ${t.orphaned.length?a`<div class="alert">
            ${v("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:u}
    ${t.active?u:a`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${r&&!e.showAbsences?a`<div class="alert info">
            <span
              >${v("bag-suitcase")} Geplante
              Abwesenheit${r.name?` „${r.name}“`:""} bis ${qe(r.end)}
              – Räume mit aktivem Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(r.id))}}
            >
              Abwesenheit beenden
            </button>
          </div>`:u}
    ${t.away&&!r?a`<div class="alert info">
            ${Ti(t,n)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:u}
    ${!t.away&&t.away_due?a`<div class="alert info">
            Niemand zu Hause – ab ${Ae(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:u}
  `}var Ri=600,Li=1e4,Rt=(e,t)=>e.data?.decisions[t]?.can_boost??!1,Ge=e=>typeof e=="number"&&Number.isFinite(e)?e:void 0;function Us(e,t){return{min:Ge(e.min_temp)??t.min_temp,max:Ge(e.max_temp)??t.max_temp}}function Pi(e,t){let n=Ge(e.target_temp_step);return n!==void 0&&n>0?n:t.step}function Mi(e,t,n,s){let r=Math.round((e+t*n)/n)*n,i=Math.round(r*100)/100;return Math.max(s.min,Math.min(s.max,i))}var Tt=class{constructor(t){this.host=t;this.pending=new Map;this.debounce=new Map;this.hold=new Map}attributes(t){return this.host.hass?.states[t]?.attributes}shown(t){return this.pending.get(t)??Ge(this.attributes(t)?.temperature)}step(t,n){let s=this.attributes(t),r=this.shown(t);if(!s||r===void 0)return;let{config:i}=this.host,o=Mi(r,n,Pi(s,i),Us(s,i));this.pending.set(t,o),this.stopHold(t),clearTimeout(this.debounce.get(t)),this.debounce.set(t,setTimeout(()=>{this.send(t)},Ri)),this.host.requestUpdate()}send(t){this.debounce.delete(t);let n=this.pending.get(t);n!==void 0&&this.host.run(()=>this.host.api.setTemperature(t,n)).then(s=>{this.pending.get(t)!==n||this.debounce.has(t)||(s?this.reported(t,n)?this.pending.delete(t):this.hold.set(t,setTimeout(()=>{this.hold.delete(t),this.pending.get(t)===n&&this.pending.delete(t),this.host.requestUpdate()},Li)):this.pending.delete(t),this.host.requestUpdate())})}reported(t,n){return Ge(this.attributes(t)?.temperature)===n}stopHold(t){clearTimeout(this.hold.get(t)),this.hold.delete(t)}sync(){for(let[t,n]of this.pending)this.hold.has(t)&&this.reported(t,n)&&(this.stopHold(t),this.pending.delete(t))}flush(){for(let t of[...this.debounce.keys()])clearTimeout(this.debounce.get(t)),this.send(t);for(let t of[...this.hold.keys()])this.stopHold(t);this.pending.clear()}};function Lt(e,t,n){let s=e.name(t),r=e.manual.shown(t),i=e.hass?.states[t]?.attributes??{},o=Us(i,e.config),l=(p,c,d)=>a`<button
      class="qbtn"
      aria-label="${s} ${c}"
      title="Soll ${c}"
      ?disabled=${r===void 0||(p<0?r<=o.min:r>=o.max)}
      @click=${h=>{h.stopPropagation(),e.manual.step(t,p)}}
    >
      ${v(d)}
    </button>`;return a`<div class="qstep ${n}" role="group" aria-label="Soll ${s} jetzt">
    ${n==="top"?a`<span class="qlbl">Soll jetzt</span>`:u}
    ${l(-1,"kälter","minus")}
    ${n==="top"?a`<span class="tnow"
            ><span class="live-tgt" aria-live="polite">${A(r)}</span> °C</span
          >`:u}
    ${l(1,"wärmer","plus")}
  </div>`}function Bs(e,t){let n=e.hass?.states[t],s=gt(e.hass,t),r=e.presetTemps(t),i=n?.attributes.preset_mode??"none";return s.length?a`<div class="nowctl">
    <select
      aria-label="Preset"
      @change=${o=>{let l=o.target;l.blur(),e.run(()=>e.api.setPreset(t,l.value))}}
    >
      ${["none",...s].map(o=>a`<option value=${o} ?selected=${i===o}>
            ${o==="none"?te(o):U({t:"",preset:o},r)}
          </option>`)}
    </select>
  </div>`:a`<div class="nowctl"><span class="sub">Keine Presets</span></div>`}var Di=(e,t=15)=>Math.round(e/t)*t;function Pt(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function Xe(e,t,n=15){let s=e[t-1],r=e[t+1],i=s===void 0?n:Math.ceil((s+n)/n)*n,o=r===void 0?1440-n:Math.floor((r-n)/n)*n;return{min:i,max:o}}function on(e,t,n){let{min:s,max:r}=Xe(e,t);return s>r?e[t]??0:Math.max(s,Math.min(r,Di(n)))}var js=(e,t,n)=>on(e,t,(e[t]??0)+n);function Ks(e,t){let n=0;for(let s of t)e>s&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var Ws="important",zi=" !"+Ws,an=Et(class extends Te{constructor(e){if(super(e),e.type!==ne.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let s=e[n];return s==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let s of this.ft)t[s]==null&&(this.ft.delete(s),s.includes("-")?n.removeProperty(s):n[s]=null);for(let s in t){let r=t[s];if(r!=null){this.ft.add(s);let i=typeof r=="string"&&r.endsWith(zi);s.includes("-")||i?n.setProperty(s,i?r.slice(0,-11):r,i?Ws:""):n[s]=r}}return V}});var Ni="9999-12-31T23:59",ln=e=>`${e/1440*100}%`,Vi=e=>Math.max(200,e-(e<560?76:110));function Oi(e,t,n){let s=[],r=e;for(let i of n)i.to<=r||i.from>=t||(i.from>r&&s.push({from:r,to:i.from}),r=Math.max(r,i.to));return r<t&&s.push({from:r,to:t}),s}function Ui(e){let t=[];for(let n of[...e].sort((s,r)=>s.from-r.from)){let s=t[t.length-1];s&&n.from<=s.to?s.to=Math.max(s.to,n.to):t.push({...n})}return t}function Mt(e,t,n){let s=e.override?.(t)??null,r=G(e.now),i=s?s.until?G(M(s.until)):Ni:"";return He(e.absences(t)??[],e.now).flatMap(o=>(s?[{...o,end:o.end<r?o.end:r},{...o,start:o.start>i?o.start:i}].filter(p=>p.start<p.end):[o]).flatMap(p=>{let c=$s(p,n);return c?[{absence:p,part:c}]:[]}))}var pn=e=>`${Number.isInteger(e)?e:A(e)} Grad`.replace(".",",");function qs(e,t,n,s,r){let i=e.presetTemps(t),o=be(n,s,e.holidays),l=o.map((c,d)=>{let h=c.slot,m=h?D(h)?`${te(h.preset)}${i[h.preset]!==void 0?` ${pn(i[h.preset])}`:""}`:pn(h.temp):"ohne Vorgabe";return d===o.length-1&&o.length>1?`ab ${B(c.from)} ${m}`:`bis ${c.to===1440?"24:00":B(c.to)} ${m}`}),p=Mt(e,t,s).map(({absence:c,part:d})=>`geplante Abwesenheit${c.name?` ${c.name}`:""} von ${B(d.from)} bis ${d.to===1440?"24:00":B(d.to)}, ${pn(re(c,t))}`);return`${r}: ${[...l,...p].join(", ")}.`}function Bi(e){return a`${e.icon?v(e.icon):u}${e.text?a`<b>${e.text}</b>`:u}`}function ie(e,t,n,s,{live:r,big:i,labels:o=!0}){let l=e.now,p=xs(l),c=e.scheme,d=e.presetTemps(t),h=Vi(e.width),m=Mt(e,t,s),f=Ui(m.map(x=>x.part)),g=G(l),w=r&&m.some(x=>x.absence.start<=g&&g<x.absence.end),k=be(n,s,e.holidays).map(x=>{let _=(x.to-x.from)/1440*100,H=U(x.slot,d),R=r&&!w&&p>=x.from&&p<x.to,b=o?Oi(x.from,x.to,f).sort((Qe,Cn)=>Cn.to-Cn.from-(Qe.to-Qe.from))[0]:void 0,T=b?(b.to-b.from)/1440*h:0,L=b?Qn(x.slot,d).find(Qe=>es(Qe,T)):void 0,P=b&&(b.from!==x.from||b.to!==x.to),Je=R&&x.slot?Se(x.slot,c):he(x.slot,c),An=Ke(Je),qr=["seg",x.slot?"":"none",Qt(An)?"":"dark",r?R?"cur":"rest":""].join(" "),Fr=x.to===1440?"24:00":B(x.to),Yr=b&&P?`left:${(b.from-x.from)/(x.to-x.from)*100}%;width:${(b.to-b.from)/(x.to-x.from)*100}%`:"";return a`<div
      class=${qr}
      style=${an({left:ln(x.from),width:`${_}%`,background:Je,color:An})}
      title="${B(x.from)}–${Fr} · ${H}${R?" (jetzt)":""}"
    >
      ${L?a`<span class="sl ${P?"part":""}" style=${Yr||u}>${Bi(L)}</span>`:u}
    </div>`}),$=m.map(({absence:x,part:_})=>{let H=(_.to-_.from)/1440*100,R=re(x,t),b=r&&x.start<=g&&g<x.end,T=b?Se({t:"00:00",temp:R},c):he({t:"00:00",temp:R},c),L=Ke(T),P=ke(R),Je=o&&(_.to-_.from)/1440*h>=P.length*6.6+Jt+12;return a`<div
      class="seg uov ${Qt(L)?"":"dark"} ${b?"cur":""}"
      style=${an({left:ln(_.from),width:`${H}%`,backgroundColor:T,color:L})}
      title="${x.name||"Geplante Abwesenheit"} · ${A(R)} °C"
    >
      ${Je?a`<span class="sl">${v("bag-suitcase")}<b>${P}</b></span>`:u}
    </div>`});return a`<div class="bar ${r?"live":""} ${i?"big":""}">
    <div class="segs">${k}${$}</div>
    ${r?a`<div class="now" style="left:${ln(p)}"></div>`:u}
  </div>`}function Le(){return a`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>a`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var ji={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},Fs=e=>`${e/1440*100}%`;function Ki(e,t){return`${e.t} · ${U(e,t)}`}function Ys(e,t,n,s){let i=e.editSlots(t)[n];if(!i||W(i.t)===s)return;let o=e.dragHint[t]?.before??i.t;i.t=B(s),e.dragHint[t]={t:i.t,before:o},e.requestUpdate()}function Zs(e,t){return e.editSlots(t).map(n=>W(n.t))}function Gs(e,t,n,s,r,i){let o=e.presetTemps(t),l=e.dragging?.entityId===t?e.dragging.index:-1,p=(m,f)=>{let g=m.currentTarget,w=g.parentElement?.getBoundingClientRect();if(!w||m.pointerType==="mouse"&&m.button!==0)return;m.preventDefault(),g.setPointerCapture(m.pointerId),g.focus(),e.dragging={entityId:t,index:f},e.requestUpdate();let k=x=>{let _=Zs(e,t);Ys(e,t,f,on(_,f,Pt(x.clientX,w.left,w.width)))},$=()=>{g.removeEventListener("pointermove",k),g.removeEventListener("pointerup",$),g.removeEventListener("pointercancel",$),g.removeEventListener("lostpointercapture",$),e.dragging&&(e.dragging=null,e.requestUpdate())};g.addEventListener("pointermove",k),g.addEventListener("pointerup",$),g.addEventListener("pointercancel",$),g.addEventListener("lostpointercapture",$)},c=(m,f)=>{let g=Zs(e,t),w,k=ji[m.key];k!==void 0?w=js(g,f,k):m.key==="Home"?w=Xe(g,f).min:m.key==="End"&&(w=Xe(g,f).max),w!==void 0&&(m.preventDefault(),Ys(e,t,f,w))},d=i[l],h=d?W(d.t):null;return a`<div class="daybar">
    <div class="track">
      ${ie(s,t,n,r,{live:!1,big:!0})}
      ${h!==null?Array.from({length:9},(m,f)=>h-60+f*15).filter(m=>m>0&&m<1440).map(m=>a`<i class="snap" style="left:${Fs(m)}"></i>`):u}
      ${i.map((m,f)=>{let g=W(m.t);if(g<=0)return u;let{min:w,max:k}=Xe(i.map(x=>W(x.t)),f),$=Ki(m,o);return a`<div
          class="knob ${l===f?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${f+1}"
          aria-orientation="horizontal"
          aria-valuemin=${w}
          aria-valuemax=${k}
          aria-valuenow=${g}
          aria-valuetext="${m.t} Uhr"
          style="left:${Fs(g)}"
          @pointerdown=${x=>{p(x,f)}}
          @keydown=${x=>{c(x,f)}}
        >
          <span class="tip live" role="tooltip">${$}</span>
        </div>`})}
    </div>
    ${Le()}
  </div>`}var Wi={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Is=20,Xs=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function qi(e){let t=new Set(Array.from({length:12},(n,s)=>C(s*5)));return t.add(e),[...t].sort()}function Pe(e,t,n,s){let r=e.editSlots(t);s?r[n]=s:r.splice(n,1),St(r),e.requestUpdate()}function Fi(e,t,n,s){let r=gt(e.hass,t),i=e.presetTemps(t),[o="00",l="00"]=n.t.split(":"),p=(m,f)=>{Pe(e,t,s,{...n,t:`${m}:${f}`})},c=m=>{D(n)||Pe(e,t,s,{t:n.t,temp:Xs(e,n.temp+m)})},d=e.dragHint[t],h=()=>{d&&(Pe(e,t,s,{...n,t:d.before}),delete e.dragHint[t],e.requestUpdate())};return a`<div class="slot ${D(n)?"preset":""}">
    <span class="dot" style="background:${he(n,e.scheme)}"></span>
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
        ${qi(l).map(m=>a`<option ?selected=${m===l}>${m}</option>`)}
      </select>
    </span>
    ${r.length?a`<select
            class="kind"
            aria-label="Art"
            @change=${m=>{let f=m.target.value;Pe(e,t,s,f==="__temp"?{t:n.t,temp:D(n)?Is:n.temp}:{t:n.t,preset:f})}}
          >
            <option value="__temp" ?selected=${!D(n)}>Temperatur</option>
            ${r.map(m=>a`<option value=${m} ?selected=${D(n)&&n.preset===m}>
                  ${U({t:"",preset:m},i)}
                </option>`)}
          </select>`:u}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${o}:${l} löschen"
      @click=${()=>{Pe(e,t,s,null)}}
    >
      ${v("close")}
    </button>
    ${D(n)?u:a`<span class="slbl">Temperatur</span>
            <div class="stepper">
              <button
                aria-label="kälter"
                @click=${()=>{c(-e.config.step)}}
              >
                ${v("minus")}
              </button>
              <input
                class="tval"
                inputmode="decimal"
                aria-label="Temperatur"
                value=${A(n.temp)}
                @change=${m=>{let f=parseFloat(m.target.value.replace(",","."));Number.isNaN(f)?e.requestUpdate():Pe(e,t,s,{t:n.t,temp:Xs(e,f)})}}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${()=>{c(e.config.step)}}
              >
                ${v("plus")}
              </button>
            </div>`}
    ${d?.t===n.t?a`<div class="dhint">
            ${v("pencil")}<span>gezogen, vorher ${d.before}</span>
            <button class="link small" @click=${h}>Rückgängig</button>
          </div>`:u}
  </div>`}function Yi(e,t){let n=e.editSlots(t),s=n[n.length-1],r=s?B(Math.min(W(s.t)+60,1439)):"12:00";n.push(s&&D(s)?{t:r,preset:s.preset}:{t:r,temp:s&&!D(s)?s.temp:Is}),St(n),e.requestUpdate()}function Zi(e,t,n){let s=e.copyTargets[t]??=new Set;return a`<div class="copy">
    <span class="lbl">${E[n]} kopieren nach</span>
    <div class="chips">
      ${E.map((r,i)=>a`<button
            class="chip ${s.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{s.has(i)?s.delete(i):s.add(i),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Wi).map(([r,i])=>a`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!s.size}
        @click=${()=>{let r=e.draft(t),i=r.days[n]??[];for(let o of s)r.days[o]=fe(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function cn(e,t,n){let s=e.edit[t];if(!s)return a``;let r=e.now,{day:i}=s,o=s.date!==null,l=s.date?z(s.date):q(i,r),p=y(q(i,r))===y(l),c=Ee(l,e.holidays),d=o?n.exceptions[s.date??""]??ge(n,l,e.holidays):n.days[i]??[],h=p?a`<div class="seg-ctl">
        <button
          class=${o?"":"on"}
          aria-pressed=${o?"false":"true"}
          @click=${()=>{e.edit[t]={day:i,date:null},e.requestUpdate()}}
        >
          Jeden ${Z[i]}
        </button>
        <button
          class=${o?"on":""}
          aria-pressed=${o?"true":"false"}
          @click=${()=>{e.openEdit(t,i,y(q(i,r)))}}
        >
          Nur ${We(l,r)}
        </button>
      </div>`:a`<div class="ed-title">
        Ausnahme ${Z[S(l)]}, ${K(l)}${l.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${v("close")}
        </button>
      </div>`,m=o?a`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${Z[S(l)]},
          ${K(l)}${c?` (Feiertag: ${c})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let f=s.date??"",g=e.draft(t).exceptions;delete g[f],e.edit[t]=y(q(i,r))===f?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Zi(e,t,i);return a`<div class="editor ${o?"ex":""}">
    ${h}
    ${!o&&e.holidays.weekday===i?a`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:u}
    ${d.length?d.map((f,g)=>Fi(e,t,f,g)):a`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{Yi(e,t)}}
    >
      ${v("plus")}Zeitfenster
    </button>
    ${m}
  </div>`}function Js(e,t,n){let s=e.edit[t],r=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(p,c)=>j(i,c)).filter(p=>!r.includes(y(p))),l=s?.date&&y(q(s.day,i))!==s.date;return a`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${r.length?r.map(p=>a`<button
                  class="chip exchip ${s?.date===p?"on":""}"
                  @click=${()=>{e.openEdit(t,S(z(p)),p)}}
                >
                  ${v("pencil")}${We(z(p),i)}
                </button>`):a`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${p=>{let c=p.target,d=c.value;c.value="",d&&e.openEdit(t,S(z(d)),d)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(p=>a`<option value=${y(p)}>
              ${E[S(p)]}, ${K(p)}${At(p,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${l?cn(e,t,n):u}`}function Qs(e,t,n,s){let r=e.edit[t];if(!r)return a``;let i=e.now,o=e.data?.rooms[t],l=e.isDirty(t),p=e.busy[t]??!1,c=r.date?z(r.date):q(r.day,i),d=r.date?n.exceptions[r.date]??ge(n,c,e.holidays):n.days[r.day]??[],h=r.date?S(c):r.day,m=r.date?n:{...n,exceptions:{}},f=r.date?e.timeline:{...e.timeline,holidays:kt},g=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()},w=()=>{if(!l){g();return}sn(e,`Änderungen am Plan für ${e.name(t)} verwerfen?`,"Änderungen verwerfen").then(k=>{k&&g()})};return a`<div class="week editing">
    <div class="tabs" role="tablist" aria-label="Wochentag">
      ${E.map((k,$)=>a`<button
            role="tab"
            class="tab ${$===h?"on":""}"
            aria-selected=${$===h?"true":"false"}
            aria-label=${Z[$]??k}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:$,date:null},e.requestUpdate()}}
          >
            ${k}
          </button>`)}
    </div>
    ${Gs(e,t,m,f,c,d)}
    ${cn(e,t,n)} ${Js(e,t,n)}
    <details class="more">
      <summary>${v("dots-horizontal")}Mehr</summary>
      <div class="morebody">
        <select
          aria-label="Wochenplan übernehmen"
          @change=${k=>{let $=k.target;$.value&&(e.draft(t).days=structuredClone(e.plan($.value).days)),$.value="",e.requestUpdate()}}
        >
          <option value="">Wochenplan übernehmen von …</option>
          ${s.filter(k=>k!==t).map(k=>a`<option value=${k}>${e.name(k)}</option>`)}
        </select>
        ${o&&e.isAdmin?a`<button
                class="btn danger"
                @click=${()=>{sn(e,`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,"Plan löschen").then(k=>{k&&(delete e.drafts[t],e.save(t,null))})}}
              >
                ${v("delete-outline")}Plan löschen
              </button>`:u}
      </div>
    </details>
    <div class="footbar">
      <button class="btn" @click=${w}>Abbrechen</button>
      <button
        class="btn primary savebtn"
        ?disabled=${!(l||!o)||p}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${p?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}var er="Vorlage – nicht aktiv";function dn(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function Dt(e,t,n,s,r){return{hasPlan:!!e.rooms[n],offlineSince:e.thermostats_offline[n],unavailableSince:_e.includes(t.state)?t.last_changed:void 0,absenceEnd:Ye(e.absences,s)?.end,now:s,presetTemps:r}}function tr(e,t){let n=M(e);return`bis ${y(n)===y(t)?"":`${E[S(n)]} `}${se(e)}`}function nr(e,t){return{badge:{kind:"offline",icon:"alert",text:`offline seit ${Ae(e,t)}`,hint:"Thermostat offline – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist."}}}function Gi(e,t){let n=nn(e);return`bis ${y(n)===y(t)?"":`${E[S(n)]} `}${e.slice(11,16)}`}function sr(e,t){if(t.absenceEnd)return e===null?"Geplante Abwesenheit gilt erst nach „Manuell beenden“":`danach geplante Abwesenheit ${Gi(t.absenceEnd,t.now)}`}function zt(e,t){let{now:n,presetTemps:s}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return nr(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:er}};switch(e.status){case"offline":return nr(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:er}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{note:sr(e.until,t),badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${se(e.until??"")}`},reset:"Boost beenden"};case"manual":return{note:sr(e.until,t),badge:{kind:"hand",icon:"hand-back-right",text:e.until===null?"Manuell, ohne Ende":`Manuell ${tr(e.until,n)}`},reset:"Manuell beenden"};case"absence":{let r=dn(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:e.until?tr(e.until,n):"Geplante Abwesenheit"},current:{slot:r,label:U(r,s)}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let r=dn(e.target),i={current:{slot:r,label:U(r,s)}};if(e.next_at){let o=M(e.next_at),l=tn(o,n)>0?`${E[S(o)]} `:"ab ";i.next=`${l}${se(e.next_at)} ${U(dn(e.next_target),s)}`}return i}}}var Xi={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Geplante Abwesenheit",away:"Abwesend",offline:"Offline",paused:"Pausiert",no_plan:"Kein Plan"},un=e=>Xi[e]??e;var Me=864e5,rr=36e5,ir=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function F(e){let t=e-ir(M(e));for(let n=0;n<2;n++){let s=M(t),r=s.getHours()*60+s.getMinutes();if(r===0&&s.getSeconds()===0)break;r>720&&(r-=1440),t-=r*6e4}return t}function mn(e){return F(F(e)-6*Me+2*rr)}var hn=e=>F(F(e)+Me+2*rr);function ye(e,t){if(t>=1440)return hn(e);let n=e+t*6e4;for(let s=0;s<2;s++){let r=M(n),i=t-(r.getHours()*60+r.getMinutes());if(i===0)break;n+=i*6e4}return n}function or(e,t,n){let s={},r=(p,c)=>{let d=Math.max(p,t);for(;d<c;){let h=M(d),m=Me-ir(h),f=Math.min(c,d+Math.max(m,1e3)),g=y(h);s[g]=(s[g]??0)+(f-d),d=f}},i=null,o=!1,l=null;for(let p of e){let c=p.lu!==void 0?p.lu*1e3:Date.parse(p.last_updated??p.last_changed??""),d=p.a??p.attributes;d&&"hvac_action"in d&&(l=d.hvac_action);let h=p.s??p.state??"",m=l==="heating"&&!_e.includes(h)&&h!=="off";i!==null&&o&&r(i,c),i=c,o=m}return i!==null&&o&&r(i,n),{days:s,rows:e.length}}function ar(e,t){return Array.from({length:7},(n,s)=>{let r=j(t,s-6);return{date:r,ms:e.days[y(r)]??0}})}var Ii=["temperature","current_temperature","hvac_action"];function Ji(e){return e.map(t=>{let n=t.a??t.attributes??{},s={};for(let i of Ii)i in n&&(s[i]=n[i]);return{lu:t.lu??Date.parse(t.last_updated??t.last_changed??"")/1e3,s:t.s??t.state??"",a:s}})}async function lr(e,t,n,s){let r=s==="7d"?mn(n):F(n),i=await e.callWS({type:"history/history_during_period",start_time:new Date(r).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return{rows:Ji(i[t]??[]),start:r}}function cr(e,t){return{from:e==="today"?F(t):mn(t),to:hn(t)}}var Qi=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),pr=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function fn(e,t,n,s){let r=Math.max(e,n),i=Math.min(t,s);return i>r?[r,i]:null}function eo(e,t,n,s){let r=Math.min(n,s),i=[],o=[],l=[],p=null,c=0,d=null,h=[],m=null,f=null,g=null,w=x=>{if(p===null)return;let _=fn(c,x,t,r);_&&i.push({from:_[0],to:_[1],v:p})},k=x=>{if(d===null)return;let _=fn(d,x,t,r);_&&l.push(_),d=null},$=x=>{let _=h[h.length-1];_&&(_.t<x&&h.push({t:x,v:_.v}),o.push(h)),h=[]};for(let x of e){let _=Qi(x);if(Number.isNaN(_)||_>r)continue;let H=x.a??x.attributes??{};"temperature"in H&&(m=H.temperature),"current_temperature"in H&&(f=H.current_temperature),"hvac_action"in H&&(g=H.hvac_action);let R=x.s??x.state??"",b=_e.includes(R),T=b?null:pr(m);T!==p&&(w(_),p=T,c=_);let L=!b&&R!=="off"&&g==="heating";L&&d===null?d=_:L||k(_);let P=b?null:pr(f);P===null?$(_):_>=t?h[h.length-1]?.v!==P&&h.push({t:_,v:P}):h=[{t,v:P}]}return w(r),k(r),$(r),{from:t,to:n,now:s,soll:i,ist:o,heating:l}}function dr(e,t,n,s,r,i,o){if(!e)return[];let l=[];for(let p of be(e,t,s)){let c=p.slot;if(!c)continue;let d=D(c)?r[c.preset]:c.temp;if(d===void 0)continue;let h=fn(ye(n,p.from),ye(n,p.to),i,o);h&&l.push({from:h[0],to:h[1],v:d})}return l}function ur(e,t,n,s,r=[]){let i=eo(e,t,n,s),o=[...i.soll.map(l=>l.v),...r.map(l=>l.v),...i.ist.flatMap(l=>l.map(p=>p.v))];return{...i,planned:r,min:o.length?Math.min(...o):18,max:o.length?Math.max(...o):22}}function mr(e,t){let n=Math.floor(e-.5),s=Math.ceil(t+.5);if(s-n<4){let o=4-(s-n);n-=Math.floor(o/2),s+=Math.ceil(o/2)}let r=s-n>8?2:1;n=Math.floor(n/r)*r,s=Math.ceil(s/r)*r;let i=[];for(let o=n;o<=s;o+=r)i.push(o);return{lo:n,hi:s,ticks:i}}function hr(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function fr(e,t){for(let n of e){let s=n[0],r=n[n.length-1];if(!s||!r||t<s.t||t>r.t)continue;let i=s.v;for(let o of n){if(o.t>t)break;i=o.v}return i}return null}var De=Ne`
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
  @media (prefers-reduced-motion: reduce) {
    .sk {
      animation: none;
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
`;var gn=36e5,to=6e4,N={left:34,right:12,top:12,bottom:46},no=[{id:"today",label:"Heute"},{id:"7d",label:"7 Tage"}],so=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function gr(e,t,n){let s="",r=null;for(let i of e){let o=r!==null&&Math.abs(r-i.from)<1e3;s+=`${o?"L":s?" M":"M"}${t(i.from).toFixed(1)},${n(i.v).toFixed(1)} L${t(i.to).toFixed(1)},${n(i.v).toFixed(1)}`,r=i.to}return s}function ro(e){let t=M(e);return`${E[S(t)]} ${C(t.getHours())}:${C(t.getMinutes())}`}var bn=class extends O{constructor(){super(...arguments);this.history=[];this.range="today";this.planned=[];this.width=300;this.hover=null;this.memoKey="";this.data=null;this.memoNow=0;this.frame=0;this.pending=null;this.current={from:0,to:1}}static{this.styles=De}static get properties(){return{history:{attribute:!1},range:{attribute:!1},planned:{attribute:!1},width:{type:Number},hover:{state:!0}}}willUpdate(n){let r=`${Math.floor(Date.now()/to)}|${this.range}|${JSON.stringify(this.planned)}`;if(n.has("history")||r!==this.memoKey||!this.data){let i=Date.now(),{from:o,to:l}=cr(this.range,i);this.current={from:o,to:l},this.memoNow=i,this.memoKey=r,this.data=ur(this.history,o,l,i,this.planned)}}disconnectedCallback(){super.disconnectedCallback(),cancelAnimationFrame(this.frame)}moveHover(n){this.pending=n,!this.frame&&(this.frame=requestAnimationFrame(()=>{this.frame=0,this.hover=this.pending}))}render(){let n=this.data;if(!n)return a``;let{from:s,to:r}=this.current,i=this.memoNow,o=this.range,l=Math.max(260,this.width),p=l<420?190:210,c=l-N.left-N.right,d=p-N.top-N.bottom,h=mr(n.min,n.max),m=b=>N.left+(b-s)/(r-s)*c,f=b=>N.top+(1-(b-h.lo)/(h.hi-h.lo))*d,g=this.hover,w=[];if(o==="today")for(let b=0;b<=8;b++){let T=b*3,L=ye(s,T*60);w.push(Q`<line class="cg" x1=${m(L)} x2=${m(L)} y1=${N.top} y2=${N.top+d} />
        <text class="cx" x=${m(L)} y=${p-26} text-anchor="middle">${T}</text>`)}else for(let b=0;b<=7;b++){let T=b===7?r:ye(F(s+b*Me+2*gn),0);if(w.push(Q`<line class="cg" x1=${m(T)} x2=${m(T)} y1=${N.top} y2=${N.top+d} />`),b<7){let L=b===6?r:ye(F(s+(b+1)*Me+2*gn),0),P=E[S(M(T+12*gn))];w.push(Q`<text class="cx" x=${m((T+L)/2)} y=${p-26} text-anchor="middle">${P}</text>`)}}let k=h.ticks.map(b=>Q`<text class="cy" x=${N.left-6} y=${f(b)+3.5} text-anchor="end">${b}°</text>`),$=n.ist.map(b=>Q`<path class="ist" d=${so(b.map(T=>({x:m(T.t),y:f(T.v)})))} />`),x=p-16,_=n.heating.map(([b,T])=>Q`<rect class="heat" x=${m(b)} y=${x} width=${Math.max(2,m(T)-m(b))} height="4" rx="2"><title>Thermostat heizt</title></rect>`),H=i>=s&&i<=r,R=`Soll und Ist ${o==="today"?"heute":"der letzten 7 Tage"}`;return a`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${no.map(b=>a`<button
                class=${o===b.id?"on":""}
                aria-pressed=${o===b.id?"true":"false"}
                @click=${()=>{this.dispatchEvent(new CustomEvent("range-change",{detail:b.id}))}}
              >
                ${b.label}
              </button>`)}
        </div>
      </div>
      <svg
        class="csvg"
        viewBox="0 0 ${l} ${p}"
        width=${l}
        height=${p}
        role="img"
        aria-label=${R}
        @pointermove=${b=>{let T=b.currentTarget.getBoundingClientRect(),L=(b.clientX-T.left)/T.width*l,P=s+(L-N.left)/c*(r-s);this.moveHover(P>=s&&P<=Math.min(r,i)?P:null)}}
        @pointerleave=${()=>{this.moveHover(null)}}
      >
        ${w}${k}
        <path class="soll plan" d=${gr(n.planned,m,f)} />
        <path class="soll" d=${gr(n.soll,m,f)} />
        ${$}${_}
        ${H?Q`<line class="cnow" x1=${m(i)} x2=${m(i)} y1=${N.top} y2=${N.top+d} />`:u}
        ${g!==null?io(n,g,m,l,N.top,d):u}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${n.planned.length?a`<span><i class="lplan"></i>Plan (noch kommend)</span>`:u}
      </div>
      ${this.history.length?u:a`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`}
    </div>`}};function io(e,t,n,s,r,i){let o=hr(e.soll,t),l=fr(e.ist,t),p=`${ro(t)} · Soll ${A(o)}° · Ist ${A(l)}°`,c=p.length*7+14,d=Math.max(2,Math.min(s-c-2,n(t)-c/2));return Q`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${r} y2=${r+i} />
    <g class="ctip"><rect x=${d} y="0" width=${c} height="20" rx="6" />
    <text x=${d+7} y="14">${p}</text></g>`}customElements.get("heizplan-chart")||customElements.define("heizplan-chart",bn);var oo=600*1e3;function br(e,t){let n=e.stats[t],s=e.chartRange[t]??"today",r=n?.range==="7d"||n?.range===s;if(!e.hass||n&&(n.loading||r&&Date.now()-n.at<oo))return;e.stats[t]={...n,loading:!0,at:n?.at??0};let i=Date.now();lr(e.hass,t,i,s).then(({rows:o,start:l})=>{e.stats[t]={loading:!1,at:Date.now(),range:s,history:o,stats:or(o,l,i)},e.requestUpdate()},o=>{e.stats[t]={loading:!1,at:Date.now(),error:ee(o)},e.requestUpdate()})}function vr(e,t){let n=e.stats[t];if(n?.error)return a`<div class="stats sub">
      ${v("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let s=n?.stats,r=e.chartRange[t]??"today";if(!s||r==="7d"&&n.range!=="7d")return a`<div class="stats sub">${v("fire")} Heizdauer wird geladen …</div>`;if(!s.rows)return a`<div class="stats sub">
      ${v("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let i=ar(s,e.now);if(r==="today")return a`<div class="stats">
      <div class="stxt">
        ${v("fire")} Heizdauer heute <b>${Fe(i[i.length-1]?.ms??0)}</b>
      </div>
    </div>`;let o=i.reduce((p,c)=>p+c.ms,0),l=i[i.length-1]?.ms??0;return a`<div class="stats">
    <div class="stxt">
      ${v("fire")} Heizdauer heute <b>${Fe(l)}</b> · 7 Tage <b>${Fe(o)}</b>
      <span class="sub">(Ø ${Fe(o/7)}/Tag)</span>
    </div>
  </div>`}function xr(e,t){let n=e.stats[t],s=Date.now(),r=a`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;if(n?.error)r=u;else if(n?.stats&&n.history){let i=dr(e.stored(t),e.now,F(s),e.holidays,e.presetTemps(t),s,Number.MAX_SAFE_INTEGER);r=a`<heizplan-chart
      .history=${n.history}
      .range=${e.chartRange[t]??"today"}
      .planned=${i}
      .width=${e.width-52}
      @range-change=${o=>{e.chartRange[t]=o.detail,e.requestUpdate()}}
    ></heizplan-chart>`}return a`${r}${vr(e,t)}`}function yr(e,t,n){let s=S(e);return E.map((r,i)=>{let o=q(i,e),l=y(o);return{day:i,date:o,key:l,isToday:i===s,holiday:Ee(o,n),exception:t.exceptions[l]!==void 0}})}function wr(e,t){let n=[`${E[e.day]} ${K(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${Z[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}function $r(e,t,n,s,r,i,o){for(let{absence:c,part:d}of r)if(o>=d.from&&o<d.to){let h=`${A(re(c,i))} °C`;return c.name?`${c.name} · ${h} (geplante Abwesenheit)`:`Geplante Abwesenheit · ${h}`}let l=be(t,e.date,n).find(c=>o>=c.from&&o<c.to);if(!l)return null;let p=l.to===1440?"24:00":B(l.to);return`${B(l.from)}–${p} · ${U(l.slot,s)}`}var ao=(e,t)=>`tip-${e.replace(/\W/g,"_")}-${t}`,lo=[3,6,9,12,15,18,21];function _r(e,t,n,s){let r=e.folds[t]??!1;return a`<details
    class="fold"
    ?open=${r}
    @toggle=${i=>{let o=i.currentTarget.open;o!==(e.folds[t]??!1)&&(e.folds[t]=o,e.requestUpdate())}}
  >
    <summary>${n}${v("chevron-down","fchev")}</summary>
    ${r?s():u}
  </details>`}function kr(e,t,n,s){let r=e.now,i=e.data?.rooms[t],o=yr(r,n,e.holidays),l=j(r,1),p=e.data?.settings.boost_minutes??30;return a`<div class="week">
    ${s?Lt(e,t,"top"):u}
    <div class="wk">
      ${o.map((c,d)=>{let h=wr(c,e.holidays),m=Mt(e.timeline,t,c.date),f=m.length>0,g=e.weekPick?.entityId===t&&e.weekPick.day===c.day?e.weekPick:null,w=c.isToday?"Heute":Z[c.day]??"",k=g&&g.minute!==null?$r(c,n,e.holidays,e.presetTemps(t),m,t,g.minute):null,$=g&&g.minute!==null?g.minute/1440:0,x=()=>e.weekPick?.entityId===t&&e.weekPick.day===c.day,_=b=>{e.weekPick={entityId:t,day:c.day,minute:b},e.requestUpdate()},H=()=>{e.weekPick=null,e.requestUpdate()},R=b=>{let L=b.currentTarget.querySelector(".b")?.getBoundingClientRect(),P=L&&b.clientX>=L.left&&b.clientX<=L.right?Math.floor(Pt(b.clientX,L.left,L.width)/15)*15:null;b.type==="pointerdown"&&b.pointerType!=="mouse"&&x()&&P===null?H():x()&&e.weekPick?.minute===P||_(P)};return a`<div
          class="wrow"
          @pointerdown=${R}
          @pointermove=${b=>{b.pointerType==="mouse"&&R(b)}}
          @pointerleave=${b=>{b.pointerType==="mouse"&&x()&&H()}}
        >
          <span
            class="d ${c.isToday?"today":""}"
            style="grid-row:${d+1}"
            tabindex="0"
            role="button"
            aria-label="${w}, ${h}"
            aria-expanded=${g?"true":"false"}
            @focus=${()=>{x()||_(null)}}
            @blur=${()=>{x()&&H()}}
            @keydown=${b=>{b.key==="Escape"&&e.weekPick?H():(b.key==="Enter"||b.key===" ")&&(b.preventDefault(),x()?H():_(null))}}
            >${E[c.day]}${c.holiday?a`<span class="mk hol">${v("calendar-star")}</span>`:u}${c.exception?a`<span class="mk exc">${v("pencil")}</span>`:u}${f?a`<span class="mk away">${v("bag-suitcase")}</span>`:u}</span
          >
          <div
            class="b ${c.isToday?"today":""}"
            style="grid-row:${d+1}"
            role="img"
            aria-label=${qs(e.timeline,t,n,c.date,w)}
          >
            ${ie(e.timeline,t,n,c.date,{live:c.isToday,big:!0})}
            ${g?a`<span
                    class="tip rowtip"
                    id=${ao(t,c.day)}
                    role="tooltip"
                    style="left:${$*100}%;transform:translateX(-${$*100}%)"
                    >${h}${k?a`<br /><b>${k}</b>`:u}</span
                  >`:u}
          </div>
        </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${lo.map(c=>a`<i class="gl" style="left:${c/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${Le()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,S(r),null)}}
      >
        ${v("pencil")}${i?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,S(r),y(r))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,S(l),y(l))}}
      >
        Morgen ändern
      </button>
      ${Rt(e,t)?a`<button
              class="btn"
              title="Boost für ${p.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${v("rocket-launch")}Boost
            </button>`:u}
    </div>
    ${_r(e,`${t}|history`,a`${v("chart-line")}Verlauf Soll/Ist`,()=>xr(e,t))}
    ${_r(e,`${t}|manual`,a`${v("thermometer")}Preset jetzt wählen`,()=>Bs(e,t))}
  </div>`}var vn=17,Sr=2*Math.PI*vn,Cr=3;function po(e,t){let n=Number(e),s=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(s)?0:Math.max(0,Math.min(1,(s-n)/Cr))}var Ar="no_call_for_heat",co=["heating","preheating"];function Er(e,t,n=!1){if(e)return{demand:Math.max(0,Math.min(1,e.demand/Cr)),flame:e.heating,target:e.target_temperature??t.temperature??null,summer:e.blocked_by===Ar};let s=t.temperature??null,r=t.heating_blocked_by,i=t.call_for_heat===!1||r===Ar,o=!i&&!t.window_open&&!n&&!r;return{demand:o?po(t.current_temperature,s):0,flame:o&&co.includes(t.hvac_action),target:s,summer:i}}function Hr(e,t,n,s=!1){return a`<span
    class="ring ${n?"heating":""} ${s?"off":""}"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${vn} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${vn}
        stroke=${t}
        opacity=${e>0&&!s?1:0}
        stroke-dasharray="${Sr*e} ${Sr}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${n?`color:${t}`:""}
      >${v(s?"wifi-off":"fire")}</span
    >
  </span>`}function uo(e,t){return a`<span class="curpill" style="background:${t};color:${Ke(t)}">${e}</span>`}function mo(e,t,n,s){let r=n.reset?a`<button
        class="endbtn"
        title=${n.reset}
        aria-label="${n.reset}: ${e.name(t)}"
        @click=${i=>{i.stopPropagation(),e.run(()=>e.api.resetOverride(t),t)}}
      >
        <span class="endbody">${v("close")}Beenden</span>
      </button>`:u;return a`${s}${n.badge?a`<span class="badge ${n.badge.kind}" title=${n.badge.hint??u}
          >${n.badge.icon?v(n.badge.icon):u}${n.badge.text}</span
        >`:u}${r}${n.note?a`<span class="sub">${n.note}</span>`:u}${n.current?uo(n.current.label,Se(n.current.slot,e.scheme)):u}${n.next?a`<span class="sub">→ ${n.next}</span>`:u}`}async function ho(e,t){let n=e.drafts[t],s=n?.enabled,r={...fe(e.plan(t)),enabled:!0};n&&(n.enabled=!0),await e.save(t,r,!e.edit[t]),e.error?(n&&s!==void 0&&(n.enabled=s),e.requestUpdate()):(e.info=n?`Plan für ${e.name(t)} übernommen und aktiviert.`:`Standardplan für ${e.name(t)} übernommen und aktiviert. Anpassen mit „Wochenplan bearbeiten“.`,e.requestUpdate())}function Tr(e,t,n){let s=e.hass?.states[t];if(!s||!e.data)return a``;let r=e.data.rooms[t],i=e.plan(t),o=e.isDirty(t),l=!!e.expanded[t],p=e.now,c=r?.enabled??!1,d=Er(e.data.heat[t],s.attributes,s.state==="off"),h=s.attributes.preset_mode??"none",m=i.exceptions[y(p)]!==void 0,f=Ee(p,e.holidays),g=e.data.settings.boost_minutes,w=()=>{e.expanded[t]=!l,e.requestUpdate()},k=zt(e.data.decisions[t],Dt(e.data,s,t,e.now,e.presetTemps(t))),$=k.badge?.kind==="offline",x=!$&&e.manual.shown(t)!==void 0,_=a`${o?a`<span class="badge warn">ungespeichert</span>`:u}${m?a`<span class="badge ex">${v("pencil")}heute geändert</span>`:f&&r?a`<span class="badge ex">${v("calendar-star")}${f}</span>`:u}${s.attributes.window_open?a`<span class="badge win">${v("window-open-variant")}Fenster offen</span>`:u}${d.summer?a`<span class="badge muted" title="Better Thermostat heizt nicht: draußen zu warm"
          >${v("weather-sunny")}Sommerbetrieb</span
        >`:u}`,H=e.name(t);return a`<div
    class="room ${l?"open":""} ${r&&!c?"paused":""} ${$?"offline":""} ${r?"":"template"}"
    data-room=${t}
  >
    <div class="head">
      <div class="ringcell" @click=${w}>
        ${Hr(d.demand,Se({t:"00:00",temp:d.target??20},e.scheme),d.flame&&!$,$)}
      </div>
      <div class="tt" @click=${w}>
        <div class="name" title=${H}>${H}</div>
      </div>
      <div class="temps" @click=${w}>
        <span class="big">${A(s.attributes.current_temperature)}°</span>
        <span class="sub"
          >${$?"zuletzt ":"Soll "}${A($?s.attributes.temperature:e.manual.shown(t))}°${h!=="none"&&!$?` · ${te(h)}`:""}</span
        >
      </div>
      <div class="status" @click=${w}>${mo(e,t,k,_)}</div>
      ${x?Lt(e,t,"head"):u}
      <div class="ctl">
        ${Rt(e,t)?a`<button
                class="icon boostbtn head-only"
                title="Boost für ${g.toFixed(0)} min"
                aria-label="Boost für ${H}"
                @click=${()=>{e.run(()=>e.api.boost(t),t)}}
              >
                ${v("rocket-launch")}
              </button>`:a`<span class="icon head-only slot-ph" aria-hidden="true"></span>`}
        ${Re({checked:c,label:`Plan aktiv: ${H}`,title:r?c?"Plan pausieren":"Plan aktivieren":"Vorlage als Plan übernehmen und aktivieren",disabled:!!e.busy[t],onChange:()=>{let R=e.stored(t);if(!R){ho(e,t);return}R.enabled=!R.enabled;let b=e.drafts[t];b&&(b.enabled=R.enabled),e.save(t,R,!1)}})}
        <button
          class="icon chev"
          aria-label="${H} ${l?"zuklappen":"aufklappen"}"
          aria-expanded=${l?"true":"false"}
          @click=${w}
        >
          ${v(l?"chevron-up":"chevron-down")}
        </button>
      </div>
    </div>
    ${l?e.edit[t]?Qs(e,t,i,n):kr(e,t,i,x):a`<div class="mini" @click=${w}>
            ${ie(e.timeline,t,i,p,{live:!0,big:!1,labels:!1})}
            ${Le()}
          </div>`}
  </div>`}function xn(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:kt}function Nt(e,t,n,s){return{now:wt(),scheme:n,width:s,holidays:xn(t),presetTemps:r=>bt(e,t,r),absences:r=>t?.rooms[r]?.enabled?t.absences:null,override:r=>{let i=t?.decisions[r];return i?.status==="boost"||i?.status==="manual"?{until:i.until}:null}}}var yn=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function fo(e){let t="version"in e&&yn(e.data)?e.data:e;return yn(t.rooms)?Object.keys(t.rooms):null}function Rr(e){try{let t=JSON.parse(e);return yn(t)?t:null}catch{return null}}function Lr(e){let t=e?fo(e):null;return e&&t?{rooms:t,data:e}:null}function go(e){let t=Lr(Rr(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let s=n.indexOf("{");if(s<0)continue;let r=Lr(Rr(n.slice(s)));if(r)return r}return null}async function Pr(e,t){try{let n=await e.api.exportData(),s=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(s),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=s,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/json"})),r.download=`heizplan-sicherung-${y(e.now)}.json`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(r.href),r.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${ee(n)}`}e.requestUpdate()}function Mr(e,t){e.importPreview=go(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function bo(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${ee(n)}`}e.importing=!1,e.requestUpdate()}}var Dr="/config/heizplan_backup",wn=`${Dr}/heizplan_sicherung.log`;async function vo(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${ee(t)}`}e.requestUpdate()}async function xo(e){try{await navigator.clipboard.writeText(wn),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${wn}`}e.requestUpdate()}function yo(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function wo(e){return a`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${Dr}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${wn}</code>
        <button class="link" @click=${()=>{xo(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?a`<button class="primary small" @click=${yo}>
            File-Integration hinzufügen
          </button>`:u}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </details>`}function $o(e){if(!e)return"noch keine seit dem Start";let t=M(e);return Number.isNaN(t.getTime())?e:`${K(t)}${t.getFullYear()} ${se(e)}`}function zr(e,t,n){let s=e.importPreview,r=new Set(e.entities),i=e.hass?gs(e.hass):[];return a`
    <div class="chips">
      <button class="chip" @click=${()=>{Pr(e,!1)}}>
        ${v("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{Pr(e,!0)}}>
        ${v("content-copy")}Kopieren
      </button>
      ${e.isAdmin?a`<label class="chip filebtn"
              >${v("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${o=>{let l=o.target,p=l.files?.[0];l.value="",p&&p.text().then(c=>{Mr(e,c)})}}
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
              @click=${()=>{Mr(e,e.pasteText)}}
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
                @click=${()=>{bo(e)}}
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
      >${X(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?a`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${xe(e,"backup_target",i,"– bitte wählen –")}
          </div>`:wo(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${$o(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{vo(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var Ie="0.9.0-beta.2";var _o={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function ko(e,t,n){let s=r=>r?"an":"aus";switch(e){case"abw":return`${s(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return _o[t.override_mode]??`${A(t.override_hours)} h`;case"pre":return t.preheat?`an · ${A(t.preheat_km)} km`:"aus";case"win":{let r=[t.window_notice?"Fenster":"",t.outage_notice?"Ausfall":""].filter(Boolean);return r.length?r.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${E[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function So(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function ae(e,t,n,s,r){let i=So(e,n);return a`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${s}</span
      ><span class="sinfo">${ko(n,t.settings,t.order)}</span
      >${v("chevron-down","gchev")}
    </button>
    <div class="sbody">${r}</div>
  </div>`}function Ao(e,t){let n=e.hass,s=n?xt(n):[],r=t.persons.filter(l=>s.includes(l)),i=r.length?r:s,o=l=>{let p=i.includes(l)?i.filter(c=>c!==l):[...i,l];p.length&&ve(e,{persons:p.length===s.length?[]:p})};return a`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${X(e,"presence_auto","Abwesend automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${s.length?s.map(l=>{let p=i.includes(l);return a`<button
                  class="chip person ${p?"on":""}"
                  title=${p?"zählt für „Abwesend“":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(l)}}
                >
                  <span class="pdot ${n?.states[l]?.state==="home"?"home":""}"></span>${n?.states[l]?.attributes.friendly_name??l}
                </button>`}):a`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${r.length?u:a`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${Y(e,"away_delay_minutes")}
    </div>
    <div class="srow col">
      <span>Wenn abwesend</span>${Ht(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?a`<div class="srow">
            <span>Absenktemperatur</span>${Y(e,"away_temperature")}
          </div>`:u}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function Co(e,t){return a`
    <div class="srow col">
      <span>Gilt</span>${Ht(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?a`<div class="srow"><span>Dauer</span>${Y(e,"override_hours")}</div>`:u}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function Eo(e,t){let n=e.hass,s=n?ds(n):[],r=s.map(p=>({value:p,label:n?.states[p]?.attributes.friendly_name??p})),i=n?.states[t.preheat_sensor],o=e.data?.preheat_direction_sensor??"",l=n?.states[o]?.state;return a`
    <div class="srow">
      <span>Aktiv</span>${X(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?u:a`<div class="sub warnt">Wirkt nur mit „Abwesend automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${xe(e,"preheat_sensor",r,"– bitte wählen –")}
      ${i?a`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${Jn[l??""]??l??"–"}</span
            >`:s.length?u:a`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?a`<span class="sub">Richtung: <code>${o}</code></span>`:u}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${Y(e,"preheat_km")}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function Ho(e,t){let n=e.hass,s=n?ms(n):[],r=n?hs(n):[],i=n?.states[t.outdoor_sensor],o=i?t.outdoor_sensor.startsWith("weather.")?i.attributes.temperature:i.state:void 0;return a`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${xe(e,"notify_action",n?us(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(l=>{let p=t.notify_entities.includes(l.value);return a`<button
                  class="chip ${p?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{ve(e,{notify_entities:p?t.notify_entities.filter(c=>c!==l.value):[...t.notify_entities,l.value]})}}
                >
                  ${l.label}
                </button>`}):a`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">${v("window-open-variant")} Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${X(e,"window_notice","Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${Y(e,"window_minutes")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span>${Y(e,"window_snooze_minutes")}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${xe(e,"outdoor_sensor",r,"keine – immer melden")}
      ${o!==void 0?a`<span class="sub">aktuell ${A(Number(o))} °C</span>`:u}
    </div>
    ${t.outdoor_sensor?a`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span>${Y(e,"window_outdoor_max")}
          </div>`:u}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">${v("alert")} Thermostat offline</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${X(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${Y(e,"outage_minutes")}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function To(e,t){let n=t.settings,s=e.hass?fs(e.hass):[],r=y(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=r).sort(([o],[l])=>o.localeCompare(l)).slice(0,4).map(([o,l])=>`${We(z(o),e.now)} ${l}`).join(" · ");return a`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${X(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${xe(e,"holiday_calendar",s,"– bitte wählen –")}
      ${s.length?u:a`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${Ht(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?a`<div class="sub">Nächste: ${i}</div>`:u}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function Ro(e){return a`
    <div class="srow"><span>Dauer</span>${Y(e,"boost_minutes")}</div>
    <div class="srow"><span>Temperatur</span>${Y(e,"boost_temperature")}</div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function Lo(e,t){if(Array.isArray(e.config.entities))return a`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,s=n?.list??e.entities,r=(o,l)=>{e.setOrder(_s(s,o,l))},i=(o,l)=>{let p=o.currentTarget,c=p.closest(".olist");if(!c||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault(),p.setPointerCapture(o.pointerId);let d=[...s];e.orderDrag={entityId:l,list:d},e.requestUpdate();let h=f=>{let w=[...c.querySelectorAll(".orow")].map($=>{let x=$.getBoundingClientRect();return x.top+x.height/2}),k=ks(e.orderDrag?.list??d,l,Ks(f.clientY,w));e.orderDrag&&k.some(($,x)=>$!==e.orderDrag?.list[x])&&(e.orderDrag={entityId:l,list:k},e.requestUpdate())},m=()=>{if(p.removeEventListener("pointermove",h),p.removeEventListener("pointerup",m),p.removeEventListener("pointercancel",m),p.removeEventListener("lostpointercapture",m),!e.orderDrag)return;let f=e.orderDrag.list;e.orderDrag=null,f.some((g,w)=>g!==d[w])?e.setOrder(f):e.requestUpdate()};p.addEventListener("pointermove",h),p.addEventListener("pointerup",m),p.addEventListener("pointercancel",m),p.addEventListener("lostpointercapture",m)};return a`<div class="olist" role="list">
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
              ${v("drag")}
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
                ${v("arrow-up")}
              </button>
              <button
                class="icon"
                title="nach unten"
                aria-label="nach unten"
                ?disabled=${l===s.length-1}
                @click=${()=>{r(o,1)}}
              >
                ${v("arrow-down")}
              </button>
            </span>
          </div>`)}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!t.order.length} @click=${()=>{e.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function Nr(e,t){let n=t.settings;return a`<div class="settings">
    ${e.isAdmin?u:a`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${ae(e,t,"abw","Abwesend",Ao(e,n))}
    ${ae(e,t,"man","Manuelle Änderungen",Co(e,n))}
    ${ae(e,t,"pre","Vorheizen bei Heimkehr",Eo(e,n))}
    ${ae(e,t,"win","Benachrichtigungen",Ho(e,n))}
    ${ae(e,t,"ft","Feiertage",To(e,t))}
    ${ae(e,t,"boost","Boost",Ro(e))}
    ${ae(e,t,"ord","Reihenfolge der Räume",Lo(e,t))}
    ${ae(e,t,"bak","Sicherung",zr(e,t,n))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${Ie} · Integration ${t.version}</span>
      <button
        class="btn primary"
        @click=${()=>{e.showSettings=!1,e.requestUpdate()}}
      >
        ${v("check")}Fertig
      </button>
    </div>
  </div>`}var $n=class{constructor(t,n=Xn){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Set;this.close=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t){return this.listeners.add(t),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{this.publish({state:t.state,error:null})},error:t=>{this.publish({state:this.snapshot.state,error:t})}}))}disconnect(){this.close?.(),this.close=null}publish(t){this.snapshot=t;for(let n of[...this.listeners])n(t)}},Vr=new WeakMap;function le(e){let t=Vr.get(e.connection);return t||(t=new $n(e),Vr.set(e.connection,t)),t.hass=e,t}var Or={title:"Heizplan",min_temp:5,max_temp:30,step:.5},Vt=class extends O{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...Or};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.manual=new Tt(this);this.orderDrag=null;this.dragging=null;this.weekPick=null;this.dragHint={};this.api=new pt(()=>this.hass);this.unsubscribe=null;this.signature=[];this.closeWeekPick=n=>{!this.weekPick||n.composedPath().some(r=>r instanceof Element&&r.classList.contains("wrow"))||(this.weekPick=null,this.requestUpdate())}}static{this.styles=De}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...Or,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this.stopClock=$t(()=>{this.requestUpdate()}),this.resizeObserver=new ResizeObserver(n=>{let s=n[0]?.contentRect.width;s&&Math.abs(s-this.width)>1&&(this.width=s)}),this.resizeObserver.observe(this),document.addEventListener("pointerdown",this.closeWeekPick,!0),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("pointerdown",this.closeWeekPick,!0),this.manual.flush(),this.stopClock?.(),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=le(this.hass).subscribe(n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&Po(this.localOrder,n.state.order)&&(this.localOrder=null)),this.requestUpdate()}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let s=this.currentSignature();return!(s.length===this.signature.length&&s.every((r,i)=>r===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&(yt(this.hass.config.time_zone),le(this.hass),this.subscribe(),this.manual.sync())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&this.folds[`${n}|history`]&&br(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),s=[...this.entities,...n],r=this.data?.settings;return this.showSettings&&this.hass&&r&&(s.push(...xt(this.hass),r.preheat_sensor,this.data?.preheat_direction_sensor??""),s.push(r.outdoor_sensor)),s.filter(Boolean)}get scheme(){return ht(this.config.farbschema)}get now(){return wt()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){return xn(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=ps(this.hass,this.config);return Array.isArray(this.config.entities)?n:Ct(n,this.order,s=>this.name(s))}name(n){return this.hass?ft(this.hass,n):n}presetTemps(n){return bt(this.hass,this.data,n)}get timeline(){return Nt(this.hass,this.data,this.scheme,this.width)}stored(n){let s=this.data?.rooms[n];return s?Ce(s,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??_t()}draft(n){return this.drafts[n]??=fe(this.plan(n)),this.drafts[n]}isDirty(n){let s=this.drafts[n];if(!s)return!1;let r=this.stored(n);return!r||JSON.stringify(Ce(s,this.now))!==JSON.stringify(r)}editSlots(n){let s=this.edit[n],r=this.draft(n);return s?s.date?(r.exceptions[s.date]??=fe(ge(r,z(s.date),this.holidays)),r.exceptions[s.date]??[]):r.days[s.day]??[]:[]}openEdit(n,s,r){this.expanded[n]=!0,this.edit[n]={day:s,date:r},this.copyTargets[n]=new Set,delete this.dragHint[n],r&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return y(q(n,this.now))}async run(n,s){s&&(this.busy[s]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(r){return this.error=`Fehlgeschlagen: ${ee(r)}`,!1}finally{s&&(this.busy[s]=!1),this.requestUpdate()}}async save(n,s,r=!0){await this.run(()=>s?this.api.setPlan(n,Ce(s,this.now)):this.api.deletePlan(n),n)&&r&&(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null,this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,s=n?Gn(n)?this.renderBody(n):this.renderFailure(`Die Karte passt nicht zur Version der Integration (Schnittstelle ${n.api_version}, erwartet ${1}). Lade die Seite neu. In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.`):this.connectionError?this.renderFailure(this.connectionError):this.renderLoading();return a`<ha-card> ${Vs(this)} ${s} </ha-card>`}renderLoading(){return a`<div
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
    </div>`}renderFailure(n){return a`<div class="alert">
      <span>${n}</span>
      <button
        class="btn"
        @click=${()=>{location.reload()}}
      >
        ${v("reload")}Seite neu laden
      </button>
    </div>`}renderEmpty(){return a`<div class="empty">
      <span class="eicon">${v("fire")}</span>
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
            </button>`:u}
      <div class="sub">
        Andere Thermostate zeigen: in der Kartenkonfiguration „Alle Klima-Entitäten statt nur Better
        Thermostat“ einschalten.
      </div>
    </div>`}renderBody(n){let s=this.entities;return a`
      ${this.showAbsences?zs(this,n):u}
      ${this.showSettings?Nr(this,n):u} ${Os(this,n)}
      ${s.length?s.map(r=>Tr(this,r,s)):this.renderEmpty()}
    `}};function Po(e,t){return e.length===t.length&&e.every((n,s)=>n===t[s])}var Mo=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(dt).map(([e,t])=>({value:e,label:t.name}))}}}],Do={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},_n=class extends O{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){return!this.hass||!this.config?u:a`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${Mo}
      .computeLabel=${t=>Do[t.name]??t.name}
      @value-changed=${t=>{let n={...t.detail.value};for(let[s,r]of Object.entries(n))(r===""||Array.isArray(r)&&!r.length)&&delete n[s];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",_n);var we="heizplan-timeline";function Ur(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let r=le(e).current.state;return r?n in r.rooms:!0}var kn="heizplan",Sn=`ll-strategy-dashboard-${kn}`,zo="heizplan";function Br(e,t){return e.find(n=>n.platform===zo&&n.translation_key===t&&n.entity_id.startsWith("sensor."))?.entity_id}var jr=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,tap_action:{action:"toggle"}}),Kr=(e,t,n)=>({type:"entity",entity:e,name:t,show_state:!0,show_icon:!0,color:n,visibility:[{condition:"numeric_state",entity:e,above:0}]});function No(){return{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:[{type:"grid",cards:[{type:"markdown",content:`## Heizplan ist nicht eingerichtet oder nicht geladen

Dieses Dashboard braucht die Integration **Heizplan**. Prüfe unter **Einstellungen → Geräte & Dienste → Heizplan**, ob sie eingerichtet und geladen ist ([Integration öffnen](/config/integrations/integration/heizplan)), und lade diese Seite danach neu.`}]}]}}function Wr(e,t,n,s={}){if(!e)return{title:"Heizung",views:[No()]};let r=[];e.entities.active&&r.push(jr(e.entities.active,"Aktiv","green")),e.entities.away&&r.push(jr(e.entities.away,"Abwesend","blue-grey"));let i=Br(t,"window_open");i&&r.push(Kr(i,"Fenster offen","light-blue"));let o=Br(t,"thermostats_offline");o&&r.push(Kr(o,"Offline","red"));let l=[{type:"grid",column_span:2,cards:[{type:"heading",heading:"Heizung",heading_style:"title",icon:"mdi:radiator",grid_options:{columns:"full"},badges:r},{type:"custom:heizplan-card",title:"Wochenplan",grid_options:{columns:"full"}}]}],p=Object.keys(e.rooms).filter(c=>n.exists(c)&&!e.orphaned.includes(c));return(s.show_rooms??!0)&&p.length&&l.push({type:"grid",cards:[{type:"heading",heading:"Räume",heading_style:"subtitle"},...Ct(p,e.order,c=>n.name(c)).map(c=>({type:"tile",entity:c,grid_options:{columns:6},features:[{type:"target-temperature"},{type:"custom:heizplan-timeline"},...n.hasPresets(c)?[{type:"climate-preset-modes",style:"dropdown"}]:[]]}))]}),{title:"Heizung",views:[{title:"Heizplan",path:"heizplan",icon:"mdi:calendar-clock",type:"sections",max_columns:2,sections:l}]}}var Ot=class extends HTMLElement{static{this.noEditor=!0}static getCreateSuggestions(){return{title:"Heizung",icon:"mdi:radiator"}}static async generate(t,n){let s=await In(n).catch(()=>null),r=Object.values(n.entities).filter(i=>i!==void 0);return Wr(s,r,{exists:i=>n.states[i]!==void 0,name:i=>ft(n,i),hasPresets:i=>(n.states[i]?.attributes.preset_modes??[]).length>0},t)}};var Ut=class extends O{constructor(){super(...arguments);this.config={type:`custom:${we}`};this.unsubscribe=null;this.shown=!1}static{this.styles=[De,Ne`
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
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${we}`}}setConfig(n){this.config=n}connectedCallback(){super.connectedCallback(),this.stopClock=$t(()=>{this.requestUpdate()}),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.stopClock?.(),this.unsubscribe?.(),this.unsubscribe=null}willUpdate(n){n.has("hass")&&this.hass&&(yt(this.hass.config.time_zone),le(this.hass),this.subscribe())}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=le(this.hass).subscribe(n=>{this.data=n.state}))}shouldUpdate(n){if(n.size===1&&n.has("hass")){let s=this.context?.entity_id;if((s?this.hass?.states[s]:void 0)===this.seenState)return!1}return!0}updated(){this.toggleAttribute("empty",!this.shown)}render(){this.shown=!1;let n=this.context?.entity_id,s=this.data,r=this.hass,i=n?s?.rooms[n]:void 0,o=n?r?.states[n]:void 0;if(this.seenState=o,!n||!s||!r||!i||!o)return u;this.shown=!0;let l=Nt(r,s,ht(this.config.farbschema),400),p=Ce(i,l.now),c=s.decisions[n],d=zt(c,Dt(s,o,n,l.now,l.presetTemps(n))),h=c?.status??"plan",m=h==="absence",f=h==="plan"?d.next?`Plan · ${d.next}`:"Plan":m?`${un("absence")}${c?.until?` ${d.badge?.text??""}`:""}`.trim():d.badge?.text??un(h);return a`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${C(l.now.getHours())}:${C(l.now.getMinutes())}"
      >
        ${ie(l,n,p,l.now,{live:!0,big:!1,labels:!1})}
      </div>
      <div class="meta">
        <span>${m?v("bag-suitcase"):u}${f}</span>
      </div>
    </div>`}};customElements.get("heizplan-card")||(customElements.define("heizplan-card",Vt),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${Ie} `,"background:#ff6f00;color:#fff;font-weight:700",""));customElements.get(we)||(customElements.define(we,Ut),window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.push({type:we,name:"Heizplan-Zeitstrahl",supported:Ur,configurable:!1}));customElements.get(Sn)||(customElements.define(Sn,Ot),window.customStrategies=window.customStrategies??[],window.customStrategies.push({type:kn,strategyType:"dashboard",name:"Heizplan",description:"Heizung mit Wochenplan und allen Räumen",documentationURL:"https://github.com/jldillmann/ha-heizplan"}));
