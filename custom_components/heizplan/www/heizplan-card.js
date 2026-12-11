/* heizplan-card 0.1.0 – built from frontend/, do not edit */
var Te=globalThis,Re=Te.ShadowRoot&&(Te.ShadyCSS===void 0||Te.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Je=Symbol(),Et=new WeakMap,de=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Je)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Re&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=Et.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&Et.set(n,t))}return t}toString(){return this.cssText}},Tt=e=>new de(typeof e=="string"?e:e+"",void 0,Je),Xe=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,r,i)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+e[i+1],e[0]);return new de(n,e,Je)},Rt=(e,t)=>{if(Re)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),r=Te.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=n.cssText,e.appendChild(s)}},Qe=Re?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return Tt(n)})(e):e;var{is:ns,defineProperty:ss,getOwnPropertyDescriptor:rs,getOwnPropertyNames:is,getOwnPropertySymbols:os,getPrototypeOf:as}=Object,Ce=globalThis,Ct=Ce.trustedTypes,ls=Ct?Ct.emptyScript:"",cs=Ce.reactiveElementPolyfillSupport,ue=(e,t)=>e,Ie={toAttribute(e,t){switch(t){case Boolean:e=e?ls:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},zt=(e,t)=>!ns(e,t),Pt={attribute:!0,type:String,converter:Ie,reflect:!1,useDefault:!1,hasChanged:zt};Symbol.metadata??=Symbol("metadata"),Ce.litPropertyMetadata??=new WeakMap;var H=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Pt){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(t,s,n);r!==void 0&&ss(this.prototype,t,r)}}static getPropertyDescriptor(t,n,s){let{get:r,set:i}=rs(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:r,set(o){let a=r?.call(this);i?.call(this,o),this.requestUpdate(t,a,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Pt}static _$Ei(){if(this.hasOwnProperty(ue("elementProperties")))return;let t=as(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ue("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ue("properties"))){let n=this.properties,s=[...is(n),...os(n)];for(let r of s)this.createProperty(r,n[r])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,r]of n)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let r=this._$Eu(n,s);r!==void 0&&this._$Eh.set(r,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let r of s)n.unshift(Qe(r))}else t!==void 0&&n.push(Qe(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Rt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,s);if(r!==void 0&&s.reflect===!0){let i=(s.converter?.toAttribute!==void 0?s.converter:Ie).toAttribute(n,s.type);this._$Em=t,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(t,n){let s=this.constructor,r=s._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let i=s.getPropertyOptions(r),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Ie;this._$Em=r;let a=o.fromAttribute(n,i.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(t,n,s,r=!1,i){if(t!==void 0){let o=this.constructor;if(r===!1&&(i=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??zt)(i,n)||s.useDefault&&s.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:r,wrapped:i},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,i]of this._$Ep)this[r]=i;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,i]of s){let{wrapped:o}=i,a=this[r];o!==!0||this._$AL.has(r)||a===void 0||this.C(r,void 0,i,a)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};H.elementStyles=[],H.shadowRootOptions={mode:"open"},H[ue("elementProperties")]=new Map,H[ue("finalized")]=new Map,cs?.({ReactiveElement:H}),(Ce.reactiveElementVersions??=[]).push("2.1.2");var ot=globalThis,Ot=e=>e,Pe=ot.trustedTypes,Dt=Pe?Pe.createPolicy("lit-html",{createHTML:e=>e}):void 0,jt="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,Bt="?"+j,ps=`<${Bt}>`,X=document,he=()=>X.createComment(""),ge=e=>e===null||typeof e!="object"&&typeof e!="function",at=Array.isArray,ds=e=>at(e)||typeof e?.[Symbol.iterator]=="function",et=`[ 	
\f\r]`,me=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ht=/-->/g,Nt=/>/g,G=RegExp(`>|${et}(?:([^\\s"'>=/]+)(${et}*=${et}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Mt=/'/g,Ut=/"/g,Wt=/^(?:script|style|textarea|title)$/i,lt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),l=lt(1),vr=lt(2),xr=lt(3),N=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Lt=new WeakMap,J=X.createTreeWalker(X,129);function Kt(e,t){if(!at(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Dt!==void 0?Dt.createHTML(t):t}var us=(e,t)=>{let n=e.length-1,s=[],r,i=t===2?"<svg>":t===3?"<math>":"",o=me;for(let a=0;a<n;a++){let c=e[a],d,p,m=-1,h=0;for(;h<c.length&&(o.lastIndex=h,p=o.exec(c),p!==null);)h=o.lastIndex,o===me?p[1]==="!--"?o=Ht:p[1]!==void 0?o=Nt:p[2]!==void 0?(Wt.test(p[2])&&(r=RegExp("</"+p[2],"g")),o=G):p[3]!==void 0&&(o=G):o===G?p[0]===">"?(o=r??me,m=-1):p[1]===void 0?m=-2:(m=o.lastIndex-p[2].length,d=p[1],o=p[3]===void 0?G:p[3]==='"'?Ut:Mt):o===Ut||o===Mt?o=G:o===Ht||o===Nt?o=me:(o=G,r=void 0);let g=o===G&&e[a+1].startsWith("/>")?" ":"";i+=o===me?c+ps:m>=0?(s.push(d),c.slice(0,m)+jt+c.slice(m)+j+g):c+j+(m===-2?a:g)}return[Kt(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},fe=class e{constructor({strings:t,_$litType$:n},s){let r;this.parts=[];let i=0,o=0,a=t.length-1,c=this.parts,[d,p]=us(t,n);if(this.el=e.createElement(d,s),J.currentNode=this.el.content,n===2||n===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=J.nextNode())!==null&&c.length<a;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(jt)){let h=p[o++],g=r.getAttribute(m).split(j),v=/([.?@])?(.*)/.exec(h);c.push({type:1,index:i,name:v[2],strings:g,ctor:v[1]==="."?nt:v[1]==="?"?st:v[1]==="@"?rt:re}),r.removeAttribute(m)}else m.startsWith(j)&&(c.push({type:6,index:i}),r.removeAttribute(m));if(Wt.test(r.tagName)){let m=r.textContent.split(j),h=m.length-1;if(h>0){r.textContent=Pe?Pe.emptyScript:"";for(let g=0;g<h;g++)r.append(m[g],he()),J.nextNode(),c.push({type:2,index:++i});r.append(m[h],he())}}}else if(r.nodeType===8)if(r.data===Bt)c.push({type:2,index:i});else{let m=-1;for(;(m=r.data.indexOf(j,m+1))!==-1;)c.push({type:7,index:i}),m+=j.length-1}i++}}static createElement(t,n){let s=X.createElement("template");return s.innerHTML=t,s}};function se(e,t,n=e,s){if(t===N)return t;let r=s!==void 0?n._$Co?.[s]:n._$Cl,i=ge(t)?void 0:t._$litDirective$;return r?.constructor!==i&&(r?._$AO?.(!1),i===void 0?r=void 0:(r=new i(e),r._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=r:n._$Cl=r),r!==void 0&&(t=se(e,r._$AS(e,t.values),r,s)),t}var tt=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,r=(t?.creationScope??X).importNode(n,!0);J.currentNode=r;let i=J.nextNode(),o=0,a=0,c=s[0];for(;c!==void 0;){if(o===c.index){let d;c.type===2?d=new be(i,i.nextSibling,this,t):c.type===1?d=new c.ctor(i,c.name,c.strings,this,t):c.type===6&&(d=new it(i,this,t)),this._$AV.push(d),c=s[++a]}o!==c?.index&&(i=J.nextNode(),o++)}return J.currentNode=X,r}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},be=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=se(this,t,n),ge(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==N&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ds(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&ge(this._$AH)?this._$AA.nextSibling.data=t:this.T(X.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,r=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=fe.createElement(Kt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(n);else{let i=new tt(r,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=Lt.get(t.strings);return n===void 0&&Lt.set(t.strings,n=new fe(t)),n}k(t){at(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,r=0;for(let i of t)r===n.length?n.push(s=new e(this.O(he()),this.O(he()),this,this.options)):s=n[r],s._$AI(i),r++;r<n.length&&(this._$AR(s&&s._$AB.nextSibling,r),n.length=r)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=Ot(t).nextSibling;Ot(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},re=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,r,i){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=n,this._$AM=r,this.options=i,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=u}_$AI(t,n=this,s,r){let i=this.strings,o=!1;if(i===void 0)t=se(this,t,n,0),o=!ge(t)||t!==this._$AH&&t!==N,o&&(this._$AH=t);else{let a=t,c,d;for(t=i[0],c=0;c<i.length-1;c++)d=se(this,a[s+c],n,c),d===N&&(d=this._$AH[c]),o||=!ge(d)||d!==this._$AH[c],d===u?t=u:t!==u&&(t+=(d??"")+i[c+1]),this._$AH[c]=d}o&&!r&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},nt=class extends re{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},st=class extends re{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},rt=class extends re{constructor(t,n,s,r,i){super(t,n,s,r,i),this.type=5}_$AI(t,n=this){if((t=se(this,t,n,0)??u)===N)return;let s=this._$AH,r=t===u&&s!==u||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,i=t!==u&&(s===u||r);r&&this.element.removeEventListener(this.name,this,s),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},it=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){se(this,t)}};var ms=ot.litHtmlPolyfillSupport;ms?.(fe,be),(ot.litHtmlVersions??=[]).push("3.3.3");var Ft=(e,t,n)=>{let s=n?.renderBefore??t,r=s._$litPart$;if(r===void 0){let i=n?.renderBefore??null;s._$litPart$=r=new be(t.insertBefore(he(),i),i,void 0,n??{})}return r._$AI(e),r};var ct=globalThis,z=class extends H{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ft(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return N}};z._$litElement$=!0,z.finalized=!0,ct.litElementHydrateSupport?.({LitElement:z});var hs=ct.litElementPolyfillSupport;hs?.({LitElement:z});(ct.litElementVersions??=[]).push("4.2.2");var qt="heizplan",Yt=2e3,gs=3e4;function M(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function Vt(e){return e.api_version===1}function Zt(e,t){let n=!1,s=null,r,i=Yt,o=()=>{n||(clearTimeout(r),r=setTimeout(()=>{c()},i),i=Math.min(i*2,gs))},a=d=>{if("stopped"in d){s=null,t.error("Heizplan wird neu geladen …"),o();return}i=Yt,t.update(d)},c=async()=>{try{let d=await e.connection.subscribeMessage(a,{type:"heizplan/subscribe"});if(n){await d().catch(()=>{});return}s=d}catch(d){t.error(M(d)),o()}};return c(),()=>{n=!0,clearTimeout(r);let d=s;s=null,d&&d().catch(()=>{})}}var ze=class{constructor(t){this.hass=t}action(t,n,s){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:s})}call(t,n={}){return this.action(qt,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:qt,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export",{format:"native"})}importData(t,n){return this.callWithResponse("import",{...t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var fs={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},Gt={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"},ve=["unavailable","unknown"];function $(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function dt(e){return`${Number.isInteger(e)?String(e):$(e)}°`}function ie(e){return e?fs[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var E=e=>"preset"in e;function O(e,t={}){if(!e)return"–";if(!E(e))return`${$(e.temp)}°`;let n=t[e.preset];return n!==void 0?`${ie(e.preset)} ${$(n)}°`:ie(e.preset)}function Jt(e,t){if(!e)return[];if(!E(e))return[O(e),dt(e.temp)];let n=t[e.preset],s=ie(e.preset);return n!==void 0?[O(e,t),`${s} ${dt(n)}`,dt(n),s]:[s]}var ut=(e,t,n=6.6)=>t>=e.length*n+8;var Xt={stops:[[16,"#5e81ac"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#bf616a"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#6d7fa3",activity:"#ebcb8b",baby:"#b48ead"}},Qt={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#c0434c"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Oe={nord:{name:"Nordisch",...Xt,active:Qt},nord_kraeftig:{name:"Nordisch (kräftig)",...Qt},nord_sanft:{name:"Nordisch (sanft)",...Xt},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#e53935",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#d1495b"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#d1495b",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},It="nord",De="var(--divider-color, #ccc)",bs="#8d6e63";function en(e){return Oe[e??It]??Oe[It]}var He=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],tn=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function vs(e,t){if(e==null)return De;let n=t.stops,s=n[0],r=n[n.length-1];if(!s||!r)return De;if(e<=s[0])return s[1];if(e>=r[0])return r[1];for(let i=1;i<n.length;i++){let[o,a]=n[i];if(e<=o){let[c,d]=n[i-1],p=(e-c)/(o-c),m=He(d),h=He(a);return tn(m.map((g,v)=>g+((h[v]??g)-g)*p))}}return r[1]}function Q(e,t){return e?E(e)?t.presets[e.preset]??bs:vs(e.temp,t):De}function xs(e){if(!e.startsWith("#"))return e;let[t,n,s]=He(e).map(v=>v/255),r=Math.max(t,n,s),i=Math.min(t,n,s),o=0,a=0,c=(r+i)/2;if(r!==i){let v=r-i;a=c>.5?v/(2-r-i):v/(r+i),o=r===t?(n-s)/v+(n<s?6:0):r===n?(s-t)/v+2:(t-n)/v+4,o/=6}let d=Math.min(1,a*1.45+.12),p=Math.max(.28,Math.min(.62,c*.94)),m=p<.5?p*(1+d):p+d-p*d,h=2*p-m,g=v=>{let y=(v+1)%1;return y<1/6?h+(m-h)*6*y:y<1/2?m:y<2/3?h+(m-h)*(2/3-y)*6:h};return tn([g(o+1/3),g(o),g(o-1/3)].map(v=>v*255))}function B(e,t){return e?t.active?Q(e,t.active):xs(Q(e,t)):De}function xe(e){if(!e.startsWith("#"))return"#fff";let[t,n,s]=He(e).map(r=>{let i=r/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*s>.42?"#2b2b2b":"#fff"}var $s="better_thermostat";function nn(e,t){if(Array.isArray(t.entities))return t.entities.filter(s=>e.states[s]);let n=t.exclude??[];return Object.keys(e.states).filter(s=>{if(!s.startsWith("climate."))return!1;let r=e.entities[s];return!t.all_climate&&r?.platform!==$s?!1:!n.includes(s)&&!r?.hidden})}function sn(e,t){let n=e.entities[t],s=n?.area_id;return!s&&n?.device_id&&(s=e.devices[n.device_id]?.area_id),(s?e.areas[s]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function Me(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var ys={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]};function rn(e,t){let n={},s=e.states[t]?.attributes.bt_preset_temperatures;if(typeof s=="string")try{s=JSON.parse(s)}catch{s=null}if(typeof s=="object"&&s!==null)for(let[i,o]of Object.entries(s))Number.isNaN(Number(o))||(n[i.toLowerCase()]=Number(o));let r=e.entities[t]?.device_id;if(!r)return n;for(let[i,o]of Object.entries(e.states)){let a=e.entities[i];if(!o||!i.startsWith("number.")||a?.device_id!==r)continue;let c=`${i} ${a.translation_key??""} ${o.attributes.friendly_name??""}`.toLowerCase();if(!c.includes("preset")&&!c.includes("voreinstellung"))continue;let d=Number(o.state);if(!Number.isNaN(d))for(let[p,m]of Object.entries(ys))n[p]===void 0&&m.some(h=>c.includes(h))&&(n[p]=d)}return n}var Ue=(e,t)=>e.states[t]?.attributes.friendly_name??t,Ne=e=>e.includes("nearest")||e.includes("nachstgelegen");function on(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let a=e.states[i]?.attributes;return a?.device_class==="distance"||["km","m","mi","ft"].includes(a?.unit_of_measurement??"")},s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));s.length||(s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let r=i=>t[i]?.translation_key==="nearest_dist_to_zone"||Ne(i)?0:1;return s.sort((i,o)=>r(i)-r(o)||i.localeCompare(o))}function mt(e,t){let n=e.entities,s=n[t]?.device_id,r=a=>(e.states[a]?.attributes.options??[]).includes("towards")||["nearest_dir_of_travel","dir_of_travel"].includes(n[a]?.translation_key??""),i=n[t]?.translation_key==="nearest_dist_to_zone"||Ne(t),o=Object.keys(e.states).filter(a=>a.startsWith("sensor.")&&a!==t&&r(a)&&(!s||n[a]?.device_id===s));return o.find(a=>n[a]?.translation_key===(i?"nearest_dir_of_travel":"dir_of_travel"))??o.find(a=>i?Ne(a):!Ne(a))??o[0]??t.replace("_distance","_direction_of_travel")}function Le(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function an(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:`📱 ${t.slice(11)}`}))}function ln(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:Ue(e,t)}))}function cn(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:Ue(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function pn(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:`${e.entities[t]?.platform==="holiday"?"🎉 ":""}${Ue(e,t)}`})).sort((t,n)=>Number(n.label.startsWith("🎉"))-Number(t.label.startsWith("🎉")))}function dn(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:Ue(e,t)}))}var _=["Mo","Di","Mi","Do","Fr","Sa","So"],K=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],mn=null,ht=null,un=null;function hn(e){mn=e??null}function C(e,t=mn){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(un!==t||!ht)&&(ht=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),un=t);let s={};for(let r of ht.formatToParts(n))s[r.type]=Number(r.value);return new Date(s.year??1970,(s.month??1)-1,s.day??1,(s.hour??0)%24,s.minute??0,s.second??0)}catch{return new Date(n.getTime())}}var gn=()=>C(new Date(Date.now())),w=e=>String(e).padStart(2,"0");function I(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function oe(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${w(Math.floor(t/60))}:${w(t%60)}`}var je=e=>e.getHours()*60+e.getMinutes(),f=e=>`${e.getFullYear()}-${w(e.getMonth()+1)}-${w(e.getDate())}`;function T(e){let[t,n,s]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,s??1)}var x=e=>(e.getDay()+6)%7;function k(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var D=(e,t)=>k(t,(e-x(t)+7)%7),A=e=>`${w(e.getDate())}.${w(e.getMonth()+1)}.`,ws=(e,t)=>Math.round((T(f(e)).getTime()-T(f(t)).getTime())/864e5);function $e(e,t){let n=ws(e,t);return`${n===0?"heute":n===1?"morgen":_[x(e)]}, ${A(e)}`}var F=e=>`${f(e)}T${w(e.getHours())}:${w(e.getMinutes())}`;function _s(e){let[t="1970-01-01",n="00:00"]=e.split("T"),s=T(t),[r,i]=n.split(":").map(Number);return s.setHours(r??0,i??0,0,0),s}function ee(e){let t=_s(e);return`${_[x(t)]} ${A(t)} ${e.slice(11,16)}`}function W(e){let t=C(new Date(e));return Number.isNaN(t.getTime())?"":`${w(t.getHours())}:${w(t.getMinutes())}`}function ae(e,t){let n=C(new Date(e));return Number.isNaN(n.getTime())?"":f(n)===f(t)?W(e):`${_[x(n)]} ${A(n)} ${W(e)}`}function ye(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${w(t%60)} h`}var bn={dates:new Map,weekday:null},we=e=>structuredClone(e);function Be(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Ke=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function fn(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let s=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(s)&&(typeof n.preset=="string"&&n.preset?t.push({t:s,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:s,temp:Number(n.temp)}))}return Ke(t)}function gt(e,t){let n=e??Be(),s=Array.isArray(n.days)&&n.days.length===7?n.days:Be().days,r=f(t),i={};for(let[o,a]of Object.entries(n.exceptions))o>=r&&(i[o]=fn(a));return{enabled:n.enabled,days:s.map(fn),exceptions:i}}function Fe(e,t){return t.weekday!==null&&t.dates.has(f(e))}function _e(e,t){return Fe(e,t)?t.dates.get(f(e))??null:null}function Se(e,t,n){let s=Fe(t,n)?n.weekday:x(t);return e.days[s]??[]}function We(e,t,n){return e.exceptions[f(t)]??Se(e,t,n)}function Ss(e,t,n){for(let s=1;s<=7;s++){let r=We(e,k(t,-s),n),i=r[r.length-1];if(i)return i}return null}function ft(e,t,n){let s=[],r=0,i=Ss(e,t,n);for(let o of We(e,t,n)){let a=I(o.t);a>r&&s.push({from:r,to:a,slot:i}),r=Math.max(r,a),i=o}return s.push({from:r,to:1440,slot:i}),s.filter(o=>o.to>o.from)}function vn(e,t,n){let s=je(t),r=ft(e,t,n).find(a=>s>=a.from&&s<a.to),i=We(e,t,n).find(a=>I(a.t)>s)??null,o=0;for(let a=1;a<=7&&!i;a++){let c=We(e,k(t,a),n);c[0]&&(i=c[0],o=a)}return{current:r?.slot??null,next:i,nextDay:o}}function q(e,t){let n=F(t);return e.filter(s=>s.end>n).sort((s,r)=>s.start.localeCompare(r.start))}function ke(e,t){let n=F(t);return e.find(s=>s.start<=n&&n<s.end)??null}var te=(e,t)=>e.temps[t]??e.temp;function qe(e,t){let n=`${f(t)}T00:00`,s=`${f(k(t,1))}T00:00`;if(!(e.start<s&&e.end>n))return null;let r=e.start>n?I(e.start.slice(11)):0,i=e.end<s?I(e.end.slice(11)):1440;return i>r?{from:r,to:i}:null}function xn(e,t,n){let s=r=>{let i=t.indexOf(r);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((r,i)=>s(r)-s(i)||n(r).localeCompare(n(i),"de"))}function $n(e,t,n){let s=[...e],r=s.indexOf(t),i=n==="top"?0:r+n;return r<0||i<0||i>=s.length||r===i||(s.splice(r,1),s.splice(i,0,t)),s}function Y(e,t){e.run(()=>e.api.setSettings(t))}var Ae=e=>!e.isAdmin;function U(e,t,n){let s=e.data?.settings[t]??!1;return l`<button
    class="switch ${s?"on":""}"
    role="switch"
    aria-checked=${s?"true":"false"}
    aria-label=${n}
    ?disabled=${Ae(e)}
    @click=${()=>{Y(e,{[t]:!s})}}
  >
    <span></span>
  </button>`}function Ye(e,t,n){let s=e.data?.settings[t];return l`<div class="seg-ctl wrap">
    ${n.map(([r,i])=>l`<button
          class=${r===s?"on":""}
          aria-pressed=${r===s?"true":"false"}
          ?disabled=${Ae(e)}
          @click=${()=>{Y(e,{[t]:r})}}
        >
          ${i}
        </button>`)}
  </div>`}function P(e,t,n,s,r,i){let o=e.data?.settings[t]??0,a=c=>{let d=Math.round((o+c)*10)/10;Y(e,{[t]:Math.max(r,Math.min(i,d))})};return l`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Ae(e)}
      @click=${()=>{a(-s)}}
    >
      −
    </button>
    <span class="tnow">${Number.isInteger(s)?o.toFixed(0):$(o)} ${n}</span>
    <button
      aria-label="mehr"
      ?disabled=${Ae(e)}
      @click=${()=>{a(s)}}
    >
      +
    </button>
  </div>`}function le(e,t,n,s,r){let i=e.data?.settings[t]??"",o=[...n];return i&&!o.some(a=>a.value===i)&&o.unshift({value:i,label:`${i} (nicht gefunden)`}),l`<select
    class="wide"
    ?disabled=${Ae(e)}
    @change=${a=>{let c=a.target;c.blur(),r?r(c.value):Y(e,{[t]:c.value})}}
  >
    <option value="" ?selected=${!i}>${s}</option>
    ${o.map(a=>l`<option value=${a.value} ?selected=${a.value===i}>${a.label}</option>`)}
  </select>`}var ks=5,As=25,yn=.5,Es=400,wn=e=>Math.max(ks,Math.min(As,Math.round(e*10)/10));function Ts(e){let t=k(e.now,1);e.absenceDraft={id:"",name:"",start:`${f(t)}T08:00`,end:`${f(k(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Rs(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=F(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function _n(e,t,n=!1){return l`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-yn)}}
    >
      −
    </button>
    <span class="tnow">${$(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(yn)}}
    >
      +
    </button>
  </span>`}function Sn(e,t,n){let[s="",r="00:00"]=t[n].split("T"),[i="00",o="00"]=r.split(":"),a=(p,m,h)=>{t[n]=`${p}T${m}:${h}`,e.absenceError=null,e.requestUpdate()},c=new Set(Array.from({length:Es},(p,m)=>f(k(e.now,m))));c.add(s);let d=new Set(Array.from({length:12},(p,m)=>w(m*5)));return d.add(o),l`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${p=>{a(p.target.value,i,o)}}
    >
      ${[...c].sort().map(p=>{let m=T(p);return l`<option value=${p} ?selected=${p===s}>
          ${_[x(m)]} ${A(m)}${m.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${p=>{a(s,p.target.value,o)}}
    >
      ${Array.from({length:24},(p,m)=>l`<option ?selected=${w(m)===i}>${w(m)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${p=>{a(s,i,p.target.value)}}
    >
      ${[...d].sort().map(p=>l`<option ?selected=${p===o}>${p}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Cs(e,t){let n=e.entities.map(s=>{let r=t.temps[s]!==void 0,i=!!e.data?.rooms[s];return l`<div class="srow uroom">
      <span
        >${e.name(s)}${i?u:l` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${r?l`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([o])=>o!==s)),e.requestUpdate()}}
              >
                ↺
              </button>`:u}
        ${_n(te(t,s),o=>{t.temps={...t.temps,[s]:wn(te(t,s)+o)},e.requestUpdate()},!r)}
      </span>
    </div>`});return l`<div class="ueditor">
    <div class="shead">${t.isNew?"Neue Abwesenheit":"Abwesenheit bearbeiten"}</div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        value=${t.name}
        @input=${s=>{t.name=s.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${Sn(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${Sn(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${_n(t.temp,s=>{t.temp=wn(t.temp+s),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${e.absenceError?l`<div class="alert">${e.absenceError}</div>`:u}
    <div class="chips">
      <button class="primary" @click=${()=>{Rs(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function kn(e,t){let n=F(e.now),s=q(t.absences,e.now),r=e.absenceDraft,i=s.map(o=>{let a=o.start<=n,c=Object.keys(o.temps).length;return l`<div class="urow ${a?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>🧳 ${o.name||"Abwesenheit"}</b>
          <span class="badge ${a?"away":"muted"}">${a?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${ee(o.start)} – ${ee(o.end)} · ${$(o.temp)}
          °C${c?` · ${c} Raum${c>1?"e":""} abweichend`:""}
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
          @click=${()=>{(a||confirm(`Abwesenheit ${o.name?`„${o.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===o.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(o.id)))}}
        >
          ${a?"Beenden":"Löschen"}
        </button>
      </div>
    </div>`});return l`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${r?u:l`<button
              class="primary small"
              @click=${()=>{Ts(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:r?u:l`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${r?Cs(e,r):u}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${U(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesenheit automatisch erkennen“.
    </div>
  </div>`}function En(e){let t=e.data,n=e.now,s=t?q(t.absences,n):[],r=t?ke(t.absences,n):null,i=t?.entities.active,o=t?.entities.away;return l`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?l`<button
                class="icon gear suit ${e.showAbsences?"on":""} ${r?"active":""}"
                title="Abwesenheit planen"
                aria-label="Abwesenheit planen"
                @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
              >
                🧳${s.length?l`<span class="cnt">${s.length}</span>`:u}
              </button>
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ⚙
              </button>`:u}
      ${t&&o?l`<button
              class="pill ${t.away?"on away":""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${t.away?"🚪 Abwesend":"🏠 Zuhause"}
            </button>`:u}
      ${t&&i?l`<button
              class="switch big-switch ${t.active?"on":""}"
              role="switch"
              aria-checked=${t.active?"true":"false"}
              aria-label="Heizplan aktiv"
              title="Heizplan global ${t.active?"aus":"ein"}schalten"
              @click=${()=>{e.run(()=>e.api.toggle(i))}}
            >
              <span></span>
            </button>`:u}
    </div>
  </div>`}function An(e,t,n=""){return l`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>✕</button>
  </div>`}var Ps={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function zs(e,t){let n=[e.away_source?Ps[e.away_source]??e.away_source:"",e.away_since?`seit ${ae(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function Tn(e,t){let n=e.now,s=Object.keys(t.thermostats_offline),r=ke(t.absences,n);return l`
    ${e.connectionError?l`<div class="alert">${e.connectionError}</div>`:u}
    ${t.mode==="observe"?l`<div class="alert info">
            Beobachtungsmodus: Heizplan berechnet die Vorgaben nur, das YAML-Paket steuert die
            Thermostate. Umschalten in den Optionen der Integration.
          </div>`:u}
    ${t.legacy_blocking?l`<div class="alert">
            ⚠ Die Automation des YAML-Pakets ist noch eingeschaltet – Heizplan setzt keine
            Thermostate, bis sie aus ist.
          </div>`:u}
    ${e.info?An(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):u}
    ${e.error?An(e.error,()=>{e.error=null,e.requestUpdate()}):u}
    ${s.length?l`<div class="alert">
            <span
              >⚠ Nicht erreichbar:
              ${s.map((i,o)=>l`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${ae(t.thermostats_offline[i]??"",n)})`)}
              – Batterie/Funk prüfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da
              ist.</span
            >
          </div>`:u}
    ${t.orphaned.length?l`<div class="alert">
            ⚠ Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in den
            Einstellungen.
          </div>`:u}
    ${t.active?u:l`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${r?l`<div class="alert info">
            <span
              >🧳 Geplante Abwesenheit${r.name?` „${r.name}“`:""} bis
              ${ee(r.end)} – Räume mit Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(r.id))}}
            >
              Jetzt beenden
            </button>
          </div>`:u}
    ${t.away&&!r?l`<div class="alert info">
            ${zs(t,n)} – alle Räume mit Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:u}
    ${!t.away&&t.away_due?l`<div class="alert info">
            Niemand zu Hause – ab ${ae(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:u}
  `}var Os={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Cn=20,Rn=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Ds(e){let t=new Set(Array.from({length:12},(n,s)=>w(s*5)));return t.add(e),[...t].sort()}function Ee(e,t,n,s){let r=e.editSlots(t);s?r[n]=s:r.splice(n,1),Ke(r),e.requestUpdate()}function Hs(e,t,n,s){let r=Me(e.hass,t),i=e.presetTemps(t),[o="00",a="00"]=n.t.split(":"),c=(p,m)=>{Ee(e,t,s,{...n,t:`${p}:${m}`})},d=p=>{E(n)||Ee(e,t,s,{t:n.t,temp:Rn(e,n.temp+p)})};return l`<div class="slot">
    <span class="dot" style="background:${Q(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${p=>{c(p.target.value,a)}}
      >
        ${Array.from({length:24},(p,m)=>l`<option ?selected=${w(m)===o}>${w(m)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${p=>{c(o,p.target.value)}}
      >
        ${Ds(a).map(p=>l`<option ?selected=${p===a}>${p}</option>`)}
      </select>
      <span class="uhr">Uhr</span>
    </span>
    ${r.length?l`<select
            class="kind"
            aria-label="Art"
            @change=${p=>{let m=p.target.value;Ee(e,t,s,m==="__temp"?{t:n.t,temp:E(n)?Cn:n.temp}:{t:n.t,preset:m})}}
          >
            <option value="__temp" ?selected=${!E(n)}>Temperatur</option>
            ${r.map(p=>l`<option value=${p} ?selected=${E(n)&&n.preset===p}>
                  ${O({t:"",preset:p},i)}
                </option>`)}
          </select>`:u}
    ${E(n)?u:l`<div class="stepper">
            <button
              aria-label="kälter"
              @click=${()=>{d(-e.config.step)}}
            >
              −
            </button>
            <input
              class="tval"
              inputmode="decimal"
              aria-label="Temperatur"
              value=${$(n.temp)}
              @change=${p=>{let m=parseFloat(p.target.value.replace(",","."));Number.isNaN(m)?e.requestUpdate():Ee(e,t,s,{t:n.t,temp:Rn(e,m)})}}
            /><span class="unit">°C</span>
            <button
              aria-label="wärmer"
              @click=${()=>{d(e.config.step)}}
            >
              +
            </button>
          </div>`}
    <button
      class="icon del"
      title="Zeitfenster löschen"
      aria-label="Zeitfenster löschen"
      @click=${()=>{Ee(e,t,s,null)}}
    >
      ✕
    </button>
  </div>`}function Ns(e,t){let n=e.editSlots(t),s=n[n.length-1],r=s?oe(Math.min(I(s.t)+60,1439)):"12:00";n.push(s&&E(s)?{t:r,preset:s.preset}:{t:r,temp:s&&!E(s)?s.temp:Cn}),Ke(n),e.requestUpdate()}function Ms(e,t,n){let s=e.copyTargets[t]??=new Set;return l`<div class="copy">
    <span class="lbl">${_[n]} kopieren nach</span>
    <div class="chips">
      ${_.map((r,i)=>l`<button
            class="chip ${s.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{s.has(i)?s.delete(i):s.add(i),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Os).map(([r,i])=>l`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!s.size}
        @click=${()=>{let r=e.draft(t),i=r.days[n]??[];for(let o of s)r.days[o]=we(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function bt(e,t,n){let s=e.edit[t];if(!s)return l``;let r=e.now,{day:i}=s,o=s.date!==null,a=s.date?T(s.date):D(i,r),c=f(D(i,r))===f(a),d=_e(a,e.holidays),p=o?n.exceptions[s.date??""]??Se(n,a,e.holidays):n.days[i]??[],m=c?l`<div class="seg-ctl">
        <button
          class=${o?"":"on"}
          aria-pressed=${o?"false":"true"}
          @click=${()=>{e.edit[t]={day:i,date:null},e.requestUpdate()}}
        >
          Jeden ${K[i]}
        </button>
        <button
          class=${o?"on":""}
          aria-pressed=${o?"true":"false"}
          @click=${()=>{e.openEdit(t,i,f(D(i,r)))}}
        >
          Nur ${$e(a,r)}
        </button>
      </div>`:l`<div class="ed-title">
        Ausnahme ${K[x(a)]}, ${A(a)}${a.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ✕
        </button>
      </div>`,h=o?l`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${K[x(a)]},
          ${A(a)}${d?` (Feiertag: ${d})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="ghost danger"
            @click=${()=>{let g=s.date??"",v=e.draft(t).exceptions;delete v[g],e.edit[t]=f(D(i,r))===g?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Ms(e,t,i);return l`<div class="editor ${o?"ex":""}">
    ${m}
    ${!o&&e.holidays.weekday===i?l`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:u}
    ${p.length?p.map((g,v)=>Hs(e,t,g,v)):l`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="ghost"
      @click=${()=>{Ns(e,t)}}
    >
      + Zeitfenster
    </button>
    ${h}
  </div>`}function Pn(e,t,n){let s=e.edit[t],r=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(c,d)=>k(i,d)).filter(c=>!r.includes(f(c))),a=s?.date&&f(D(s.day,i))!==s.date;return l`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${r.length?r.map(c=>l`<button
                  class="chip exchip ${s?.date===c?"on":""}"
                  @click=${()=>{e.openEdit(t,x(T(c)),c)}}
                >
                  ★ ${$e(T(c),i)}
                </button>`):l`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${c=>{let d=c.target,p=d.value;d.value="",p&&e.openEdit(t,x(T(p)),p)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(c=>l`<option value=${f(c)}>
              ${_[x(c)]}, ${A(c)}${Fe(c,e.holidays)?" 🎉":""}
            </option>`)}
      </select>
    </div>
    ${a?bt(e,t,n):u}`}var zn=864e5,On=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function Us(e){return e-On(C(e))-6*zn}function Ls(e,t,n){let s={},r=(c,d)=>{let p=Math.max(c,t);for(;p<d;){let m=C(p),h=zn-On(m),g=Math.min(d,p+Math.max(h,1e3)),v=f(m);s[v]=(s[v]??0)+(g-p),p=g}},i=null,o=!1,a=null;for(let c of e){let d=c.lu!==void 0?c.lu*1e3:Date.parse(c.last_updated??c.last_changed??""),p=c.a??c.attributes;p&&"hvac_action"in p&&(a=p.hvac_action);let m=c.s??c.state??"",h=a==="heating"&&!ve.includes(m)&&m!=="off";i!==null&&o&&r(i,d),i=d,o=h}return i!==null&&o&&r(i,n),{days:s,rows:e.length}}function Dn(e,t){return Array.from({length:7},(n,s)=>{let r=k(t,s-6);return{date:r,ms:e.days[f(r)]??0}})}async function Hn(e,t,n){let s=Us(n),r=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return Ls(r[t]??[],s,n)}var js=600*1e3,Bs=3600*1e3;function Nn(e,t){let n=e.stats[t];!e.hass||n&&(n.loading||Date.now()-n.at<js)||(e.stats[t]={...n,loading:!0,at:n?.at??0},Hn(e.hass,t,Date.now()).then(s=>{e.stats[t]={loading:!1,at:Date.now(),stats:s},e.requestUpdate()},s=>{e.stats[t]={loading:!1,at:Date.now(),error:M(s)},e.requestUpdate()}))}function Mn(e,t){let n=e.stats[t];if(n?.error)return l`<div class="stats sub">🔥 Heizdauer nicht verfügbar (${n.error})</div>`;let s=n?.stats;if(!s)return l`<div class="stats sub">🔥 Heizdauer wird geladen …</div>`;if(!s.rows)return l`<div class="stats sub">
      🔥 Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let r=Dn(s,e.now),i=Math.max(...r.map(d=>d.ms),Bs),o=r.reduce((d,p)=>d+p.ms,0),a=B({t:"00:00",temp:22},e.scheme),c=r[r.length-1]?.ms??0;return l`<div class="stats">
    <div class="stxt">
      🔥 Heizdauer heute <b>${ye(c)}</b> · 7 Tage <b>${ye(o)}</b>
      <span class="sub">(Ø ${ye(o/7)}/Tag)</span>
    </div>
    <div class="sbars">
      ${r.map((d,p)=>{let m=Math.round(d.ms/i*100);return l`<div
          class="sbar"
          title="${K[x(d.date)]}, ${A(d.date)}: ${ye(d.ms)}"
        >
          <div
            class="sfill ${p===6?"today":""}"
            style="height:${Math.max(m,d.ms?4:0)}%;background:${a}"
          ></div>
          <span>${_[x(d.date)]}</span>
        </div>`})}
    </div>
  </div>`}var Un={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ln=e=>(...t)=>({_$litDirective$:e,values:t}),Ve=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,s){this._$Ct=t,this._$AM=n,this._$Ci=s}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var jn="important",Ws=" !"+jn,vt=Ln(class extends Ve{constructor(e){if(super(e),e.type!==Un.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let s=e[n];return s==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let s of this.ft)t[s]==null&&(this.ft.delete(s),s.includes("-")?n.removeProperty(s):n[s]=null);for(let s in t){let r=t[s];if(r!=null){this.ft.add(s);let i=typeof r=="string"&&r.endsWith(Ws);s.includes("-")||i?n.setProperty(s,i?r.slice(0,-11):r,i?jn:""):n[s]=r}}return N}});var xt=e=>`${e/1440*100}%`,Ks=[3,6,9,12,15,18,21],Fs=e=>Math.max(200,e-(e<560?76:110));function $t(e,t,n,s,{live:r,grid:i}){let o=e.now,a=je(o),c=e.scheme,d=e.presetTemps(t),p=Fs(e.width),h=!!e.data?.rooms[t]?q(e.data?.absences??[],o):[],g=F(o),v=r&&h.some(b=>b.start<=g&&g<b.end),y=ft(n,s,e.holidays).map(b=>{let R=(b.to-b.from)/1440*100,Z=R/100*p,L=O(b.slot,d),ne=r&&!v&&a>=b.from&&a<b.to,ce=Jt(b.slot,d).find(ts=>ut(ts,Z))??"",pe=b.from>0&&i&&ut("00:00",Z,5.6)?oe(b.from):"",kt=ne&&b.slot?B(b.slot,c):Q(b.slot,c),At=xe(kt),In=["seg",b.slot?"":"none",b.slot&&E(b.slot)?"pre":"",At==="#fff"?"":"dark",r?ne?"cur":"rest":""].join(" "),es=b.to===1440?"24:00":oe(b.to);return l`<div
      class=${In}
      style=${vt({left:xt(b.from),width:`${R}%`,background:kt,color:At})}
      title="${oe(b.from)}–${es} · ${L}${ne?" (jetzt)":""}"
    >
      ${ce?l`<span class="sl"
              >${pe?l`<small>${pe}</small>`:u}<b>${ce}</b></span
            >`:u}
    </div>`}),S=h.map(b=>{let R=qe(b,s);if(!R)return u;let Z=(R.to-R.from)/1440*100,L=te(b,t),ne=r&&b.start<=g&&g<b.end,ce=ne?B({t:"00:00",temp:L},c):Q({t:"00:00",temp:L},c),pe=xe(ce);return l`<div
      class="seg uov ${pe==="#fff"?"":"dark"} ${ne?"cur":""}"
      style=${vt({left:xt(R.from),width:`${Z}%`,backgroundColor:ce,color:pe})}
      title="🧳 ${b.name||"Abwesenheit"} · ${$(L)} °C"
    >
      ${Z>9?l`<span>🧳 ${$(L)}°</span>`:u}
    </div>`});return l`<div class="bar ${r?"live":""} ${i?"big":""}">
    ${y}${S}
    ${i?Ks.map(b=>l`<i class="gl ${b%6?"":"maj"}" style="left:${b/24*100}%"></i>`):u}
    ${r?l`<div class="now" style="left:${xt(a)}"></div>`:u}
  </div>`}function yt(e){return l`<div class="row ruler ${e?"top":""}">
    <span class="dn"></span>
    <div class="ticks2">
      ${Array.from({length:9},(t,n)=>l`<span class="${n%2?"minor":""}" style="left:${n/8*100}%"
            >${w(n*3)}</span
          >`)}
    </div>
  </div>`}function Wn(e,t){return e&&(e.until===null||new Date(e.until).getTime()>t)?e:null}function Bn(e,t){return l`<span class="curpill" style="background:${t};color:${xe(t)}">${e}</span>`}function qs(e,t,n){let s=e.data,i=e.hass?.states[t],o=s?.rooms[t],a=e.now;if(!s||!i)return l``;if(ve.includes(i.state))return l`<span class="badge offline"
      >⚠ nicht erreichbar seit ${ae(i.last_changed,a)}</span
    >`;if(!o)return l`<span class="badge muted">kein Plan</span>`;if(!o.enabled)return l`<span class="badge muted">pausiert</span>`;let c=Wn(s.overrides[t],Date.now()),d=l`<button
    class="link"
    @click=${()=>{e.run(()=>e.api.resetOverride(t),t)}}
  >
    ${c?.kind==="boost"?"Beenden":"Zurück zum Plan"}
  </button>`;if(c?.kind==="boost")return l`<span class="badge boost">🚀 Boost bis ${W(c.until??"")}</span
      >${d}`;if(c){let y="bis Zurücksetzen";if(c.until!==null){let S=C(c.until);y=`bis ${f(S)===f(a)?"":`${_[x(S)]} `}${W(c.until)}`}return l`<span class="badge hand">✋ Manuell ${y}</span>${d}`}let p=ke(s.absences,a);if(p){let y=te(p,t);return l`<span class="badge away">🧳 bis ${ee(p.end)}</span>${Bn(`${$(y)}°`,B({t:"00:00",temp:y},e.scheme))}`}if(s.away)return l`<span class="badge away">Abwesend</span>`;let{current:m,next:h,nextDay:g}=vn(n,a,e.holidays),v=e.presetTemps(t);return l`${Bn(O(m,v),B(m,e.scheme))}<span class="sub"
      >${h?`→ ${g?`${_[x(k(a,g))]} `:"ab "}${h.t} ${O(h,v)}`:""}</span
    >`}function Kn(e,t){let n=e.data,s=n?.rooms[t],r=ve.includes(e.hass?.states[t]?.state??""),i=Wn(n?.overrides[t],Date.now());return!!s?.enabled&&n?.mode==="control"&&!r&&i?.kind!=="boost"}function Ys(e,t){let n=e.hass?.states[t],s=Me(e.hass,t),r=e.presetTemps(t),i=n?.attributes.preset_mode??"none",o=e.data?.settings.boost_minutes??30,a=c=>{let d=Number(n?.attributes.temperature);if(Number.isNaN(d))return;let p=Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round((d+c)*10)/10));e.run(()=>e.api.setTemperature(t,p))};return l`<div class="nowctl">
    <span class="lbl">Jetzt manuell:</span>
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${()=>{a(-e.config.step)}}
      >
        −
      </button>
      <span class="tnow"
        ><span class="live-tgt">${$(n?.attributes.temperature)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${()=>{a(e.config.step)}}
      >
        +
      </button>
    </div>
    ${s.length?l`<select
            aria-label="Preset"
            @change=${c=>{let d=c.target;d.blur(),e.run(()=>e.api.setPreset(t,d.value))}}
          >
            ${["none",...s].map(c=>l`<option value=${c} ?selected=${i===c}>
                  ${c==="none"?ie(c):O({t:"",preset:c},r)}
                </option>`)}
          </select>`:u}
    ${Kn(e,t)?l`<button
            class="chip"
            @click=${()=>{e.run(()=>e.api.boost(t),t)}}
          >
            🚀 Boost ${o.toFixed(0)} min
          </button>`:u}
  </div>`}function Vs(e,t,n,s){let r=e.now,i=e.edit[t],o=e.data?.rooms[t],a=!!e.drafts[t],c=o?q(e.data?.absences??[],r):[],d=k(r,1),p=e.busy[t]??!1;return l`<div class="week">
    ${Mn(e,t)} ${Ys(e,t)} ${yt(!0)}
    ${_.map((m,h)=>{let g=D(h,r),v=f(g),y=h===x(r),S=n.exceptions[v]!==void 0,b=_e(g,e.holidays),R=!!i&&i.day===h&&(i.date===null||i.date===v),Z=c.some(L=>qe(L,g));return l`<div
          class="row ${y?"today":""} ${R?"sel":""} ${S?"hasex":""} ${b&&!S?"hol":""}"
          @click=${()=>{R?(e.edit[t]=null,e.requestUpdate()):e.openEdit(t,h,S?v:null)}}
        >
          <span
            class="dn"
            title="${K[h]}, ${A(g)}${S?" – Ausnahme":""}${b?` – ${b}`:""}"
            >${m}<small>${g.getDate()}.</small>${S?"★":b?"🎉":""}${Z?"🧳":""}</span
          >${$t(e,t,n,g,{live:y,grid:!0})}
        </div>
        ${R?bt(e,t,n):u}`})}
    ${yt(!1)} ${Pn(e,t,n)}
    <div class="actions">
      <button
        class="ghost"
        @click=${()=>{e.openEdit(t,x(r),f(r))}}
      >
        ${n.exceptions[f(r)]?"★ ":""}Nur heute anpassen
      </button>
      <button
        class="ghost"
        @click=${()=>{e.openEdit(t,x(d),f(d))}}
      >
        ${n.exceptions[f(d)]?"★ ":""}Nur morgen anpassen
      </button>
      <select
        aria-label="Wochenplan übernehmen"
        @change=${m=>{let h=m.target;h.value&&(e.draft(t).days=structuredClone(e.plan(h.value).days)),h.value="",e.requestUpdate()}}
      >
        <option value="">Wochenplan übernehmen von …</option>
        ${s.filter(m=>m!==t).map(m=>l`<option value=${m}>${e.name(m)}</option>`)}
      </select>
      <span class="spacer"></span>
      ${o&&e.isAdmin?l`<button
              class="ghost danger"
              @click=${()=>{confirm(`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`)&&(delete e.drafts[t],e.save(t,null))}}
            >
              Plan löschen
            </button>`:u}
      ${a?l`<button
              class="ghost"
              @click=${()=>{delete e.drafts[t],e.edit[t]=null,e.requestUpdate()}}
            >
              Verwerfen
            </button>`:u}
      <button
        class="primary savebtn"
        ?disabled=${!(a||!o)||p}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${p?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}function Fn(e,t,n){let s=e.hass?.states[t];if(!s||!e.data)return l``;let r=e.data.rooms[t],i=e.plan(t),o=!!e.drafts[t],a=!!e.expanded[t],c=e.now,d=r?.enabled??!1,p=s.attributes.hvac_action==="heating",m=s.attributes.preset_mode??"none",h=i.exceptions[f(c)]!==void 0,g=_e(c,e.holidays),v=e.data.settings.boost_minutes,y=()=>{e.expanded[t]=!a,e.requestUpdate()};return l`<div
    class="room ${a?"open":""} ${r&&!d?"paused":""}"
    data-room=${t}
  >
    <div class="head">
      <div class="title" @click=${y}>
        <span class="act ${p?"heating":""}">🔥</span>
        <div class="tt">
          <div class="name">
            ${e.name(t)}${o?l` <span class="badge warn">ungespeichert</span>`:u}${h?l` <span class="badge ex">★ heute geändert</span>`:g&&r?l` <span class="badge ex">🎉 ${g}</span>`:u}${s.attributes.window_open?l` <span class="badge win">🪟 Fenster offen</span>`:u}
          </div>
          <div class="status">${qs(e,t,i)}</div>
        </div>
      </div>
      <div class="temps" @click=${y}>
        <span class="big">${$(s.attributes.current_temperature)}°</span>
        <span class="sub"
          >Soll
          ${$(s.attributes.temperature)}°${m!=="none"?` · ${ie(m)}`:""}</span
        >
      </div>
      ${Kn(e,t)?l`<button
              class="icon boostbtn head-only"
              title="Boost für ${v.toFixed(0)} min"
              aria-label="Boost"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              🚀
            </button>`:u}
      <button
        class="switch ${d?"on":""}"
        role="switch"
        aria-checked=${d?"true":"false"}
        aria-label="Plan aktiv"
        ?disabled=${!r}
        title=${r?d?"Plan pausieren":"Plan aktivieren":"Erst Plan anlegen"}
        @click=${()=>{let S=e.stored(t);if(!S)return;S.enabled=!S.enabled;let b=e.drafts[t];b&&(b.enabled=S.enabled),e.save(t,S)}}
      >
        <span></span>
      </button>
      <button class="icon chev" aria-label=${a?"zuklappen":"aufklappen"} @click=${y}>
        ${a?"▴":"▾"}
      </button>
    </div>
    ${a?Vs(e,t,i,n):l`<div class="mini" @click=${y}>
            ${$t(e,t,i,c,{live:!0,grid:!1})}
          </div>`}
  </div>`}var Ze=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function qn(e){if("heizplan_backup"in e&&Ze(e.plans))return{kind:"legacy",rooms:Object.keys(e.plans).filter(n=>n.startsWith("climate.")),time:typeof e.zeit=="string"?e.zeit:null};let t="version"in e&&Ze(e.data)?e.data:e;return Ze(t.rooms)?{kind:"export",rooms:Object.keys(t.rooms),time:null}:null}function Yn(e){try{let t=JSON.parse(e);return Ze(t)?t:null}catch{return null}}function Vn(e){let t=Yn(e.trim());if(t){let n=qn(t);return n?{...n,payload:{data:t}}:null}for(let n of e.split(/\r?\n/).reverse()){let s=n.indexOf("{");if(s<0)continue;let r=Yn(n.slice(s)),i=r?qn(r):null;if(i)return{...i,payload:{text:e}}}return null}var Zs={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function Gs(e,t,n){let s=r=>r?"an":"aus";switch(e){case"abw":return`${s(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return Zs[t.override_mode]??`${$(t.override_hours)} h`;case"pre":return t.preheat?`an · ${$(t.preheat_km)} km`:"aus";case"win":{let r=[t.window_notice?"Fenster":"",t.outage_notice?"Ausfall":""].filter(Boolean);return r.length?r.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${_[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function Js(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function V(e,t,n,s,r){let i=Js(e,n);return l`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${s}</span><span class="sinfo">${Gs(n,t.settings,t.order)}</span
      ><span class="gchev">▾</span>
    </button>
    <div class="sbody">${r}</div>
  </div>`}function Xs(e,t){let n=e.hass,s=n?Le(n):[],r=t.persons.filter(a=>s.includes(a)),i=r.length?r:s,o=a=>{let c=i.includes(a)?i.filter(d=>d!==a):[...i,a];c.length&&Y(e,{persons:c.length===s.length?[]:c})};return l`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${U(e,"presence_auto","Abwesenheit automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${s.length?s.map(a=>{let c=i.includes(a);return l`<button
                  class="chip person ${c?"on":""}"
                  title=${c?"zählt für Abwesenheit":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(a)}}
                >
                  <span class="pdot ${n?.states[a]?.state==="home"?"home":""}"></span>${n?.states[a]?.attributes.friendly_name??a}
                </button>`}):l`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${r.length?u:l`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${P(e,"away_delay_minutes","min",5,0,240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${Ye(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?l`<div class="srow">
            <span>Absenktemperatur</span>${P(e,"away_temperature","°C",.5,5,22)}
          </div>`:u}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function Qs(e,t){return l`
    <div class="srow col">
      <span>Gilt</span>${Ye(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?l`<div class="srow">
            <span>Dauer</span>${P(e,"override_hours","h",.5,.5,48)}
          </div>`:u}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function Is(e,t){let n=e.hass,s=n?on(n):[],r=s.map(c=>({value:c,label:n?.states[c]?.attributes.friendly_name??c})),i=n?.states[t.preheat_sensor],o=t.preheat_sensor?t.preheat_direction_sensor||(n?mt(n,t.preheat_sensor):""):"",a=n?.states[o]?.state;return l`
    <div class="srow">
      <span>Aktiv</span>${U(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?u:l`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${le(e,"preheat_sensor",r,"– bitte wählen –",c=>{Y(e,{preheat_sensor:c,preheat_direction_sensor:c&&n?mt(n,c):""})})}
      ${i?l`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${Gt[a??""]??a??"–"}</span
            >`:s.length?u:l`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?l`<span class="sub">Richtung: <code>${o}</code></span>`:u}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${P(e,"preheat_km","km",.5,.5,50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function er(e,t){let n=e.hass,s=n?ln(n):[],r=n?cn(n):[],i=n?.states[t.outdoor_sensor],o=i?t.outdoor_sensor.startsWith("weather.")?i.attributes.temperature:i.state:void 0;return l`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${le(e,"notify_action",n?an(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(a=>{let c=t.notify_entities.includes(a.value);return l`<button
                  class="chip ${c?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{Y(e,{notify_entities:c?t.notify_entities.filter(d=>d!==a.value):[...t.notify_entities,a.value]})}}
                >
                  ${a.label}
                </button>`}):l`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">🪟 Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${U(e,"window_notice","Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${P(e,"window_minutes","min",1,1,120)}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span
      >${P(e,"window_snooze_minutes","min",5,5,120)}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${le(e,"outdoor_sensor",r,"keine – immer melden")}
      ${o!==void 0?l`<span class="sub">aktuell ${$(Number(o))} °C</span>`:u}
    </div>
    ${t.outdoor_sensor?l`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span
            >${P(e,"window_outdoor_max","°C",1,-20,30)}
          </div>`:u}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">⚠ Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${U(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${P(e,"outage_minutes","min",15,15,720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function tr(e,t){let n=t.settings,s=e.hass?pn(e.hass):[],r=f(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=r).sort(([o],[a])=>o.localeCompare(a)).slice(0,4).map(([o,a])=>`${$e(T(o),e.now)} ${a}`).join(" · ");return l`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${U(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${le(e,"holiday_calendar",s,"– bitte wählen –")}
      ${s.length?u:l`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${Ye(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?l`<div class="sub">Nächste: ${i}</div>`:u}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function nr(e){return l`
    <div class="srow">
      <span>Dauer</span>${P(e,"boost_minutes","min",5,5,180)}
    </div>
    <div class="srow">
      <span>Temperatur</span>${P(e,"boost_temperature","°C",.5,15,30)}
    </div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function sr(e,t){if(Array.isArray(e.config.entities))return l`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.entities,s=(r,i)=>{e.setOrder($n(n,r,i))};return l`<div class="olist">
      ${n.map((r,i)=>l`<div class="orow">
            <span class="onr">${i+1}</span><span class="oname">${e.name(r)}</span>
            <button
              class="icon"
              title="ganz nach oben"
              aria-label="ganz nach oben"
              ?disabled=${i===0}
              @click=${()=>{s(r,"top")}}
            >
              ⤒
            </button>
            <button
              class="icon"
              title="nach oben"
              aria-label="nach oben"
              ?disabled=${i===0}
              @click=${()=>{s(r,-1)}}
            >
              ↑
            </button>
            <button
              class="icon"
              title="nach unten"
              aria-label="nach unten"
              ?disabled=${i===n.length-1}
              @click=${()=>{s(r,1)}}
            >
              ↓
            </button>
          </div>`)}
    </div>
    <div class="chips">
      <button class="ghost" ?disabled=${!t.order.length} @click=${()=>{e.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}async function Zn(e,t){try{let n=await e.api.exportData(),s=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(s),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=s,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/json"})),r.download=`heizplan-sicherung-${f(e.now)}.json`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(r.href),r.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${M(n)}`}e.requestUpdate()}function Gn(e,t){e.importPreview=Vn(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function rr(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.payload,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt${n.warnings.length?` (${n.warnings.join("; ")})`:""}.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${M(n)}`}e.importing=!1,e.requestUpdate()}}var wt="/config/heizplan_sicherung.log";async function ir(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${M(t)}`}e.requestUpdate()}async function or(e){try{await navigator.clipboard.writeText(wt),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${wt}`}e.requestUpdate()}function ar(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function lr(e){return l`<div class="setup">
    <b>Noch keine Sicherungsdatei eingerichtet.</b> So geht's (einmalig):
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen und Home
        Assistant <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- /config</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${wt}</code>
        <button class="link" @click=${()=>{or(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?l`<button class="primary small" @click=${ar}>
            File-Integration hinzufügen
          </button>`:u}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </div>`}function cr(e){if(!e)return"noch keine seit dem Start";let t=C(e);return Number.isNaN(t.getTime())?e:`${A(t)}${t.getFullYear()} ${W(e)}`}function pr(e,t,n){let s=e.importPreview,r=new Set(e.entities),i=e.hass?dn(e.hass):[],o="";if(s?.time){let a=C(s.time);o=Number.isNaN(a.getTime())?s.time:` vom ${A(a)}${a.getFullYear()} ${W(s.time)}`}return l`
    <div class="chips">
      <button class="chip" @click=${()=>{Zn(e,!1)}}>⬇ Exportieren</button>
      <button class="chip" @click=${()=>{Zn(e,!0)}}>⧉ Kopieren</button>
      ${e.isAdmin?l`<label class="chip filebtn"
              >⬆ Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${a=>{let c=a.target,d=c.files?.[0];c.value="",d&&d.text().then(p=>{Gn(e,p)})}}
            /></label>`:u}
    </div>
    ${e.isAdmin?l`<details ?open=${e.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export, Sicherungs-JSON oder Inhalt der Sicherungsdatei"
              .value=${e.pasteText}
              @input=${a=>{e.pasteText=a.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Gn(e,e.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:u}
    ${s?l`<div class="imp">
            <div><b>${s.rooms.length} Pläne</b>${o}</div>
            <div class="chips">
              ${s.rooms.map(a=>l`<span
                    class="chip ${r.has(a)?"":"missing"}"
                    title=${r.has(a)?"":"Thermostat aktuell nicht gefunden – wird trotzdem übernommen"}
                    >${r.has(a)?e.name(a):a}</span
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
                @click=${()=>{rr(e)}}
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
      >${U(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?l`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${le(e,"backup_target",i,"– bitte wählen –")}
          </div>`:lr(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${cr(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{ir(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      Sichert täglich um 03:17 Uhr (inkl. Einstellungen). Wiederherstellen: Datei importieren – bei
      einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}function Jn(e,t){let n=t.settings;return l`<div class="settings">
    ${e.isAdmin?u:l`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${V(e,t,"abw","Abwesenheit",Xs(e,n))}
    ${V(e,t,"man","Manuelle Änderungen",Qs(e,n))}
    ${V(e,t,"pre","Vorheizen bei Heimkehr",Is(e,n))}
    ${V(e,t,"win","Benachrichtigungen",er(e,n))}
    ${V(e,t,"ft","Feiertage",tr(e,t))}
    ${V(e,t,"boost","Boost 🚀",nr(e))}
    ${V(e,t,"ord","Reihenfolge der Räume",sr(e,t))}
    ${V(e,t,"bak","Sicherung",pr(e,t,n))}
  </div>`}var Xn=Xe`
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
`;var _t="0.1.0",Qn={title:"Heizplan",min_temp:5,max_temp:30,step:.5},Ge=class extends z{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...Qn};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.api=new ze(()=>this.hass);this.unsubscribe=null;this.signature=[]}static{this.styles=Xn}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...Qn,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6}}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>{this.requestUpdate()},6e4),this.resizeObserver=new ResizeObserver(n=>{let s=n[0]?.contentRect.width;s&&Math.abs(s-this.width)>1&&(this.width=s)}),this.resizeObserver.observe(this),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=Zt(this.hass,{update:n=>{this.connectionError=null,this.data=n.state,this.localOrder&&dr(this.localOrder,n.state.order)&&(this.localOrder=null)},error:n=>{this.connectionError=n,this.requestUpdate()}}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let s=this.currentSignature();return!(s.length===this.signature.length&&s.every((r,i)=>r===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&(hn(this.hass.config.time_zone),this.subscribe())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&Nn(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),s=[...this.entities,...n],r=this.data?.settings;return this.showSettings&&this.hass&&r&&(s.push(...Le(this.hass),r.preheat_sensor,r.preheat_direction_sensor),s.push(r.outdoor_sensor)),s.filter(Boolean)}get scheme(){return en(this.config.farbschema)}get now(){return gn()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){let n=this.data?.settings;return n?.holidays?{dates:new Map(Object.entries(this.data?.holidays??{})),weekday:n.holiday_weekday}:bn}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=nn(this.hass,this.config);return Array.isArray(this.config.entities)?n:xn(n,this.order,s=>this.name(s))}name(n){return this.hass?sn(this.hass,n):n}presetTemps(n){return this.hass?rn(this.hass,n):{}}stored(n){let s=this.data?.rooms[n];return s?gt(s,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Be()}draft(n){return this.drafts[n]??=we(this.plan(n)),this.drafts[n]}editSlots(n){let s=this.edit[n],r=this.draft(n);return s?s.date?(r.exceptions[s.date]??=we(Se(r,T(s.date),this.holidays)),r.exceptions[s.date]??[]):r.days[s.day]??[]:[]}openEdit(n,s,r){this.expanded[n]=!0,this.edit[n]={day:s,date:r},this.copyTargets[n]=new Set,r&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return f(D(n,this.now))}async run(n,s){s&&(this.busy[s]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(r){return this.error=`Fehlgeschlagen: ${M(r)}`,!1}finally{s&&(this.busy[s]=!1),this.requestUpdate()}}async save(n,s){await this.run(()=>s?this.api.setPlan(n,gt(s,this.now)):this.api.deletePlan(n),n)&&(delete this.drafts[n],s||(this.edit[n]=null),this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,s=n?Vt(n)?this.renderBody(n):l`<div class="alert">
            Die Karte passt nicht zur Version der Integration (Schnittstelle ${n.api_version},
            erwartet ${1}). Seite neu laden – in der App: Einstellungen → Companion App →
            Frontend-Cache zurücksetzen.
          </div>`:l`<div class="hint pad">${this.connectionError??"Verbinde mit Heizplan …"}</div>`;return l`<ha-card>
      ${En(this)} ${s}
      <div class="foot">
        heizplan-card ${_t}${n?` · Integration ${n.version}`:""}
      </div>
    </ha-card>`}renderBody(n){let s=this.entities;return l`
      ${this.showAbsences?kn(this,n):u}
      ${this.showSettings?Jn(this,n):u} ${Tn(this,n)}
      ${s.length?s.map(r=>Fn(this,r,s)):l`<div class="hint pad">
              Keine Better-Thermostat-Entitäten gefunden. Mit <code>all_climate: true</code> werden
              alle Thermostate angezeigt.
            </div>`}
    `}};function dr(e,t){return e.length===t.length&&e.every((n,s)=>n===t[s])}var ur=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Oe).map(([e,t])=>({value:e,label:t.name}))}}}],mr={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},St=class extends z{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){return!this.hass||!this.config?u:l`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${ur}
      .computeLabel=${t=>mr[t.name]??t.name}
      @value-changed=${t=>{let n={...t.detail.value};for(let[s,r]of Object.entries(n))(r===""||Array.isArray(r)&&!r.length)&&delete n[s];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",St);customElements.get("heizplan-card")||(customElements.define("heizplan-card",Ge),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${_t} `,"background:#ff6f00;color:#fff;font-weight:700",""));
