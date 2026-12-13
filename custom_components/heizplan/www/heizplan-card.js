/* heizplan-card 0.1.0 – built from frontend/, do not edit */
var Xe=globalThis,Ie=Xe.ShadowRoot&&(Xe.ShadyCSS===void 0||Xe.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ct=Symbol(),mn=new WeakMap,Te=class{constructor(t,n,r){if(this._$cssResult$=!0,r!==Ct)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Ie&&t===void 0){let r=n!==void 0&&n.length===1;r&&(t=mn.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&mn.set(n,t))}return t}toString(){return this.cssText}},hn=e=>new Te(typeof e=="string"?e:e+"",void 0,Ct),Re=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((r,s,i)=>r+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+e[i+1],e[0]);return new Te(n,e,Ct)},fn=(e,t)=>{if(Ie)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let r=document.createElement("style"),s=Xe.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=n.cssText,e.appendChild(r)}},Et=Ie?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let r of t.cssRules)n+=r.cssText;return hn(n)})(e):e;var{is:$s,defineProperty:_s,getOwnPropertyDescriptor:ks,getOwnPropertyNames:Ss,getOwnPropertySymbols:As,getPrototypeOf:Cs}=Object,Je=globalThis,gn=Je.trustedTypes,Es=gn?gn.emptyScript:"",Hs=Je.reactiveElementPolyfillSupport,Le=(e,t)=>e,Ht={toAttribute(e,t){switch(t){case Boolean:e=e?Es:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},vn=(e,t)=>!$s(e,t),bn={attribute:!0,type:String,converter:Ht,reflect:!1,useDefault:!1,hasChanged:vn};Symbol.metadata??=Symbol("metadata"),Je.litPropertyMetadata??=new WeakMap;var X=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=bn){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,n);s!==void 0&&_s(this.prototype,t,s)}}static getPropertyDescriptor(t,n,r){let{get:s,set:i}=ks(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:s,set(o){let l=s?.call(this);i?.call(this,o),this.requestUpdate(t,l,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??bn}static _$Ei(){if(this.hasOwnProperty(Le("elementProperties")))return;let t=Cs(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(Le("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Le("properties"))){let n=this.properties,r=[...Ss(n),...As(n)];for(let s of r)this.createProperty(s,n[s])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[r,s]of n)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[n,r]of this.elementProperties){let s=this._$Eu(n,r);s!==void 0&&this._$Eh.set(s,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)n.unshift(Et(s))}else t!==void 0&&n.push(Et(t));return n}static _$Eu(t,n){let r=n.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let r of n.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return fn(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,r){this._$AK(t,r)}_$ET(t,n){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let i=(r.converter?.toAttribute!==void 0?r.converter:Ht).toAttribute(n,r.type);this._$Em=t,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(t,n){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let i=r.getPropertyOptions(s),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Ht;this._$Em=s;let l=o.fromAttribute(n,i.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(t,n,r,s=!1,i){if(t!==void 0){let o=this.constructor;if(s===!1&&(i=this[t]),r??=o.getPropertyOptions(t),!((r.hasChanged??vn)(i,n)||r.useDefault&&r.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,r))))return;this.C(t,n,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:r,reflect:s,wrapped:i},o){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(n=void 0),this._$AL.set(t,n)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,i]of r){let{wrapped:o}=i,l=this[s];o!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,i,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(n)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};X.elementStyles=[],X.shadowRootOptions={mode:"open"},X[Le("elementProperties")]=new Map,X[Le("finalized")]=new Map,Hs?.({ReactiveElement:X}),(Je.reactiveElementVersions??=[]).push("2.1.2");var zt=globalThis,xn=e=>e,Qe=zt.trustedTypes,yn=Qe?Qe.createPolicy("lit-html",{createHTML:e=>e}):void 0,An="$lit$",te=`lit$${Math.random().toFixed(9).slice(2)}$`,Cn="?"+te,Ts=`<${Cn}>`,ce=document,Me=()=>ce.createComment(""),De=e=>e===null||typeof e!="object"&&typeof e!="function",Nt=Array.isArray,Rs=e=>Nt(e)||typeof e?.[Symbol.iterator]=="function",Tt=`[ 	
\f\r]`,Pe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,wn=/-->/g,$n=/>/g,le=RegExp(`>|${Tt}(?:([^\\s"'>=/]+)(${Tt}*=${Tt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),_n=/'/g,kn=/"/g,En=/^(?:script|style|textarea|title)$/i,Vt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),a=Vt(1),J=Vt(2),to=Vt(3),I=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Sn=new WeakMap,pe=ce.createTreeWalker(ce,129);function Hn(e,t){if(!Nt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return yn!==void 0?yn.createHTML(t):t}var Ls=(e,t)=>{let n=e.length-1,r=[],s,i=t===2?"<svg>":t===3?"<math>":"",o=Pe;for(let l=0;l<n;l++){let p=e[l],c,d,h=-1,m=0;for(;m<p.length&&(o.lastIndex=m,d=o.exec(p),d!==null);)m=o.lastIndex,o===Pe?d[1]==="!--"?o=wn:d[1]!==void 0?o=$n:d[2]!==void 0?(En.test(d[2])&&(s=RegExp("</"+d[2],"g")),o=le):d[3]!==void 0&&(o=le):o===le?d[0]===">"?(o=s??Pe,h=-1):d[1]===void 0?h=-2:(h=o.lastIndex-d[2].length,c=d[1],o=d[3]===void 0?le:d[3]==='"'?kn:_n):o===kn||o===_n?o=le:o===wn||o===$n?o=Pe:(o=le,s=void 0);let f=o===le&&e[l+1].startsWith("/>")?" ":"";i+=o===Pe?p+Ts:h>=0?(r.push(c),p.slice(0,h)+An+p.slice(h)+te+f):p+te+(h===-2?l:f)}return[Hn(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},ze=class e{constructor({strings:t,_$litType$:n},r){let s;this.parts=[];let i=0,o=0,l=t.length-1,p=this.parts,[c,d]=Ls(t,n);if(this.el=e.createElement(c,r),pe.currentNode=this.el.content,n===2||n===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=pe.nextNode())!==null&&p.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(An)){let m=d[o++],f=s.getAttribute(h).split(te),v=/([.?@])?(.*)/.exec(m);p.push({type:1,index:i,name:v[2],strings:f,ctor:v[1]==="."?Lt:v[1]==="?"?Pt:v[1]==="@"?Mt:xe}),s.removeAttribute(h)}else h.startsWith(te)&&(p.push({type:6,index:i}),s.removeAttribute(h));if(En.test(s.tagName)){let h=s.textContent.split(te),m=h.length-1;if(m>0){s.textContent=Qe?Qe.emptyScript:"";for(let f=0;f<m;f++)s.append(h[f],Me()),pe.nextNode(),p.push({type:2,index:++i});s.append(h[m],Me())}}}else if(s.nodeType===8)if(s.data===Cn)p.push({type:2,index:i});else{let h=-1;for(;(h=s.data.indexOf(te,h+1))!==-1;)p.push({type:7,index:i}),h+=te.length-1}i++}}static createElement(t,n){let r=ce.createElement("template");return r.innerHTML=t,r}};function ve(e,t,n=e,r){if(t===I)return t;let s=r!==void 0?n._$Co?.[r]:n._$Cl,i=De(t)?void 0:t._$litDirective$;return s?.constructor!==i&&(s?._$AO?.(!1),i===void 0?s=void 0:(s=new i(e),s._$AT(e,n,r)),r!==void 0?(n._$Co??=[])[r]=s:n._$Cl=s),s!==void 0&&(t=ve(e,s._$AS(e,t.values),s,r)),t}var Rt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:r}=this._$AD,s=(t?.creationScope??ce).importNode(n,!0);pe.currentNode=s;let i=pe.nextNode(),o=0,l=0,p=r[0];for(;p!==void 0;){if(o===p.index){let c;p.type===2?c=new Ne(i,i.nextSibling,this,t):p.type===1?c=new p.ctor(i,p.name,p.strings,this,t):p.type===6&&(c=new Dt(i,this,t)),this._$AV.push(c),p=r[++l]}o!==p?.index&&(i=pe.nextNode(),o++)}return pe.currentNode=ce,s}p(t){let n=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,n),n+=r.strings.length-2):r._$AI(t[n])),n++}},Ne=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,r,s){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=ve(this,t,n),De(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==I&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Rs(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&De(this._$AH)?this._$AA.nextSibling.data=t:this.T(ce.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=ze.createElement(Hn(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(n);else{let i=new Rt(s,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=Sn.get(t.strings);return n===void 0&&Sn.set(t.strings,n=new ze(t)),n}k(t){Nt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,s=0;for(let i of t)s===n.length?n.push(r=new e(this.O(Me()),this.O(Me()),this,this.options)):r=n[s],r._$AI(i),s++;s<n.length&&(this._$AR(r&&r._$AB.nextSibling,s),n.length=s)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let r=xn(t).nextSibling;xn(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},xe=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,r,s,i){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=n,this._$AM=s,this.options=i,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=u}_$AI(t,n=this,r,s){let i=this.strings,o=!1;if(i===void 0)t=ve(this,t,n,0),o=!De(t)||t!==this._$AH&&t!==I,o&&(this._$AH=t);else{let l=t,p,c;for(t=i[0],p=0;p<i.length-1;p++)c=ve(this,l[r+p],n,p),c===I&&(c=this._$AH[p]),o||=!De(c)||c!==this._$AH[p],c===u?t=u:t!==u&&(t+=(c??"")+i[p+1]),this._$AH[p]=c}o&&!s&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Lt=class extends xe{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},Pt=class extends xe{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},Mt=class extends xe{constructor(t,n,r,s,i){super(t,n,r,s,i),this.type=5}_$AI(t,n=this){if((t=ve(this,t,n,0)??u)===I)return;let r=this._$AH,s=t===u&&r!==u||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,i=t!==u&&(r===u||s);s&&this.element.removeEventListener(this.name,this,r),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Dt=class{constructor(t,n,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){ve(this,t)}};var Ps=zt.litHtmlPolyfillSupport;Ps?.(ze,Ne),(zt.litHtmlVersions??=[]).push("3.3.3");var Tn=(e,t,n)=>{let r=n?.renderBefore??t,s=r._$litPart$;if(s===void 0){let i=n?.renderBefore??null;r._$litPart$=s=new Ne(t.insertBefore(Me(),i),i,void 0,n??{})}return s._$AI(e),s};var Ot=globalThis,V=class extends X{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Tn(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return I}};V._$litElement$=!0,V.finalized=!0,Ot.litElementHydrateSupport?.({LitElement:V});var Ms=Ot.litElementPolyfillSupport;Ms?.({LitElement:V});(Ot.litElementVersions??=[]).push("4.2.2");var ye=["unavailable","unknown"];var Rn="heizplan",Ln=2e3,Ds=3e4;function Q(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function Pn(e){return e.api_version===1}function Mn(e,t){let n=!1,r=null,s,i=Ln,o=()=>{n||(clearTimeout(s),s=setTimeout(()=>{p()},i),i=Math.min(i*2,Ds))},l=c=>{if("stopped"in c){r=null,t.error("Heizplan wird neu geladen …"),o();return}i=Ln,t.update(c)},p=async()=>{try{let c=await e.connection.subscribeMessage(l,{type:"heizplan/subscribe"});if(n){await c().catch(()=>{});return}r=c}catch(c){t.error(Q(c)),o()}};return p(),()=>{n=!0,clearTimeout(s);let c=r;r=null,c&&c().catch(()=>{})}}var et=class{constructor(t){this.hass=t}action(t,n,r){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:r})}call(t,n={}){return this.action(Rn,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Rn,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var zs={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Dn={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function k(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function tt(e){return`${Number.isInteger(e)?String(e):k(e)}°`}function ee(e){return e?zs[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var L=e=>"preset"in e;function B(e,t={}){if(!e)return"–";if(!L(e))return`${k(e.temp)}°`;let n=t[e.preset];return n!==void 0?`${ee(e.preset)} ${k(n)}°`:ee(e.preset)}var Ns={sleep:"weather-night",eco:"leaf",away:"home-export-outline",boost:"rocket-launch",comfort:"sofa",home:"home-outline",activity:"run",baby:"baby-face-outline"};function zn(e,t){if(!e)return[];if(!L(e))return[{text:tt(e.temp)}];let n=t[e.preset],r=ee(e.preset),s=Ns[e.preset],i=n!==void 0?tt(n):void 0;return s?i?[{icon:s,text:i},{text:i},{icon:s,text:""}]:[{icon:s,text:r},{icon:s,text:""}]:i?[{text:`${r} ${i}`},{text:i},{text:r}]:[{text:r}]}var Bt=17,Nn=(e,t,n=6.6)=>t>=e.text.length*n+(e.icon?Bt:0)+8;var Vn={stops:[[16,"#55769f"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#b5555f"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#62749a",activity:"#ebcb8b",baby:"#b48ead"}},On={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#b93a44"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},rt={nord:{name:"Nordisch",...Vn,active:On},nord_kraeftig:{name:"Nordisch (kräftig)",...On},nord_sanft:{name:"Nordisch (sanft)",...Vn},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#e53935",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#d1495b"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#d1495b",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},Un="nord",st="var(--divider-color, #ccc)",Vs="#8d6e63";function ot(e){return rt[e??Un]??rt[Un]}var it=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],Kn=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function Os(e,t){if(e==null)return st;let n=t.stops,r=n[0],s=n[n.length-1];if(!r||!s)return st;if(e<=r[0])return r[1];if(e>=s[0])return s[1];for(let i=1;i<n.length;i++){let[o,l]=n[i];if(e<=o){let[p,c]=n[i-1],d=(e-p)/(o-p),h=it(c),m=it(l);return Kn(h.map((f,v)=>f+((m[v]??f)-f)*d))}}return s[1]}function de(e,t){return e?L(e)?t.presets[e.preset]??Vs:Os(e.temp,t):st}function Us(e){if(!e.startsWith("#"))return e;let[t,n,r]=it(e).map(v=>v/255),s=Math.max(t,n,r),i=Math.min(t,n,r),o=0,l=0,p=(s+i)/2;if(s!==i){let v=s-i;l=p>.5?v/(2-s-i):v/(s+i),o=s===t?(n-r)/v+(n<r?6:0):s===n?(r-t)/v+2:(t-n)/v+4,o/=6}let c=Math.min(1,l*1.45+.12),d=Math.max(.28,Math.min(.62,p*.94)),h=d<.5?d*(1+c):d+c-d*c,m=2*d-h,f=v=>{let x=(v+1)%1;return x<1/6?m+(h-m)*6*x:x<1/2?h:x<2/3?m+(h-m)*(2/3-x)*6:m};return Kn([f(o+1/3),f(o),f(o-1/3)].map(v=>v*255))}function we(e,t){return e?t.active?de(e,t.active):Us(de(e,t)):st}var nt="#ffffff",Bn="#0f1216";function jn(e){let[t,n,r]=it(e).map(s=>{let i=s/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*r}function Fn(e,t){let[n,r]=[jn(e),jn(t)].sort((s,i)=>i-s);return(n+.05)/(r+.05)}function Ve(e){return e.startsWith("#")?Fn(e,nt)>=Fn(e,Bn)?nt:Bn:nt}var jt=e=>e===nt;var Bs="better_thermostat";function Wn(e,t){if(Array.isArray(t.entities))return t.entities.filter(r=>e.states[r]);let n=t.exclude??[];return Object.keys(e.states).filter(r=>{if(!r.startsWith("climate."))return!1;let s=e.entities[r];return!t.all_climate&&s?.platform!==Bs?!1:!n.includes(r)&&!s?.hidden})}function qn(e,t){let n=e.entities[t],r=n?.area_id;return!r&&n?.device_id&&(r=e.devices[n.device_id]?.area_id),(r?e.areas[r]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function at(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var js={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]};function lt(e,t){let n={},r=e.states[t]?.attributes.bt_preset_temperatures;if(typeof r=="string")try{r=JSON.parse(r)}catch{r=null}if(typeof r=="object"&&r!==null)for(let[i,o]of Object.entries(r))Number.isNaN(Number(o))||(n[i.toLowerCase()]=Number(o));let s=e.entities[t]?.device_id;if(!s)return n;for(let[i,o]of Object.entries(e.states)){let l=e.entities[i];if(!o||!i.startsWith("number.")||l?.device_id!==s)continue;let p=`${i} ${l.translation_key??""} ${o.attributes.friendly_name??""}`.toLowerCase();if(!p.includes("preset")&&!p.includes("voreinstellung"))continue;let c=Number(o.state);if(!Number.isNaN(c))for(let[d,h]of Object.entries(js))n[d]===void 0&&h.some(m=>p.includes(m))&&(n[d]=c)}return n}var pt=(e,t)=>e.states[t]?.attributes.friendly_name??t,Fs=e=>e.includes("nearest")||e.includes("nachstgelegen");function Yn(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let l=e.states[i]?.attributes;return l?.device_class==="distance"||["km","m","mi","ft"].includes(l?.unit_of_measurement??"")},r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));r.length||(r=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let s=i=>t[i]?.translation_key==="nearest_dist_to_zone"||Fs(i)?0:1;return r.sort((i,o)=>s(i)-s(o)||i.localeCompare(o))}function ct(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function Zn(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:t.slice(11)}))}function Gn(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:pt(e,t)}))}function Xn(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:pt(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function In(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:pt(e,t),holiday:e.entities[t]?.platform==="holiday"})).sort((t,n)=>Number(n.holiday)-Number(t.holiday)).map(({value:t,label:n})=>({value:t,label:n}))}function Jn(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:pt(e,t)}))}var H=["Mo","Di","Mi","Do","Fr","Sa","So"],Z=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],er=null,Ft=null,Qn=null;function dt(e){er=e??null}function z(e,t=er){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(Qn!==t||!Ft)&&(Ft=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),Qn=t);let r={};for(let s of Ft.formatToParts(n))r[s.type]=Number(s.value);return new Date(r.year??1970,(r.month??1)-1,r.day??1,(r.hour??0)%24,r.minute??0,r.second??0)}catch{return new Date(n.getTime())}}var ut=()=>z(new Date(Date.now())),C=e=>String(e).padStart(2,"0");function F(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function O(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${C(Math.floor(t/60))}:${C(t%60)}`}var tr=e=>e.getHours()*60+e.getMinutes(),w=e=>`${e.getFullYear()}-${C(e.getMonth()+1)}-${C(e.getDate())}`;function D(e){let[t,n,r]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,r??1)}var A=e=>(e.getDay()+6)%7;function U(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var K=(e,t)=>U(t,(e-A(t)+7)%7),j=e=>`${C(e.getDate())}.${C(e.getMonth()+1)}.`,Kt=(e,t)=>Math.round((D(w(e)).getTime()-D(w(t)).getTime())/864e5);function Oe(e,t){let n=Kt(e,t);return`${n===0?"heute":n===1?"morgen":H[A(e)]}, ${j(e)}`}var re=e=>`${w(e)}T${C(e.getHours())}:${C(e.getMinutes())}`;function Ks(e){let[t="1970-01-01",n="00:00"]=e.split("T"),r=D(t),[s,i]=n.split(":").map(Number);return r.setHours(s??0,i??0,0,0),r}function Ue(e){let t=Ks(e);return`${H[A(t)]} ${j(t)} ${e.slice(11,16)}`}function ne(e){let t=z(new Date(e));return Number.isNaN(t.getTime())?"":`${C(t.getHours())}:${C(t.getMinutes())}`}function $e(e,t){let n=z(new Date(e));return Number.isNaN(n.getTime())?"":w(n)===w(t)?ne(e):`${H[A(n)]} ${j(n)} ${ne(e)}`}function Be(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${C(t%60)} h`}function mt(e){let t,n=setTimeout(()=>{e(),t=setInterval(e,6e4)},6e4-Date.now()%6e4);return()=>{clearTimeout(n),clearInterval(t)}}var ft={dates:new Map,weekday:null},je=e=>structuredClone(e);function ht(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var gt=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function nr(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let r=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(r)&&(typeof n.preset=="string"&&n.preset?t.push({t:r,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:r,temp:Number(n.temp)}))}return gt(t)}function Fe(e,t){let n=e??ht(),r=Array.isArray(n.days)&&n.days.length===7?n.days:ht().days,s=w(t),i={};for(let[o,l]of Object.entries(n.exceptions))o>=s&&(i[o]=nr(l));return{enabled:n.enabled,days:r.map(nr),exceptions:i}}function bt(e,t){return t.weekday!==null&&t.dates.has(w(e))}function _e(e,t){return bt(e,t)?t.dates.get(w(e))??null:null}function ue(e,t,n){let r=bt(t,n)?n.weekday:A(t);return e.days[r]??[]}function rr(e,t,n){return e.exceptions[w(t)]??ue(e,t,n)}function Ws(e,t,n){for(let r=1;r<=7;r++){let s=rr(e,U(t,-r),n),i=s[s.length-1];if(i)return i}return null}function me(e,t,n){let r=[],s=0,i=Ws(e,t,n);for(let o of rr(e,t,n)){let l=F(o.t);l>s&&r.push({from:s,to:l,slot:i}),s=Math.max(s,l),i=o}return r.push({from:s,to:1440,slot:i}),r.filter(o=>o.to>o.from)}function q(e,t){let n=re(t);return e.filter(r=>r.end>n).sort((r,s)=>r.start.localeCompare(s.start))}function Wt(e,t){let n=re(t);return e.find(r=>r.start<=n&&n<r.end)??null}var se=(e,t)=>e.temps[t]??e.temp;function ke(e,t){let n=`${w(t)}T00:00`,r=`${w(U(t,1))}T00:00`;if(!(e.start<r&&e.end>n))return null;let s=e.start>n?F(e.start.slice(11)):0,i=e.end<r?F(e.end.slice(11)):1440;return i>s?{from:s,to:i}:null}function sr(e,t,n){let r=s=>{let i=t.indexOf(s);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((s,i)=>r(s)-r(i)||n(s).localeCompare(n(i),"de"))}function ir(e,t,n){let r=[...e],s=r.indexOf(t),i=n==="top"?0:s+n;return s<0||i<0||i>=r.length||s===i||(r.splice(s,1),r.splice(i,0,t)),r}function or(e,t,n){let r=[...e],s=r.indexOf(t),i=Math.max(0,Math.min(r.length-1,n));return s<0||s===i||(r.splice(s,1),r.splice(i,0,t)),r}var ar={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z",download:"M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z",upload:"M9 16H15V10H19L12 3L5 10H9M5 18H19V20H5V18Z","content-copy":"M19 21H8V7H19M19 5H8A2 2 0 0 0 6 7V21A2 2 0 0 0 8 23H19A2 2 0 0 0 21 21V7A2 2 0 0 0 19 5M16 1H4A2 2 0 0 0 2 3V17H4V3H16V1Z","arrow-left":"M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","weather-night":"M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z",leaf:"M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z",sofa:"M12.5 7C12.5 5.89 13.39 5 14.5 5H18C19.1 5 20 5.9 20 7V9.16C18.84 9.57 18 10.67 18 11.97V14H12.5V7M6 11.96V14H11.5V7C11.5 5.89 10.61 5 9.5 5H6C4.9 5 4 5.9 4 7V9.15C5.16 9.56 6 10.67 6 11.96M20.66 10.03C19.68 10.19 19 11.12 19 12.12V15H5V12C5 10.9 4.11 10 3 10S1 10.9 1 12V17C1 18.1 1.9 19 3 19V21H5V19H19V21H21V19C22.1 19 23 18.1 23 17V12C23 10.79 21.91 9.82 20.66 10.03Z",run:"M13.5,5.5C14.59,5.5 15.5,4.58 15.5,3.5C15.5,2.38 14.59,1.5 13.5,1.5C12.39,1.5 11.5,2.38 11.5,3.5C11.5,4.58 12.39,5.5 13.5,5.5M9.89,19.38L10.89,15L13,17V23H15V15.5L12.89,13.5L13.5,10.5C14.79,12 16.79,13 19,13V11C17.09,11 15.5,10 14.69,8.58L13.69,7C13.29,6.38 12.69,6 12,6C11.69,6 11.5,6.08 11.19,6.08L6,8.28V13H8V9.58L9.79,8.88L8.19,17L3.29,16L2.89,18L9.89,19.38Z","baby-face-outline":"M14.5,9.25A1.25,1.25 0 0,1 15.75,10.5A1.25,1.25 0 0,1 14.5,11.75A1.25,1.25 0 0,1 13.25,10.5A1.25,1.25 0 0,1 14.5,9.25M9.5,9.25A1.25,1.25 0 0,1 10.75,10.5A1.25,1.25 0 0,1 9.5,11.75A1.25,1.25 0 0,1 8.25,10.5A1.25,1.25 0 0,1 9.5,9.25M7.5,14H16.5C15.74,15.77 14,17 12,17C10,17 8.26,15.77 7.5,14M1,12C1,10.19 2.2,8.66 3.86,8.17C5.29,5.11 8.4,3 12,3C15.6,3 18.71,5.11 20.15,8.17C21.8,8.66 23,10.19 23,12C23,13.81 21.8,15.34 20.15,15.83C18.71,18.89 15.6,21 12,21C8.4,21 5.29,18.89 3.86,15.83C2.2,15.34 1,13.81 1,12M12,5C8.82,5 6.14,7.12 5.28,10H5A2,2 0 0,0 3,12A2,2 0 0,0 5,14H5.28C6.14,16.88 8.82,19 12,19C15.18,19 17.86,16.88 18.72,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H18.72C17.86,7.12 15.18,5 12,5Z","home-outline":"M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22","wifi-off":"M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z","home-export-outline":"M24 13L20 17V14H11V12H20V9L24 13M4 20V12H1L11 3L18 9.3V10H15.79L11 5.69L6 10.19V18H16V16H18V20H4Z","dots-horizontal":"M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z",reload:"M2 12C2 16.97 6.03 21 11 21C13.39 21 15.68 20.06 17.4 18.4L15.9 16.9C14.63 18.25 12.86 19 11 19C4.76 19 1.64 11.46 6.05 7.05C10.46 2.64 18 5.77 18 12H15L19 16H19.1L23 12H20C20 7.03 15.97 3 11 3C6.03 3 2 7.03 2 12Z","thermometer-lines":"M17 3H21V5H17V3M17 7H21V9H17V7M17 11H21V13H17.75L17 12.1V11M21 15V17H19C19 16.31 18.9 15.63 18.71 15H21M7 3V5H3V3H7M7 7V9H3V7H7M7 11V12.1L6.25 13H3V11H7M3 15H5.29C5.1 15.63 5 16.31 5 17H3V15M15 13V5C15 3.34 13.66 2 12 2S9 3.34 9 5V13C6.79 14.66 6.34 17.79 8 20S12.79 22.66 15 21 17.66 16.21 16 14C15.72 13.62 15.38 13.28 15 13M12 4C12.55 4 13 4.45 13 5V8H11V5C11 4.45 11.45 4 12 4Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};var lr=e=>customElements.get(e)!==void 0;function b(e,t=""){if(lr("ha-icon"))return a`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=ar[e];return n?a`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:a`<span class="ic ${t}"></span>`}function Se(e){return lr("ha-switch")?a`<span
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
  ></span>`}function pr(e,t,n){let r=e.shadowRoot;return r?new Promise(s=>{let i=document.createElement("dialog");i.className="hpdialog",i.setAttribute("aria-label","Bitte bestätigen");let o=document.createElement("p");o.textContent=t;let l=document.createElement("div");l.className="actions";let p=(d,h,m)=>{let f=document.createElement("button");return f.className=`btn ${m}`,f.textContent=d,f.addEventListener("click",()=>{i.close(String(h))}),f},c=p("Abbrechen",!1,"");l.append(c,p(n,!0,"danger")),i.append(o,l),i.addEventListener("close",()=>{i.remove(),s(i.returnValue==="true")}),i.addEventListener("click",d=>{d.target===i&&i.close("false")}),r.append(i),i.showModal(),c.focus()}):Promise.resolve(confirm(t))}function he(e,t){e.run(()=>e.api.setSettings(t))}var Ke=e=>!e.isAdmin;function G(e,t,n){let r=e.data?.settings[t]??!1;return Se({checked:r,label:n,disabled:Ke(e),onChange:s=>{he(e,{[t]:s})}})}function vt(e,t,n){let r=e.data?.settings[t];return a`<div class="seg-ctl wrap">
    ${n.map(([s,i])=>a`<button
          class=${s===r?"on":""}
          aria-pressed=${s===r?"true":"false"}
          ?disabled=${Ke(e)}
          @click=${()=>{he(e,{[t]:s})}}
        >
          ${i}
        </button>`)}
  </div>`}function Y(e,t,n,r,s,i){let o=e.data?.settings[t]??0,l=p=>{let c=Math.round((o+p)*10)/10;he(e,{[t]:Math.max(s,Math.min(i,c))})};return a`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Ke(e)}
      @click=${()=>{l(-r)}}
    >
      ${b("minus")}
    </button>
    <span class="tnow">${Number.isInteger(r)?o.toFixed(0):k(o)} ${n}</span>
    <button
      aria-label="mehr"
      ?disabled=${Ke(e)}
      @click=${()=>{l(r)}}
    >
      ${b("plus")}
    </button>
  </div>`}function fe(e,t,n,r){let s=e.data?.settings[t]??"",i=[...n];return s&&!i.some(o=>o.value===s)&&i.unshift({value:s,label:`${s} (nicht gefunden)`}),a`<select
    class="wide"
    ?disabled=${Ke(e)}
    @change=${o=>{let l=o.target;l.blur(),he(e,{[t]:l.value})}}
  >
    <option value="" ?selected=${!s}>${r}</option>
    ${i.map(o=>a`<option value=${o.value} ?selected=${o.value===s}>${o.label}</option>`)}
  </select>`}var qs=5,Ys=25,cr=.5,Zs=400,dr=e=>Math.max(qs,Math.min(Ys,Math.round(e*10)/10));function Gs(e){let t=U(e.now,1);e.absenceDraft={id:"",name:"",start:`${w(t)}T08:00`,end:`${w(U(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Xs(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=re(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function ur(e,t,n=!1){return a`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-cr)}}
    >
      −
    </button>
    <span class="tnow">${k(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(cr)}}
    >
      +
    </button>
  </span>`}function mr(e,t,n){let[r="",s="00:00"]=t[n].split("T"),[i="00",o="00"]=s.split(":"),l=(d,h,m)=>{t[n]=`${d}T${h}:${m}`,e.absenceError=null,e.requestUpdate()},p=new Set(Array.from({length:Zs},(d,h)=>w(U(e.now,h))));p.add(r);let c=new Set(Array.from({length:12},(d,h)=>C(h*5)));return c.add(o),a`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${d=>{l(d.target.value,i,o)}}
    >
      ${[...p].sort().map(d=>{let h=D(d);return a`<option value=${d} ?selected=${d===r}>
          ${H[A(h)]} ${j(h)}${h.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${d=>{l(r,d.target.value,o)}}
    >
      ${Array.from({length:24},(d,h)=>a`<option ?selected=${C(h)===i}>${C(h)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${d=>{l(r,i,d.target.value)}}
    >
      ${[...c].sort().map(d=>a`<option ?selected=${d===o}>${d}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Is(e,t){let n=e.entities.map(r=>{let s=t.temps[r]!==void 0,i=!!e.data?.rooms[r];return a`<div class="srow uroom">
      <span
        >${e.name(r)}${i?u:a` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${s?a`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([o])=>o!==r)),e.requestUpdate()}}
              >
                ↺
              </button>`:u}
        ${ur(se(t,r),o=>{t.temps={...t.temps,[r]:dr(se(t,r)+o)},e.requestUpdate()},!s)}
      </span>
    </div>`});return a`<div class="ueditor">
    <div class="shead">${t.isNew?"Neue Abwesenheit":"Abwesenheit bearbeiten"}</div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        value=${t.name}
        @input=${r=>{t.name=r.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${mr(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${mr(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${ur(t.temp,r=>{t.temp=dr(t.temp+r),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${e.absenceError?a`<div class="alert">${e.absenceError}</div>`:u}
    <div class="chips">
      <button class="primary" @click=${()=>{Xs(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function hr(e,t){let n=re(e.now),r=q(t.absences,e.now),s=e.absenceDraft,i=r.map(o=>{let l=o.start<=n,p=Object.keys(o.temps).length;return a`<div class="urow ${l?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>${b("bag-suitcase")} ${o.name||"Abwesenheit"}</b>
          <span class="badge ${l?"away":"muted"}">${l?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${Ue(o.start)} – ${Ue(o.end)} · ${k(o.temp)}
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
          ${l?"Abwesenheit beenden":"Löschen"}
        </button>
      </div>
    </div>`});return a`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${s?u:a`<button
              class="primary small"
              @click=${()=>{Gs(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:s?u:a`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${s?Is(e,s):u}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${G(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesenheit automatisch erkennen“.
    </div>
  </div>`}function gr(e){let t=e.data,n=e.now,r=t?q(t.absences,n):[],s=t?Wt(t.absences,n):null,i=t?.entities.active,o=t?.entities.away,l=e.entities.length>0;return a`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?a`${l?a`<button
                      class="icon gear suit ${e.showAbsences?"on":""} ${s?"active":""}"
                      title="Abwesenheit planen"
                      aria-label="Abwesenheit planen${s?" (läuft gerade)":r.length?` (${r.length} geplant)`:""}"
                      aria-expanded=${e.showAbsences?"true":"false"}
                      @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
                    >
                      ${b("bag-suitcase")}${s?a`<span class="dot" aria-hidden="true"></span>`:u}
                    </button>`:u}
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${b("cog")}
              </button>`:u}
      ${t&&o&&l?a`<button
              class="pill ${t.away?"on away":""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${b(t.away?"home-export-outline":"home-outline")}${t.away?"Abwesend":"Zuhause"}
            </button>`:u}
      ${t&&i&&l?Se({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(i))}}):u}
    </div>
  </div>`}function fr(e,t,n=""){return a`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${b("close")}</button>
  </div>`}var Js={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function Qs(e,t){let n=[e.away_source?Js[e.away_source]??e.away_source:"",e.away_since?`seit ${$e(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function br(e,t){let n=e.now,r=Object.keys(t.thermostats_offline),s=Wt(t.absences,n);return a`
    ${e.connectionError?a`<div class="alert">${e.connectionError}</div>`:u}
    ${e.info?fr(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):u}
    ${e.error?fr(e.error,()=>{e.error=null,e.requestUpdate()}):u}
    ${r.length>1||r.some(i=>!e.entities.includes(i))?a`<div class="alert">
            <span
              >${b("alert")} Nicht erreichbar:
              ${r.map((i,o)=>a`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${$e(t.thermostats_offline[i]??"",n)})`)}
              – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald sie wieder da sind.</span
            >
          </div>`:u}
    ${t.orphaned.length?a`<div class="alert">
            ${b("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:u}
    ${t.active?u:a`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${s&&!e.showAbsences?a`<div class="alert info">
            <span
              >${b("bag-suitcase")} Geplante
              Abwesenheit${s.name?` „${s.name}“`:""} bis ${Ue(s.end)}
              – Räume mit aktivem Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(s.id))}}
            >
              Abwesenheit beenden
            </button>
          </div>`:u}
    ${t.away&&!s?a`<div class="alert info">
            ${Qs(t,n)} – alle Räume mit aktivem Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:u}
    ${!t.away&&t.away_due?a`<div class="alert info">
            Niemand zu Hause – ab ${$e(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:u}
  `}var ei=(e,t=15)=>Math.round(e/t)*t;function xt(e,t,n){return n<=0?0:Math.max(0,Math.min(1,(e-t)/n))*1440}function We(e,t,n=15){let r=e[t-1],s=e[t+1],i=r===void 0?n:Math.ceil((r+n)/n)*n,o=s===void 0?1440-n:Math.floor((s-n)/n)*n;return{min:i,max:o}}function qt(e,t,n){let{min:r,max:s}=We(e,t);return r>s?e[t]??0:Math.max(r,Math.min(s,ei(n)))}var vr=(e,t,n)=>qt(e,t,(e[t]??0)+n);function xr(e,t){let n=0;for(let r of t)e>r&&(n+=1);return Math.min(n,Math.max(0,t.length-1))}var yr={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},wr=e=>(...t)=>({_$litDirective$:e,values:t}),yt=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,r){this._$Ct=t,this._$AM=n,this._$Ci=r}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var $r="important",ti=" !"+$r,Yt=wr(class extends yt{constructor(e){if(super(e),e.type!==yr.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${r};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let r of this.ft)t[r]==null&&(this.ft.delete(r),r.includes("-")?n.removeProperty(r):n[r]=null);for(let r in t){let s=t[r];if(s!=null){this.ft.add(r);let i=typeof s=="string"&&s.endsWith(ti);r.includes("-")||i?n.setProperty(r,i?s.slice(0,-11):s,i?$r:""):n[r]=s}}return I}});var Zt=e=>`${e/1440*100}%`,ni=e=>Math.max(200,e-(e<560?76:110));function ri(e,t,n){let r=[],s=e;for(let i of n)i.to<=s||i.from>=t||(i.from>s&&r.push({from:s,to:i.from}),s=Math.max(s,i.to));return s<t&&r.push({from:s,to:t}),r}function si(e){let t=[];for(let n of[...e].sort((r,s)=>r.from-s.from)){let r=t[t.length-1];r&&n.from<=r.to?r.to=Math.max(r.to,n.to):t.push({...n})}return t}function _r(e,t,n){return q(e.absences(t)??[],e.now).flatMap(r=>{let s=ke(r,n);return s?[{absence:r,part:s}]:[]})}var Gt=e=>`${Number.isInteger(e)?e:k(e)} Grad`.replace(".",",");function kr(e,t,n,r,s){let i=e.presetTemps(t),o=me(n,r,e.holidays),l=o.map((c,d)=>{let h=c.slot,m=h?L(h)?`${ee(h.preset)}${i[h.preset]!==void 0?` ${Gt(i[h.preset])}`:""}`:Gt(h.temp):"ohne Vorgabe";return d===o.length-1&&o.length>1?`ab ${O(c.from)} ${m}`:`bis ${c.to===1440?"24:00":O(c.to)} ${m}`}),p=_r(e,t,r).map(({absence:c,part:d})=>`geplante Abwesenheit${c.name?` ${c.name}`:""} von ${O(d.from)} bis ${d.to===1440?"24:00":O(d.to)}, ${Gt(se(c,t))}`);return`${s}: ${[...l,...p].join(", ")}.`}function ii(e){return a`${e.icon?b(e.icon):u}${e.text?a`<b>${e.text}</b>`:u}`}function ie(e,t,n,r,{live:s,big:i,labels:o=!0}){let l=e.now,p=tr(l),c=e.scheme,d=e.presetTemps(t),h=ni(e.width),m=_r(e,t,r),f=si(m.map(g=>g.part)),v=re(l),x=s&&q(e.absences(t)??[],l).some(g=>g.start<=v&&v<g.end),_=me(n,r,e.holidays).map(g=>{let $=(g.to-g.from)/1440*100,E=B(g.slot,d),R=s&&!x&&p>=g.from&&p<g.to,y=o?ri(g.from,g.to,f).sort((Ge,un)=>un.to-un.from-(Ge.to-Ge.from))[0]:void 0,T=y?(y.to-y.from)/1440*h:0,P=y?zn(g.slot,d).find(Ge=>Nn(Ge,T)):void 0,M=y&&(y.from!==g.from||y.to!==g.to),Ze=R&&g.slot?we(g.slot,c):de(g.slot,c),dn=Ve(Ze),xs=["seg",g.slot?"":"none",jt(dn)?"":"dark",s?R?"cur":"rest":""].join(" "),ys=g.to===1440?"24:00":O(g.to),ws=y&&M?`left:${(y.from-g.from)/(g.to-g.from)*100}%;width:${(y.to-y.from)/(g.to-g.from)*100}%`:"";return a`<div
      class=${xs}
      style=${Yt({left:Zt(g.from),width:`${$}%`,background:Ze,color:dn})}
      title="${O(g.from)}–${ys} · ${E}${R?" (jetzt)":""}"
    >
      ${P?a`<span class="sl ${M?"part":""}" style=${ws||u}>${ii(P)}</span>`:u}
    </div>`}),S=m.map(({absence:g,part:$})=>{let E=($.to-$.from)/1440*100,R=se(g,t),y=s&&g.start<=v&&v<g.end,T=y?we({t:"00:00",temp:R},c):de({t:"00:00",temp:R},c),P=Ve(T),M=tt(R),Ze=o&&($.to-$.from)/1440*h>=M.length*6.6+Bt+12;return a`<div
      class="seg uov ${jt(P)?"":"dark"} ${y?"cur":""}"
      style=${Yt({left:Zt($.from),width:`${E}%`,backgroundColor:T,color:P})}
      title="${g.name||"Abwesenheit"} · ${k(R)} °C"
    >
      ${Ze?a`<span class="sl">${b("bag-suitcase")}<b>${M}</b></span>`:u}
    </div>`});return a`<div class="bar ${s?"live":""} ${i?"big":""}">
    <div class="segs">${_}${S}</div>
    ${s?a`<div class="now" style="left:${Zt(p)}"></div>`:u}
  </div>`}function Ae(){return a`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>a`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}var oi={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageDown:-60,PageUp:60},Sr=e=>`${e/1440*100}%`;function ai(e,t){return`${e.t} · ${L(e)?B(e,t):`${k(e.temp)}°`}`}function Ar(e,t,n,r){let i=e.editSlots(t)[n];if(!i||F(i.t)===r)return;let o=e.dragHint[t]?.before??i.t;i.t=O(r),e.dragHint[t]={t:i.t,before:o},e.requestUpdate()}function Cr(e,t){return e.editSlots(t).map(n=>F(n.t))}function Er(e,t,n,r,s,i){let o=e.presetTemps(t),l=e.dragging?.entityId===t?e.dragging.index:-1,p=(m,f)=>{let v=m.currentTarget,x=v.parentElement?.getBoundingClientRect();if(!x||m.pointerType==="mouse"&&m.button!==0)return;m.preventDefault(),v.setPointerCapture(m.pointerId),v.focus(),e.dragging={entityId:t,index:f},e.requestUpdate();let _=g=>{let $=Cr(e,t);Ar(e,t,f,qt($,f,xt(g.clientX,x.left,x.width)))},S=()=>{v.removeEventListener("pointermove",_),v.removeEventListener("pointerup",S),v.removeEventListener("pointercancel",S),v.removeEventListener("lostpointercapture",S),e.dragging&&(e.dragging=null,e.requestUpdate())};v.addEventListener("pointermove",_),v.addEventListener("pointerup",S),v.addEventListener("pointercancel",S),v.addEventListener("lostpointercapture",S)},c=(m,f)=>{let v=Cr(e,t),x,_=oi[m.key];_!==void 0?x=vr(v,f,_):m.key==="Home"?x=We(v,f).min:m.key==="End"&&(x=We(v,f).max),x!==void 0&&(m.preventDefault(),Ar(e,t,f,x))},d=i[l],h=d?F(d.t):null;return a`<div class="daybar">
    <div class="track">
      ${ie(r,t,n,s,{live:!1,big:!0})}
      ${h!==null?Array.from({length:9},(m,f)=>h-60+f*15).filter(m=>m>0&&m<1440).map(m=>a`<i class="snap" style="left:${Sr(m)}"></i>`):u}
      ${i.map((m,f)=>{let v=F(m.t);if(v<=0)return u;let{min:x,max:_}=We(i.map(g=>F(g.t)),f),S=ai(m,o);return a`<div
          class="knob ${l===f?"drag":""}"
          role="slider"
          tabindex="0"
          aria-label="Beginn von Zeitfenster ${f+1}"
          aria-orientation="horizontal"
          aria-valuemin=${x}
          aria-valuemax=${_}
          aria-valuenow=${v}
          aria-valuetext="${m.t} Uhr"
          style="left:${Sr(v)}"
          @pointerdown=${g=>{p(g,f)}}
          @keydown=${g=>{c(g,f)}}
        >
          <span class="tip live" role="tooltip">${S}</span>
        </div>`})}
    </div>
    ${Ae()}
  </div>`}var li={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Tr=20,Hr=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function pi(e){let t=new Set(Array.from({length:12},(n,r)=>C(r*5)));return t.add(e),[...t].sort()}function Ce(e,t,n,r){let s=e.editSlots(t);r?s[n]=r:s.splice(n,1),gt(s),e.requestUpdate()}function ci(e,t,n,r){let s=at(e.hass,t),i=e.presetTemps(t),[o="00",l="00"]=n.t.split(":"),p=(m,f)=>{Ce(e,t,r,{...n,t:`${m}:${f}`})},c=m=>{L(n)||Ce(e,t,r,{t:n.t,temp:Hr(e,n.temp+m)})},d=e.dragHint[t],h=()=>{d&&(Ce(e,t,r,{...n,t:d.before}),delete e.dragHint[t],e.requestUpdate())};return a`<div class="slot ${L(n)?"preset":""}">
    <span class="dot" style="background:${de(n,e.scheme)}"></span>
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
        ${pi(l).map(m=>a`<option ?selected=${m===l}>${m}</option>`)}
      </select>
    </span>
    ${s.length?a`<select
            class="kind"
            aria-label="Art"
            @change=${m=>{let f=m.target.value;Ce(e,t,r,f==="__temp"?{t:n.t,temp:L(n)?Tr:n.temp}:{t:n.t,preset:f})}}
          >
            <option value="__temp" ?selected=${!L(n)}>Temperatur</option>
            ${s.map(m=>a`<option value=${m} ?selected=${L(n)&&n.preset===m}>
                  ${B({t:"",preset:m},i)}
                </option>`)}
          </select>`:u}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster ${o}:${l} löschen"
      @click=${()=>{Ce(e,t,r,null)}}
    >
      ${b("close")}
    </button>
    ${L(n)?u:a`<span class="slbl">Temperatur</span>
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
                value=${k(n.temp)}
                @change=${m=>{let f=parseFloat(m.target.value.replace(",","."));Number.isNaN(f)?e.requestUpdate():Ce(e,t,r,{t:n.t,temp:Hr(e,f)})}}
              /><span class="unit">°C</span>
              <button
                aria-label="wärmer"
                @click=${()=>{c(e.config.step)}}
              >
                ${b("plus")}
              </button>
            </div>`}
    ${d?.t===n.t?a`<div class="dhint">
            ${b("pencil")}<span>gezogen, vorher ${d.before}</span>
            <button class="link small" @click=${h}>Rückgängig</button>
          </div>`:u}
  </div>`}function di(e,t){let n=e.editSlots(t),r=n[n.length-1],s=r?O(Math.min(F(r.t)+60,1439)):"12:00";n.push(r&&L(r)?{t:s,preset:r.preset}:{t:s,temp:r&&!L(r)?r.temp:Tr}),gt(n),e.requestUpdate()}function ui(e,t,n){let r=e.copyTargets[t]??=new Set;return a`<div class="copy">
    <span class="lbl">${H[n]} kopieren nach</span>
    <div class="chips">
      ${H.map((s,i)=>a`<button
            class="chip ${r.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{r.has(i)?r.delete(i):r.add(i),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(li).map(([s,i])=>a`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${s}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!r.size}
        @click=${()=>{let s=e.draft(t),i=s.days[n]??[];for(let o of r)s.days[o]=je(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function Xt(e,t,n){let r=e.edit[t];if(!r)return a``;let s=e.now,{day:i}=r,o=r.date!==null,l=r.date?D(r.date):K(i,s),p=w(K(i,s))===w(l),c=_e(l,e.holidays),d=o?n.exceptions[r.date??""]??ue(n,l,e.holidays):n.days[i]??[],h=p?a`<div class="seg-ctl">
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
          @click=${()=>{e.openEdit(t,i,w(K(i,s)))}}
        >
          Nur ${Oe(l,s)}
        </button>
      </div>`:a`<div class="ed-title">
        Ausnahme ${Z[A(l)]}, ${j(l)}${l.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ${b("close")}
        </button>
      </div>`,m=o?a`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${Z[A(l)]},
          ${j(l)}${c?` (Feiertag: ${c})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="btn danger"
            @click=${()=>{let f=r.date??"",v=e.draft(t).exceptions;delete v[f],e.edit[t]=w(K(i,s))===f?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:ui(e,t,i);return a`<div class="editor ${o?"ex":""}">
    ${h}
    ${!o&&e.holidays.weekday===i?a`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:u}
    ${d.length?d.map((f,v)=>ci(e,t,f,v)):a`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="btn"
      @click=${()=>{di(e,t)}}
    >
      ${b("plus")}Zeitfenster
    </button>
    ${m}
  </div>`}function Rr(e,t,n){let r=e.edit[t],s=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(p,c)=>U(i,c)).filter(p=>!s.includes(w(p))),l=r?.date&&w(K(r.day,i))!==r.date;return a`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${s.length?s.map(p=>a`<button
                  class="chip exchip ${r?.date===p?"on":""}"
                  @click=${()=>{e.openEdit(t,A(D(p)),p)}}
                >
                  ${b("pencil")}${Oe(D(p),i)}
                </button>`):a`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${p=>{let c=p.target,d=c.value;c.value="",d&&e.openEdit(t,A(D(d)),d)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(p=>a`<option value=${w(p)}>
              ${H[A(p)]}, ${j(p)}${bt(p,e.holidays)?" (Feiertag)":""}
            </option>`)}
      </select>
    </div>
    ${l?Xt(e,t,n):u}`}function Lr(e,t,n,r){let s=e.edit[t];if(!s)return a``;let i=e.now,o=e.data?.rooms[t],l=!!e.drafts[t],p=e.busy[t]??!1,c=s.date?D(s.date):K(s.day,i),d=s.date?n.exceptions[s.date]??ue(n,c,e.holidays):n.days[s.day]??[],h=s.date?A(c):s.day,m=s.date?n:{...n,exceptions:{}},f=s.date?e.timeline:{...e.timeline,holidays:ft},v=()=>{delete e.drafts[t],e.edit[t]=null,delete e.dragHint[t],e.requestUpdate()};return a`<div class="week editing">
    <div class="tabs" role="tablist" aria-label="Wochentag">
      ${H.map((x,_)=>a`<button
            role="tab"
            class="tab ${_===h?"on":""}"
            aria-selected=${_===h?"true":"false"}
            aria-label=${Z[_]??x}
            @click=${()=>{delete e.dragHint[t],e.edit[t]={day:_,date:null},e.requestUpdate()}}
          >
            ${x}
          </button>`)}
    </div>
    ${Er(e,t,m,f,c,d)}
    ${Xt(e,t,n)} ${Rr(e,t,n)}
    <details class="more">
      <summary>${b("dots-horizontal")}Mehr</summary>
      <div class="morebody">
        <select
          aria-label="Wochenplan übernehmen"
          @change=${x=>{let _=x.target;_.value&&(e.draft(t).days=structuredClone(e.plan(_.value).days)),_.value="",e.requestUpdate()}}
        >
          <option value="">Wochenplan übernehmen von …</option>
          ${r.filter(x=>x!==t).map(x=>a`<option value=${x}>${e.name(x)}</option>`)}
        </select>
        ${o&&e.isAdmin?a`<button
                class="btn danger"
                @click=${()=>{pr(e,`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`,"Plan löschen").then(x=>{x&&(delete e.drafts[t],e.save(t,null))})}}
              >
                ${b("delete-outline")}Plan löschen
              </button>`:u}
      </div>
    </details>
    <div class="footbar">
      <button class="btn" @click=${v}>Abbrechen</button>
      <button
        class="btn primary savebtn"
        ?disabled=${!(l||!o)||p}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${p?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}var mi=400,It=new Map,wt=(e,t)=>e.data?.decisions[t]?.can_boost??!1;function Pr(e,t){let n=e.hass?.states[t],r=at(e.hass,t),s=e.presetTemps(t),i=n?.attributes.preset_mode??"none",o=e.manualPending[t]??Number(n?.attributes.temperature),l=p=>{if(Number.isNaN(o))return;let c=Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round((o+p)*10)/10));e.manualPending[t]=c,e.requestUpdate(),clearTimeout(It.get(t)),It.set(t,setTimeout(()=>{It.delete(t),e.run(()=>e.api.setTemperature(t,c)).finally(()=>{e.manualPending[t]===c&&delete e.manualPending[t],e.requestUpdate()})},mi))};return a`<div class="nowctl">
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${()=>{l(-e.config.step)}}
      >
        ${b("minus")}
      </button>
      <span class="tnow"
        ><span class="live-tgt">${k(Number.isNaN(o)?void 0:o)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${()=>{l(e.config.step)}}
      >
        ${b("plus")}
      </button>
    </div>
    ${r.length?a`<select
            aria-label="Preset"
            @change=${p=>{let c=p.target;c.blur(),e.run(()=>e.api.setPreset(t,c.value))}}
          >
            ${["none",...r].map(p=>a`<option value=${p} ?selected=${i===p}>
                  ${p==="none"?ee(p):B({t:"",preset:p},s)}
                </option>`)}
          </select>`:u}
  </div>`}function Jt(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function $t(e,t,n,r,s){return{hasPlan:!!e.rooms[n],offlineSince:e.thermostats_offline[n],unavailableSince:ye.includes(t.state)?t.last_changed:void 0,now:r,presetTemps:s}}function Mr(e,t){let n=z(e);return`bis ${w(n)===w(t)?"":`${H[A(n)]} `}${ne(e)}`}function Dr(e,t){return{badge:{kind:"offline",icon:"alert",text:`offline seit ${$e(e,t)}`,hint:"Thermostat nicht erreichbar – Batterie und Funk prüfen. Der Plan wird nachgeholt, sobald es wieder da ist."}}}function _t(e,t){let{now:n,presetTemps:r}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return Dr(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:"kein Plan"}};switch(e.status){case"offline":return Dr(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:"kein Plan"}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${ne(e.until??"")}`},reset:"Boost beenden"};case"manual":return{badge:{kind:"hand",icon:"hand-back-right",text:e.until===null?"Manuell, ohne Ende":`Manuell ${Mr(e.until,n)}`},reset:"Manuell beenden"};case"absence":{let s=Jt(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:e.until?Mr(e.until,n):"Abwesenheit"},current:{slot:s,label:`${k(e.target)}°`}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let s=Jt(e.target),i={current:{slot:s,label:B(s,r)}};if(e.next_at){let o=z(e.next_at),l=Kt(o,n)>0?`${H[A(o)]} `:"ab ";i.next=`${l}${ne(e.next_at)} ${B(Jt(e.next_target),r)}`}return i}}}var hi={plan:"Plan",manual:"Manuell",boost:"Boost",absence:"Abwesenheit (geplant)",away:"Abwesend",offline:"Nicht erreichbar",paused:"Pausiert",no_plan:"Kein Plan"},zr=e=>hi[e]??e;var Ee=864e5,Nr=36e5,Vr=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function W(e){let t=e-Vr(z(e));for(let n=0;n<2;n++){let r=z(t),s=r.getHours()*60+r.getMinutes();if(s===0&&r.getSeconds()===0)break;s>720&&(s-=1440),t-=s*6e4}return t}function Qt(e){return W(W(e)-6*Ee+2*Nr)}var en=e=>W(W(e)+Ee+2*Nr);function ge(e,t){if(t>=1440)return en(e);let n=e+t*6e4;for(let r=0;r<2;r++){let s=z(n),i=t-(s.getHours()*60+s.getMinutes());if(i===0)break;n+=i*6e4}return n}function Or(e,t,n){let r={},s=(p,c)=>{let d=Math.max(p,t);for(;d<c;){let h=z(d),m=Ee-Vr(h),f=Math.min(c,d+Math.max(m,1e3)),v=w(h);r[v]=(r[v]??0)+(f-d),d=f}},i=null,o=!1,l=null;for(let p of e){let c=p.lu!==void 0?p.lu*1e3:Date.parse(p.last_updated??p.last_changed??""),d=p.a??p.attributes;d&&"hvac_action"in d&&(l=d.hvac_action);let h=p.s??p.state??"",m=l==="heating"&&!ye.includes(h)&&h!=="off";i!==null&&o&&s(i,c),i=c,o=m}return i!==null&&o&&s(i,n),{days:r,rows:e.length}}function Ur(e,t){return Array.from({length:7},(n,r)=>{let s=U(t,r-6);return{date:s,ms:e.days[w(s)]??0}})}var fi=["temperature","current_temperature","hvac_action"];function gi(e){return e.map(t=>{let n=t.a??t.attributes??{},r={};for(let i of fi)i in n&&(r[i]=n[i]);return{lu:t.lu??Date.parse(t.last_updated??t.last_changed??"")/1e3,s:t.s??t.state??"",a:r}})}async function Br(e,t,n,r){let s=r==="7d"?Qt(n):W(n),i=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return{rows:gi(i[t]??[]),start:s}}function Fr(e,t){return{from:e==="today"?W(t):Qt(t),to:en(t)}}var bi=e=>e.lu!==void 0?e.lu*1e3:Date.parse(e.last_updated??e.last_changed??""),jr=e=>{if(e==null||e==="")return null;let t=Number(e);return Number.isNaN(t)?null:t};function tn(e,t,n,r){let s=Math.max(e,n),i=Math.min(t,r);return i>s?[s,i]:null}function vi(e,t,n,r){let s=Math.min(n,r),i=[],o=[],l=[],p=null,c=0,d=null,h=[],m=null,f=null,v=null,x=g=>{if(p===null)return;let $=tn(c,g,t,s);$&&i.push({from:$[0],to:$[1],v:p})},_=g=>{if(d===null)return;let $=tn(d,g,t,s);$&&l.push($),d=null},S=g=>{let $=h[h.length-1];$&&($.t<g&&h.push({t:g,v:$.v}),o.push(h)),h=[]};for(let g of e){let $=bi(g);if(Number.isNaN($)||$>s)continue;let E=g.a??g.attributes??{};"temperature"in E&&(m=E.temperature),"current_temperature"in E&&(f=E.current_temperature),"hvac_action"in E&&(v=E.hvac_action);let R=g.s??g.state??"",y=ye.includes(R),T=y?null:jr(m);T!==p&&(x($),p=T,c=$);let P=!y&&R!=="off"&&v==="heating";P&&d===null?d=$:P||_($);let M=y?null:jr(f);M===null?S($):$>=t?h[h.length-1]?.v!==M&&h.push({t:$,v:M}):h=[{t,v:M}]}return x(s),_(s),S(s),{from:t,to:n,now:r,soll:i,ist:o,heating:l}}function Kr(e,t,n,r,s,i,o){if(!e)return[];let l=[];for(let p of me(e,t,r)){let c=p.slot;if(!c)continue;let d=L(c)?s[c.preset]:c.temp;if(d===void 0)continue;let h=tn(ge(n,p.from),ge(n,p.to),i,o);h&&l.push({from:h[0],to:h[1],v:d})}return l}function Wr(e,t,n,r,s=[]){let i=vi(e,t,n,r),o=[...i.soll.map(l=>l.v),...s.map(l=>l.v),...i.ist.flatMap(l=>l.map(p=>p.v))];return{...i,planned:s,min:o.length?Math.min(...o):18,max:o.length?Math.max(...o):22}}function qr(e,t){let n=Math.floor(e-.5),r=Math.ceil(t+.5);if(r-n<4){let o=4-(r-n);n-=Math.floor(o/2),r+=Math.ceil(o/2)}let s=r-n>8?2:1;n=Math.floor(n/s)*s,r=Math.ceil(r/s)*s;let i=[];for(let o=n;o<=r;o+=s)i.push(o);return{lo:n,hi:r,ticks:i}}function Yr(e,t){return e.find(n=>t>=n.from&&t<n.to)?.v??null}function Zr(e,t){for(let n of e){let r=n[0],s=n[n.length-1];if(!r||!s||t<r.t||t>s.t)continue;let i=r.v;for(let o of n){if(o.t>t)break;i=o.v}return i}return null}var He=Re`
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
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr) auto auto;
    grid-template-areas:
      "ring tt temps ctl"
      "ring status temps ctl";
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
    cursor: pointer;
    line-height: 1.15;
    text-align: right;
  }
  .big {
    font-size: var(--hp-fs-xl);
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
    font-size: var(--hp-fs-l);
    transition: color 0.4s;
  }
  .ring .flame .ic {
    vertical-align: 0;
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
  .ticks {
    flex: 1;
    display: flex;
    justify-content: space-between;
    font-size: var(--hp-fs-s);
    color: var(--hp-text-2);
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
    --mdc-icon-size: 15px;
    width: 15px;
    height: 15px;
    vertical-align: 0;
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
    --mdc-icon-size: 22px;
    width: 22px;
    height: 22px;
    vertical-align: 0;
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
  .spacer {
    flex: 1;
  }
  .hint {
    color: var(--hp-text-2);
    font-size: var(--hp-fs-m);
    padding: 4px 0;
  }
  .hint.pad {
    padding: 16px 8px;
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
    --mdc-icon-size: 28px;
    width: 28px;
    height: 28px;
    vertical-align: 0;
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
    --mdc-icon-size: 14px;
    width: 14px;
    height: 14px;
    vertical-align: 0;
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
  @container (max-width: 440px) {
    .head {
      grid-template-columns: 40px minmax(0, 1fr) auto;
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
    .head-only {
      display: none;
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
`;var nn=36e5,xi=6e4,N={left:34,right:12,top:12,bottom:46},yi=[{id:"today",label:"Heute"},{id:"7d",label:"7 Tage"}],wi=e=>e.map((t,n)=>`${n?"L":"M"}${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" ");function Gr(e,t,n){let r="",s=null;for(let i of e){let o=s!==null&&Math.abs(s-i.from)<1e3;r+=`${o?"L":r?" M":"M"}${t(i.from).toFixed(1)},${n(i.v).toFixed(1)} L${t(i.to).toFixed(1)},${n(i.v).toFixed(1)}`,s=i.to}return r}function $i(e){let t=z(e);return`${H[A(t)]} ${C(t.getHours())}:${C(t.getMinutes())}`}var rn=class extends V{constructor(){super(...arguments);this.history=[];this.range="today";this.planned=[];this.width=300;this.hover=null;this.memoKey="";this.data=null;this.memoNow=0;this.frame=0;this.pending=null;this.current={from:0,to:1}}static{this.styles=He}static get properties(){return{history:{attribute:!1},range:{attribute:!1},planned:{attribute:!1},width:{type:Number},hover:{state:!0}}}willUpdate(n){let s=`${Math.floor(Date.now()/xi)}|${this.range}|${JSON.stringify(this.planned)}`;if(n.has("history")||s!==this.memoKey||!this.data){let i=Date.now(),{from:o,to:l}=Fr(this.range,i);this.current={from:o,to:l},this.memoNow=i,this.memoKey=s,this.data=Wr(this.history,o,l,i,this.planned)}}disconnectedCallback(){super.disconnectedCallback(),cancelAnimationFrame(this.frame)}moveHover(n){this.pending=n,!this.frame&&(this.frame=requestAnimationFrame(()=>{this.frame=0,this.hover=this.pending}))}render(){let n=this.data;if(!n)return a``;let{from:r,to:s}=this.current,i=this.memoNow,o=this.range,l=Math.max(260,this.width),p=l<420?190:210,c=l-N.left-N.right,d=p-N.top-N.bottom,h=qr(n.min,n.max),m=y=>N.left+(y-r)/(s-r)*c,f=y=>N.top+(1-(y-h.lo)/(h.hi-h.lo))*d,v=this.hover,x=[];if(o==="today")for(let y=0;y<=8;y++){let T=y*3,P=ge(r,T*60);x.push(J`<line class="cg" x1=${m(P)} x2=${m(P)} y1=${N.top} y2=${N.top+d} />
        <text class="cx" x=${m(P)} y=${p-26} text-anchor="middle">${T}</text>`)}else for(let y=0;y<=7;y++){let T=y===7?s:ge(W(r+y*Ee+2*nn),0);if(x.push(J`<line class="cg" x1=${m(T)} x2=${m(T)} y1=${N.top} y2=${N.top+d} />`),y<7){let P=y===6?s:ge(W(r+(y+1)*Ee+2*nn),0),M=H[A(z(T+12*nn))];x.push(J`<text class="cx" x=${m((T+P)/2)} y=${p-26} text-anchor="middle">${M}</text>`)}}let _=h.ticks.map(y=>J`<text class="cy" x=${N.left-6} y=${f(y)+3.5} text-anchor="end">${y}°</text>`),S=n.ist.map(y=>J`<path class="ist" d=${wi(y.map(T=>({x:m(T.t),y:f(T.v)})))} />`),g=p-16,$=n.heating.map(([y,T])=>J`<rect class="heat" x=${m(y)} y=${g} width=${Math.max(2,m(T)-m(y))} height="4" rx="2"><title>Thermostat heizt</title></rect>`),E=i>=r&&i<=s,R=`Soll und Ist ${o==="today"?"heute":"der letzten 7 Tage"}`;return a`<div class="chart">
      <div class="chead">
        <div class="seg-ctl" role="group" aria-label="Zeitraum">
          ${yi.map(y=>a`<button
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
        viewBox="0 0 ${l} ${p}"
        width=${l}
        height=${p}
        role="img"
        aria-label=${R}
        @pointermove=${y=>{let T=y.currentTarget.getBoundingClientRect(),P=(y.clientX-T.left)/T.width*l,M=r+(P-N.left)/c*(s-r);this.moveHover(M>=r&&M<=Math.min(s,i)?M:null)}}
        @pointerleave=${()=>{this.moveHover(null)}}
      >
        ${x}${_}
        <path class="soll plan" d=${Gr(n.planned,m,f)} />
        <path class="soll" d=${Gr(n.soll,m,f)} />
        ${S}${$}
        ${E?J`<line class="cnow" x1=${m(i)} x2=${m(i)} y1=${N.top} y2=${N.top+d} />`:u}
        ${v!==null?_i(n,v,m,l,N.top,d):u}
      </svg>
      <div class="legend">
        <span><i class="lsoll"></i>Soll</span><span><i class="list"></i>Ist</span
        ><span><i class="lheat"></i>Thermostat heizt</span>
        ${n.planned.length?a`<span><i class="lplan"></i>Plan (noch kommend)</span>`:u}
      </div>
      ${this.history.length?u:a`<div class="sub">
              Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
            </div>`}
    </div>`}};function _i(e,t,n,r,s,i){let o=Yr(e.soll,t),l=Zr(e.ist,t),p=`${$i(t)} · Soll ${k(o)}° · Ist ${k(l)}°`,c=p.length*7+14,d=Math.max(2,Math.min(r-c-2,n(t)-c/2));return J`<line class="chover" x1=${n(t)} x2=${n(t)} y1=${s} y2=${s+i} />
    <g class="ctip"><rect x=${d} y="0" width=${c} height="20" rx="6" />
    <text x=${d+7} y="14">${p}</text></g>`}customElements.get("heizplan-chart")||customElements.define("heizplan-chart",rn);var ki=600*1e3;function Xr(e,t){let n=e.stats[t],r=e.chartRange[t]??"today",s=n?.range==="7d"||n?.range===r;if(!e.hass||n&&(n.loading||s&&Date.now()-n.at<ki))return;e.stats[t]={...n,loading:!0,at:n?.at??0};let i=Date.now();Br(e.hass,t,i,r).then(({rows:o,start:l})=>{e.stats[t]={loading:!1,at:Date.now(),range:r,history:o,stats:Or(o,l,i)},e.requestUpdate()},o=>{e.stats[t]={loading:!1,at:Date.now(),error:Q(o)},e.requestUpdate()})}function Ir(e,t){let n=e.stats[t];if(n?.error)return a`<div class="stats sub">
      ${b("fire")} Heizdauer nicht verfügbar (${n.error})
    </div>`;let r=n?.stats,s=e.chartRange[t]??"today";if(!r||s==="7d"&&n.range!=="7d")return a`<div class="stats sub">${b("fire")} Heizdauer wird geladen …</div>`;if(!r.rows)return a`<div class="stats sub">
      ${b("fire")} Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let i=Ur(r,e.now);if(s==="today")return a`<div class="stats">
      <div class="stxt">
        ${b("fire")} Heizdauer heute <b>${Be(i[i.length-1]?.ms??0)}</b>
      </div>
    </div>`;let o=i.reduce((p,c)=>p+c.ms,0),l=i[i.length-1]?.ms??0;return a`<div class="stats">
    <div class="stxt">
      ${b("fire")} Heizdauer heute <b>${Be(l)}</b> · 7 Tage <b>${Be(o)}</b>
      <span class="sub">(Ø ${Be(o/7)}/Tag)</span>
    </div>
  </div>`}function Jr(e,t){let n=e.stats[t],r=Date.now(),s=a`<div class="stats sub">
    Verlauf wird geladen …
  </div>`;if(n?.error)s=u;else if(n?.stats&&n.history){let i=Kr(e.stored(t),e.now,W(r),e.holidays,e.presetTemps(t),r,Number.MAX_SAFE_INTEGER);s=a`<heizplan-chart
      .history=${n.history}
      .range=${e.chartRange[t]??"today"}
      .planned=${i}
      .width=${e.width-52}
      @range-change=${o=>{e.chartRange[t]=o.detail,e.requestUpdate()}}
    ></heizplan-chart>`}return a`${s}${Ir(e,t)}`}function Qr(e,t,n){let r=A(e);return H.map((s,i)=>{let o=K(i,e),l=w(o);return{day:i,date:o,key:l,isToday:i===r,holiday:_e(o,n),exception:t.exceptions[l]!==void 0}})}function es(e,t){let n=[`${H[e.day]} ${j(e.date)}`];return e.holiday&&(n.push(e.holiday),!e.exception&&t.weekday!==null&&n.push(`gilt Plan wie ${Z[t.weekday]}`)),e.exception&&n.push("einmalig angepasst"),n.join(" · ")}function ts(e,t,n,r,s,i,o,l){for(let d of q(s,l)){let h=ke(d,e.date);if(h&&o>=h.from&&o<h.to)return`${d.name||"Abwesenheit"} · ${k(se(d,i))} °C (geplante Abwesenheit)`}let p=me(t,e.date,n).find(d=>o>=d.from&&o<d.to);if(!p)return null;let c=p.to===1440?"24:00":O(p.to);return`${O(p.from)}–${c} · ${B(p.slot,r)}`}var Si=(e,t)=>`tip-${e.replace(/\W/g,"_")}-${t}`,Ai=[3,6,9,12,15,18,21];function ns(e,t,n,r){let s=e.folds[t]??!1;return a`<details
    class="fold"
    ?open=${s}
    @toggle=${i=>{let o=i.currentTarget.open;o!==(e.folds[t]??!1)&&(e.folds[t]=o,e.requestUpdate())}}
  >
    <summary>${n}${b("chevron-down","fchev")}</summary>
    ${s?r():u}
  </details>`}function rs(e,t,n){let r=e.now,s=e.data?.rooms[t],i=Qr(r,n,e.holidays),o=s?.enabled?q(e.data?.absences??[],r):[],l=U(r,1),p=e.data?.settings.boost_minutes??30;return a`<div class="week">
    <div class="wk">
      ${i.map((c,d)=>{let h=es(c,e.holidays),m=o.some(g=>ke(g,c.date)),f=e.weekPick?.entityId===t&&e.weekPick.day===c.day?e.weekPick:null,v=c.isToday?"Heute":Z[c.day]??"",x=f&&f.minute!==null?ts(c,n,e.holidays,e.presetTemps(t),e.timeline.absences(t)??[],t,f.minute,r):null,_=f&&f.minute!==null?f.minute/1440:0,S=g=>{let E=g.currentTarget.querySelector(".b")?.getBoundingClientRect(),R=E&&g.clientX>=E.left&&g.clientX<=E.right?Math.floor(xt(g.clientX,E.left,E.width)):null,y=e.weekPick?.entityId===t&&e.weekPick.day===c.day;g.type==="pointerdown"&&g.pointerType!=="mouse"&&y&&R===null?e.weekPick=null:e.weekPick={entityId:t,day:c.day,minute:R},e.requestUpdate()};return a`<div
          class="wrow"
          @pointerdown=${S}
          @pointermove=${g=>{g.pointerType==="mouse"&&S(g)}}
          @pointerleave=${g=>{g.pointerType==="mouse"&&e.weekPick?.day===c.day&&(e.weekPick=null,e.requestUpdate())}}
        >
          <span
            class="d ${c.isToday?"today":""}"
            style="grid-row:${d+1}"
            tabindex="0"
            role="button"
            aria-label="${v}, ${h}"
            aria-expanded=${f?"true":"false"}
            @focus=${()=>{e.weekPick={entityId:t,day:c.day,minute:null},e.requestUpdate()}}
            @blur=${()=>{e.weekPick?.day===c.day&&(e.weekPick=null,e.requestUpdate())}}
            @keydown=${g=>{g.key==="Escape"&&e.weekPick&&(e.weekPick=null,e.requestUpdate())}}
            >${H[c.day]}${c.holiday?a`<span class="mk hol">${b("calendar-star")}</span>`:u}${c.exception?a`<span class="mk exc">${b("pencil")}</span>`:u}${m?a`<span class="mk away">${b("bag-suitcase")}</span>`:u}</span
          >
          <div
            class="b ${c.isToday?"today":""}"
            style="grid-row:${d+1}"
            role="img"
            aria-label=${kr(e.timeline,t,n,c.date,v)}
          >
            ${ie(e.timeline,t,n,c.date,{live:c.isToday,big:!0})}
            ${f?a`<span
                    class="tip rowtip"
                    id=${Si(t,c.day)}
                    role="tooltip"
                    style="left:${_*100}%;transform:translateX(-${_*100}%)"
                    >${h}${x?a`<br /><b>${x}</b>`:u}</span
                  >`:u}
          </div>
        </div>`})}
      <div class="gridlines" style="grid-row:1 / span 7" aria-hidden="true">
        ${Ai.map(c=>a`<i class="gl" style="left:${c/24*100}%"></i>`)}
      </div>
      <div class="tickrow" style="grid-row:8">${Ae()}</div>
    </div>
    <div class="actions">
      <button
        class="btn primary"
        @click=${()=>{e.openEdit(t,A(r),null)}}
      >
        ${b("pencil")}${s?"Wochenplan bearbeiten":"Plan anlegen"}
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,A(r),w(r))}}
      >
        Nur heute ändern
      </button>
      <button
        class="btn"
        @click=${()=>{e.openEdit(t,A(l),w(l))}}
      >
        Morgen ändern
      </button>
      ${wt(e,t)?a`<button
              class="btn"
              title="Boost für ${p.toFixed(0)} min"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${b("rocket-launch")}Boost
            </button>`:u}
    </div>
    ${ns(e,`${t}|history`,a`${b("chart-line")}Verlauf Soll/Ist`,()=>Jr(e,t))}
    ${ns(e,`${t}|manual`,a`${b("thermometer")}Jetzt manuell steuern`,()=>Pr(e,t))}
  </div>`}var sn=17,ss=2*Math.PI*sn,is=3;function Ci(e,t){let n=Number(e),r=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(r)?0:Math.max(0,Math.min(1,(r-n)/is))}function os(e,t){if(e)return{demand:Math.max(0,Math.min(1,e.demand/is)),flame:e.call_for_heat,target:e.target_temperature??t.temperature??null};let n=t.temperature??null,r=t.call_for_heat;return{demand:Ci(t.current_temperature,n),flame:typeof r=="boolean"?r:t.hvac_action==="heating",target:n}}function as(e,t,n,r=!1){return a`<span
    class="ring ${n?"heating":""} ${r?"off":""}"
    aria-hidden="true"
  >
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${sn} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${sn}
        stroke=${t}
        opacity=${e>0&&!r?1:0}
        stroke-dasharray="${ss*e} ${ss}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${n?`color:${t}`:""}
      >${b(r?"wifi-off":"fire")}</span
    >
  </span>`}function Ei(e,t){return a`<span class="curpill" style="background:${t};color:${Ve(t)}">${e}</span>`}function Hi(e,t,n,r){let s=n.reset?a`<button
        class="link"
        @click=${i=>{i.stopPropagation(),e.run(()=>e.api.resetOverride(t),t)}}
      >
        ${n.reset}
      </button>`:u;return a`${r}${n.badge?a`<span class="badge ${n.badge.kind}" title=${n.badge.hint??u}
          >${n.badge.icon?b(n.badge.icon):u}${n.badge.text}</span
        >`:u}${s}${n.current?Ei(n.current.label,we(n.current.slot,e.scheme)):u}${n.next?a`<span class="sub">→ ${n.next}</span>`:u}`}function ls(e,t,n){let r=e.hass?.states[t];if(!r||!e.data)return a``;let s=e.data.rooms[t],i=e.plan(t),o=!!e.drafts[t],l=!!e.expanded[t],p=e.now,c=s?.enabled??!1,d=os(e.data.heat[t],r.attributes),h=r.attributes.preset_mode??"none",m=i.exceptions[w(p)]!==void 0,f=_e(p,e.holidays),v=e.data.settings.boost_minutes,x=()=>{e.expanded[t]=!l,e.requestUpdate()},_=_t(e.data.decisions[t],$t(e.data,r,t,e.now,e.presetTemps(t))),S=_.badge?.kind==="offline",g=a`${o?a`<span class="badge warn">ungespeichert</span>`:u}${m?a`<span class="badge ex">${b("pencil")}heute geändert</span>`:f&&s?a`<span class="badge ex">${b("calendar-star")}${f}</span>`:u}${r.attributes.window_open?a`<span class="badge win">${b("window-open-variant")}Fenster offen</span>`:u}`,$=e.name(t);return a`<div
    class="room ${l?"open":""} ${s&&!c?"paused":""} ${S?"offline":""}"
    data-room=${t}
  >
    <div class="head">
      <div class="ringcell" @click=${x}>
        ${as(d.demand,we({t:"00:00",temp:d.target??20},e.scheme),d.flame&&!S,S)}
      </div>
      <div class="tt" @click=${x}>
        <div class="name" title=${$}>${$}</div>
      </div>
      <div class="temps" @click=${x}>
        <span class="big">${k(r.attributes.current_temperature)}°</span>
        <span class="sub"
          >${S?"zuletzt ":"Soll "}${k(r.attributes.temperature)}°${h!=="none"&&!S?` · ${ee(h)}`:""}</span
        >
      </div>
      <div class="status" @click=${x}>${Hi(e,t,_,g)}</div>
      <div class="ctl">
        ${wt(e,t)?a`<button
                class="icon boostbtn head-only"
                title="Boost für ${v.toFixed(0)} min"
                aria-label="Boost für ${$}"
                @click=${()=>{e.run(()=>e.api.boost(t),t)}}
              >
                ${b("rocket-launch")}
              </button>`:u}
        ${Se({checked:c,label:`Plan aktiv: ${$}`,title:s?c?"Plan pausieren":"Plan aktivieren":"Erst Plan anlegen",disabled:!s,onChange:()=>{let E=e.stored(t);if(!E)return;E.enabled=!E.enabled;let R=e.drafts[t];R&&(R.enabled=E.enabled),e.save(t,E,!1)}})}
        <button
          class="icon chev"
          aria-label="${$} ${l?"zuklappen":"aufklappen"}"
          aria-expanded=${l?"true":"false"}
          @click=${x}
        >
          ${b(l?"chevron-up":"chevron-down")}
        </button>
      </div>
    </div>
    ${l?e.edit[t]?Lr(e,t,i,n):rs(e,t,i):a`<div class="mini" @click=${x}>
            ${ie(e.timeline,t,i,p,{live:!0,big:!1,labels:!1})}
            ${Ae()}
          </div>`}
  </div>`}function on(e){return e?.settings.holidays?{dates:new Map(Object.entries(e.holidays)),weekday:e.settings.holiday_weekday}:ft}function kt(e,t,n,r){return{now:ut(),scheme:n,width:r,holidays:on(t),presetTemps:s=>e?lt(e,s):{},absences:s=>t?.rooms[s]?.enabled?t.absences:null}}var an=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function Ti(e){let t="version"in e&&an(e.data)?e.data:e;return an(t.rooms)?Object.keys(t.rooms):null}function ps(e){try{let t=JSON.parse(e);return an(t)?t:null}catch{return null}}function cs(e){let t=e?Ti(e):null;return e&&t?{rooms:t,data:e}:null}function Ri(e){let t=cs(ps(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let r=n.indexOf("{");if(r<0)continue;let s=cs(ps(n.slice(r)));if(s)return s}return null}async function ds(e,t){try{let n=await e.api.exportData(),r=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(r),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=r,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let s=document.createElement("a");s.href=URL.createObjectURL(new Blob([r],{type:"application/json"})),s.download=`heizplan-sicherung-${w(e.now)}.json`,document.body.appendChild(s),s.click(),setTimeout(()=>{URL.revokeObjectURL(s.href),s.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${Q(n)}`}e.requestUpdate()}function us(e,t){e.importPreview=Ri(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function Li(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${Q(n)}`}e.importing=!1,e.requestUpdate()}}var ms="/config/heizplan_backup",ln=`${ms}/heizplan_sicherung.log`;async function Pi(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${Q(t)}`}e.requestUpdate()}async function Mi(e){try{await navigator.clipboard.writeText(ln),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${ln}`}e.requestUpdate()}function Di(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function zi(e){return a`<details class="setup">
    <summary>
      <b>Noch keine Sicherungsdatei eingerichtet.</b> Anleitung zum einmaligen Einrichten
    </summary>
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${ms}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${ln}</code>
        <button class="link" @click=${()=>{Mi(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?a`<button class="primary small" @click=${Di}>
            File-Integration hinzufügen
          </button>`:u}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </details>`}function Ni(e){if(!e)return"noch keine seit dem Start";let t=z(e);return Number.isNaN(t.getTime())?e:`${j(t)}${t.getFullYear()} ${ne(e)}`}function hs(e,t,n){let r=e.importPreview,s=new Set(e.entities),i=e.hass?Jn(e.hass):[];return a`
    <div class="chips">
      <button class="chip" @click=${()=>{ds(e,!1)}}>
        ${b("download")}Exportieren
      </button>
      <button class="chip" @click=${()=>{ds(e,!0)}}>
        ${b("content-copy")}Kopieren
      </button>
      ${e.isAdmin?a`<label class="chip filebtn"
              >${b("upload")}Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${o=>{let l=o.target,p=l.files?.[0];l.value="",p&&p.text().then(c=>{us(e,c)})}}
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
              @click=${()=>{us(e,e.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:u}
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
                @click=${()=>{Li(e)}}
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
      >${G(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?a`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${fe(e,"backup_target",i,"– bitte wählen –")}
          </div>`:zi(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${Ni(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{Pi(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var Ye="0.1.0";var Vi={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function Oi(e,t,n){let r=s=>s?"an":"aus";switch(e){case"abw":return`${r(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return Vi[t.override_mode]??`${k(t.override_hours)} h`;case"pre":return t.preheat?`an · ${k(t.preheat_km)} km`:"aus";case"win":{let s=[t.window_notice?"Fenster":"",t.outage_notice?"Ausfall":""].filter(Boolean);return s.length?s.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${H[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function Ui(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function oe(e,t,n,r,s){let i=Ui(e,n);return a`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${r}</span
      ><span class="sinfo">${Oi(n,t.settings,t.order)}</span
      >${b("chevron-down","gchev")}
    </button>
    <div class="sbody">${s}</div>
  </div>`}function Bi(e,t){let n=e.hass,r=n?ct(n):[],s=t.persons.filter(l=>r.includes(l)),i=s.length?s:r,o=l=>{let p=i.includes(l)?i.filter(c=>c!==l):[...i,l];p.length&&he(e,{persons:p.length===r.length?[]:p})};return a`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${G(e,"presence_auto","Abwesenheit automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${r.length?r.map(l=>{let p=i.includes(l);return a`<button
                  class="chip person ${p?"on":""}"
                  title=${p?"zählt für Abwesenheit":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(l)}}
                >
                  <span class="pdot ${n?.states[l]?.state==="home"?"home":""}"></span>${n?.states[l]?.attributes.friendly_name??l}
                </button>`}):a`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${s.length?u:a`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${Y(e,"away_delay_minutes","min",5,0,240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${vt(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?a`<div class="srow">
            <span>Absenktemperatur</span>${Y(e,"away_temperature","°C",.5,5,22)}
          </div>`:u}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function ji(e,t){return a`
    <div class="srow col">
      <span>Gilt</span>${vt(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?a`<div class="srow">
            <span>Dauer</span>${Y(e,"override_hours","h",.5,.5,48)}
          </div>`:u}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function Fi(e,t){let n=e.hass,r=n?Yn(n):[],s=r.map(p=>({value:p,label:n?.states[p]?.attributes.friendly_name??p})),i=n?.states[t.preheat_sensor],o=e.data?.preheat_direction_sensor??"",l=n?.states[o]?.state;return a`
    <div class="srow">
      <span>Aktiv</span>${G(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?u:a`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${fe(e,"preheat_sensor",s,"– bitte wählen –")}
      ${i?a`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${Dn[l??""]??l??"–"}</span
            >`:r.length?u:a`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?a`<span class="sub">Richtung: <code>${o}</code></span>`:u}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${Y(e,"preheat_km","km",.5,.5,50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function Ki(e,t){let n=e.hass,r=n?Gn(n):[],s=n?Xn(n):[],i=n?.states[t.outdoor_sensor],o=i?t.outdoor_sensor.startsWith("weather.")?i.attributes.temperature:i.state:void 0;return a`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${fe(e,"notify_action",n?Zn(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${r.length?r.map(l=>{let p=t.notify_entities.includes(l.value);return a`<button
                  class="chip ${p?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{he(e,{notify_entities:p?t.notify_entities.filter(c=>c!==l.value):[...t.notify_entities,l.value]})}}
                >
                  ${l.label}
                </button>`}):a`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">${b("window-open-variant")} Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${G(e,"window_notice","Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${Y(e,"window_minutes","min",1,1,120)}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span
      >${Y(e,"window_snooze_minutes","min",5,5,120)}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${fe(e,"outdoor_sensor",s,"keine – immer melden")}
      ${o!==void 0?a`<span class="sub">aktuell ${k(Number(o))} °C</span>`:u}
    </div>
    ${t.outdoor_sensor?a`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span
            >${Y(e,"window_outdoor_max","°C",1,-20,30)}
          </div>`:u}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">${b("alert")} Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${G(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${Y(e,"outage_minutes","min",15,15,720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function Wi(e,t){let n=t.settings,r=e.hass?In(e.hass):[],s=w(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=s).sort(([o],[l])=>o.localeCompare(l)).slice(0,4).map(([o,l])=>`${Oe(D(o),e.now)} ${l}`).join(" · ");return a`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${G(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${fe(e,"holiday_calendar",r,"– bitte wählen –")}
      ${r.length?u:a`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${vt(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?a`<div class="sub">Nächste: ${i}</div>`:u}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function qi(e){return a`
    <div class="srow">
      <span>Dauer</span>${Y(e,"boost_minutes","min",5,5,180)}
    </div>
    <div class="srow">
      <span>Temperatur</span>${Y(e,"boost_temperature","°C",.5,15,30)}
    </div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function Yi(e,t){if(Array.isArray(e.config.entities))return a`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.orderDrag,r=n?.list??e.entities,s=(o,l)=>{e.setOrder(ir(r,o,l))},i=(o,l)=>{let p=o.currentTarget,c=p.closest(".olist");if(!c||o.pointerType==="mouse"&&o.button!==0)return;o.preventDefault(),p.setPointerCapture(o.pointerId);let d=[...r];e.orderDrag={entityId:l,list:d},e.requestUpdate();let h=f=>{let x=[...c.querySelectorAll(".orow")].map(S=>{let g=S.getBoundingClientRect();return g.top+g.height/2}),_=or(e.orderDrag?.list??d,l,xr(f.clientY,x));e.orderDrag&&_.some((S,g)=>S!==e.orderDrag?.list[g])&&(e.orderDrag={entityId:l,list:_},e.requestUpdate())},m=()=>{if(p.removeEventListener("pointermove",h),p.removeEventListener("pointerup",m),p.removeEventListener("pointercancel",m),p.removeEventListener("lostpointercapture",m),!e.orderDrag)return;let f=e.orderDrag.list;e.orderDrag=null,f.some((v,x)=>v!==d[x])?e.setOrder(f):e.requestUpdate()};p.addEventListener("pointermove",h),p.addEventListener("pointerup",m),p.addEventListener("pointercancel",m),p.addEventListener("lostpointercapture",m)};return a`<div class="olist" role="list">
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
            ${n?.entityId===o?a`<span class="sub">wird verschoben …</span>`:u}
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
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function fs(e,t){let n=t.settings;return a`<div class="settings">
    ${e.isAdmin?u:a`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${oe(e,t,"abw","Abwesenheit",Bi(e,n))}
    ${oe(e,t,"man","Manuelle Änderungen",ji(e,n))}
    ${oe(e,t,"pre","Vorheizen bei Heimkehr",Fi(e,n))}
    ${oe(e,t,"win","Benachrichtigungen",Ki(e,n))}
    ${oe(e,t,"ft","Feiertage",Wi(e,t))}
    ${oe(e,t,"boost","Boost",qi(e))}
    ${oe(e,t,"ord","Reihenfolge der Räume",Yi(e,t))}
    ${oe(e,t,"bak","Sicherung",hs(e,t,n))}
    <div class="wide sdone">
      <span class="sub ver">heizplan-card ${Ye} · Integration ${t.version}</span>
      <button
        class="btn primary"
        @click=${()=>{e.showSettings=!1,e.requestUpdate()}}
      >
        ${b("check")}Fertig
      </button>
    </div>
  </div>`}var pn=class{constructor(t,n=Mn){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Set;this.close=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t){return this.listeners.add(t),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{this.publish({state:t.state,error:null})},error:t=>{this.publish({state:this.snapshot.state,error:t})}}))}disconnect(){this.close?.(),this.close=null}publish(t){this.snapshot=t;for(let n of[...this.listeners])n(t)}},gs=new WeakMap;function ae(e){let t=gs.get(e.connection);return t||(t=new pn(e),gs.set(e.connection,t)),t.hass=e,t}var bs={title:"Heizplan",min_temp:5,max_temp:30,step:.5},St=class extends V{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...bs};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.folds={};this.chartRange={};this.manualPending={};this.orderDrag=null;this.dragging=null;this.weekPick=null;this.dragHint={};this.api=new et(()=>this.hass);this.unsubscribe=null;this.signature=[]}static{this.styles=He}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...bs,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this.stopClock=mt(()=>{this.requestUpdate()}),this.resizeObserver=new ResizeObserver(n=>{let r=n[0]?.contentRect.width;r&&Math.abs(r-this.width)>1&&(this.width=r)}),this.resizeObserver.observe(this),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.stopClock?.(),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=ae(this.hass).subscribe(n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&Zi(this.localOrder,n.state.order)&&(this.localOrder=null)),this.requestUpdate()}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let r=this.currentSignature();return!(r.length===this.signature.length&&r.every((s,i)=>s===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&(dt(this.hass.config.time_zone),ae(this.hass),this.subscribe())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&this.folds[`${n}|history`]&&Xr(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),r=[...this.entities,...n],s=this.data?.settings;return this.showSettings&&this.hass&&s&&(r.push(...ct(this.hass),s.preheat_sensor,this.data?.preheat_direction_sensor??""),r.push(s.outdoor_sensor)),r.filter(Boolean)}get scheme(){return ot(this.config.farbschema)}get now(){return ut()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){return on(this.data)}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=Wn(this.hass,this.config);return Array.isArray(this.config.entities)?n:sr(n,this.order,r=>this.name(r))}name(n){return this.hass?qn(this.hass,n):n}presetTemps(n){return this.hass?lt(this.hass,n):{}}get timeline(){return kt(this.hass,this.data,this.scheme,this.width)}stored(n){let r=this.data?.rooms[n];return r?Fe(r,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??ht()}draft(n){return this.drafts[n]??=je(this.plan(n)),this.drafts[n]}editSlots(n){let r=this.edit[n],s=this.draft(n);return r?r.date?(s.exceptions[r.date]??=je(ue(s,D(r.date),this.holidays)),s.exceptions[r.date]??[]):s.days[r.day]??[]:[]}openEdit(n,r,s){this.expanded[n]=!0,this.edit[n]={day:r,date:s},this.copyTargets[n]=new Set,delete this.dragHint[n],s&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return w(K(n,this.now))}async run(n,r){r&&(this.busy[r]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(s){return this.error=`Fehlgeschlagen: ${Q(s)}`,!1}finally{r&&(this.busy[r]=!1),this.requestUpdate()}}async save(n,r,s=!0){await this.run(()=>r?this.api.setPlan(n,Fe(r,this.now)):this.api.deletePlan(n),n)&&s&&(delete this.drafts[n],delete this.dragHint[n],this.edit[n]=null,this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,r=n?Pn(n)?this.renderBody(n):this.renderFailure(`Die Karte passt nicht zur Version der Integration (Schnittstelle ${n.api_version}, erwartet ${1}). Lade die Seite neu. In der App: Einstellungen → Companion App → Frontend-Cache zurücksetzen.`):this.connectionError?this.renderFailure(this.connectionError):this.renderLoading();return a`<ha-card> ${gr(this)} ${r} </ha-card>`}renderLoading(){return a`<div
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
        ${b("reload")}Seite neu laden
      </button>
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
            </button>`:u}
      <div class="sub">
        Andere Thermostate zeigen: in der Kartenkonfiguration „Alle Klima-Entitäten statt nur Better
        Thermostat“ einschalten.
      </div>
    </div>`}renderBody(n){let r=this.entities;return a`
      ${this.showAbsences?hr(this,n):u}
      ${this.showSettings?fs(this,n):u} ${br(this,n)}
      ${r.length?r.map(s=>ls(this,s,r)):this.renderEmpty()}
    `}};function Zi(e,t){return e.length===t.length&&e.every((n,r)=>n===t[r])}var Gi=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(rt).map(([e,t])=>({value:e,label:t.name}))}}}],Xi={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},cn=class extends V{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){return!this.hass||!this.config?u:a`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${Gi}
      .computeLabel=${t=>Xi[t.name]??t.name}
      @value-changed=${t=>{let n={...t.detail.value};for(let[r,s]of Object.entries(n))(s===""||Array.isArray(s)&&!s.length)&&delete n[r];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",cn);var be="heizplan-timeline";function vs(e,t){let n=t?.entity_id??e?.entity_id;if(!n?.startsWith("climate."))return!1;if(!e?.connection)return!0;let s=ae(e).current.state;return s?n in s.rooms:!0}var At=class extends V{constructor(){super(...arguments);this.config={type:`custom:${be}`};this.unsubscribe=null;this.shown=!1}static{this.styles=[He,Re`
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
    `]}static get properties(){return{hass:{attribute:!1},context:{attribute:!1},config:{state:!0},data:{state:!0}}}static getStubConfig(){return{type:`custom:${be}`}}setConfig(n){this.config=n}connectedCallback(){super.connectedCallback(),this.stopClock=mt(()=>{this.requestUpdate()}),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.stopClock?.(),this.unsubscribe?.(),this.unsubscribe=null}willUpdate(n){n.has("hass")&&this.hass&&(dt(this.hass.config.time_zone),ae(this.hass),this.subscribe())}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=ae(this.hass).subscribe(n=>{this.data=n.state}))}shouldUpdate(n){if(n.size===1&&n.has("hass")){let r=this.context?.entity_id;if((r?this.hass?.states[r]:void 0)===this.seenState)return!1}return!0}updated(){this.toggleAttribute("empty",!this.shown)}render(){this.shown=!1;let n=this.context?.entity_id,r=this.data,s=this.hass,i=n?r?.rooms[n]:void 0,o=n?s?.states[n]:void 0;if(this.seenState=o,!n||!r||!s||!i||!o)return u;this.shown=!0;let l=kt(s,r,ot(this.config.farbschema),400),p=Fe(i,l.now),c=r.decisions[n],d=_t(c,$t(r,o,n,l.now,l.presetTemps(n))),h=c?.status??"plan",m=h==="plan"?d.next?`Plan · ${d.next}`:"Plan":d.badge?.text??zr(h);return a`<div class="tf">
      <div
        class="mini"
        title="Plan von heute, 0 bis 24 Uhr, jetzt ${C(l.now.getHours())}:${C(l.now.getMinutes())}"
      >
        ${ie(l,n,p,l.now,{live:!0,big:!1,labels:!1})}
      </div>
      <div class="meta"><span>${m}</span></div>
    </div>`}};customElements.get("heizplan-card")||(customElements.define("heizplan-card",St),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${Ye} `,"background:#ff6f00;color:#fff;font-weight:700",""));customElements.get(be)||(customElements.define(be,At),window.customCardFeatures=window.customCardFeatures??[],window.customCardFeatures.push({type:be,name:"Heizplan-Zeitstrahl",supported:vs,configurable:!1}));
