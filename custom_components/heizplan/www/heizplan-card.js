/* heizplan-card 0.1.0 – built from frontend/, do not edit */
var ke=globalThis,Ee=ke.ShadowRoot&&(ke.ShadyCSS===void 0||ke.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ze=Symbol(),At=new WeakMap,le=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Ze)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Ee&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=At.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&At.set(n,t))}return t}toString(){return this.cssText}},kt=e=>new le(typeof e=="string"?e:e+"",void 0,Ze),qe=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,r,i)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+e[i+1],e[0]);return new le(n,e,Ze)},Et=(e,t)=>{if(Ee)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),r=ke.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=n.cssText,e.appendChild(s)}},Ye=Ee?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return kt(n)})(e):e;var{is:ms,defineProperty:hs,getOwnPropertyDescriptor:gs,getOwnPropertyNames:fs,getOwnPropertySymbols:bs,getPrototypeOf:vs}=Object,Ce=globalThis,Ct=Ce.trustedTypes,xs=Ct?Ct.emptyScript:"",$s=Ce.reactiveElementPolyfillSupport,pe=(e,t)=>e,Ge={toAttribute(e,t){switch(t){case Boolean:e=e?xs:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Tt=(e,t)=>!ms(e,t),Ht={attribute:!0,type:String,converter:Ge,reflect:!1,useDefault:!1,hasChanged:Tt};Symbol.metadata??=Symbol("metadata"),Ce.litPropertyMetadata??=new WeakMap;var D=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Ht){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(t,s,n);r!==void 0&&hs(this.prototype,t,r)}}static getPropertyDescriptor(t,n,s){let{get:r,set:i}=gs(this.prototype,t)??{get(){return this[n]},set(o){this[n]=o}};return{get:r,set(o){let p=r?.call(this);i?.call(this,o),this.requestUpdate(t,p,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Ht}static _$Ei(){if(this.hasOwnProperty(pe("elementProperties")))return;let t=vs(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(pe("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(pe("properties"))){let n=this.properties,s=[...fs(n),...bs(n)];for(let r of s)this.createProperty(r,n[r])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,r]of n)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let r=this._$Eu(n,s);r!==void 0&&this._$Eh.set(r,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let r of s)n.unshift(Ye(r))}else t!==void 0&&n.push(Ye(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Et(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,s);if(r!==void 0&&s.reflect===!0){let i=(s.converter?.toAttribute!==void 0?s.converter:Ge).toAttribute(n,s.type);this._$Em=t,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(t,n){let s=this.constructor,r=s._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let i=s.getPropertyOptions(r),o=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Ge;this._$Em=r;let p=o.fromAttribute(n,i.type);this[r]=p??this._$Ej?.get(r)??p,this._$Em=null}}requestUpdate(t,n,s,r=!1,i){if(t!==void 0){let o=this.constructor;if(r===!1&&(i=this[t]),s??=o.getPropertyOptions(t),!((s.hasChanged??Tt)(i,n)||s.useDefault&&s.reflect&&i===this._$Ej?.get(t)&&!this.hasAttribute(o._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:r,wrapped:i},o){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,o??n??this[t]),i!==!0||o!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,i]of this._$Ep)this[r]=i;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,i]of s){let{wrapped:o}=i,p=this[r];o!==!0||this._$AL.has(r)||p===void 0||this.C(r,void 0,i,p)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};D.elementStyles=[],D.shadowRootOptions={mode:"open"},D[pe("elementProperties")]=new Map,D[pe("finalized")]=new Map,$s?.({ReactiveElement:D}),(Ce.reactiveElementVersions??=[]).push("2.1.2");var nt=globalThis,Rt=e=>e,He=nt.trustedTypes,Pt=He?He.createPolicy("lit-html",{createHTML:e=>e}):void 0,Nt="$lit$",K=`lit$${Math.random().toFixed(9).slice(2)}$`,Vt="?"+K,ws=`<${Vt}>`,J=document,de=()=>J.createComment(""),ue=e=>e===null||typeof e!="object"&&typeof e!="function",st=Array.isArray,ys=e=>st(e)||typeof e?.[Symbol.iterator]=="function",Ie=`[ 	
\f\r]`,ce=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,zt=/-->/g,Lt=/>/g,G=RegExp(`>|${Ie}(?:([^\\s"'>=/]+)(${Ie}*=${Ie}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Mt=/'/g,Dt=/"/g,Ut=/^(?:script|style|textarea|title)$/i,rt=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),a=rt(1),Pr=rt(2),zr=rt(3),O=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Ot=new WeakMap,I=J.createTreeWalker(J,129);function Bt(e,t){if(!st(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Pt!==void 0?Pt.createHTML(t):t}var _s=(e,t)=>{let n=e.length-1,s=[],r,i=t===2?"<svg>":t===3?"<math>":"",o=ce;for(let p=0;p<n;p++){let l=e[p],d,c,m=-1,h=0;for(;h<l.length&&(o.lastIndex=h,c=o.exec(l),c!==null);)h=o.lastIndex,o===ce?c[1]==="!--"?o=zt:c[1]!==void 0?o=Lt:c[2]!==void 0?(Ut.test(c[2])&&(r=RegExp("</"+c[2],"g")),o=G):c[3]!==void 0&&(o=G):o===G?c[0]===">"?(o=r??ce,m=-1):c[1]===void 0?m=-2:(m=o.lastIndex-c[2].length,d=c[1],o=c[3]===void 0?G:c[3]==='"'?Dt:Mt):o===Dt||o===Mt?o=G:o===zt||o===Lt?o=ce:(o=G,r=void 0);let b=o===G&&e[p+1].startsWith("/>")?" ":"";i+=o===ce?l+ws:m>=0?(s.push(d),l.slice(0,m)+Nt+l.slice(m)+K+b):l+K+(m===-2?p:b)}return[Bt(e,i+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},me=class e{constructor({strings:t,_$litType$:n},s){let r;this.parts=[];let i=0,o=0,p=t.length-1,l=this.parts,[d,c]=_s(t,n);if(this.el=e.createElement(d,s),I.currentNode=this.el.content,n===2||n===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=I.nextNode())!==null&&l.length<p;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(Nt)){let h=c[o++],b=r.getAttribute(m).split(K),v=/([.?@])?(.*)/.exec(h);l.push({type:1,index:i,name:v[2],strings:b,ctor:v[1]==="."?Xe:v[1]==="?"?Qe:v[1]==="@"?et:ne}),r.removeAttribute(m)}else m.startsWith(K)&&(l.push({type:6,index:i}),r.removeAttribute(m));if(Ut.test(r.tagName)){let m=r.textContent.split(K),h=m.length-1;if(h>0){r.textContent=He?He.emptyScript:"";for(let b=0;b<h;b++)r.append(m[b],de()),I.nextNode(),l.push({type:2,index:++i});r.append(m[h],de())}}}else if(r.nodeType===8)if(r.data===Vt)l.push({type:2,index:i});else{let m=-1;for(;(m=r.data.indexOf(K,m+1))!==-1;)l.push({type:7,index:i}),m+=K.length-1}i++}}static createElement(t,n){let s=J.createElement("template");return s.innerHTML=t,s}};function te(e,t,n=e,s){if(t===O)return t;let r=s!==void 0?n._$Co?.[s]:n._$Cl,i=ue(t)?void 0:t._$litDirective$;return r?.constructor!==i&&(r?._$AO?.(!1),i===void 0?r=void 0:(r=new i(e),r._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=r:n._$Cl=r),r!==void 0&&(t=te(e,r._$AS(e,t.values),r,s)),t}var Je=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,r=(t?.creationScope??J).importNode(n,!0);I.currentNode=r;let i=I.nextNode(),o=0,p=0,l=s[0];for(;l!==void 0;){if(o===l.index){let d;l.type===2?d=new he(i,i.nextSibling,this,t):l.type===1?d=new l.ctor(i,l.name,l.strings,this,t):l.type===6&&(d=new tt(i,this,t)),this._$AV.push(d),l=s[++p]}o!==l?.index&&(i=I.nextNode(),o++)}return I.currentNode=J,r}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},he=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=te(this,t,n),ue(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==O&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ys(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&ue(this._$AH)?this._$AA.nextSibling.data=t:this.T(J.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,r=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=me.createElement(Bt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(n);else{let i=new Je(r,this),o=i.u(this.options);i.p(n),this.T(o),this._$AH=i}}_$AC(t){let n=Ot.get(t.strings);return n===void 0&&Ot.set(t.strings,n=new me(t)),n}k(t){st(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,r=0;for(let i of t)r===n.length?n.push(s=new e(this.O(de()),this.O(de()),this,this.options)):s=n[r],s._$AI(i),r++;r<n.length&&(this._$AR(s&&s._$AB.nextSibling,r),n.length=r)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=Rt(t).nextSibling;Rt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ne=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,r,i){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=n,this._$AM=r,this.options=i,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=u}_$AI(t,n=this,s,r){let i=this.strings,o=!1;if(i===void 0)t=te(this,t,n,0),o=!ue(t)||t!==this._$AH&&t!==O,o&&(this._$AH=t);else{let p=t,l,d;for(t=i[0],l=0;l<i.length-1;l++)d=te(this,p[s+l],n,l),d===O&&(d=this._$AH[l]),o||=!ue(d)||d!==this._$AH[l],d===u?t=u:t!==u&&(t+=(d??"")+i[l+1]),this._$AH[l]=d}o&&!r&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Xe=class extends ne{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},Qe=class extends ne{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},et=class extends ne{constructor(t,n,s,r,i){super(t,n,s,r,i),this.type=5}_$AI(t,n=this){if((t=te(this,t,n,0)??u)===O)return;let s=this._$AH,r=t===u&&s!==u||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,i=t!==u&&(s===u||r);r&&this.element.removeEventListener(this.name,this,s),i&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},tt=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){te(this,t)}};var Ss=nt.litHtmlPolyfillSupport;Ss?.(me,he),(nt.litHtmlVersions??=[]).push("3.3.3");var jt=(e,t,n)=>{let s=n?.renderBefore??t,r=s._$litPart$;if(r===void 0){let i=n?.renderBefore??null;s._$litPart$=r=new he(t.insertBefore(de(),i),i,void 0,n??{})}return r._$AI(e),r};var it=globalThis,z=class extends D{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=jt(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return O}};z._$litElement$=!0,z.finalized=!0,it.litElementHydrateSupport?.({LitElement:z});var As=it.litElementPolyfillSupport;As?.({LitElement:z});(it.litElementVersions??=[]).push("4.2.2");var Te=["unavailable","unknown"];var Kt="heizplan",Wt=2e3,ks=3e4;function N(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function Ft(e){return e.api_version===1}function Zt(e,t){let n=!1,s=null,r,i=Wt,o=()=>{n||(clearTimeout(r),r=setTimeout(()=>{l()},i),i=Math.min(i*2,ks))},p=d=>{if("stopped"in d){s=null,t.error("Heizplan wird neu geladen …"),o();return}i=Wt,t.update(d)},l=async()=>{try{let d=await e.connection.subscribeMessage(p,{type:"heizplan/subscribe"});if(n){await d().catch(()=>{});return}s=d}catch(d){t.error(N(d)),o()}};return l(),()=>{n=!0,clearTimeout(r);let d=s;s=null,d&&d().catch(()=>{})}}var Re=class{constructor(t){this.hass=t}action(t,n,s){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:s})}call(t,n={}){return this.action(Kt,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Kt,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export")}importData(t,n){return this.callWithResponse("import",{data:t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var Es={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},qt={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function $(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function at(e){return`${Number.isInteger(e)?String(e):$(e)}°`}function se(e){return e?Es[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var E=e=>"preset"in e;function R(e,t={}){if(!e)return"–";if(!E(e))return`${$(e.temp)}°`;let n=t[e.preset];return n!==void 0?`${se(e.preset)} ${$(n)}°`:se(e.preset)}function Yt(e,t){if(!e)return[];if(!E(e))return[R(e),at(e.temp)];let n=t[e.preset],s=se(e.preset);return n!==void 0?[R(e,t),`${s} ${at(n)}`,at(n),s]:[s]}var Gt=(e,t,n=6.6)=>t>=e.length*n+8;var It={stops:[[16,"#5e81ac"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#bf616a"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#6d7fa3",activity:"#ebcb8b",baby:"#b48ead"}},Jt={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#c0434c"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Pe={nord:{name:"Nordisch",...It,active:Jt},nord_kraeftig:{name:"Nordisch (kräftig)",...Jt},nord_sanft:{name:"Nordisch (sanft)",...It},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#e53935",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#d1495b"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#d1495b",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},Xt="nord",ze="var(--divider-color, #ccc)",Cs="#8d6e63";function Qt(e){return Pe[e??Xt]??Pe[Xt]}var Le=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],en=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function Hs(e,t){if(e==null)return ze;let n=t.stops,s=n[0],r=n[n.length-1];if(!s||!r)return ze;if(e<=s[0])return s[1];if(e>=r[0])return r[1];for(let i=1;i<n.length;i++){let[o,p]=n[i];if(e<=o){let[l,d]=n[i-1],c=(e-l)/(o-l),m=Le(d),h=Le(p);return en(m.map((b,v)=>b+((h[v]??b)-b)*c))}}return r[1]}function X(e,t){return e?E(e)?t.presets[e.preset]??Cs:Hs(e.temp,t):ze}function Ts(e){if(!e.startsWith("#"))return e;let[t,n,s]=Le(e).map(v=>v/255),r=Math.max(t,n,s),i=Math.min(t,n,s),o=0,p=0,l=(r+i)/2;if(r!==i){let v=r-i;p=l>.5?v/(2-r-i):v/(r+i),o=r===t?(n-s)/v+(n<s?6:0):r===n?(s-t)/v+2:(t-n)/v+4,o/=6}let d=Math.min(1,p*1.45+.12),c=Math.max(.28,Math.min(.62,l*.94)),m=c<.5?c*(1+d):c+d-c*d,h=2*c-m,b=v=>{let A=(v+1)%1;return A<1/6?h+(m-h)*6*A:A<1/2?m:A<2/3?h+(m-h)*(2/3-A)*6:h};return en([b(o+1/3),b(o),b(o-1/3)].map(v=>v*255))}function W(e,t){return e?t.active?X(e,t.active):Ts(X(e,t)):ze}function ge(e){if(!e.startsWith("#"))return"#fff";let[t,n,s]=Le(e).map(r=>{let i=r/255;return i<=.03928?i/12.92:Math.pow((i+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*s>.42?"#2b2b2b":"#fff"}var Rs="better_thermostat";function tn(e,t){if(Array.isArray(t.entities))return t.entities.filter(s=>e.states[s]);let n=t.exclude??[];return Object.keys(e.states).filter(s=>{if(!s.startsWith("climate."))return!1;let r=e.entities[s];return!t.all_climate&&r?.platform!==Rs?!1:!n.includes(s)&&!r?.hidden})}function nn(e,t){let n=e.entities[t],s=n?.area_id;return!s&&n?.device_id&&(s=e.devices[n.device_id]?.area_id),(s?e.areas[s]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function Me(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var Ps={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]};function sn(e,t){let n={},s=e.states[t]?.attributes.bt_preset_temperatures;if(typeof s=="string")try{s=JSON.parse(s)}catch{s=null}if(typeof s=="object"&&s!==null)for(let[i,o]of Object.entries(s))Number.isNaN(Number(o))||(n[i.toLowerCase()]=Number(o));let r=e.entities[t]?.device_id;if(!r)return n;for(let[i,o]of Object.entries(e.states)){let p=e.entities[i];if(!o||!i.startsWith("number.")||p?.device_id!==r)continue;let l=`${i} ${p.translation_key??""} ${o.attributes.friendly_name??""}`.toLowerCase();if(!l.includes("preset")&&!l.includes("voreinstellung"))continue;let d=Number(o.state);if(!Number.isNaN(d))for(let[c,m]of Object.entries(Ps))n[c]===void 0&&m.some(h=>l.includes(h))&&(n[c]=d)}return n}var De=(e,t)=>e.states[t]?.attributes.friendly_name??t,zs=e=>e.includes("nearest")||e.includes("nachstgelegen");function rn(e){let t=e.entities,n=i=>{let o=t[i]?.translation_key;if(o)return o==="nearest_dist_to_zone"||o==="dist_to_zone";let p=e.states[i]?.attributes;return p?.device_class==="distance"||["km","m","mi","ft"].includes(p?.unit_of_measurement??"")},s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&t[i]?.platform==="proximity"&&n(i));s.length||(s=Object.keys(e.states).filter(i=>i.startsWith("sensor.")&&i.endsWith("_distance")&&i.includes("nearest")));let r=i=>t[i]?.translation_key==="nearest_dist_to_zone"||zs(i)?0:1;return s.sort((i,o)=>r(i)-r(o)||i.localeCompare(o))}function Oe(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function on(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:`📱 ${t.slice(11)}`}))}function an(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:De(e,t)}))}function ln(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:De(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function pn(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:`${e.entities[t]?.platform==="holiday"?"🎉 ":""}${De(e,t)}`})).sort((t,n)=>Number(n.label.startsWith("🎉"))-Number(t.label.startsWith("🎉")))}function cn(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:De(e,t)}))}var _=["Mo","Di","Mi","Do","Fr","Sa","So"],F=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],un=null,lt=null,dn=null;function mn(e){un=e??null}function T(e,t=un){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(dn!==t||!lt)&&(lt=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),dn=t);let s={};for(let r of lt.formatToParts(n))s[r.type]=Number(r.value);return new Date(s.year??1970,(s.month??1)-1,s.day??1,(s.hour??0)%24,s.minute??0,s.second??0)}catch{return new Date(n.getTime())}}var hn=()=>T(new Date(Date.now())),y=e=>String(e).padStart(2,"0");function re(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function fe(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${y(Math.floor(t/60))}:${y(t%60)}`}var gn=e=>e.getHours()*60+e.getMinutes(),g=e=>`${e.getFullYear()}-${y(e.getMonth()+1)}-${y(e.getDate())}`;function C(e){let[t,n,s]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,s??1)}var x=e=>(e.getDay()+6)%7;function H(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var L=(e,t)=>H(t,(e-x(t)+7)%7),S=e=>`${y(e.getDate())}.${y(e.getMonth()+1)}.`,pt=(e,t)=>Math.round((C(g(e)).getTime()-C(g(t)).getTime())/864e5);function be(e,t){let n=pt(e,t);return`${n===0?"heute":n===1?"morgen":_[x(e)]}, ${S(e)}`}var Z=e=>`${g(e)}T${y(e.getHours())}:${y(e.getMinutes())}`;function Ls(e){let[t="1970-01-01",n="00:00"]=e.split("T"),s=C(t),[r,i]=n.split(":").map(Number);return s.setHours(r??0,i??0,0,0),s}function ve(e){let t=Ls(e);return`${_[x(t)]} ${S(t)} ${e.slice(11,16)}`}function fn(e){let t=T(new Date(e));return Number.isNaN(t.getTime())?"":`${_[x(t)]} ${S(t)} ${V(e)}`}function V(e){let t=T(new Date(e));return Number.isNaN(t.getTime())?"":`${y(t.getHours())}:${y(t.getMinutes())}`}function ie(e,t){let n=T(new Date(e));return Number.isNaN(n.getTime())?"":g(n)===g(t)?V(e):`${_[x(n)]} ${S(n)} ${V(e)}`}function xe(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${y(t%60)} h`}var vn={dates:new Map,weekday:null},$e=e=>structuredClone(e);function Ne(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Ve=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function bn(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let s=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(s)&&(typeof n.preset=="string"&&n.preset?t.push({t:s,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:s,temp:Number(n.temp)}))}return Ve(t)}function ct(e,t){let n=e??Ne(),s=Array.isArray(n.days)&&n.days.length===7?n.days:Ne().days,r=g(t),i={};for(let[o,p]of Object.entries(n.exceptions))o>=r&&(i[o]=bn(p));return{enabled:n.enabled,days:s.map(bn),exceptions:i}}function Ue(e,t){return t.weekday!==null&&t.dates.has(g(e))}function we(e,t){return Ue(e,t)?t.dates.get(g(e))??null:null}function ye(e,t,n){let s=Ue(t,n)?n.weekday:x(t);return e.days[s]??[]}function xn(e,t,n){return e.exceptions[g(t)]??ye(e,t,n)}function Ms(e,t,n){for(let s=1;s<=7;s++){let r=xn(e,H(t,-s),n),i=r[r.length-1];if(i)return i}return null}function $n(e,t,n){let s=[],r=0,i=Ms(e,t,n);for(let o of xn(e,t,n)){let p=re(o.t);p>r&&s.push({from:r,to:p,slot:i}),r=Math.max(r,p),i=o}return s.push({from:r,to:1440,slot:i}),s.filter(o=>o.to>o.from)}function q(e,t){let n=Z(t);return e.filter(s=>s.end>n).sort((s,r)=>s.start.localeCompare(r.start))}function dt(e,t){let n=Z(t);return e.find(s=>s.start<=n&&n<s.end)??null}var _e=(e,t)=>e.temps[t]??e.temp;function Be(e,t){let n=`${g(t)}T00:00`,s=`${g(H(t,1))}T00:00`;if(!(e.start<s&&e.end>n))return null;let r=e.start>n?re(e.start.slice(11)):0,i=e.end<s?re(e.end.slice(11)):1440;return i>r?{from:r,to:i}:null}function wn(e,t,n){let s=r=>{let i=t.indexOf(r);return i<0?Number.MAX_SAFE_INTEGER:i};return[...e].sort((r,i)=>s(r)-s(i)||n(r).localeCompare(n(i),"de"))}function yn(e,t,n){let s=[...e],r=s.indexOf(t),i=n==="top"?0:r+n;return r<0||i<0||i>=s.length||r===i||(s.splice(r,1),s.splice(i,0,t)),s}function Q(e,t){e.run(()=>e.api.setSettings(t))}var Se=e=>!e.isAdmin;function M(e,t,n){let s=e.data?.settings[t]??!1;return a`<button
    class="switch ${s?"on":""}"
    role="switch"
    aria-checked=${s?"true":"false"}
    aria-label=${n}
    ?disabled=${Se(e)}
    @click=${()=>{Q(e,{[t]:!s})}}
  >
    <span></span>
  </button>`}function je(e,t,n){let s=e.data?.settings[t];return a`<div class="seg-ctl wrap">
    ${n.map(([r,i])=>a`<button
          class=${r===s?"on":""}
          aria-pressed=${r===s?"true":"false"}
          ?disabled=${Se(e)}
          @click=${()=>{Q(e,{[t]:r})}}
        >
          ${i}
        </button>`)}
  </div>`}function P(e,t,n,s,r,i){let o=e.data?.settings[t]??0,p=l=>{let d=Math.round((o+l)*10)/10;Q(e,{[t]:Math.max(r,Math.min(i,d))})};return a`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Se(e)}
      @click=${()=>{p(-s)}}
    >
      −
    </button>
    <span class="tnow">${Number.isInteger(s)?o.toFixed(0):$(o)} ${n}</span>
    <button
      aria-label="mehr"
      ?disabled=${Se(e)}
      @click=${()=>{p(s)}}
    >
      +
    </button>
  </div>`}function ee(e,t,n,s){let r=e.data?.settings[t]??"",i=[...n];return r&&!i.some(o=>o.value===r)&&i.unshift({value:r,label:`${r} (nicht gefunden)`}),a`<select
    class="wide"
    ?disabled=${Se(e)}
    @change=${o=>{let p=o.target;p.blur(),Q(e,{[t]:p.value})}}
  >
    <option value="" ?selected=${!r}>${s}</option>
    ${i.map(o=>a`<option value=${o.value} ?selected=${o.value===r}>${o.label}</option>`)}
  </select>`}var Ds=5,Os=25,_n=.5,Ns=400,Sn=e=>Math.max(Ds,Math.min(Os,Math.round(e*10)/10));function Vs(e){let t=H(e.now,1);e.absenceDraft={id:"",name:"",start:`${g(t)}T08:00`,end:`${g(H(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Us(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=Z(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function An(e,t,n=!1){return a`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{t(-_n)}}
    >
      −
    </button>
    <span class="tnow">${$(e)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{t(_n)}}
    >
      +
    </button>
  </span>`}function kn(e,t,n){let[s="",r="00:00"]=t[n].split("T"),[i="00",o="00"]=r.split(":"),p=(c,m,h)=>{t[n]=`${c}T${m}:${h}`,e.absenceError=null,e.requestUpdate()},l=new Set(Array.from({length:Ns},(c,m)=>g(H(e.now,m))));l.add(s);let d=new Set(Array.from({length:12},(c,m)=>y(m*5)));return d.add(o),a`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${c=>{p(c.target.value,i,o)}}
    >
      ${[...l].sort().map(c=>{let m=C(c);return a`<option value=${c} ?selected=${c===s}>
          ${_[x(m)]} ${S(m)}${m.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${c=>{p(s,c.target.value,o)}}
    >
      ${Array.from({length:24},(c,m)=>a`<option ?selected=${y(m)===i}>${y(m)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${c=>{p(s,i,c.target.value)}}
    >
      ${[...d].sort().map(c=>a`<option ?selected=${c===o}>${c}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Bs(e,t){let n=e.entities.map(s=>{let r=t.temps[s]!==void 0,i=!!e.data?.rooms[s];return a`<div class="srow uroom">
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
        ${An(_e(t,s),o=>{t.temps={...t.temps,[s]:Sn(_e(t,s)+o)},e.requestUpdate()},!r)}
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
    <div class="srow col"><span>Von</span>${kn(e,t,"start")}</div>
    <div class="srow col"><span>Bis</span>${kn(e,t,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${An(t.temp,s=>{t.temp=Sn(t.temp+s),e.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${e.absenceError?a`<div class="alert">${e.absenceError}</div>`:u}
    <div class="chips">
      <button class="primary" @click=${()=>{Us(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function En(e,t){let n=Z(e.now),s=q(t.absences,e.now),r=e.absenceDraft,i=s.map(o=>{let p=o.start<=n,l=Object.keys(o.temps).length;return a`<div class="urow ${p?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>🧳 ${o.name||"Abwesenheit"}</b>
          <span class="badge ${p?"away":"muted"}">${p?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${ve(o.start)} – ${ve(o.end)} · ${$(o.temp)}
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
          @click=${()=>{(p||confirm(`Abwesenheit ${o.name?`„${o.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===o.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(o.id)))}}
        >
          ${p?"Beenden":"Löschen"}
        </button>
      </div>
    </div>`});return a`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${r?u:a`<button
              class="primary small"
              @click=${()=>{Vs(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${i.length?i:r?u:a`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${r?Bs(e,r):u}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${M(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesenheit automatisch erkennen“.
    </div>
  </div>`}var Cn={alert:"M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z","arrow-down":"M11 4H13V16L18.5 10.5L19.92 11.92L12 19.84L4.08 11.92L5.5 10.5L11 16V4Z","arrow-right":"M4 11V13H16L10.5 18.5L11.92 19.92L19.84 12L11.92 4.08L10.5 5.5L16 11H4Z","arrow-up":"M13 20H11V8L5.5 13.5L4.08 12.08L12 4.16L19.92 12.08L18.5 13.5L13 8V20Z","bag-suitcase":"M5 7H19A2 2 0 0 1 21 9V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V9A2 2 0 0 1 5 7M9 3H15V5H9V3M10 11V18H8V11H10M16 11V18H14V11H16Z","calendar-star":"M19 19H5V8H19M16 1V3H8V1H6V3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5C21 3.89 20.1 3 19 3H18V1M10.88 12.88L8.5 12.11L10.88 11.34L11.65 8.96L12.42 11.34L14.8 12.11L12.42 12.88L11.65 15.26L10.88 12.88Z","chart-line":"M16 11.78L20.24 4.45L21.97 5.45L16.74 14.5L10.23 10.75L5.46 19H22V21H2V3H4V17.54L9.5 8L16 11.78Z",check:"M21 7L9 19L3.5 13.5L4.91 12.09L9 16.17L19.59 5.59L21 7Z","chevron-down":"M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z","chevron-up":"M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",close:"M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z",cog:"M12 15.5A3.5 3.5 0 0 1 8.5 12A3.5 3.5 0 0 1 12 8.5A3.5 3.5 0 0 1 15.5 12A3.5 3.5 0 0 1 12 15.5M19.43 12.97C19.47 12.65 19.5 12.33 19.5 12C19.5 11.67 19.47 11.34 19.43 11L21.54 9.37C21.73 9.22 21.78 8.95 21.66 8.73L19.66 5.27C19.54 5.05 19.27 4.96 19.05 5.05L16.56 6.05C16.04 5.66 15.5 5.32 14.87 5.07L14.5 2.42C14.46 2.18 14.25 2 14 2H10C9.75 2 9.54 2.18 9.5 2.42L9.13 5.07C8.5 5.32 7.96 5.66 7.44 6.05L4.95 5.05C4.73 4.96 4.46 5.05 4.34 5.27L2.34 8.73C2.21 8.95 2.27 9.22 2.46 9.37L4.57 11C4.53 11.34 4.5 11.67 4.5 12C4.5 12.33 4.53 12.65 4.57 12.97L2.46 14.63C2.27 14.78 2.21 15.05 2.34 15.27L4.34 18.73C4.46 18.95 4.73 19.03 4.95 18.95L7.44 17.94C7.96 18.34 8.5 18.68 9.13 18.93L9.5 21.58C9.54 21.82 9.75 22 10 22H14C14.25 22 14.46 21.82 14.5 21.58L14.87 18.93C15.5 18.67 16.04 18.34 16.56 17.94L19.05 18.95C19.27 19.03 19.54 18.95 19.66 18.73L21.66 15.27C21.78 15.05 21.73 14.78 21.54 14.63L19.43 12.97Z","delete-outline":"M19 4H15.5L14.5 3H9.5L8.5 4H5V6H19M6 19A2 2 0 0 0 8 21H16A2 2 0 0 0 18 19V7H6V19M8 9H16V19H8V9Z",drag:"M7 19V17H9V19H7M11 19V17H13V19H11M15 19V17H17V19H15M7 15V13H9V15H7M11 15V13H13V15H11M15 15V13H17V15H15M7 11V9H9V11H7M11 11V9H13V11H11M15 11V9H17V11H15M7 7V5H9V7H7M11 7V5H13V7H11M15 7V5H17V7H15Z",fire:"M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z","hand-back-right":"M6.5 6A1.5 1.5 0 0 1 8 7.5V13H9V4.5A1.5 1.5 0 0 1 12 4.5V12H13V5.5A1.5 1.5 0 0 1 16 5.5V12H17V8.5A1.5 1.5 0 0 1 20 8.5V16A6 6 0 0 1 14 22H12A6 6 0 0 1 7 19L3 13L4.5 12L6 13.5V7.5A1.5 1.5 0 0 1 6.5 6Z",home:"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z","home-export-outline":"M10 20V14H14V20H19V12H22L12 3L2 12H5V20H10Z",minus:"M19 13H5V11H19V13Z","note-edit":"M19 3H5C3.89 3 3 3.89 3 5V19A2 2 0 0 0 5 21H11V19.13L19.39 10.74C19.83 10.3 20.39 10.06 21 10V5C21 3.89 20.1 3 19 3M17 7H7V5H17V7M22.87 13.71L21.71 12.55C21.53 12.37 21.24 12.37 21.06 12.55L20.16 13.45L22 15.29L22.87 14.42C23.05 14.24 23.05 13.95 22.87 13.71M19.45 14.16L13 20.61V22.45H14.84L21.29 16L19.45 14.16Z",pencil:"M20.71 7.04C21.1 6.65 21.1 6 20.71 5.63L18.37 3.29C18 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87M3 17.25V21H6.75L17.81 9.93L14.06 6.18L3 17.25Z",plus:"M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z","rocket-launch":"M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2Z",thermometer:"M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z","window-open-variant":"M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2M6 4V11H11V4H6M13 4V11H18V4H13M6 13V20H11V13H6M13 13V20H18V13H13Z"};var Hn=e=>customElements.get(e)!==void 0;function w(e,t=""){if(Hn("ha-icon"))return a`<ha-icon class="ic ${t}" icon="mdi:${e}" aria-hidden="true"></ha-icon>`;let n=Cn[e];return n?a`<svg class="ic ${t}" viewBox="0 0 24 24" aria-hidden="true">
        <path d=${n}></path>
      </svg>`:a`<span class="ic ${t}"></span>`}function Ke(e){return Hn("ha-switch")?a`<span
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
  ></span>`}function Rn(e){let t=e.data,n=e.now,s=t?q(t.absences,n):[],r=t?dt(t.absences,n):null,i=t?.entities.active,o=t?.entities.away;return a`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?a`<button
                class="icon gear suit ${e.showAbsences?"on":""} ${r?"active":""}"
                title="Abwesenheit planen"
                aria-label="Abwesenheit planen"
                @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
              >
                ${w("bag-suitcase")}${s.length?a`<span class="cnt">${s.length}</span>`:u}
              </button>
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ${w("cog")}
              </button>`:u}
      ${t&&o?a`<button
              class="pill ${t.away?"on away":""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              ${w(t.away?"home-export-outline":"home")}${t.away?"Abwesend":"Zuhause"}
            </button>`:u}
      ${t&&i?Ke({checked:t.active,label:"Heizplan aktiv",title:`Heizplan global ${t.active?"aus":"ein"}schalten`,cls:"big-switch",onChange:()=>{e.run(()=>e.api.toggle(i))}}):u}
    </div>
  </div>`}function Tn(e,t,n=""){return a`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>${w("close")}</button>
  </div>`}var js={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function Ks(e,t){let n=[e.away_source?js[e.away_source]??e.away_source:"",e.away_since?`seit ${ie(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function Pn(e,t){let n=e.now,s=Object.keys(t.thermostats_offline),r=dt(t.absences,n);return a`
    ${e.connectionError?a`<div class="alert">${e.connectionError}</div>`:u}
    ${e.info?Tn(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):u}
    ${e.error?Tn(e.error,()=>{e.error=null,e.requestUpdate()}):u}
    ${s.length?a`<div class="alert">
            <span
              >${w("alert")} Nicht erreichbar:
              ${s.map((i,o)=>a`${o?", ":""}<b>${e.name(i)}</b> (seit
                    ${ie(t.thermostats_offline[i]??"",n)})`)}
              – Batterie/Funk prüfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da
              ist.</span
            >
          </div>`:u}
    ${t.orphaned.length?a`<div class="alert">
            ${w("alert")} Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in
            den Einstellungen.
          </div>`:u}
    ${t.active?u:a`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${r?a`<div class="alert info">
            <span
              >${w("bag-suitcase")} Geplante
              Abwesenheit${r.name?` „${r.name}“`:""} bis ${ve(r.end)}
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
            ${Ks(t,n)} – alle Räume mit Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:u}
    ${!t.away&&t.away_due?a`<div class="alert info">
            Niemand zu Hause – ab ${ie(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:u}
  `}var Ws={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Ln=20,zn=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Fs(e){let t=new Set(Array.from({length:12},(n,s)=>y(s*5)));return t.add(e),[...t].sort()}function Ae(e,t,n,s){let r=e.editSlots(t);s?r[n]=s:r.splice(n,1),Ve(r),e.requestUpdate()}function Zs(e,t,n,s){let r=Me(e.hass,t),i=e.presetTemps(t),[o="00",p="00"]=n.t.split(":"),l=(c,m)=>{Ae(e,t,s,{...n,t:`${c}:${m}`})},d=c=>{E(n)||Ae(e,t,s,{t:n.t,temp:zn(e,n.temp+c)})};return a`<div class="slot">
    <span class="dot" style="background:${X(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${c=>{l(c.target.value,p)}}
      >
        ${Array.from({length:24},(c,m)=>a`<option ?selected=${y(m)===o}>${y(m)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${c=>{l(o,c.target.value)}}
      >
        ${Fs(p).map(c=>a`<option ?selected=${c===p}>${c}</option>`)}
      </select>
      <span class="uhr">Uhr</span>
    </span>
    ${r.length?a`<select
            class="kind"
            aria-label="Art"
            @change=${c=>{let m=c.target.value;Ae(e,t,s,m==="__temp"?{t:n.t,temp:E(n)?Ln:n.temp}:{t:n.t,preset:m})}}
          >
            <option value="__temp" ?selected=${!E(n)}>Temperatur</option>
            ${r.map(c=>a`<option value=${c} ?selected=${E(n)&&n.preset===c}>
                  ${R({t:"",preset:c},i)}
                </option>`)}
          </select>`:u}
    ${E(n)?u:a`<div class="stepper">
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
              @change=${c=>{let m=parseFloat(c.target.value.replace(",","."));Number.isNaN(m)?e.requestUpdate():Ae(e,t,s,{t:n.t,temp:zn(e,m)})}}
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
      @click=${()=>{Ae(e,t,s,null)}}
    >
      ✕
    </button>
  </div>`}function qs(e,t){let n=e.editSlots(t),s=n[n.length-1],r=s?fe(Math.min(re(s.t)+60,1439)):"12:00";n.push(s&&E(s)?{t:r,preset:s.preset}:{t:r,temp:s&&!E(s)?s.temp:Ln}),Ve(n),e.requestUpdate()}function Ys(e,t,n){let s=e.copyTargets[t]??=new Set;return a`<div class="copy">
    <span class="lbl">${_[n]} kopieren nach</span>
    <div class="chips">
      ${_.map((r,i)=>a`<button
            class="chip ${s.has(i)?"on":""}"
            ?disabled=${i===n}
            @click=${()=>{s.has(i)?s.delete(i):s.add(i),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Ws).map(([r,i])=>a`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(i.filter(o=>o!==n)),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!s.size}
        @click=${()=>{let r=e.draft(t),i=r.days[n]??[];for(let o of s)r.days[o]=$e(i);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function ut(e,t,n){let s=e.edit[t];if(!s)return a``;let r=e.now,{day:i}=s,o=s.date!==null,p=s.date?C(s.date):L(i,r),l=g(L(i,r))===g(p),d=we(p,e.holidays),c=o?n.exceptions[s.date??""]??ye(n,p,e.holidays):n.days[i]??[],m=l?a`<div class="seg-ctl">
        <button
          class=${o?"":"on"}
          aria-pressed=${o?"false":"true"}
          @click=${()=>{e.edit[t]={day:i,date:null},e.requestUpdate()}}
        >
          Jeden ${F[i]}
        </button>
        <button
          class=${o?"on":""}
          aria-pressed=${o?"true":"false"}
          @click=${()=>{e.openEdit(t,i,g(L(i,r)))}}
        >
          Nur ${be(p,r)}
        </button>
      </div>`:a`<div class="ed-title">
        Ausnahme ${F[x(p)]}, ${S(p)}${p.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ✕
        </button>
      </div>`,h=o?a`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${F[x(p)]},
          ${S(p)}${d?` (Feiertag: ${d})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="ghost danger"
            @click=${()=>{let b=s.date??"",v=e.draft(t).exceptions;delete v[b],e.edit[t]=g(L(i,r))===b?{day:i,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Ys(e,t,i);return a`<div class="editor ${o?"ex":""}">
    ${m}
    ${!o&&e.holidays.weekday===i?a`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:u}
    ${c.length?c.map((b,v)=>Zs(e,t,b,v)):a`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="ghost"
      @click=${()=>{qs(e,t)}}
    >
      + Zeitfenster
    </button>
    ${h}
  </div>`}function Mn(e,t,n){let s=e.edit[t],r=Object.keys(n.exceptions).sort(),i=e.now,o=Array.from({length:60},(l,d)=>H(i,d)).filter(l=>!r.includes(g(l))),p=s?.date&&g(L(s.day,i))!==s.date;return a`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${r.length?r.map(l=>a`<button
                  class="chip exchip ${s?.date===l?"on":""}"
                  @click=${()=>{e.openEdit(t,x(C(l)),l)}}
                >
                  ★ ${be(C(l),i)}
                </button>`):a`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${l=>{let d=l.target,c=d.value;d.value="",c&&e.openEdit(t,x(C(c)),c)}}
      >
        <option value="">+ Datum wählen …</option>
        ${o.map(l=>a`<option value=${g(l)}>
              ${_[x(l)]}, ${S(l)}${Ue(l,e.holidays)?" 🎉":""}
            </option>`)}
      </select>
    </div>
    ${p?ut(e,t,n):u}`}var Dn=864e5,On=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function Gs(e){return e-On(T(e))-6*Dn}function Is(e,t,n){let s={},r=(l,d)=>{let c=Math.max(l,t);for(;c<d;){let m=T(c),h=Dn-On(m),b=Math.min(d,c+Math.max(h,1e3)),v=g(m);s[v]=(s[v]??0)+(b-c),c=b}},i=null,o=!1,p=null;for(let l of e){let d=l.lu!==void 0?l.lu*1e3:Date.parse(l.last_updated??l.last_changed??""),c=l.a??l.attributes;c&&"hvac_action"in c&&(p=c.hvac_action);let m=l.s??l.state??"",h=p==="heating"&&!Te.includes(m)&&m!=="off";i!==null&&o&&r(i,d),i=d,o=h}return i!==null&&o&&r(i,n),{days:s,rows:e.length}}function Nn(e,t){return Array.from({length:7},(n,s)=>{let r=H(t,s-6);return{date:r,ms:e.days[g(r)]??0}})}async function Vn(e,t,n){let s=Gs(n),r=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return Is(r[t]??[],s,n)}var Js=600*1e3,Xs=3600*1e3;function Un(e,t){let n=e.stats[t];!e.hass||n&&(n.loading||Date.now()-n.at<Js)||(e.stats[t]={...n,loading:!0,at:n?.at??0},Vn(e.hass,t,Date.now()).then(s=>{e.stats[t]={loading:!1,at:Date.now(),stats:s},e.requestUpdate()},s=>{e.stats[t]={loading:!1,at:Date.now(),error:N(s)},e.requestUpdate()}))}function Bn(e,t){let n=e.stats[t];if(n?.error)return a`<div class="stats sub">🔥 Heizdauer nicht verfügbar (${n.error})</div>`;let s=n?.stats;if(!s)return a`<div class="stats sub">🔥 Heizdauer wird geladen …</div>`;if(!s.rows)return a`<div class="stats sub">
      🔥 Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let r=Nn(s,e.now),i=Math.max(...r.map(d=>d.ms),Xs),o=r.reduce((d,c)=>d+c.ms,0),p=W({t:"00:00",temp:22},e.scheme),l=r[r.length-1]?.ms??0;return a`<div class="stats">
    <div class="stxt">
      🔥 Heizdauer heute <b>${xe(l)}</b> · 7 Tage <b>${xe(o)}</b>
      <span class="sub">(Ø ${xe(o/7)}/Tag)</span>
    </div>
    <div class="sbars">
      ${r.map((d,c)=>{let m=Math.round(d.ms/i*100);return a`<div
          class="sbar"
          title="${F[x(d.date)]}, ${S(d.date)}: ${xe(d.ms)}"
        >
          <div
            class="sfill ${c===6?"today":""}"
            style="height:${Math.max(m,d.ms?4:0)}%;background:${p}"
          ></div>
          <span>${_[x(d.date)]}</span>
        </div>`})}
    </div>
  </div>`}function mt(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function Qs(e,t){if(e===null)return"bis Zurücksetzen";let n=T(e);return`bis ${g(n)===g(t)?"":`${_[x(n)]} `}${V(e)}`}function jn(e,t){return{badge:{kind:"offline",icon:"alert",text:`nicht erreichbar seit ${ie(e,t)}`}}}function Kn(e,t){let{now:n,presetTemps:s}=t;if((!e||e.status==="no_plan")&&t.unavailableSince)return jn(t.unavailableSince,n);if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:"kein Plan"}};switch(e.status){case"offline":return jn(t.offlineSince??e.timestamp,n);case"no_plan":return{badge:{kind:"muted",text:"kein Plan"}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{badge:{kind:"boost",icon:"rocket-launch",text:`Boost bis ${V(e.until??"")}`},reset:"Beenden"};case"manual":return{badge:{kind:"hand",icon:"hand-back-right",text:`Manuell ${Qs(e.until,n)}`},reset:"Zurück zum Plan"};case"absence":{let r=mt(e.target);return{badge:{kind:"away",icon:"bag-suitcase",text:`bis ${fn(e.until??"")}`},current:{slot:r,label:`${$(e.target)}°`}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let r=mt(e.target),i={current:{slot:r,label:R(r,s)}};if(e.next_at){let o=T(e.next_at),p=pt(o,n)>0?`${_[x(o)]} `:"ab ";i.next=`→ ${p}${V(e.next_at)} ${R(mt(e.next_target),s)}`}return i}}}var ht=17,Wn=2*Math.PI*ht,Fn=3,er=.2;function Zn(e,t){let n=Number(e),s=Number(t);return e==null||t==null||Number.isNaN(n)||Number.isNaN(s)?0:Math.max(0,Math.min(1,(s-n)/Fn))}function qn(e,t,n){let s=n||e*Fn>er;return a`<span class="ring ${n?"heating":""}" aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <circle class="track" cx="20" cy="20" r=${ht} />
      <circle
        class="arc"
        cx="20"
        cy="20"
        r=${ht}
        stroke=${t}
        opacity=${e>0?1:0}
        stroke-dasharray="${Wn*e} ${Wn}"
        transform="rotate(-90 20 20)"
      />
    </svg>
    <span class="flame" style=${s?`color:${t}`:""}>${w("fire")}</span>
  </span>`}var Yn={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Gn=e=>(...t)=>({_$litDirective$:e,values:t}),We=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,s){this._$Ct=t,this._$AM=n,this._$Ci=s}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var In="important",tr=" !"+In,gt=Gn(class extends We{constructor(e){if(super(e),e.type!==Yn.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let s=e[n];return s==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let s of this.ft)t[s]==null&&(this.ft.delete(s),s.includes("-")?n.removeProperty(s):n[s]=null);for(let s in t){let r=t[s];if(r!=null){this.ft.add(s);let i=typeof r=="string"&&r.endsWith(tr);s.includes("-")||i?n.setProperty(s,i?r.slice(0,-11):r,i?In:""):n[s]=r}}return O}});var ft=e=>`${e/1440*100}%`,nr=e=>Math.max(200,e-(e<560?76:110));function bt(e,t,n,s,{live:r,big:i}){let o=e.now,p=gn(o),l=e.scheme,d=e.presetTemps(t),c=nr(e.width),m=q(e.absences(t)??[],o),h=Z(o),b=r&&m.some(f=>f.start<=h&&h<f.end),v=$n(n,s,e.holidays).map(f=>{let k=(f.to-f.from)/1440*100,U=k/100*c,B=R(f.slot,d),j=r&&!b&&p>=f.from&&p<f.to,oe=Yt(f.slot,d).find(us=>Gt(us,U))??"",ae=j&&f.slot?W(f.slot,l):X(f.slot,l),St=ge(ae),cs=["seg",f.slot?"":"none",f.slot&&E(f.slot)?"pre":"",St==="#fff"?"":"dark",r?j?"cur":"rest":""].join(" "),ds=f.to===1440?"24:00":fe(f.to);return a`<div
      class=${cs}
      style=${gt({left:ft(f.from),width:`${k}%`,background:ae,color:St})}
      title="${fe(f.from)}–${ds} · ${B}${j?" (jetzt)":""}"
    >
      ${oe?a`<span class="sl"><b>${oe}</b></span>`:u}
    </div>`}),A=m.map(f=>{let k=Be(f,s);if(!k)return u;let U=(k.to-k.from)/1440*100,B=_e(f,t),j=r&&f.start<=h&&h<f.end,oe=j?W({t:"00:00",temp:B},l):X({t:"00:00",temp:B},l),ae=ge(oe);return a`<div
      class="seg uov ${ae==="#fff"?"":"dark"} ${j?"cur":""}"
      style=${gt({left:ft(k.from),width:`${U}%`,backgroundColor:oe,color:ae})}
      title="${f.name||"Abwesenheit"} · ${$(B)} °C"
    >
      ${U>9?a`<span>${w("bag-suitcase")} ${$(B)}°</span>`:u}
    </div>`});return a`<div class="bar ${r?"live":""} ${i?"big":""}">
    <div class="segs">${v}${A}</div>
    ${r?a`<div class="now" style="left:${ft(p)}"></div>`:u}
  </div>`}function Jn(){return a`<div class="ticks2" aria-hidden="true">
    ${Array.from({length:9},(e,t)=>a`<span class="${t%2?"minor":""}" style="left:${t/8*100}%">${t*3}</span>`)}
  </div>`}function sr(e,t){return a`<span class="curpill" style="background:${t};color:${ge(t)}">${e}</span>`}function rr(e,t){let n=e.data,s=e.hass?.states[t];if(!n||!s)return a``;let r=Kn(n.decisions[t],{hasPlan:!!n.rooms[t],offlineSince:n.thermostats_offline[t],unavailableSince:Te.includes(s.state)?s.last_changed:void 0,now:e.now,presetTemps:e.presetTemps(t)}),i=r.reset?a`<button
        class="link"
        @click=${()=>{e.run(()=>e.api.resetOverride(t),t)}}
      >
        ${r.reset}
      </button>`:u;return a`${r.badge?a`<span class="badge ${r.badge.kind}"
          >${r.badge.icon?w(r.badge.icon):u}${r.badge.text}</span
        >`:u}${i}${r.current?sr(r.current.label,W(r.current.slot,e.scheme)):u}${r.next?a`<span class="sub">${r.next}</span>`:u}`}var Xn=(e,t)=>e.data?.decisions[t]?.can_boost??!1;function ir(e,t){let n=e.hass?.states[t],s=Me(e.hass,t),r=e.presetTemps(t),i=n?.attributes.preset_mode??"none",o=e.data?.settings.boost_minutes??30,p=l=>{let d=Number(n?.attributes.temperature);if(Number.isNaN(d))return;let c=Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round((d+l)*10)/10));e.run(()=>e.api.setTemperature(t,c))};return a`<div class="nowctl">
    <span class="lbl">Jetzt manuell:</span>
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${()=>{p(-e.config.step)}}
      >
        −
      </button>
      <span class="tnow"
        ><span class="live-tgt">${$(n?.attributes.temperature)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${()=>{p(e.config.step)}}
      >
        +
      </button>
    </div>
    ${s.length?a`<select
            aria-label="Preset"
            @change=${l=>{let d=l.target;d.blur(),e.run(()=>e.api.setPreset(t,d.value))}}
          >
            ${["none",...s].map(l=>a`<option value=${l} ?selected=${i===l}>
                  ${l==="none"?se(l):R({t:"",preset:l},r)}
                </option>`)}
          </select>`:u}
    ${Xn(e,t)?a`<button
            class="chip"
            @click=${()=>{e.run(()=>e.api.boost(t),t)}}
          >
            ${w("rocket-launch")} Boost ${o.toFixed(0)} min
          </button>`:u}
  </div>`}function or(e,t,n,s){let r=e.now,i=e.edit[t],o=e.data?.rooms[t],p=!!e.drafts[t],l=o?q(e.data?.absences??[],r):[],d=H(r,1),c=e.busy[t]??!1;return a`<div class="week">
    ${Bn(e,t)} ${ir(e,t)}
    ${_.map((m,h)=>{let b=L(h,r),v=g(b),A=h===x(r),f=n.exceptions[v]!==void 0,k=we(b,e.holidays),U=!!i&&i.day===h&&(i.date===null||i.date===v),B=l.some(j=>Be(j,b));return a`<div
          class="row ${A?"today":""} ${U?"sel":""} ${f?"hasex":""} ${k&&!f?"hol":""}"
          @click=${()=>{U?(e.edit[t]=null,e.requestUpdate()):e.openEdit(t,h,f?v:null)}}
        >
          <span
            class="dn"
            title="${F[h]}, ${S(b)}${f?" – Ausnahme":""}${k?` – ${k}`:""}"
            >${m}<small>${b.getDate()}.</small>${f?w("pencil"):k?w("calendar-star"):u}${B?w("bag-suitcase"):u}</span
          >${bt(e.timeline,t,n,b,{live:A,big:!0})}
        </div>
        ${U?ut(e,t,n):u}`})}
    ${Mn(e,t,n)}
    <div class="actions">
      <button
        class="ghost"
        @click=${()=>{e.openEdit(t,x(r),g(r))}}
      >
        Nur heute anpassen
      </button>
      <button
        class="ghost"
        @click=${()=>{e.openEdit(t,x(d),g(d))}}
      >
        Nur morgen anpassen
      </button>
      <select
        aria-label="Wochenplan übernehmen"
        @change=${m=>{let h=m.target;h.value&&(e.draft(t).days=structuredClone(e.plan(h.value).days)),h.value="",e.requestUpdate()}}
      >
        <option value="">Wochenplan übernehmen von …</option>
        ${s.filter(m=>m!==t).map(m=>a`<option value=${m}>${e.name(m)}</option>`)}
      </select>
      <span class="spacer"></span>
      ${o&&e.isAdmin?a`<button
              class="ghost danger"
              @click=${()=>{confirm(`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`)&&(delete e.drafts[t],e.save(t,null))}}
            >
              Plan löschen
            </button>`:u}
      ${p?a`<button
              class="ghost"
              @click=${()=>{delete e.drafts[t],e.edit[t]=null,e.requestUpdate()}}
            >
              Verwerfen
            </button>`:u}
      <button
        class="primary savebtn"
        ?disabled=${!(p||!o)||c}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${c?"Speichert …":o?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}function Qn(e,t,n){let s=e.hass?.states[t];if(!s||!e.data)return a``;let r=e.data.rooms[t],i=e.plan(t),o=!!e.drafts[t],p=!!e.expanded[t],l=e.now,d=r?.enabled??!1,c=s.attributes.hvac_action==="heating",m=s.attributes.preset_mode??"none",h=i.exceptions[g(l)]!==void 0,b=we(l,e.holidays),v=e.data.settings.boost_minutes,A=()=>{e.expanded[t]=!p,e.requestUpdate()};return a`<div
    class="room ${p?"open":""} ${r&&!d?"paused":""}"
    data-room=${t}
  >
    <div class="head">
      <div class="title" @click=${A}>
        ${qn(Zn(s.attributes.current_temperature,s.attributes.temperature),W({t:"00:00",temp:s.attributes.temperature??20},e.scheme),c)}
        <div class="tt">
          <div class="name">
            ${e.name(t)}${o?a` <span class="badge warn">ungespeichert</span>`:u}${h?a` <span class="badge ex">${w("pencil")}heute geändert</span>`:b&&r?a` <span class="badge ex">${w("calendar-star")}${b}</span>`:u}${s.attributes.window_open?a` <span class="badge win">${w("window-open-variant")}Fenster offen</span>`:u}
          </div>
          <div class="status">${rr(e,t)}</div>
        </div>
      </div>
      <div class="temps" @click=${A}>
        <span class="big">${$(s.attributes.current_temperature)}°</span>
        <span class="sub"
          >Soll
          ${$(s.attributes.temperature)}°${m!=="none"?` · ${se(m)}`:""}</span
        >
      </div>
      ${Xn(e,t)?a`<button
              class="icon boostbtn head-only"
              title="Boost für ${v.toFixed(0)} min"
              aria-label="Boost"
              @click=${()=>{e.run(()=>e.api.boost(t),t)}}
            >
              ${w("rocket-launch")}
            </button>`:u}
      ${Ke({checked:d,label:"Plan aktiv",title:r?d?"Plan pausieren":"Plan aktivieren":"Erst Plan anlegen",disabled:!r,onChange:()=>{let f=e.stored(t);if(!f)return;f.enabled=!f.enabled;let k=e.drafts[t];k&&(k.enabled=f.enabled),e.save(t,f)}})}
      <button
        class="icon chev"
        aria-label=${p?"zuklappen":"aufklappen"}
        aria-expanded=${p?"true":"false"}
        @click=${A}
      >
        ${w(p?"chevron-up":"chevron-down")}
      </button>
    </div>
    ${p?or(e,t,i,n):a`<div class="mini" @click=${A}>
            ${bt(e.timeline,t,i,l,{live:!0,big:!1})}
            ${Jn()}
          </div>`}
  </div>`}var vt=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function ar(e){let t="version"in e&&vt(e.data)?e.data:e;return vt(t.rooms)?Object.keys(t.rooms):null}function es(e){try{let t=JSON.parse(e);return vt(t)?t:null}catch{return null}}function ts(e){let t=e?ar(e):null;return e&&t?{rooms:t,data:e}:null}function lr(e){let t=ts(es(e.trim()));if(t)return t;for(let n of e.split(/\r?\n/).reverse()){let s=n.indexOf("{");if(s<0)continue;let r=ts(es(n.slice(s)));if(r)return r}return null}async function ns(e,t){try{let n=await e.api.exportData(),s=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(s),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=s,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/json"})),r.download=`heizplan-sicherung-${g(e.now)}.json`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(r.href),r.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${N(n)}`}e.requestUpdate()}function ss(e,t){e.importPreview=lr(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function pr(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.data,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${N(n)}`}e.importing=!1,e.requestUpdate()}}var rs="/config/heizplan_backup",xt=`${rs}/heizplan_sicherung.log`;async function cr(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${N(t)}`}e.requestUpdate()}async function dr(e){try{await navigator.clipboard.writeText(xt),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${xt}`}e.requestUpdate()}function ur(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function mr(e){return a`<div class="setup">
    <b>Noch keine Sicherungsdatei eingerichtet.</b> So geht's (einmalig):
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${rs}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${xt}</code>
        <button class="link" @click=${()=>{dr(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?a`<button class="primary small" @click=${ur}>
            File-Integration hinzufügen
          </button>`:u}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </div>`}function hr(e){if(!e)return"noch keine seit dem Start";let t=T(e);return Number.isNaN(t.getTime())?e:`${S(t)}${t.getFullYear()} ${V(e)}`}function is(e,t,n){let s=e.importPreview,r=new Set(e.entities),i=e.hass?cn(e.hass):[];return a`
    <div class="chips">
      <button class="chip" @click=${()=>{ns(e,!1)}}>⬇ Exportieren</button>
      <button class="chip" @click=${()=>{ns(e,!0)}}>⧉ Kopieren</button>
      ${e.isAdmin?a`<label class="chip filebtn"
              >⬆ Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${o=>{let p=o.target,l=p.files?.[0];p.value="",l&&l.text().then(d=>{ss(e,d)})}}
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
              @click=${()=>{ss(e,e.pasteText)}}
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
                @click=${()=>{pr(e)}}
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
      >${M(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${i.length?a`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${ee(e,"backup_target",i,"– bitte wählen –")}
          </div>`:mr(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${hr(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target}
        @click=${()=>{cr(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var gr={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function fr(e,t,n){let s=r=>r?"an":"aus";switch(e){case"abw":return`${s(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return gr[t.override_mode]??`${$(t.override_hours)} h`;case"pre":return t.preheat?`an · ${$(t.preheat_km)} km`:"aus";case"win":{let r=[t.window_notice?"Fenster":"",t.outage_notice?"Ausfall":""].filter(Boolean);return r.length?r.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${_[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function br(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function Y(e,t,n,s,r){let i=br(e,n);return a`<div class="sgroup ${i?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${i?"true":"false"}
      @click=${()=>{e.groups[n]=!i,e.requestUpdate()}}
    >
      <span>${s}</span><span class="sinfo">${fr(n,t.settings,t.order)}</span
      ><span class="gchev">▾</span>
    </button>
    <div class="sbody">${r}</div>
  </div>`}function vr(e,t){let n=e.hass,s=n?Oe(n):[],r=t.persons.filter(p=>s.includes(p)),i=r.length?r:s,o=p=>{let l=i.includes(p)?i.filter(d=>d!==p):[...i,p];l.length&&Q(e,{persons:l.length===s.length?[]:l})};return a`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${M(e,"presence_auto","Abwesenheit automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${s.length?s.map(p=>{let l=i.includes(p);return a`<button
                  class="chip person ${l?"on":""}"
                  title=${l?"zählt für Abwesenheit":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{o(p)}}
                >
                  <span class="pdot ${n?.states[p]?.state==="home"?"home":""}"></span>${n?.states[p]?.attributes.friendly_name??p}
                </button>`}):a`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${r.length?u:a`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${P(e,"away_delay_minutes","min",5,0,240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${je(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?a`<div class="srow">
            <span>Absenktemperatur</span>${P(e,"away_temperature","°C",.5,5,22)}
          </div>`:u}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function xr(e,t){return a`
    <div class="srow col">
      <span>Gilt</span>${je(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?a`<div class="srow">
            <span>Dauer</span>${P(e,"override_hours","h",.5,.5,48)}
          </div>`:u}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function $r(e,t){let n=e.hass,s=n?rn(n):[],r=s.map(l=>({value:l,label:n?.states[l]?.attributes.friendly_name??l})),i=n?.states[t.preheat_sensor],o=e.data?.preheat_direction_sensor??"",p=n?.states[o]?.state;return a`
    <div class="srow">
      <span>Aktiv</span>${M(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?u:a`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${ee(e,"preheat_sensor",r,"– bitte wählen –")}
      ${i?a`<span class="sub"
              >Nächste Person: ${i.state} ${i.attributes.unit_of_measurement??""} ·
              ${qt[p??""]??p??"–"}</span
            >`:s.length?u:a`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${o?a`<span class="sub">Richtung: <code>${o}</code></span>`:u}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${P(e,"preheat_km","km",.5,.5,50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function wr(e,t){let n=e.hass,s=n?an(n):[],r=n?ln(n):[],i=n?.states[t.outdoor_sensor],o=i?t.outdoor_sensor.startsWith("weather.")?i.attributes.temperature:i.state:void 0;return a`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${ee(e,"notify_action",n?on(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(p=>{let l=t.notify_entities.includes(p.value);return a`<button
                  class="chip ${l?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{Q(e,{notify_entities:l?t.notify_entities.filter(d=>d!==p.value):[...t.notify_entities,p.value]})}}
                >
                  ${p.label}
                </button>`}):a`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">🪟 Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${M(e,"window_notice","Hinweis bei offenem Fenster")}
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
      >${ee(e,"outdoor_sensor",r,"keine – immer melden")}
      ${o!==void 0?a`<span class="sub">aktuell ${$(Number(o))} °C</span>`:u}
    </div>
    ${t.outdoor_sensor?a`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span
            >${P(e,"window_outdoor_max","°C",1,-20,30)}
          </div>`:u}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">⚠ Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${M(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${P(e,"outage_minutes","min",15,15,720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function yr(e,t){let n=t.settings,s=e.hass?pn(e.hass):[],r=g(e.now),i=Object.entries(t.holidays).filter(([o])=>o>=r).sort(([o],[p])=>o.localeCompare(p)).slice(0,4).map(([o,p])=>`${be(C(o),e.now)} ${p}`).join(" · ");return a`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${M(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${ee(e,"holiday_calendar",s,"– bitte wählen –")}
      ${s.length?u:a`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${je(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${i?a`<div class="sub">Nächste: ${i}</div>`:u}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function _r(e){return a`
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
  `}function Sr(e,t){if(Array.isArray(e.config.entities))return a`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.entities,s=(r,i)=>{e.setOrder(yn(n,r,i))};return a`<div class="olist">
      ${n.map((r,i)=>a`<div class="orow">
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
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function os(e,t){let n=t.settings;return a`<div class="settings">
    ${e.isAdmin?u:a`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${Y(e,t,"abw","Abwesenheit",vr(e,n))}
    ${Y(e,t,"man","Manuelle Änderungen",xr(e,n))}
    ${Y(e,t,"pre","Vorheizen bei Heimkehr",$r(e,n))}
    ${Y(e,t,"win","Benachrichtigungen",wr(e,n))}
    ${Y(e,t,"ft","Feiertage",yr(e,t))}
    ${Y(e,t,"boost","Boost 🚀",_r(e))}
    ${Y(e,t,"ord","Reihenfolge der Räume",Sr(e,t))}
    ${Y(e,t,"bak","Sicherung",is(e,t,n))}
  </div>`}var $t=class{constructor(t,n=Zt){this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Set;this.close=null;this.hass=t}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(t){return this.listeners.add(t),(this.snapshot.state||this.snapshot.error)&&t(this.snapshot),this.connect(),()=>{this.listeners.delete(t),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass,{update:t=>{this.publish({state:t.state,error:null})},error:t=>{this.publish({state:this.snapshot.state,error:t})}}))}disconnect(){this.close?.(),this.close=null}publish(t){this.snapshot=t;for(let n of[...this.listeners])n(t)}},as=new WeakMap;function wt(e){let t=as.get(e.connection);return t||(t=new $t(e),as.set(e.connection,t)),t.hass=e,t}var ls=qe`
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
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 3px 4px;
    border-radius: 8px;
    cursor: pointer;
  }
  .row:hover:not(.ruler) {
    background: var(--hp-surface-2);
  }
  .row.sel {
    background: color-mix(in srgb, var(--hp-primary) 10%, transparent);
  }
  .row.today .dn {
    color: var(--hp-primary);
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
    color: var(--hp-text-2);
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
    border-left: 3px solid var(--hp-primary);
    background: var(--hp-surface-2);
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
    gap: 4px;
  }
  .orow {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px 4px 2px 8px;
    border-radius: 8px;
    background: var(--hp-surface);
    border: 1px solid var(--hp-divider);
  }
  .orow .onr {
    width: 20px;
    color: var(--hp-text-2);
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
`;var yt="0.1.0",ps={title:"Heizplan",min_temp:5,max_temp:30,step:.5},Fe=class extends z{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...ps};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.api=new Re(()=>this.hass);this.unsubscribe=null;this.signature=[]}static{this.styles=ls}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...ps,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6}}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>{this.requestUpdate()},6e4),this.resizeObserver=new ResizeObserver(n=>{let s=n[0]?.contentRect.width;s&&Math.abs(s-this.width)>1&&(this.width=s)}),this.resizeObserver.observe(this),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=wt(this.hass).subscribe(n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&Ar(this.localOrder,n.state.order)&&(this.localOrder=null)),this.requestUpdate()}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let s=this.currentSignature();return!(s.length===this.signature.length&&s.every((r,i)=>r===this.signature[i]))}willUpdate(n){n.has("hass")&&this.hass&&(mn(this.hass.config.time_zone),wt(this.hass),this.subscribe())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&Un(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(i=>!!i),s=[...this.entities,...n],r=this.data?.settings;return this.showSettings&&this.hass&&r&&(s.push(...Oe(this.hass),r.preheat_sensor,this.data?.preheat_direction_sensor??""),s.push(r.outdoor_sensor)),s.filter(Boolean)}get scheme(){return Qt(this.config.farbschema)}get now(){return hn()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){let n=this.data?.settings;return n?.holidays?{dates:new Map(Object.entries(this.data?.holidays??{})),weekday:n.holiday_weekday}:vn}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=tn(this.hass,this.config);return Array.isArray(this.config.entities)?n:wn(n,this.order,s=>this.name(s))}name(n){return this.hass?nn(this.hass,n):n}presetTemps(n){return this.hass?sn(this.hass,n):{}}get timeline(){return{now:this.now,scheme:this.scheme,width:this.width,holidays:this.holidays,presetTemps:n=>this.presetTemps(n),absences:n=>this.data?.rooms[n]?this.data.absences:null}}stored(n){let s=this.data?.rooms[n];return s?ct(s,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Ne()}draft(n){return this.drafts[n]??=$e(this.plan(n)),this.drafts[n]}editSlots(n){let s=this.edit[n],r=this.draft(n);return s?s.date?(r.exceptions[s.date]??=$e(ye(r,C(s.date),this.holidays)),r.exceptions[s.date]??[]):r.days[s.day]??[]:[]}openEdit(n,s,r){this.expanded[n]=!0,this.edit[n]={day:s,date:r},this.copyTargets[n]=new Set,r&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return g(L(n,this.now))}async run(n,s){s&&(this.busy[s]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(r){return this.error=`Fehlgeschlagen: ${N(r)}`,!1}finally{s&&(this.busy[s]=!1),this.requestUpdate()}}async save(n,s){await this.run(()=>s?this.api.setPlan(n,ct(s,this.now)):this.api.deletePlan(n),n)&&(delete this.drafts[n],s||(this.edit[n]=null),this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,s=n?Ft(n)?this.renderBody(n):a`<div class="alert">
            Die Karte passt nicht zur Version der Integration (Schnittstelle ${n.api_version},
            erwartet ${1}). Seite neu laden – in der App: Einstellungen → Companion App →
            Frontend-Cache zurücksetzen.
          </div>`:a`<div class="hint pad">${this.connectionError??"Verbinde mit Heizplan …"}</div>`;return a`<ha-card>
      ${Rn(this)} ${s}
      <div class="foot">
        heizplan-card ${yt}${n?` · Integration ${n.version}`:""}
      </div>
    </ha-card>`}renderBody(n){let s=this.entities;return a`
      ${this.showAbsences?En(this,n):u}
      ${this.showSettings?os(this,n):u} ${Pn(this,n)}
      ${s.length?s.map(r=>Qn(this,r,s)):a`<div class="hint pad">
              Keine Better-Thermostat-Entitäten gefunden. Mit <code>all_climate: true</code> werden
              alle Thermostate angezeigt.
            </div>`}
    `}};function Ar(e,t){return e.length===t.length&&e.every((n,s)=>n===t[s])}var kr=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Pe).map(([e,t])=>({value:e,label:t.name}))}}}],Er={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},_t=class extends z{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){return!this.hass||!this.config?u:a`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${kr}
      .computeLabel=${t=>Er[t.name]??t.name}
      @value-changed=${t=>{let n={...t.detail.value};for(let[s,r]of Object.entries(n))(r===""||Array.isArray(r)&&!r.length)&&delete n[s];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",_t);customElements.get("heizplan-card")||(customElements.define("heizplan-card",Fe),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${yt} `,"background:#ff6f00;color:#fff;font-weight:700",""));
