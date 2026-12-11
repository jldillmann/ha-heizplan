/* heizplan-card 0.1.0 – built from frontend/, do not edit */
var Re=globalThis,Te=Re.ShadowRoot&&(Re.ShadyCSS===void 0||Re.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Je=Symbol(),At=new WeakMap,de=class{constructor(e,n,s){if(this._$cssResult$=!0,s!==Je)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=n}get styleSheet(){let e=this.o,n=this.t;if(Te&&e===void 0){let s=n!==void 0&&n.length===1;s&&(e=At.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&At.set(n,e))}return e}toString(){return this.cssText}},Et=t=>new de(typeof t=="string"?t:t+"",void 0,Je),Xe=(t,...e)=>{let n=t.length===1?t[0]:e.reduce((s,r,o)=>s+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+t[o+1],t[0]);return new de(n,t,Je)},Rt=(t,e)=>{if(Te)t.adoptedStyleSheets=e.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of e){let s=document.createElement("style"),r=Re.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=n.cssText,t.appendChild(s)}},Qe=Te?t=>t:t=>t instanceof CSSStyleSheet?(e=>{let n="";for(let s of e.cssRules)n+=s.cssText;return Et(n)})(t):t;var{is:ts,defineProperty:ns,getOwnPropertyDescriptor:ss,getOwnPropertyNames:rs,getOwnPropertySymbols:os,getPrototypeOf:is}=Object,Ce=globalThis,Tt=Ce.trustedTypes,as=Tt?Tt.emptyScript:"",ls=Ce.reactiveElementPolyfillSupport,ue=(t,e)=>t,Ie={toAttribute(t,e){switch(e){case Boolean:t=t?as:null;break;case Object:case Array:t=t==null?t:JSON.stringify(t)}return t},fromAttribute(t,e){let n=t;switch(e){case Boolean:n=t!==null;break;case Number:n=t===null?null:Number(t);break;case Object:case Array:try{n=JSON.parse(t)}catch{n=null}}return n}},Pt=(t,e)=>!ts(t,e),Ct={attribute:!0,type:String,converter:Ie,reflect:!1,useDefault:!1,hasChanged:Pt};Symbol.metadata??=Symbol("metadata"),Ce.litPropertyMetadata??=new WeakMap;var H=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,n=Ct){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(e,n),!n.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(e,s,n);r!==void 0&&ns(this.prototype,e,r)}}static getPropertyDescriptor(e,n,s){let{get:r,set:o}=ss(this.prototype,e)??{get(){return this[n]},set(i){this[n]=i}};return{get:r,set(i){let a=r?.call(this);o?.call(this,i),this.requestUpdate(e,a,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Ct}static _$Ei(){if(this.hasOwnProperty(ue("elementProperties")))return;let e=is(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ue("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ue("properties"))){let n=this.properties,s=[...rs(n),...os(n)];for(let r of s)this.createProperty(r,n[r])}let e=this[Symbol.metadata];if(e!==null){let n=litPropertyMetadata.get(e);if(n!==void 0)for(let[s,r]of n)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let r=this._$Eu(n,s);r!==void 0&&this._$Eh.set(r,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let n=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let r of s)n.unshift(Qe(r))}else e!==void 0&&n.push(Qe(e));return n}static _$Eu(e,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Rt(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,n,s){this._$AK(e,s)}_$ET(e,n){let s=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,s);if(r!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:Ie).toAttribute(n,s.type);this._$Em=e,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(e,n){let s=this.constructor,r=s._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let o=s.getPropertyOptions(r),i=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:Ie;this._$Em=r;let a=i.fromAttribute(n,o.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,n,s,r=!1,o){if(e!==void 0){let i=this.constructor;if(r===!1&&(o=this[e]),s??=i.getPropertyOptions(e),!((s.hasChanged??Pt)(o,n)||s.useDefault&&s.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(i._$Eu(e,s))))return;this.C(e,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,n,{useDefault:s,reflect:r,wrapped:o},i){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,i??n??this[e]),o!==!0||i!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(n=void 0),this._$AL.set(e,n)),r===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,o]of s){let{wrapped:i}=o,a=this[r];i!==!0||this._$AL.has(r)||a===void 0||this.C(r,void 0,o,a)}}let e=!1,n=this._$AL;try{e=this.shouldUpdate(n),e?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(n)}willUpdate(e){}_$AE(e){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(e){}firstUpdated(e){}};H.elementStyles=[],H.shadowRootOptions={mode:"open"},H[ue("elementProperties")]=new Map,H[ue("finalized")]=new Map,ls?.({ReactiveElement:H}),(Ce.reactiveElementVersions??=[]).push("2.1.2");var it=globalThis,zt=t=>t,Pe=it.trustedTypes,Ot=Pe?Pe.createPolicy("lit-html",{createHTML:t=>t}):void 0,Lt="$lit$",L=`lit$${Math.random().toFixed(9).slice(2)}$`,jt="?"+L,cs=`<${jt}>`,J=document,he=()=>J.createComment(""),ge=t=>t===null||typeof t!="object"&&typeof t!="function",at=Array.isArray,ps=t=>at(t)||typeof t?.[Symbol.iterator]=="function",et=`[ 	
\f\r]`,me=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Dt=/-->/g,Ht=/>/g,Z=RegExp(`>|${et}(?:([^\\s"'>=/]+)(${et}*=${et}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Nt=/'/g,Mt=/"/g,Bt=/^(?:script|style|textarea|title)$/i,lt=t=>(e,...n)=>({_$litType$:t,strings:e,values:n}),l=lt(1),ur=lt(2),mr=lt(3),N=Symbol.for("lit-noChange"),m=Symbol.for("lit-nothing"),Ut=new WeakMap,G=J.createTreeWalker(J,129);function Wt(t,e){if(!at(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ot!==void 0?Ot.createHTML(e):e}var ds=(t,e)=>{let n=t.length-1,s=[],r,o=e===2?"<svg>":e===3?"<math>":"",i=me;for(let a=0;a<n;a++){let c=t[a],d,p,u=-1,h=0;for(;h<c.length&&(i.lastIndex=h,p=i.exec(c),p!==null);)h=i.lastIndex,i===me?p[1]==="!--"?i=Dt:p[1]!==void 0?i=Ht:p[2]!==void 0?(Bt.test(p[2])&&(r=RegExp("</"+p[2],"g")),i=Z):p[3]!==void 0&&(i=Z):i===Z?p[0]===">"?(i=r??me,u=-1):p[1]===void 0?u=-2:(u=i.lastIndex-p[2].length,d=p[1],i=p[3]===void 0?Z:p[3]==='"'?Mt:Nt):i===Mt||i===Nt?i=Z:i===Dt||i===Ht?i=me:(i=Z,r=void 0);let g=i===Z&&t[a+1].startsWith("/>")?" ":"";o+=i===me?c+cs:u>=0?(s.push(d),c.slice(0,u)+Lt+c.slice(u)+L+g):c+L+(u===-2?a:g)}return[Wt(t,o+(t[n]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},fe=class t{constructor({strings:e,_$litType$:n},s){let r;this.parts=[];let o=0,i=0,a=e.length-1,c=this.parts,[d,p]=ds(e,n);if(this.el=t.createElement(d,s),G.currentNode=this.el.content,n===2||n===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(r=G.nextNode())!==null&&c.length<a;){if(r.nodeType===1){if(r.hasAttributes())for(let u of r.getAttributeNames())if(u.endsWith(Lt)){let h=p[i++],g=r.getAttribute(u).split(L),v=/([.?@])?(.*)/.exec(h);c.push({type:1,index:o,name:v[2],strings:g,ctor:v[1]==="."?nt:v[1]==="?"?st:v[1]==="@"?rt:re}),r.removeAttribute(u)}else u.startsWith(L)&&(c.push({type:6,index:o}),r.removeAttribute(u));if(Bt.test(r.tagName)){let u=r.textContent.split(L),h=u.length-1;if(h>0){r.textContent=Pe?Pe.emptyScript:"";for(let g=0;g<h;g++)r.append(u[g],he()),G.nextNode(),c.push({type:2,index:++o});r.append(u[h],he())}}}else if(r.nodeType===8)if(r.data===jt)c.push({type:2,index:o});else{let u=-1;for(;(u=r.data.indexOf(L,u+1))!==-1;)c.push({type:7,index:o}),u+=L.length-1}o++}}static createElement(e,n){let s=J.createElement("template");return s.innerHTML=e,s}};function se(t,e,n=t,s){if(e===N)return e;let r=s!==void 0?n._$Co?.[s]:n._$Cl,o=ge(e)?void 0:e._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(t),r._$AT(t,n,s)),s!==void 0?(n._$Co??=[])[s]=r:n._$Cl=r),r!==void 0&&(e=se(t,r._$AS(t,e.values),r,s)),e}var tt=class{constructor(e,n){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:n},parts:s}=this._$AD,r=(e?.creationScope??J).importNode(n,!0);G.currentNode=r;let o=G.nextNode(),i=0,a=0,c=s[0];for(;c!==void 0;){if(i===c.index){let d;c.type===2?d=new be(o,o.nextSibling,this,e):c.type===1?d=new c.ctor(o,c.name,c.strings,this,e):c.type===6&&(d=new ot(o,this,e)),this._$AV.push(d),c=s[++a]}i!==c?.index&&(o=G.nextNode(),i++)}return G.currentNode=J,r}p(e){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,n),n+=s.strings.length-2):s._$AI(e[n])),n++}},be=class t{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,n,s,r){this.type=2,this._$AH=m,this._$AN=void 0,this._$AA=e,this._$AB=n,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,n=this._$AM;return n!==void 0&&e?.nodeType===11&&(e=n.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,n=this){e=se(this,e,n),ge(e)?e===m||e==null||e===""?(this._$AH!==m&&this._$AR(),this._$AH=m):e!==this._$AH&&e!==N&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):ps(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==m&&ge(this._$AH)?this._$AA.nextSibling.data=e:this.T(J.createTextNode(e)),this._$AH=e}$(e){let{values:n,_$litType$:s}=e,r=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=fe.createElement(Wt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(n);else{let o=new tt(r,this),i=o.u(this.options);o.p(n),this.T(i),this._$AH=o}}_$AC(e){let n=Ut.get(e.strings);return n===void 0&&Ut.set(e.strings,n=new fe(e)),n}k(e){at(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,r=0;for(let o of e)r===n.length?n.push(s=new t(this.O(he()),this.O(he()),this,this.options)):s=n[r],s._$AI(o),r++;r<n.length&&(this._$AR(s&&s._$AB.nextSibling,r),n.length=r)}_$AR(e=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);e!==this._$AB;){let s=zt(e).nextSibling;zt(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},re=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,n,s,r,o){this.type=1,this._$AH=m,this._$AN=void 0,this.element=e,this.name=n,this._$AM=r,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=m}_$AI(e,n=this,s,r){let o=this.strings,i=!1;if(o===void 0)e=se(this,e,n,0),i=!ge(e)||e!==this._$AH&&e!==N,i&&(this._$AH=e);else{let a=e,c,d;for(e=o[0],c=0;c<o.length-1;c++)d=se(this,a[s+c],n,c),d===N&&(d=this._$AH[c]),i||=!ge(d)||d!==this._$AH[c],d===m?e=m:e!==m&&(e+=(d??"")+o[c+1]),this._$AH[c]=d}i&&!r&&this.j(e)}j(e){e===m?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},nt=class extends re{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===m?void 0:e}},st=class extends re{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==m)}},rt=class extends re{constructor(e,n,s,r,o){super(e,n,s,r,o),this.type=5}_$AI(e,n=this){if((e=se(this,e,n,0)??m)===N)return;let s=this._$AH,r=e===m&&s!==m||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,o=e!==m&&(s===m||r);r&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ot=class{constructor(e,n,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){se(this,e)}};var us=it.litHtmlPolyfillSupport;us?.(fe,be),(it.litHtmlVersions??=[]).push("3.3.3");var Kt=(t,e,n)=>{let s=n?.renderBefore??e,r=s._$litPart$;if(r===void 0){let o=n?.renderBefore??null;s._$litPart$=r=new be(e.insertBefore(he(),o),o,void 0,n??{})}return r._$AI(t),r};var ct=globalThis,P=class extends H{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Kt(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return N}};P._$litElement$=!0,P.finalized=!0,ct.litElementHydrateSupport?.({LitElement:P});var ms=ct.litElementPolyfillSupport;ms?.({LitElement:P});(ct.litElementVersions??=[]).push("4.2.2");var Ft="heizplan",qt=2e3,hs=3e4;function j(t){if(t instanceof Error)return t.message;if(typeof t=="object"&&t!==null){let e=t;if(typeof e.message=="string")return e.message;if(typeof e.error?.message=="string")return e.error.message;if(typeof e.code=="string")return e.code}return String(t)}function Yt(t){return t.api_version===1}function Vt(t,e){let n=!1,s=null,r,o=qt,i=()=>{n||(clearTimeout(r),r=setTimeout(()=>{c()},o),o=Math.min(o*2,hs))},a=d=>{if("stopped"in d){s=null,e.error("Heizplan wird neu geladen …"),i();return}o=qt,e.update(d)},c=async()=>{try{let d=await t.connection.subscribeMessage(a,{type:"heizplan/subscribe"});if(n){await d().catch(()=>{});return}s=d}catch(d){e.error(j(d)),i()}};return c(),()=>{n=!0,clearTimeout(r);let d=s;s=null,d&&d().catch(()=>{})}}var ze=class{constructor(e){this.hass=e}action(e,n,s){return this.hass().callWS({type:"call_service",domain:e,service:n,service_data:s})}call(e,n={}){return this.action(Ft,e,n)}async callWithResponse(e,n={}){return(await this.hass().callWS({type:"call_service",domain:Ft,service:e,service_data:n,return_response:!0})).response}setPlan(e,n){return this.call("set_plan",{entity_id:e,plan:n})}deletePlan(e){return this.call("delete_plan",{entity_id:e})}boost(e){return this.call("boost",{entity_id:e})}resetOverride(e){return this.call("reset_override",{entity_id:e})}setSettings(e){return this.call("set_settings",{values:e})}setOrder(e){return this.call("set_order",{entity_id:e})}setAbsence(e,n){return this.call("set_absence",{...n?{}:{id:e.id},name:e.name,start:e.start,end:e.end,temperature:e.temp,temperatures:e.temps})}endAbsence(e){return this.call("end_absence",e===void 0?{}:{id:e})}exportData(){return this.callWithResponse("export",{format:"native"})}importData(e,n){return this.callWithResponse("import",{...e,include_settings:n})}toggle(e){return this.action("switch","toggle",{entity_id:e})}setTemperature(e,n){return this.action("climate","set_temperature",{entity_id:e,temperature:n})}setPreset(e,n){return this.action("climate","set_preset_mode",{entity_id:e,preset_mode:n})}};var gs={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Zt={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"},ve=["unavailable","unknown"];function $(t){if(t==null||t==="")return"–";let e=Number(t);return Number.isNaN(e)?"–":e.toFixed(1).replace(".",",")}function dt(t){return`${Number.isInteger(t)?String(t):$(t)}°`}function oe(t){return t?gs[t]??t.charAt(0).toUpperCase()+t.slice(1):""}var E=t=>"preset"in t;function z(t,e={}){if(!t)return"–";if(!E(t))return`${$(t.temp)}°`;let n=e[t.preset];return n!==void 0?`${oe(t.preset)} ${$(n)}°`:oe(t.preset)}function Gt(t,e){if(!t)return[];if(!E(t))return[z(t),dt(t.temp)];let n=e[t.preset],s=oe(t.preset);return n!==void 0?[z(t,e),`${s} ${dt(n)}`,dt(n),s]:[s]}var ut=(t,e,n=6.6)=>e>=t.length*n+8;var Jt={stops:[[16,"#5e81ac"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#bf616a"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#6d7fa3",activity:"#ebcb8b",baby:"#b48ead"}},Xt={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#c0434c"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Oe={nord:{name:"Nordisch",...Jt,active:Xt},nord_kraeftig:{name:"Nordisch (kräftig)",...Xt},nord_sanft:{name:"Nordisch (sanft)",...Jt},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#e53935",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#d1495b"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#d1495b",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},Qt="nord",De="var(--divider-color, #ccc)",fs="#8d6e63";function It(t){return Oe[t??Qt]??Oe[Qt]}var He=t=>[parseInt(t.slice(1,3),16),parseInt(t.slice(3,5),16),parseInt(t.slice(5,7),16)],en=t=>`#${t.map(e=>Math.round(e).toString(16).padStart(2,"0")).join("")}`;function bs(t,e){if(t==null)return De;let n=e.stops,s=n[0],r=n[n.length-1];if(!s||!r)return De;if(t<=s[0])return s[1];if(t>=r[0])return r[1];for(let o=1;o<n.length;o++){let[i,a]=n[o];if(t<=i){let[c,d]=n[o-1],p=(t-c)/(i-c),u=He(d),h=He(a);return en(u.map((g,v)=>g+((h[v]??g)-g)*p))}}return r[1]}function X(t,e){return t?E(t)?e.presets[t.preset]??fs:bs(t.temp,e):De}function vs(t){if(!t.startsWith("#"))return t;let[e,n,s]=He(t).map(v=>v/255),r=Math.max(e,n,s),o=Math.min(e,n,s),i=0,a=0,c=(r+o)/2;if(r!==o){let v=r-o;a=c>.5?v/(2-r-o):v/(r+o),i=r===e?(n-s)/v+(n<s?6:0):r===n?(s-e)/v+2:(e-n)/v+4,i/=6}let d=Math.min(1,a*1.45+.12),p=Math.max(.28,Math.min(.62,c*.94)),u=p<.5?p*(1+d):p+d-p*d,h=2*p-u,g=v=>{let y=(v+1)%1;return y<1/6?h+(u-h)*6*y:y<1/2?u:y<2/3?h+(u-h)*(2/3-y)*6:h};return en([g(i+1/3),g(i),g(i-1/3)].map(v=>v*255))}function B(t,e){return t?e.active?X(t,e.active):vs(X(t,e)):De}function xe(t){if(!t.startsWith("#"))return"#fff";let[e,n,s]=He(t).map(r=>{let o=r/255;return o<=.03928?o/12.92:Math.pow((o+.055)/1.055,2.4)});return .2126*e+.7152*n+.0722*s>.42?"#2b2b2b":"#fff"}var xs="better_thermostat";function tn(t,e){if(Array.isArray(e.entities))return e.entities.filter(s=>t.states[s]);let n=e.exclude??[];return Object.keys(t.states).filter(s=>{if(!s.startsWith("climate."))return!1;let r=t.entities[s];return!e.all_climate&&r?.platform!==xs?!1:!n.includes(s)&&!r?.hidden})}function nn(t,e){let n=t.entities[e],s=n?.area_id;return!s&&n?.device_id&&(s=t.devices[n.device_id]?.area_id),(s?t.areas[s]?.name:void 0)??t.states[e]?.attributes.friendly_name??e}function Me(t,e){return(t.states[e]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var $s={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]};function sn(t,e){let n={},s=t.states[e]?.attributes.bt_preset_temperatures;if(typeof s=="string")try{s=JSON.parse(s)}catch{s=null}if(typeof s=="object"&&s!==null)for(let[o,i]of Object.entries(s))Number.isNaN(Number(i))||(n[o.toLowerCase()]=Number(i));let r=t.entities[e]?.device_id;if(!r)return n;for(let[o,i]of Object.entries(t.states)){let a=t.entities[o];if(!i||!o.startsWith("number.")||a?.device_id!==r)continue;let c=`${o} ${a.translation_key??""} ${i.attributes.friendly_name??""}`.toLowerCase();if(!c.includes("preset")&&!c.includes("voreinstellung"))continue;let d=Number(i.state);if(!Number.isNaN(d))for(let[p,u]of Object.entries($s))n[p]===void 0&&u.some(h=>c.includes(h))&&(n[p]=d)}return n}var Ue=(t,e)=>t.states[e]?.attributes.friendly_name??e,Ne=t=>t.includes("nearest")||t.includes("nachstgelegen");function rn(t){let e=t.entities,n=o=>{let i=e[o]?.translation_key;if(i)return i==="nearest_dist_to_zone"||i==="dist_to_zone";let a=t.states[o]?.attributes;return a?.device_class==="distance"||["km","m","mi","ft"].includes(a?.unit_of_measurement??"")},s=Object.keys(t.states).filter(o=>o.startsWith("sensor.")&&e[o]?.platform==="proximity"&&n(o));s.length||(s=Object.keys(t.states).filter(o=>o.startsWith("sensor.")&&o.endsWith("_distance")&&o.includes("nearest")));let r=o=>e[o]?.translation_key==="nearest_dist_to_zone"||Ne(o)?0:1;return s.sort((o,i)=>r(o)-r(i)||o.localeCompare(i))}function mt(t,e){let n=t.entities,s=n[e]?.device_id,r=a=>(t.states[a]?.attributes.options??[]).includes("towards")||["nearest_dir_of_travel","dir_of_travel"].includes(n[a]?.translation_key??""),o=n[e]?.translation_key==="nearest_dist_to_zone"||Ne(e),i=Object.keys(t.states).filter(a=>a.startsWith("sensor.")&&a!==e&&r(a)&&(!s||n[a]?.device_id===s));return i.find(a=>n[a]?.translation_key===(o?"nearest_dir_of_travel":"dir_of_travel"))??i.find(a=>o?Ne(a):!Ne(a))??i[0]??e.replace("_distance","_direction_of_travel")}function Le(t){return Object.keys(t.states).filter(e=>e.startsWith("person."))}function on(t){return Object.keys(t.services.notify??{}).filter(e=>e.startsWith("mobile_app_")).map(e=>({value:`notify.${e}`,label:`📱 ${e.slice(11)}`}))}function an(t){return Object.keys(t.states).filter(e=>e.startsWith("notify.")).map(e=>({value:e,label:Ue(t,e)}))}function ln(t){return Object.keys(t.states).filter(e=>e.startsWith("weather.")||e.startsWith("sensor.")&&t.states[e]?.attributes.device_class==="temperature").map(e=>({value:e,label:Ue(t,e)})).sort((e,n)=>Number(n.value.startsWith("weather."))-Number(e.value.startsWith("weather."))||e.label.localeCompare(n.label,"de"))}function cn(t){return Object.keys(t.states).filter(e=>e.startsWith("calendar.")).map(e=>({value:e,label:`${t.entities[e]?.platform==="holiday"?"🎉 ":""}${Ue(t,e)}`})).sort((e,n)=>Number(n.label.startsWith("🎉"))-Number(e.label.startsWith("🎉")))}function pn(t){return Object.keys(t.states).filter(e=>e.startsWith("notify.")&&(t.entities[e]?.platform??"file")==="file").map(e=>({value:e,label:Ue(t,e)}))}var _=["Mo","Di","Mi","Do","Fr","Sa","So"],W=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],un=null,ht=null,dn=null;function mn(t){un=t??null}function O(t,e=un){let n=t instanceof Date?t:new Date(t);if(!e||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(dn!==e||!ht)&&(ht=new Intl.DateTimeFormat("en-CA",{timeZone:e,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),dn=e);let s={};for(let r of ht.formatToParts(n))s[r.type]=Number(r.value);return new Date(s.year??1970,(s.month??1)-1,s.day??1,(s.hour??0)%24,s.minute??0,s.second??0)}catch{return new Date(n.getTime())}}var hn=()=>O(new Date(Date.now())),w=t=>String(t).padStart(2,"0");function I(t){let[e,n]=t.split(":").map(Number);return(e??0)*60+(n??0)||0}function ie(t){let e=Math.max(0,Math.min(1439,Math.round(t)));return`${w(Math.floor(e/60))}:${w(e%60)}`}var je=t=>t.getHours()*60+t.getMinutes(),f=t=>`${t.getFullYear()}-${w(t.getMonth()+1)}-${w(t.getDate())}`;function R(t){let[e,n,s]=t.split("-").map(Number);return new Date(e??1970,(n??1)-1,s??1)}var x=t=>(t.getDay()+6)%7;function k(t,e){let n=new Date(t.getTime());return n.setDate(n.getDate()+e),n}var D=(t,e)=>k(e,(t-x(e)+7)%7),A=t=>`${w(t.getDate())}.${w(t.getMonth()+1)}.`,ys=(t,e)=>Math.round((R(f(t)).getTime()-R(f(e)).getTime())/864e5);function $e(t,e){let n=ys(t,e);return`${n===0?"heute":n===1?"morgen":_[x(t)]}, ${A(t)}`}var K=t=>`${f(t)}T${w(t.getHours())}:${w(t.getMinutes())}`;function ws(t){let[e="1970-01-01",n="00:00"]=t.split("T"),s=R(e),[r,o]=n.split(":").map(Number);return s.setHours(r??0,o??0,0,0),s}function ee(t){let e=ws(t);return`${_[x(e)]} ${A(e)} ${t.slice(11,16)}`}function Q(t){let e=O(new Date(t));return Number.isNaN(e.getTime())?"":`${w(e.getHours())}:${w(e.getMinutes())}`}function ae(t,e){let n=O(new Date(t));return Number.isNaN(n.getTime())?"":f(n)===f(e)?Q(t):`${_[x(n)]} ${A(n)} ${Q(t)}`}function ye(t){let e=Math.round(t/6e4);return`${Math.floor(e/60)}:${w(e%60)} h`}var fn={dates:new Map,weekday:null},we=t=>structuredClone(t);function Be(){return{enabled:!0,days:Array.from({length:7},(t,e)=>e<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Ke=t=>t.sort((e,n)=>e.t.localeCompare(n.t));function gn(t){if(!Array.isArray(t))return[];let e=[];for(let n of t){let s=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(s)&&(typeof n.preset=="string"&&n.preset?e.push({t:s,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&e.push({t:s,temp:Number(n.temp)}))}return Ke(e)}function gt(t,e){let n=t??Be(),s=Array.isArray(n.days)&&n.days.length===7?n.days:Be().days,r=f(e),o={};for(let[i,a]of Object.entries(n.exceptions))i>=r&&(o[i]=gn(a));return{enabled:n.enabled,days:s.map(gn),exceptions:o}}function Fe(t,e){return e.weekday!==null&&e.dates.has(f(t))}function _e(t,e){return Fe(t,e)?e.dates.get(f(t))??null:null}function Se(t,e,n){let s=Fe(e,n)?n.weekday:x(e);return t.days[s]??[]}function We(t,e,n){return t.exceptions[f(e)]??Se(t,e,n)}function _s(t,e,n){for(let s=1;s<=7;s++){let r=We(t,k(e,-s),n),o=r[r.length-1];if(o)return o}return null}function ft(t,e,n){let s=[],r=0,o=_s(t,e,n);for(let i of We(t,e,n)){let a=I(i.t);a>r&&s.push({from:r,to:a,slot:o}),r=Math.max(r,a),o=i}return s.push({from:r,to:1440,slot:o}),s.filter(i=>i.to>i.from)}function bn(t,e,n){let s=je(e),r=ft(t,e,n).find(a=>s>=a.from&&s<a.to),o=We(t,e,n).find(a=>I(a.t)>s)??null,i=0;for(let a=1;a<=7&&!o;a++){let c=We(t,k(e,a),n);c[0]&&(o=c[0],i=a)}return{current:r?.slot??null,next:o,nextDay:i}}function F(t,e){let n=K(e);return t.filter(s=>s.end>n).sort((s,r)=>s.start.localeCompare(r.start))}function ke(t,e){let n=K(e);return t.find(s=>s.start<=n&&n<s.end)??null}var te=(t,e)=>t.temps[e]??t.temp;function qe(t,e){let n=`${f(e)}T00:00`,s=`${f(k(e,1))}T00:00`;if(!(t.start<s&&t.end>n))return null;let r=t.start>n?I(t.start.slice(11)):0,o=t.end<s?I(t.end.slice(11)):1440;return o>r?{from:r,to:o}:null}function vn(t,e,n){let s=r=>{let o=e.indexOf(r);return o<0?Number.MAX_SAFE_INTEGER:o};return[...t].sort((r,o)=>s(r)-s(o)||n(r).localeCompare(n(o),"de"))}function xn(t,e,n){let s=[...t],r=s.indexOf(e),o=n==="top"?0:r+n;return r<0||o<0||o>=s.length||r===o||(s.splice(r,1),s.splice(o,0,e)),s}function q(t,e){t.run(()=>t.api.setSettings(e))}var Ae=t=>!t.isAdmin;function M(t,e,n){let s=t.data?.settings[e]??!1;return l`<button
    class="switch ${s?"on":""}"
    role="switch"
    aria-checked=${s?"true":"false"}
    aria-label=${n}
    ?disabled=${Ae(t)}
    @click=${()=>{q(t,{[e]:!s})}}
  >
    <span></span>
  </button>`}function Ye(t,e,n){let s=t.data?.settings[e];return l`<div class="seg-ctl wrap">
    ${n.map(([r,o])=>l`<button
          class=${r===s?"on":""}
          aria-pressed=${r===s?"true":"false"}
          ?disabled=${Ae(t)}
          @click=${()=>{q(t,{[e]:r})}}
        >
          ${o}
        </button>`)}
  </div>`}function C(t,e,n,s,r,o){let i=t.data?.settings[e]??0,a=c=>{let d=Math.round((i+c)*10)/10;q(t,{[e]:Math.max(r,Math.min(o,d))})};return l`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Ae(t)}
      @click=${()=>{a(-s)}}
    >
      −
    </button>
    <span class="tnow">${Number.isInteger(s)?i.toFixed(0):$(i)} ${n}</span>
    <button
      aria-label="mehr"
      ?disabled=${Ae(t)}
      @click=${()=>{a(s)}}
    >
      +
    </button>
  </div>`}function le(t,e,n,s,r){let o=t.data?.settings[e]??"",i=[...n];return o&&!i.some(a=>a.value===o)&&i.unshift({value:o,label:`${o} (nicht gefunden)`}),l`<select
    class="wide"
    ?disabled=${Ae(t)}
    @change=${a=>{let c=a.target;c.blur(),r?r(c.value):q(t,{[e]:c.value})}}
  >
    <option value="" ?selected=${!o}>${s}</option>
    ${i.map(a=>l`<option value=${a.value} ?selected=${a.value===o}>${a.label}</option>`)}
  </select>`}var Ss=5,ks=25,$n=.5,As=400,yn=t=>Math.max(Ss,Math.min(ks,Math.round(t*10)/10));function Es(t){let e=k(t.now,1);t.absenceDraft={id:"",name:"",start:`${f(e)}T08:00`,end:`${f(k(e,3))}T18:00`,temp:16,temps:{},isNew:!0},t.absenceError=null,t.showAbsences=!0,t.requestUpdate()}async function Rs(t){let e=t.absenceDraft;e&&(e.start<e.end?e.end<=K(t.now)?t.absenceError="Das Ende liegt in der Vergangenheit.":await t.run(()=>t.api.setAbsence({...e,name:e.name.trim()},e.isNew))&&(t.absenceDraft=null):t.absenceError="Das Ende muss nach dem Beginn liegen.",t.requestUpdate())}function wn(t,e,n=!1){return l`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{e(-$n)}}
    >
      −
    </button>
    <span class="tnow">${$(t)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{e($n)}}
    >
      +
    </button>
  </span>`}function _n(t,e,n){let[s="",r="00:00"]=e[n].split("T"),[o="00",i="00"]=r.split(":"),a=(p,u,h)=>{e[n]=`${p}T${u}:${h}`,t.absenceError=null,t.requestUpdate()},c=new Set(Array.from({length:As},(p,u)=>f(k(t.now,u))));c.add(s);let d=new Set(Array.from({length:12},(p,u)=>w(u*5)));return d.add(i),l`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${p=>{a(p.target.value,o,i)}}
    >
      ${[...c].sort().map(p=>{let u=R(p);return l`<option value=${p} ?selected=${p===s}>
          ${_[x(u)]} ${A(u)}${u.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${p=>{a(s,p.target.value,i)}}
    >
      ${Array.from({length:24},(p,u)=>l`<option ?selected=${w(u)===o}>${w(u)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${p=>{a(s,o,p.target.value)}}
    >
      ${[...d].sort().map(p=>l`<option ?selected=${p===i}>${p}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Ts(t,e){let n=t.entities.map(s=>{let r=e.temps[s]!==void 0,o=!!t.data?.rooms[s];return l`<div class="srow uroom">
      <span
        >${t.name(s)}${o?m:l` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${r?l`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{e.temps=Object.fromEntries(Object.entries(e.temps).filter(([i])=>i!==s)),t.requestUpdate()}}
              >
                ↺
              </button>`:m}
        ${wn(te(e,s),i=>{e.temps={...e.temps,[s]:yn(te(e,s)+i)},t.requestUpdate()},!r)}
      </span>
    </div>`});return l`<div class="ueditor">
    <div class="shead">${e.isNew?"Neue Abwesenheit":"Abwesenheit bearbeiten"}</div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        value=${e.name}
        @input=${s=>{e.name=s.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${_n(t,e,"start")}</div>
    <div class="srow col"><span>Bis</span>${_n(t,e,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${wn(e.temp,s=>{e.temp=yn(e.temp+s),t.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${t.absenceError?l`<div class="alert">${t.absenceError}</div>`:m}
    <div class="chips">
      <button class="primary" @click=${()=>{Rs(t)}}>
        ${e.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{t.absenceDraft=null,t.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function Sn(t,e){let n=K(t.now),s=F(e.absences,t.now),r=t.absenceDraft,o=s.map(i=>{let a=i.start<=n,c=Object.keys(i.temps).length;return l`<div class="urow ${a?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>🧳 ${i.name||"Abwesenheit"}</b>
          <span class="badge ${a?"away":"muted"}">${a?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${ee(i.start)} – ${ee(i.end)} · ${$(i.temp)}
          °C${c?` · ${c} Raum${c>1?"e":""} abweichend`:""}
        </div>
      </div>
      <div class="ubtns">
        <button
          class="ghost"
          @click=${()=>{t.absenceDraft={...structuredClone(i),isNew:!1},t.absenceError=null,t.requestUpdate()}}
        >
          Bearbeiten
        </button>
        <button
          class="ghost danger"
          @click=${()=>{(a||confirm(`Abwesenheit ${i.name?`„${i.name}“ `:""}löschen?`))&&(t.absenceDraft?.id===i.id&&(t.absenceDraft=null),t.run(()=>t.api.endAbsence(i.id)))}}
        >
          ${a?"Beenden":"Löschen"}
        </button>
      </div>
    </div>`});return l`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${r?m:l`<button
              class="primary small"
              @click=${()=>{Es(t)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${o.length?o:r?m:l`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${r?Ts(t,r):m}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${M(t,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesenheit automatisch erkennen“.
    </div>
  </div>`}function An(t){let e=t.data,n=t.now,s=e?F(e.absences,n):[],r=e?ke(e.absences,n):null,o=e?.entities.active,i=e?.entities.away;return l`<div class="top">
    <div class="h1">${t.config.title}</div>
    <div class="topctl">
      ${e?l`<button
                class="icon gear suit ${t.showAbsences?"on":""} ${r?"active":""}"
                title="Abwesenheit planen"
                aria-label="Abwesenheit planen"
                @click=${()=>{t.showAbsences=!t.showAbsences,t.requestUpdate()}}
              >
                🧳${s.length?l`<span class="cnt">${s.length}</span>`:m}
              </button>
              <button
                class="icon gear ${t.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{t.showSettings=!t.showSettings,t.requestUpdate()}}
              >
                ⚙
              </button>`:m}
      ${e&&i?l`<button
              class="pill ${e.away?"on away":""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${e.away?"true":"false"}
              @click=${()=>{t.run(()=>t.api.toggle(i))}}
            >
              ${e.away?"🚪 Abwesend":"🏠 Zuhause"}
            </button>`:m}
      ${e&&o?l`<button
              class="switch big-switch ${e.active?"on":""}"
              role="switch"
              aria-checked=${e.active?"true":"false"}
              aria-label="Heizplan aktiv"
              title="Heizplan global ${e.active?"aus":"ein"}schalten"
              @click=${()=>{t.run(()=>t.api.toggle(o))}}
            >
              <span></span>
            </button>`:m}
    </div>
  </div>`}function kn(t,e,n=""){return l`<div class="alert ${n}">
    <span>${t}</span>
    <button class="icon" aria-label="Schließen" @click=${e}>✕</button>
  </div>`}var Cs={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function Ps(t,e){let n=[t.away_source?Cs[t.away_source]??t.away_source:"",t.away_since?`seit ${ae(t.away_since,e)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function En(t,e){let n=t.now,s=Object.keys(e.thermostats_offline),r=ke(e.absences,n);return l`
    ${t.connectionError?l`<div class="alert">${t.connectionError}</div>`:m}
    ${e.mode==="observe"?l`<div class="alert info">
            Beobachtungsmodus: Heizplan berechnet die Vorgaben nur, das YAML-Paket steuert die
            Thermostate. Umschalten in den Optionen der Integration.
          </div>`:m}
    ${e.legacy_blocking?l`<div class="alert">
            ⚠ Die Automation des YAML-Pakets ist noch eingeschaltet – Heizplan setzt keine
            Thermostate, bis sie aus ist.
          </div>`:m}
    ${t.info?kn(t.info,()=>{t.info=null,t.requestUpdate()},"ok"):m}
    ${t.error?kn(t.error,()=>{t.error=null,t.requestUpdate()}):m}
    ${s.length?l`<div class="alert">
            <span
              >⚠ Nicht erreichbar:
              ${s.map((o,i)=>l`${i?", ":""}<b>${t.name(o)}</b> (seit
                    ${ae(e.thermostats_offline[o]??"",n)})`)}
              – Batterie/Funk prüfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da
              ist.</span
            >
          </div>`:m}
    ${e.orphaned.length?l`<div class="alert">
            ⚠ Thermostat fehlt: ${e.orphaned.join(", ")} – siehe Reparaturen in den
            Einstellungen.
          </div>`:m}
    ${e.active?m:l`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${r?l`<div class="alert info">
            <span
              >🧳 Geplante Abwesenheit${r.name?` „${r.name}“`:""} bis
              ${ee(r.end)} – Räume mit Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{t.run(()=>t.api.endAbsence(r.id))}}
            >
              Jetzt beenden
            </button>
          </div>`:m}
    ${e.away&&!r?l`<div class="alert info">
            ${Ps(e,n)} – alle Räume mit Plan sind abgesenkt. Sobald jemand
            heimkommt${e.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:m}
    ${!e.away&&e.away_due?l`<div class="alert info">
            Niemand zu Hause – ab ${ae(e.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:m}
  `}var zs={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Tn=20,Rn=(t,e)=>Math.max(t.config.min_temp,Math.min(t.config.max_temp,Math.round(e*10)/10));function Os(t){let e=new Set(Array.from({length:12},(n,s)=>w(s*5)));return e.add(t),[...e].sort()}function Ee(t,e,n,s){let r=t.editSlots(e);s?r[n]=s:r.splice(n,1),Ke(r),t.requestUpdate()}function Ds(t,e,n,s){let r=Me(t.hass,e),o=t.presetTemps(e),[i="00",a="00"]=n.t.split(":"),c=(p,u)=>{Ee(t,e,s,{...n,t:`${p}:${u}`})},d=p=>{E(n)||Ee(t,e,s,{t:n.t,temp:Rn(t,n.temp+p)})};return l`<div class="slot">
    <span class="dot" style="background:${X(n,t.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${p=>{c(p.target.value,a)}}
      >
        ${Array.from({length:24},(p,u)=>l`<option ?selected=${w(u)===i}>${w(u)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${p=>{c(i,p.target.value)}}
      >
        ${Os(a).map(p=>l`<option ?selected=${p===a}>${p}</option>`)}
      </select>
      <span class="uhr">Uhr</span>
    </span>
    ${r.length?l`<select
            class="kind"
            aria-label="Art"
            @change=${p=>{let u=p.target.value;Ee(t,e,s,u==="__temp"?{t:n.t,temp:E(n)?Tn:n.temp}:{t:n.t,preset:u})}}
          >
            <option value="__temp" ?selected=${!E(n)}>Temperatur</option>
            ${r.map(p=>l`<option value=${p} ?selected=${E(n)&&n.preset===p}>
                  ${z({t:"",preset:p},o)}
                </option>`)}
          </select>`:m}
    ${E(n)?m:l`<div class="stepper">
            <button
              aria-label="kälter"
              @click=${()=>{d(-t.config.step)}}
            >
              −
            </button>
            <input
              class="tval"
              inputmode="decimal"
              aria-label="Temperatur"
              value=${$(n.temp)}
              @change=${p=>{let u=parseFloat(p.target.value.replace(",","."));Number.isNaN(u)?t.requestUpdate():Ee(t,e,s,{t:n.t,temp:Rn(t,u)})}}
            /><span class="unit">°C</span>
            <button
              aria-label="wärmer"
              @click=${()=>{d(t.config.step)}}
            >
              +
            </button>
          </div>`}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster löschen"
      @click=${()=>{Ee(t,e,s,null)}}
    >
      ✕
    </button>
  </div>`}function Hs(t,e){let n=t.editSlots(e),s=n[n.length-1],r=s?ie(Math.min(I(s.t)+60,1439)):"12:00";n.push(s&&E(s)?{t:r,preset:s.preset}:{t:r,temp:s&&!E(s)?s.temp:Tn}),Ke(n),t.requestUpdate()}function Ns(t,e,n){let s=t.copyTargets[e]??=new Set;return l`<div class="copy">
    <span class="lbl">${_[n]} kopieren nach</span>
    <div class="chips">
      ${_.map((r,o)=>l`<button
            class="chip ${s.has(o)?"on":""}"
            ?disabled=${o===n}
            @click=${()=>{s.has(o)?s.delete(o):s.add(o),t.requestUpdate()}}
          >
            ${r}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(zs).map(([r,o])=>l`<button
            class="chip"
            @click=${()=>{t.copyTargets[e]=new Set(o.filter(i=>i!==n)),t.requestUpdate()}}
          >
            ${r}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!s.size}
        @click=${()=>{let r=t.draft(e),o=r.days[n]??[];for(let i of s)r.days[i]=we(o);t.copyTargets[e]=new Set,t.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function bt(t,e,n){let s=t.edit[e];if(!s)return l``;let r=t.now,{day:o}=s,i=s.date!==null,a=s.date?R(s.date):D(o,r),c=f(D(o,r))===f(a),d=_e(a,t.holidays),p=i?n.exceptions[s.date??""]??Se(n,a,t.holidays):n.days[o]??[],u=c?l`<div class="seg-ctl">
        <button
          class=${i?"":"on"}
          aria-pressed=${i?"false":"true"}
          @click=${()=>{t.edit[e]={day:o,date:null},t.requestUpdate()}}
        >
          Jeden ${W[o]}
        </button>
        <button
          class=${i?"on":""}
          aria-pressed=${i?"true":"false"}
          @click=${()=>{t.openEdit(e,o,f(D(o,r)))}}
        >
          Nur ${$e(a,r)}
        </button>
      </div>`:l`<div class="ed-title">
        Ausnahme ${W[x(a)]}, ${A(a)}${a.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{t.edit[e]=null,t.requestUpdate()}}
        >
          ✕
        </button>
      </div>`,h=i?l`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${W[x(a)]},
          ${A(a)}${d?` (Feiertag: ${d})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="ghost danger"
            @click=${()=>{let g=s.date??"",v=t.draft(e).exceptions;delete v[g],t.edit[e]=f(D(o,r))===g?{day:o,date:null}:null,t.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Ns(t,e,o);return l`<div class="editor ${i?"ex":""}">
    ${u}
    ${!i&&t.holidays.weekday===o?l`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:m}
    ${p.length?p.map((g,v)=>Ds(t,e,g,v)):l`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="ghost"
      @click=${()=>{Hs(t,e)}}
    >
      + Zeitfenster
    </button>
    ${h}
  </div>`}function Cn(t,e,n){let s=t.edit[e],r=Object.keys(n.exceptions).sort(),o=t.now,i=Array.from({length:60},(c,d)=>k(o,d)).filter(c=>!r.includes(f(c))),a=s?.date&&f(D(s.day,o))!==s.date;return l`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${r.length?r.map(c=>l`<button
                  class="chip exchip ${s?.date===c?"on":""}"
                  @click=${()=>{t.openEdit(e,x(R(c)),c)}}
                >
                  ★ ${$e(R(c),o)}
                </button>`):l`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${c=>{let d=c.target,p=d.value;d.value="",p&&t.openEdit(e,x(R(p)),p)}}
      >
        <option value="">+ Datum wählen …</option>
        ${i.map(c=>l`<option value=${f(c)}>
              ${_[x(c)]}, ${A(c)}${Fe(c,t.holidays)?" 🎉":""}
            </option>`)}
      </select>
    </div>
    ${a?bt(t,e,n):m}`}var Pn=864e5,zn=t=>((t.getHours()*60+t.getMinutes())*60+t.getSeconds())*1e3;function Ms(t){return t-zn(O(t))-6*Pn}function Us(t,e,n){let s={},r=(c,d)=>{let p=Math.max(c,e);for(;p<d;){let u=O(p),h=Pn-zn(u),g=Math.min(d,p+Math.max(h,1e3)),v=f(u);s[v]=(s[v]??0)+(g-p),p=g}},o=null,i=!1,a=null;for(let c of t){let d=c.lu!==void 0?c.lu*1e3:Date.parse(c.last_updated??c.last_changed??""),p=c.a??c.attributes;p&&"hvac_action"in p&&(a=p.hvac_action);let u=c.s??c.state??"",h=a==="heating"&&!ve.includes(u)&&u!=="off";o!==null&&i&&r(o,d),o=d,i=h}return o!==null&&i&&r(o,n),{days:s,rows:t.length}}function On(t,e){return Array.from({length:7},(n,s)=>{let r=k(e,s-6);return{date:r,ms:t.days[f(r)]??0}})}async function Dn(t,e,n){let s=Ms(n),r=await t.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[e],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return Us(r[e]??[],s,n)}var Ls=600*1e3,js=3600*1e3;function Hn(t,e){let n=t.stats[e];!t.hass||n&&(n.loading||Date.now()-n.at<Ls)||(t.stats[e]={...n,loading:!0,at:n?.at??0},Dn(t.hass,e,Date.now()).then(s=>{t.stats[e]={loading:!1,at:Date.now(),stats:s},t.requestUpdate()},s=>{t.stats[e]={loading:!1,at:Date.now(),error:j(s)},t.requestUpdate()}))}function Nn(t,e){let n=t.stats[e];if(n?.error)return l`<div class="stats sub">🔥 Heizdauer nicht verfügbar (${n.error})</div>`;let s=n?.stats;if(!s)return l`<div class="stats sub">🔥 Heizdauer wird geladen …</div>`;if(!s.rows)return l`<div class="stats sub">
      🔥 Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let r=On(s,t.now),o=Math.max(...r.map(d=>d.ms),js),i=r.reduce((d,p)=>d+p.ms,0),a=B({t:"00:00",temp:22},t.scheme),c=r[r.length-1]?.ms??0;return l`<div class="stats">
    <div class="stxt">
      🔥 Heizdauer heute <b>${ye(c)}</b> · 7 Tage <b>${ye(i)}</b>
      <span class="sub">(Ø ${ye(i/7)}/Tag)</span>
    </div>
    <div class="sbars">
      ${r.map((d,p)=>{let u=Math.round(d.ms/o*100);return l`<div
          class="sbar"
          title="${W[x(d.date)]}, ${A(d.date)}: ${ye(d.ms)}"
        >
          <div
            class="sfill ${p===6?"today":""}"
            style="height:${Math.max(u,d.ms?4:0)}%;background:${a}"
          ></div>
          <span>${_[x(d.date)]}</span>
        </div>`})}
    </div>
  </div>`}var Mn={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Un=t=>(...e)=>({_$litDirective$:t,values:e}),Ve=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,n,s){this._$Ct=e,this._$AM=n,this._$Ci=s}_$AS(e,n){return this.update(e,n)}update(e,n){return this.render(...n)}};var Ln="important",Bs=" !"+Ln,vt=Un(class extends Ve{constructor(t){if(super(t),t.type!==Mn.ATTRIBUTE||t.name!=="style"||t.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(t){return Object.keys(t).reduce((e,n)=>{let s=t[n];return s==null?e:e+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(t,[e]){let{style:n}=t.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(e)),this.render(e);for(let s of this.ft)e[s]==null&&(this.ft.delete(s),s.includes("-")?n.removeProperty(s):n[s]=null);for(let s in e){let r=e[s];if(r!=null){this.ft.add(s);let o=typeof r=="string"&&r.endsWith(Bs);s.includes("-")||o?n.setProperty(s,o?r.slice(0,-11):r,o?Ln:""):n[s]=r}}return N}});var xt=t=>`${t/1440*100}%`,Ws=[3,6,9,12,15,18,21],Ks=t=>Math.max(200,t-(t<560?76:110));function $t(t,e,n,s,{live:r,grid:o}){let i=t.now,a=je(i),c=t.scheme,d=t.presetTemps(e),p=Ks(t.width),h=!!t.data?.rooms[e]?F(t.data?.absences??[],i):[],g=K(i),v=r&&h.some(b=>b.start<=g&&g<b.end),y=ft(n,s,t.holidays).map(b=>{let T=(b.to-b.from)/1440*100,V=T/100*p,U=z(b.slot,d),ne=r&&!v&&a>=b.from&&a<b.to,ce=Gt(b.slot,d).find(es=>ut(es,V))??"",pe=b.from>0&&o&&ut("00:00",V,5.6)?ie(b.from):"",St=ne&&b.slot?B(b.slot,c):X(b.slot,c),kt=xe(St),Qn=["seg",b.slot?"":"none",b.slot&&E(b.slot)?"pre":"",kt==="#fff"?"":"dark",r?ne?"cur":"rest":""].join(" "),In=b.to===1440?"24:00":ie(b.to);return l`<div
      class=${Qn}
      style=${vt({left:xt(b.from),width:`${T}%`,background:St,color:kt})}
      title="${ie(b.from)}–${In} · ${U}${ne?" (jetzt)":""}"
    >
      ${ce?l`<span class="sl"
              >${pe?l`<small>${pe}</small>`:m}<b>${ce}</b></span
            >`:m}
    </div>`}),S=h.map(b=>{let T=qe(b,s);if(!T)return m;let V=(T.to-T.from)/1440*100,U=te(b,e),ne=r&&b.start<=g&&g<b.end,ce=ne?B({t:"00:00",temp:U},c):X({t:"00:00",temp:U},c),pe=xe(ce);return l`<div
      class="seg uov ${pe==="#fff"?"":"dark"} ${ne?"cur":""}"
      style=${vt({left:xt(T.from),width:`${V}%`,backgroundColor:ce,color:pe})}
      title="🧳 ${b.name||"Abwesenheit"} · ${$(U)} °C"
    >
      ${V>9?l`<span>🧳 ${$(U)}°</span>`:m}
    </div>`});return l`<div class="bar ${r?"live":""} ${o?"big":""}">
    ${y}${S}
    ${o?Ws.map(b=>l`<i class="gl ${b%6?"":"maj"}" style="left:${b/24*100}%"></i>`):m}
    ${r?l`<div class="now" style="left:${xt(a)}"></div>`:m}
  </div>`}function yt(t){return l`<div class="row ruler ${t?"top":""}">
    <span class="dn"></span>
    <div class="ticks2">
      ${Array.from({length:9},(e,n)=>l`<span class="${n%2?"minor":""}" style="left:${n/8*100}%"
            >${w(n*3)}</span
          >`)}
    </div>
  </div>`}function Bn(t,e){return t&&(t.until===null||new Date(t.until).getTime()>e)?t:null}function jn(t,e){return l`<span class="curpill" style="background:${e};color:${xe(e)}">${t}</span>`}function Fs(t,e,n){let s=t.data,o=t.hass?.states[e],i=s?.rooms[e],a=t.now;if(!s||!o)return l``;if(ve.includes(o.state))return l`<span class="badge offline"
      >⚠ nicht erreichbar seit ${ae(o.last_changed,a)}</span
    >`;if(!i)return l`<span class="badge muted">kein Plan</span>`;if(!i.enabled)return l`<span class="badge muted">pausiert</span>`;let c=Bn(s.overrides[e],Date.now()),d=l`<button
    class="link"
    @click=${()=>{t.run(()=>t.api.resetOverride(e),e)}}
  >
    ${c?.kind==="boost"?"Beenden":"Zurück zum Plan"}
  </button>`;if(c?.kind==="boost")return l`<span class="badge boost">🚀 Boost bis ${Q(c.until??"")}</span
      >${d}`;if(c){let y="bis Zurücksetzen";if(c.until!==null){let S=O(c.until);y=`bis ${f(S)===f(a)?"":`${_[x(S)]} `}${Q(c.until)}`}return l`<span class="badge hand">✋ Manuell ${y}</span>${d}`}let p=ke(s.absences,a);if(p){let y=te(p,e);return l`<span class="badge away">🧳 bis ${ee(p.end)}</span>${jn(`${$(y)}°`,B({t:"00:00",temp:y},t.scheme))}`}if(s.away)return l`<span class="badge away">Abwesend</span>`;let{current:u,next:h,nextDay:g}=bn(n,a,t.holidays),v=t.presetTemps(e);return l`${jn(z(u,v),B(u,t.scheme))}<span class="sub"
      >${h?`→ ${g?`${_[x(k(a,g))]} `:"ab "}${h.t} ${z(h,v)}`:""}</span
    >`}function Wn(t,e){let n=t.data,s=n?.rooms[e],r=ve.includes(t.hass?.states[e]?.state??""),o=Bn(n?.overrides[e],Date.now());return!!s?.enabled&&n?.mode==="control"&&!r&&o?.kind!=="boost"}function qs(t,e){let n=t.hass?.states[e],s=Me(t.hass,e),r=t.presetTemps(e),o=n?.attributes.preset_mode??"none",i=t.data?.settings.boost_minutes??30,a=c=>{let d=Number(n?.attributes.temperature);if(Number.isNaN(d))return;let p=Math.max(t.config.min_temp,Math.min(t.config.max_temp,Math.round((d+c)*10)/10));t.run(()=>t.api.setTemperature(e,p))};return l`<div class="nowctl">
    <span class="lbl">Jetzt manuell:</span>
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${()=>{a(-t.config.step)}}
      >
        −
      </button>
      <span class="tnow"
        ><span class="live-tgt">${$(n?.attributes.temperature)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${()=>{a(t.config.step)}}
      >
        +
      </button>
    </div>
    ${s.length?l`<select
            aria-label="Preset"
            @change=${c=>{let d=c.target;d.blur(),t.run(()=>t.api.setPreset(e,d.value))}}
          >
            ${["none",...s].map(c=>l`<option value=${c} ?selected=${o===c}>
                  ${c==="none"?oe(c):z({t:"",preset:c},r)}
                </option>`)}
          </select>`:m}
    ${Wn(t,e)?l`<button
            class="chip"
            @click=${()=>{t.run(()=>t.api.boost(e),e)}}
          >
            🚀 Boost ${i.toFixed(0)} min
          </button>`:m}
  </div>`}function Ys(t,e,n,s){let r=t.now,o=t.edit[e],i=t.data?.rooms[e],a=!!t.drafts[e],c=i?F(t.data?.absences??[],r):[],d=k(r,1),p=t.busy[e]??!1;return l`<div class="week">
    ${Nn(t,e)} ${qs(t,e)} ${yt(!0)}
    ${_.map((u,h)=>{let g=D(h,r),v=f(g),y=h===x(r),S=n.exceptions[v]!==void 0,b=_e(g,t.holidays),T=!!o&&o.day===h&&(o.date===null||o.date===v),V=c.some(U=>qe(U,g));return l`<div
          class="row ${y?"today":""} ${T?"sel":""} ${S?"hasex":""} ${b&&!S?"hol":""}"
          @click=${()=>{T?(t.edit[e]=null,t.requestUpdate()):t.openEdit(e,h,S?v:null)}}
        >
          <span
            class="dn"
            title="${W[h]}, ${A(g)}${S?" – Ausnahme":""}${b?` – ${b}`:""}"
            >${u}<small>${g.getDate()}.</small>${S?"★":b?"🎉":""}${V?"🧳":""}</span
          >${$t(t,e,n,g,{live:y,grid:!0})}
        </div>
        ${T?bt(t,e,n):m}`})}
    ${yt(!1)} ${Cn(t,e,n)}
    <div class="actions">
      <button
        class="ghost"
        @click=${()=>{t.openEdit(e,x(r),f(r))}}
      >
        ${n.exceptions[f(r)]?"★ ":""}Nur heute anpassen
      </button>
      <button
        class="ghost"
        @click=${()=>{t.openEdit(e,x(d),f(d))}}
      >
        ${n.exceptions[f(d)]?"★ ":""}Nur morgen anpassen
      </button>
      <select
        aria-label="Wochenplan übernehmen"
        @change=${u=>{let h=u.target;h.value&&(t.draft(e).days=structuredClone(t.plan(h.value).days)),h.value="",t.requestUpdate()}}
      >
        <option value="">Wochenplan übernehmen von …</option>
        ${s.filter(u=>u!==e).map(u=>l`<option value=${u}>${t.name(u)}</option>`)}
      </select>
      <span class="spacer"></span>
      ${i&&t.isAdmin?l`<button
              class="ghost danger"
              @click=${()=>{confirm(`Plan für ${t.name(e)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`)&&(delete t.drafts[e],t.save(e,null))}}
            >
              Plan löschen
            </button>`:m}
      ${a?l`<button
              class="ghost"
              @click=${()=>{delete t.drafts[e],t.edit[e]=null,t.requestUpdate()}}
            >
              Verwerfen
            </button>`:m}
      <button
        class="primary savebtn"
        ?disabled=${!(a||!i)||p}
        @click=${()=>{t.save(e,t.drafts[e]??n)}}
      >
        ${p?"Speichert …":i?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}function Kn(t,e,n){let s=t.hass?.states[e];if(!s||!t.data)return l``;let r=t.data.rooms[e],o=t.plan(e),i=!!t.drafts[e],a=!!t.expanded[e],c=t.now,d=r?.enabled??!1,p=s.attributes.hvac_action==="heating",u=s.attributes.preset_mode??"none",h=o.exceptions[f(c)]!==void 0,g=_e(c,t.holidays),v=t.data.settings.boost_minutes,y=()=>{t.expanded[e]=!a,t.requestUpdate()};return l`<div
    class="room ${a?"open":""} ${r&&!d?"paused":""}"
    data-room=${e}
  >
    <div class="head">
      <div class="title" @click=${y}>
        <span class="act ${p?"heating":""}">🔥</span>
        <div class="tt">
          <div class="name">
            ${t.name(e)}${i?l` <span class="badge warn">ungespeichert</span>`:m}${h?l` <span class="badge ex">★ heute geändert</span>`:g&&r?l` <span class="badge ex">🎉 ${g}</span>`:m}${s.attributes.window_open?l` <span class="badge win">🪟 Fenster offen</span>`:m}
          </div>
          <div class="status">${Fs(t,e,o)}</div>
        </div>
      </div>
      <div class="temps" @click=${y}>
        <span class="big">${$(s.attributes.current_temperature)}°</span>
        <span class="sub"
          >Soll
          ${$(s.attributes.temperature)}°${u!=="none"?` · ${oe(u)}`:""}</span
        >
      </div>
      ${Wn(t,e)?l`<button
              class="icon boostbtn head-only"
              title="Boost für ${v.toFixed(0)} min"
              aria-label="Boost"
              @click=${()=>{t.run(()=>t.api.boost(e),e)}}
            >
              🚀
            </button>`:m}
      <button
        class="switch ${d?"on":""}"
        role="switch"
        aria-checked=${d?"true":"false"}
        aria-label="Plan aktiv"
        ?disabled=${!r}
        title=${r?d?"Plan pausieren":"Plan aktivieren":"Erst Plan anlegen"}
        @click=${()=>{let S=t.stored(e);if(!S)return;S.enabled=!S.enabled;let b=t.drafts[e];b&&(b.enabled=S.enabled),t.save(e,S)}}
      >
        <span></span>
      </button>
      <button class="icon chev" aria-label=${a?"zuklappen":"aufklappen"} @click=${y}>
        ${a?"▴":"▾"}
      </button>
    </div>
    ${a?Ys(t,e,o,n):l`<div class="mini" @click=${y}>
            ${$t(t,e,o,c,{live:!0,grid:!1})}
          </div>`}
  </div>`}var Ze=t=>typeof t=="object"&&t!==null&&!Array.isArray(t);function Fn(t){if("heizplan_backup"in t&&Ze(t.plans))return{kind:"legacy",rooms:Object.keys(t.plans).filter(n=>n.startsWith("climate.")),time:typeof t.zeit=="string"?t.zeit:null};let e="version"in t&&Ze(t.data)?t.data:t;return Ze(e.rooms)?{kind:"export",rooms:Object.keys(e.rooms),time:null}:null}function qn(t){try{let e=JSON.parse(t);return Ze(e)?e:null}catch{return null}}function Yn(t){let e=qn(t.trim());if(e){let n=Fn(e);return n?{...n,payload:{data:e}}:null}for(let n of t.split(/\r?\n/).reverse()){let s=n.indexOf("{");if(s<0)continue;let r=qn(n.slice(s)),o=r?Fn(r):null;if(o)return{...o,payload:{text:t}}}return null}var Vs={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function Zs(t,e,n){let s=r=>r?"an":"aus";switch(t){case"abw":return`${s(e.presence_auto)} · ${e.away_delay_minutes} min`;case"man":return Vs[e.override_mode]??`${$(e.override_hours)} h`;case"pre":return e.preheat?`an · ${$(e.preheat_km)} km`:"aus";case"win":{let r=[e.window_notice?"Fenster":"",e.outage_notice?"Ausfall":""].filter(Boolean);return r.length?r.join(" · "):"aus"}case"ft":return e.holidays?`an · wie ${_[e.holiday_weekday]??""}`:"aus";case"boost":return`${e.boost_minutes} min`;case"bak":return e.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function Gs(t,e){return t.groups[e]??=t.width>=600,t.groups[e]}function Y(t,e,n,s,r){let o=Gs(t,n);return l`<div class="sgroup ${o?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${o?"true":"false"}
      @click=${()=>{t.groups[n]=!o,t.requestUpdate()}}
    >
      <span>${s}</span><span class="sinfo">${Zs(n,e.settings,e.order)}</span
      ><span class="gchev">▾</span>
    </button>
    <div class="sbody">${r}</div>
  </div>`}function Js(t,e){let n=t.hass,s=n?Le(n):[],r=e.persons.filter(a=>s.includes(a)),o=r.length?r:s,i=a=>{let c=o.includes(a)?o.filter(d=>d!==a):[...o,a];c.length&&q(t,{persons:c.length===s.length?[]:c})};return l`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${M(t,"presence_auto","Abwesenheit automatisch erkennen")}
    </div>
    <div class="srow col ${e.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${s.length?s.map(a=>{let c=o.includes(a);return l`<button
                  class="chip person ${c?"on":""}"
                  title=${c?"zählt für Abwesenheit":"wird ignoriert"}
                  ?disabled=${!t.isAdmin}
                  @click=${()=>{i(a)}}
                >
                  <span class="pdot ${n?.states[a]?.state==="home"?"home":""}"></span>${n?.states[a]?.attributes.friendly_name??a}
                </button>`}):l`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${r.length?m:l`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${e.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${C(t,"away_delay_minutes","min",5,0,240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${Ye(t,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${e.away_mode==="temperature"?l`<div class="srow">
            <span>Absenktemperatur</span>${C(t,"away_temperature","°C",.5,5,22)}
          </div>`:m}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function Xs(t,e){return l`
    <div class="srow col">
      <span>Gilt</span>${Ye(t,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${e.override_mode==="duration"?l`<div class="srow">
            <span>Dauer</span>${C(t,"override_hours","h",.5,.5,48)}
          </div>`:m}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function Qs(t,e){let n=t.hass,s=n?rn(n):[],r=s.map(c=>({value:c,label:n?.states[c]?.attributes.friendly_name??c})),o=n?.states[e.preheat_sensor],i=e.preheat_sensor?e.preheat_direction_sensor||(n?mt(n,e.preheat_sensor):""):"",a=n?.states[i]?.state;return l`
    <div class="srow">
      <span>Aktiv</span>${M(t,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${e.presence_auto?m:l`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`}
    <div class="srow col ${e.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${le(t,"preheat_sensor",r,"– bitte wählen –",c=>{q(t,{preheat_sensor:c,preheat_direction_sensor:c&&n?mt(n,c):""})})}
      ${o?l`<span class="sub"
              >Nächste Person: ${o.state} ${o.attributes.unit_of_measurement??""} ·
              ${Zt[a??""]??a??"–"}</span
            >`:s.length?m:l`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${i?l`<span class="sub">Richtung: <code>${i}</code></span>`:m}
    </div>
    <div class="srow ${e.preheat?"":"dim"}">
      <span>Heizen ab</span>${C(t,"preheat_km","km",.5,.5,50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function Is(t,e){let n=t.hass,s=n?an(n):[],r=n?ln(n):[],o=n?.states[e.outdoor_sensor],i=o?e.outdoor_sensor.startsWith("weather.")?o.attributes.temperature:o.state:void 0;return l`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${le(t,"notify_action",n?on(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(a=>{let c=e.notify_entities.includes(a.value);return l`<button
                  class="chip ${c?"on":""}"
                  ?disabled=${!t.isAdmin}
                  @click=${()=>{q(t,{notify_entities:c?e.notify_entities.filter(d=>d!==a.value):[...e.notify_entities,a.value]})}}
                >
                  ${a.label}
                </button>`}):l`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">🪟 Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${M(t,"window_notice","Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${e.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${C(t,"window_minutes","min",1,1,120)}
    </div>
    <div class="srow ${e.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span
      >${C(t,"window_snooze_minutes","min",5,5,120)}
    </div>
    <div class="srow col ${e.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${le(t,"outdoor_sensor",r,"keine – immer melden")}
      ${i!==void 0?l`<span class="sub">aktuell ${$(Number(i))} °C</span>`:m}
    </div>
    ${e.outdoor_sensor?l`<div class="srow ${e.window_notice?"":"dim"}">
            <span>Nur melden unter</span
            >${C(t,"window_outdoor_max","°C",1,-20,30)}
          </div>`:m}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">⚠ Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${M(t,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${e.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${C(t,"outage_minutes","min",15,15,720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function er(t,e){let n=e.settings,s=t.hass?cn(t.hass):[],r=f(t.now),o=Object.entries(e.holidays).filter(([i])=>i>=r).sort(([i],[a])=>i.localeCompare(a)).slice(0,4).map(([i,a])=>`${$e(R(i),t.now)} ${a}`).join(" · ");return l`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${M(t,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${le(t,"holiday_calendar",s,"– bitte wählen –")}
      ${s.length?m:l`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${Ye(t,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${o?l`<div class="sub">Nächste: ${o}</div>`:m}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function tr(t){return l`
    <div class="srow">
      <span>Dauer</span>${C(t,"boost_minutes","min",5,5,180)}
    </div>
    <div class="srow">
      <span>Temperatur</span>${C(t,"boost_temperature","°C",.5,15,30)}
    </div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function nr(t,e){if(Array.isArray(t.config.entities))return l`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=t.entities,s=(r,o)=>{t.setOrder(xn(n,r,o))};return l`<div class="olist">
      ${n.map((r,o)=>l`<div class="orow">
            <span class="onr">${o+1}</span><span class="oname">${t.name(r)}</span>
            <button
              class="icon"
              title="ganz nach oben"
              aria-label="ganz nach oben"
              ?disabled=${o===0}
              @click=${()=>{s(r,"top")}}
            >
              ⤒
            </button>
            <button
              class="icon"
              title="nach oben"
              aria-label="nach oben"
              ?disabled=${o===0}
              @click=${()=>{s(r,-1)}}
            >
              ↑
            </button>
            <button
              class="icon"
              title="nach unten"
              aria-label="nach unten"
              ?disabled=${o===n.length-1}
              @click=${()=>{s(r,1)}}
            >
              ↓
            </button>
          </div>`)}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!e.order.length} @click=${()=>{t.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}async function Vn(t,e){try{let n=await t.api.exportData(),s=JSON.stringify(n,null,e?void 0:2);if(e)try{await navigator.clipboard.writeText(s),t.info="Sicherung in die Zwischenablage kopiert."}catch{t.showPaste=!0,t.pasteText=s,t.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/json"})),r.download=`heizplan-sicherung-${f(t.now)}.json`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(r.href),r.remove()},1e3),t.info="Sicherung exportiert."}}catch(n){t.error=`Export fehlgeschlagen: ${j(n)}`}t.requestUpdate()}function Zn(t,e){t.importPreview=Yn(e),t.importSettings=!0,t.error=t.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",t.requestUpdate()}async function sr(t){let e=t.importPreview;if(e){t.importing=!0,t.requestUpdate();try{let n=await t.api.importData(e.payload,t.importSettings);t.info=`${n.rooms} Pläne wiederhergestellt${n.warnings.length?` (${n.warnings.join("; ")})`:""}.`,t.importPreview=null,t.drafts={}}catch(n){t.error=`Import fehlgeschlagen: ${j(n)}`}t.importing=!1,t.requestUpdate()}}function rr(t,e){let n=t.importPreview,s=new Set(t.entities),r=t.hass?pn(t.hass):[],o="";if(n?.time){let i=O(n.time);o=Number.isNaN(i.getTime())?n.time:` vom ${A(i)}${i.getFullYear()} ${Q(n.time)}`}return l`
    <div class="chips">
      <button class="chip" @click=${()=>{Vn(t,!1)}}>⬇ Exportieren</button>
      <button class="chip" @click=${()=>{Vn(t,!0)}}>⧉ Kopieren</button>
      ${t.isAdmin?l`<label class="chip filebtn"
              >⬆ Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${i=>{let a=i.target,c=a.files?.[0];a.value="",c&&c.text().then(d=>{Zn(t,d)})}}
            /></label>`:m}
    </div>
    ${t.isAdmin?l`<details ?open=${t.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export, Sicherungs-JSON oder Inhalt der Sicherungsdatei"
              .value=${t.pasteText}
              @input=${i=>{t.pasteText=i.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Zn(t,t.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:m}
    ${n?l`<div class="imp">
            <div><b>${n.rooms.length} Pläne</b>${o}</div>
            <div class="chips">
              ${n.rooms.map(i=>l`<span
                    class="chip ${s.has(i)?"":"missing"}"
                    title=${s.has(i)?"":"Thermostat aktuell nicht gefunden – wird trotzdem übernommen"}
                    >${s.has(i)?t.name(i):i}</span
                  >`)}
            </div>
            <div class="sub">
              Ersetzt alle Pläne, Ausnahmen und
              Abwesenheiten${t.importSettings?" und die Einstellungen":""} durch die
              Sicherung.
            </div>
            <label class="srow">
              <span>Einstellungen ebenfalls übernehmen</span>
              <button
                class="switch ${t.importSettings?"on":""}"
                role="switch"
                aria-checked=${t.importSettings?"true":"false"}
                aria-label="Einstellungen ebenfalls übernehmen"
                @click=${()=>{t.importSettings=!t.importSettings,t.requestUpdate()}}
              >
                <span></span>
              </button>
            </label>
            <div class="chips">
              <button
                class="primary small"
                ?disabled=${t.importing}
                @click=${()=>{sr(t)}}
              >
                ${t.importing?"Stelle wieder her …":"Wiederherstellen"}
              </button>
              <button
                class="ghost"
                @click=${()=>{t.importPreview=null,t.requestUpdate()}}
              >
                Abbrechen
              </button>
            </div>
          </div>`:m}
    <div class="srow">
      <span>Automatisch in Datei sichern</span
      >${M(t,"backup","Automatisch in Datei sichern")}
    </div>
    <div class="srow col ${e.backup?"":"dim"}">
      <span>Sicherungsdatei (File-Benachrichtigung)</span>
      ${le(t,"backup_target",r,"– bitte wählen –")}
    </div>
    <div class="sub">
      Wiederherstellen: Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}function Gn(t,e){let n=e.settings;return l`<div class="settings">
    ${t.isAdmin?m:l`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${Y(t,e,"abw","Abwesenheit",Js(t,n))}
    ${Y(t,e,"man","Manuelle Änderungen",Xs(t,n))}
    ${Y(t,e,"pre","Vorheizen bei Heimkehr",Qs(t,n))}
    ${Y(t,e,"win","Benachrichtigungen",Is(t,n))}
    ${Y(t,e,"ft","Feiertage",er(t,e))}
    ${Y(t,e,"boost","Boost 🚀",tr(t))}
    ${Y(t,e,"ord","Reihenfolge der Räume",nr(t,e))}
    ${Y(t,e,"bak","Sicherung",rr(t,n))}
  </div>`}var Jn=Xe`
  :host {
    display: block;
    --hp-radius: var(--ha-card-border-radius, 12px);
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
    background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.15);
    color: var(--primary-color);
  }
  .pill {
    padding: 5px 12px;
    border-radius: 16px;
    border: 1px solid var(--divider-color);
    font-size: 0.85rem;
    background: var(--card-background-color);
  }
  .pill.away {
    background: rgba(120, 144, 156, 0.18);
    border-color: #78909c;
  }
  .alert {
    background: rgba(var(--rgb-error-color, 219, 68, 55), 0.12);
    color: var(--primary-text-color);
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
    background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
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
    border: 1px solid var(--divider-color);
    border-radius: var(--hp-radius);
    padding: 10px 12px;
    background: var(--secondary-background-color);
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
    color: var(--secondary-text-color);
  }
  .gchev {
    transition: transform 0.2s;
    color: var(--secondary-text-color);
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
    border: 1px solid var(--divider-color);
    border-radius: var(--hp-radius);
    margin-bottom: 10px;
    padding: 10px 12px;
    background: var(--card-background-color);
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
    color: var(--secondary-text-color);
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
  .act {
    font-size: 1.1rem;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--secondary-background-color);
    filter: grayscale(1);
    opacity: 0.45;
    flex: none;
  }
  .act.heating {
    filter: none;
    opacity: 1;
    background: rgba(255, 111, 0, 0.15);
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
    background: rgba(255, 152, 0, 0.18);
    color: #e65100;
  }
  .badge.muted {
    background: var(--secondary-background-color);
    color: var(--secondary-text-color);
  }
  .badge.hand {
    background: rgba(156, 39, 176, 0.14);
    color: #8e24aa;
  }
  .badge.away {
    background: rgba(120, 144, 156, 0.2);
    color: #546e7a;
  }
  .badge.ex {
    background: rgba(253, 216, 53, 0.3);
    color: #8d6e00;
  }
  .badge.boost {
    background: rgba(229, 57, 53, 0.14);
    color: #c62828;
  }
  .badge.offline {
    background: rgba(219, 68, 55, 0.15);
    color: var(--error-color, #c62828);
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
    color: var(--secondary-text-color);
    line-height: 1;
  }
  .badge.win {
    background: rgba(3, 169, 244, 0.15);
    color: #0277bd;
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
    color: var(--primary-color);
    font-size: 0.8rem;
    font-weight: 600;
    padding: 0 2px;
  }
  .icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    font-size: 1rem;
    color: var(--secondary-text-color);
  }
  .icon:hover {
    background: var(--secondary-background-color);
  }
  .boostbtn {
    font-size: 1.05rem;
  }
  .boostbtn:hover {
    background: rgba(229, 57, 53, 0.12);
  }
  .switch {
    width: 40px;
    height: 22px;
    border-radius: 11px;
    background: var(--disabled-color, #bdbdbd);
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
    background: var(--primary-color);
  }
  .switch.on span {
    left: 21px;
  }
  .big-switch {
    transform: scale(1.15);
  }
  .mini {
    margin-top: 10px;
    cursor: pointer;
  }
  .bar {
    position: relative;
    height: 24px;
    border-radius: 6px;
    overflow: hidden;
    background: var(--secondary-background-color);
    flex: 1;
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
      var(--divider-color),
      var(--divider-color) 4px,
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
    background: var(--primary-text-color);
    box-shadow: 0 0 0 1px var(--card-background-color);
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
    border-bottom: 1px solid var(--divider-color);
  }
  .tnow {
    min-width: 64px;
    text-align: center;
    font-weight: 600;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 3px 4px;
    border-radius: 8px;
    cursor: pointer;
  }
  .row:hover:not(.ruler) {
    background: var(--secondary-background-color);
  }
  .row.sel {
    background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
  }
  .row.today .dn {
    color: var(--primary-color);
    font-weight: 700;
  }
  .row.hasex .bar {
    outline: 2px dashed #f9a825;
    outline-offset: 1px;
  }
  .row.hol .bar {
    outline: 2px dotted #ab47bc;
    outline-offset: 1px;
  }
  .dn {
    width: 52px;
    font-size: 0.85rem;
    color: var(--secondary-text-color);
    flex: none;
    white-space: nowrap;
  }
  .dn small {
    font-size: 0.7rem;
    margin-left: 3px;
    opacity: 0.8;
  }
  .ruler {
    cursor: default;
    padding-top: 0;
  }
  .ticks {
    flex: 1;
    display: flex;
    justify-content: space-between;
    font-size: 0.7rem;
    color: var(--secondary-text-color);
  }
  .ticks2 {
    flex: 1;
    position: relative;
    height: 14px;
    font-size: 0.68rem;
    color: var(--secondary-text-color);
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
  .ruler.top {
    padding-bottom: 0;
  }
  .bar.big {
    height: 32px;
  }
  .gl {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1px;
    z-index: 2;
    pointer-events: none;
    background: repeating-linear-gradient(
      to bottom,
      rgba(255, 255, 255, 0.3) 0 3px,
      transparent 3px 6px
    );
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
    margin: 4px 0 10px 58px;
    padding: 10px 12px;
    border-left: 3px solid var(--primary-color);
    background: var(--secondary-background-color);
    border-radius: 0 8px 8px 0;
  }
  .exlist + .editor,
  .exlist ~ .editor {
    margin-left: 0;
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
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 8px;
    background: var(--card-background-color);
  }
  .seg-ctl button {
    padding: 5px 12px;
    font-size: 0.85rem;
  }
  .seg-ctl button.on {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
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
    border: 1px solid var(--divider-color);
    border-radius: 14px;
    background: var(--card-background-color);
  }
  .seg-ctl.wrap button.on {
    border-color: var(--primary-color);
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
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
    color: var(--primary-text-color);
    background: var(--card-background-color);
    border: 1px solid var(--divider-color);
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
    color: var(--secondary-text-color);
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
    background: var(--card-background-color);
    border: 1px solid var(--divider-color);
    font-size: 1.1rem;
  }
  .tval {
    width: 46px;
    text-align: center;
    padding: 6px 2px;
  }
  .unit {
    font-size: 0.8rem;
    color: var(--secondary-text-color);
    margin-right: 2px;
  }
  .del {
    margin-left: auto;
  }
  .ghost {
    padding: 6px 12px;
    border-radius: 8px;
    color: var(--primary-color);
    font-weight: 500;
  }
  .ghost:hover {
    background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
  }
  .ghost.danger {
    color: var(--error-color, #db4437);
  }
  .primary {
    padding: 7px 16px;
    border-radius: 8px;
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
    font-weight: 600;
  }
  .primary.small {
    padding: 4px 12px;
    font-size: 0.85rem;
  }
  .copy {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed var(--divider-color);
  }
  .lbl {
    font-size: 0.8rem;
    color: var(--secondary-text-color);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
    align-items: center;
  }
  .chip {
    padding: 4px 10px;
    border-radius: 14px;
    border: 1px solid var(--divider-color);
    background: var(--card-background-color);
    font-size: 0.82rem;
  }
  .chip.on {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
    border-color: var(--primary-color);
  }
  .chip.missing {
    border-style: dashed;
    color: var(--secondary-text-color);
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
    background: var(--disabled-color, #bdbdbd);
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
    gap: 4px;
  }
  .orow {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 4px 2px 8px;
    border-radius: 8px;
    background: var(--card-background-color);
    border: 1px solid var(--divider-color);
  }
  .orow .onr {
    width: 20px;
    color: var(--secondary-text-color);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }
  .orow .oname {
    flex: 1;
    font-size: 0.9rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .setup {
    background: var(--card-background-color);
    border: 1px dashed var(--divider-color);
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
  }
  textarea.paste {
    width: 100%;
    box-sizing: border-box;
    font: 0.8rem monospace;
    margin-top: 6px;
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    padding: 6px;
    background: var(--card-background-color);
    color: var(--primary-text-color);
  }
  details summary {
    cursor: pointer;
  }
  .imp {
    border: 1px solid var(--primary-color);
    border-radius: 8px;
    padding: 8px 10px;
    background: var(--card-background-color);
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
    color: var(--secondary-text-color);
    font-size: 0.85rem;
    padding: 4px 0;
  }
  .hint.pad {
    padding: 16px 8px;
  }
  /* ---------- schmale Karten / Handy ---------- */
  @container (max-width: 560px) {
    ha-card {
      padding: 10px 8px 4px;
    }
    .room {
      padding: 10px;
    }
    .act {
      display: none;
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
    .dn {
      width: 40px;
      font-size: 0.8rem;
    }
    .row {
      gap: 6px;
      padding: 4px 2px;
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
      margin: 4px 0 10px 0;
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
      border-bottom: 1px solid var(--divider-color);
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
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
    font-size: 0.62rem;
    font-weight: 700;
    line-height: 15px;
    text-align: center;
    padding: 0 3px;
    box-sizing: border-box;
  }
  .upanel {
    border: 1px solid var(--divider-color);
    border-radius: var(--hp-radius);
    padding: 10px 12px;
    margin: 0 0 12px;
    background: var(--secondary-background-color);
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
    background: var(--card-background-color);
    border: 1px solid var(--divider-color);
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
    border: 1px solid var(--primary-color);
    border-radius: 8px;
    padding: 10px 12px;
    background: var(--card-background-color);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .utext {
    font: inherit;
    color: var(--primary-text-color);
    background: var(--card-background-color);
    border: 1px solid var(--divider-color);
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
    color: var(--primary-text-color);
    background: var(--card-background-color);
    border: 1px solid var(--divider-color);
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
    color: var(--secondary-text-color);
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
    color: var(--secondary-text-color);
    opacity: 0.6;
    padding: 2px 4px;
  }
`;var wt="0.1.0",Xn={title:"Heizplan",min_temp:5,max_temp:30,step:.5},Ge=class extends P{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...Xn};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.api=new ze(()=>this.hass);this.unsubscribe=null;this.signature=[]}static{this.styles=Jn}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...Xn,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6}}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>{this.requestUpdate()},6e4),this.resizeObserver=new ResizeObserver(n=>{let s=n[0]?.contentRect.width;s&&Math.abs(s-this.width)>1&&(this.width=s)}),this.resizeObserver.observe(this),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=Vt(this.hass,{update:n=>{this.connectionError=null,this.data=n.state,this.localOrder&&or(this.localOrder,n.state.order)&&(this.localOrder=null)},error:n=>{this.connectionError=n,this.requestUpdate()}}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let s=this.currentSignature();return!(s.length===this.signature.length&&s.every((r,o)=>r===this.signature[o]))}willUpdate(n){n.has("hass")&&this.hass&&(mn(this.hass.config.time_zone),this.subscribe())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&Hn(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(o=>!!o),s=[...this.entities,...n],r=this.data?.settings;return this.showSettings&&this.hass&&r&&(s.push(...Le(this.hass),r.preheat_sensor,r.preheat_direction_sensor),s.push(r.outdoor_sensor)),s.filter(Boolean)}get scheme(){return It(this.config.farbschema)}get now(){return hn()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){let n=this.data?.settings;return n?.holidays?{dates:new Map(Object.entries(this.data?.holidays??{})),weekday:n.holiday_weekday}:fn}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=tn(this.hass,this.config);return Array.isArray(this.config.entities)?n:vn(n,this.order,s=>this.name(s))}name(n){return this.hass?nn(this.hass,n):n}presetTemps(n){return this.hass?sn(this.hass,n):{}}stored(n){let s=this.data?.rooms[n];return s?gt(s,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Be()}draft(n){return this.drafts[n]??=we(this.plan(n)),this.drafts[n]}editSlots(n){let s=this.edit[n],r=this.draft(n);return s?s.date?(r.exceptions[s.date]??=we(Se(r,R(s.date),this.holidays)),r.exceptions[s.date]??[]):r.days[s.day]??[]:[]}openEdit(n,s,r){this.expanded[n]=!0,this.edit[n]={day:s,date:r},this.copyTargets[n]=new Set,r&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return f(D(n,this.now))}async run(n,s){s&&(this.busy[s]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(r){return this.error=`Fehlgeschlagen: ${j(r)}`,!1}finally{s&&(this.busy[s]=!1),this.requestUpdate()}}async save(n,s){await this.run(()=>s?this.api.setPlan(n,gt(s,this.now)):this.api.deletePlan(n),n)&&(delete this.drafts[n],s||(this.edit[n]=null),this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,s=n?Yt(n)?this.renderBody(n):l`<div class="alert">
            Die Karte passt nicht zur Version der Integration (Schnittstelle ${n.api_version},
            erwartet ${1}). Seite neu laden – in der App: Einstellungen → Companion App →
            Frontend-Cache zurücksetzen.
          </div>`:l`<div class="hint pad">${this.connectionError??"Verbinde mit Heizplan …"}</div>`;return l`<ha-card>
      ${An(this)} ${s}
      <div class="foot">
        heizplan-card ${wt}${n?` · Integration ${n.version}`:""}
      </div>
    </ha-card>`}renderBody(n){let s=this.entities;return l`
      ${this.showAbsences?Sn(this,n):m}
      ${this.showSettings?Gn(this,n):m} ${En(this,n)}
      ${s.length?s.map(r=>Kn(this,r,s)):l`<div class="hint pad">
              Keine Better-Thermostat-Entitäten gefunden. Mit <code>all_climate: true</code> werden
              alle Thermostate angezeigt.
            </div>`}
    `}};function or(t,e){return t.length===e.length&&t.every((n,s)=>n===e[s])}var ir=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Oe).map(([t,e])=>({value:t,label:e.name}))}}}],ar={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},_t=class extends P{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(e){this.config=e}render(){return!this.hass||!this.config?m:l`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${ir}
      .computeLabel=${e=>ar[e.name]??e.name}
      @value-changed=${e=>{let n={...e.detail.value};for(let[s,r]of Object.entries(n))(r===""||Array.isArray(r)&&!r.length)&&delete n[s];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",_t);customElements.get("heizplan-card")||(customElements.define("heizplan-card",Ge),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${wt} `,"background:#ff6f00;color:#fff;font-weight:700",""));
