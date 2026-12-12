/* heizplan-card 0.1.0 – built from frontend/, do not edit */
var ke=globalThis,Ae=ke.ShadowRoot&&(ke.ShadyCSS===void 0||ke.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Fe=Symbol(),_t=new WeakMap,le=class{constructor(e,n,s){if(this._$cssResult$=!0,s!==Fe)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=n}get styleSheet(){let e=this.o,n=this.t;if(Ae&&e===void 0){let s=n!==void 0&&n.length===1;s&&(e=_t.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&_t.set(n,e))}return e}toString(){return this.cssText}},St=t=>new le(typeof t=="string"?t:t+"",void 0,Fe),Ye=(t,...e)=>{let n=t.length===1?t[0]:e.reduce((s,r,o)=>s+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+t[o+1],t[0]);return new le(n,t,Fe)},kt=(t,e)=>{if(Ae)t.adoptedStyleSheets=e.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of e){let s=document.createElement("style"),r=ke.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=n.cssText,t.appendChild(s)}},qe=Ae?t=>t:t=>t instanceof CSSStyleSheet?(e=>{let n="";for(let s of e.cssRules)n+=s.cssText;return St(n)})(t):t;var{is:rs,defineProperty:os,getOwnPropertyDescriptor:is,getOwnPropertyNames:as,getOwnPropertySymbols:ls,getPrototypeOf:cs}=Object,Ee=globalThis,At=Ee.trustedTypes,ps=At?At.emptyScript:"",ds=Ee.reactiveElementPolyfillSupport,ce=(t,e)=>t,Ve={toAttribute(t,e){switch(e){case Boolean:t=t?ps:null;break;case Object:case Array:t=t==null?t:JSON.stringify(t)}return t},fromAttribute(t,e){let n=t;switch(e){case Boolean:n=t!==null;break;case Number:n=t===null?null:Number(t);break;case Object:case Array:try{n=JSON.parse(t)}catch{n=null}}return n}},Tt=(t,e)=>!rs(t,e),Et={attribute:!0,type:String,converter:Ve,reflect:!1,useDefault:!1,hasChanged:Tt};Symbol.metadata??=Symbol("metadata"),Ee.litPropertyMetadata??=new WeakMap;var M=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,n=Et){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(e,n),!n.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(e,s,n);r!==void 0&&os(this.prototype,e,r)}}static getPropertyDescriptor(e,n,s){let{get:r,set:o}=is(this.prototype,e)??{get(){return this[n]},set(i){this[n]=i}};return{get:r,set(i){let l=r?.call(this);o?.call(this,i),this.requestUpdate(e,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Et}static _$Ei(){if(this.hasOwnProperty(ce("elementProperties")))return;let e=cs(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(ce("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ce("properties"))){let n=this.properties,s=[...as(n),...ls(n)];for(let r of s)this.createProperty(r,n[r])}let e=this[Symbol.metadata];if(e!==null){let n=litPropertyMetadata.get(e);if(n!==void 0)for(let[s,r]of n)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let r=this._$Eu(n,s);r!==void 0&&this._$Eh.set(r,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let n=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let r of s)n.unshift(qe(r))}else e!==void 0&&n.push(qe(e));return n}static _$Eu(e,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return kt(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,n,s){this._$AK(e,s)}_$ET(e,n){let s=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,s);if(r!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:Ve).toAttribute(n,s.type);this._$Em=e,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(e,n){let s=this.constructor,r=s._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let o=s.getPropertyOptions(r),i=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:Ve;this._$Em=r;let l=i.fromAttribute(n,o.type);this[r]=l??this._$Ej?.get(r)??l,this._$Em=null}}requestUpdate(e,n,s,r=!1,o){if(e!==void 0){let i=this.constructor;if(r===!1&&(o=this[e]),s??=i.getPropertyOptions(e),!((s.hasChanged??Tt)(o,n)||s.useDefault&&s.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(i._$Eu(e,s))))return;this.C(e,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,n,{useDefault:s,reflect:r,wrapped:o},i){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,i??n??this[e]),o!==!0||i!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(n=void 0),this._$AL.set(e,n)),r===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,o]of s){let{wrapped:i}=o,l=this[r];i!==!0||this._$AL.has(r)||l===void 0||this.C(r,void 0,o,l)}}let e=!1,n=this._$AL;try{e=this.shouldUpdate(n),e?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(n)}willUpdate(e){}_$AE(e){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(e){}firstUpdated(e){}};M.elementStyles=[],M.shadowRootOptions={mode:"open"},M[ce("elementProperties")]=new Map,M[ce("finalized")]=new Map,ds?.({ReactiveElement:M}),(Ee.reactiveElementVersions??=[]).push("2.1.2");var et=globalThis,Ct=t=>t,Te=et.trustedTypes,Rt=Te?Te.createPolicy("lit-html",{createHTML:t=>t}):void 0,Nt="$lit$",K=`lit$${Math.random().toFixed(9).slice(2)}$`,Mt="?"+K,us=`<${Mt}>`,G=document,de=()=>G.createComment(""),ue=t=>t===null||typeof t!="object"&&typeof t!="function",tt=Array.isArray,ms=t=>tt(t)||typeof t?.[Symbol.iterator]=="function",Ze=`[ 	
\f\r]`,pe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Pt=/-->/g,zt=/>/g,V=RegExp(`>|${Ze}(?:([^\\s"'>=/]+)(${Ze}*=${Ze}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Dt=/'/g,Ht=/"/g,Ut=/^(?:script|style|textarea|title)$/i,nt=t=>(e,...n)=>({_$litType$:t,strings:e,values:n}),a=nt(1),wr=nt(2),_r=nt(3),U=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Ot=new WeakMap,Z=G.createTreeWalker(G,129);function Lt(t,e){if(!tt(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return Rt!==void 0?Rt.createHTML(e):e}var hs=(t,e)=>{let n=t.length-1,s=[],r,o=e===2?"<svg>":e===3?"<math>":"",i=pe;for(let l=0;l<n;l++){let c=t[l],d,p,m=-1,h=0;for(;h<c.length&&(i.lastIndex=h,p=i.exec(c),p!==null);)h=i.lastIndex,i===pe?p[1]==="!--"?i=Pt:p[1]!==void 0?i=zt:p[2]!==void 0?(Ut.test(p[2])&&(r=RegExp("</"+p[2],"g")),i=V):p[3]!==void 0&&(i=V):i===V?p[0]===">"?(i=r??pe,m=-1):p[1]===void 0?m=-2:(m=i.lastIndex-p[2].length,d=p[1],i=p[3]===void 0?V:p[3]==='"'?Ht:Dt):i===Ht||i===Dt?i=V:i===Pt||i===zt?i=pe:(i=V,r=void 0);let b=i===V&&t[l+1].startsWith("/>")?" ":"";o+=i===pe?c+us:m>=0?(s.push(d),c.slice(0,m)+Nt+c.slice(m)+K+b):c+K+(m===-2?l:b)}return[Lt(t,o+(t[n]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},me=class t{constructor({strings:e,_$litType$:n},s){let r;this.parts=[];let o=0,i=0,l=e.length-1,c=this.parts,[d,p]=hs(e,n);if(this.el=t.createElement(d,s),Z.currentNode=this.el.content,n===2||n===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=Z.nextNode())!==null&&c.length<l;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(Nt)){let h=p[i++],b=r.getAttribute(m).split(K),v=/([.?@])?(.*)/.exec(h);c.push({type:1,index:o,name:v[2],strings:b,ctor:v[1]==="."?Je:v[1]==="?"?Ie:v[1]==="@"?Xe:te}),r.removeAttribute(m)}else m.startsWith(K)&&(c.push({type:6,index:o}),r.removeAttribute(m));if(Ut.test(r.tagName)){let m=r.textContent.split(K),h=m.length-1;if(h>0){r.textContent=Te?Te.emptyScript:"";for(let b=0;b<h;b++)r.append(m[b],de()),Z.nextNode(),c.push({type:2,index:++o});r.append(m[h],de())}}}else if(r.nodeType===8)if(r.data===Mt)c.push({type:2,index:o});else{let m=-1;for(;(m=r.data.indexOf(K,m+1))!==-1;)c.push({type:7,index:o}),m+=K.length-1}o++}}static createElement(e,n){let s=G.createElement("template");return s.innerHTML=e,s}};function ee(t,e,n=t,s){if(e===U)return e;let r=s!==void 0?n._$Co?.[s]:n._$Cl,o=ue(e)?void 0:e._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(t),r._$AT(t,n,s)),s!==void 0?(n._$Co??=[])[s]=r:n._$Cl=r),r!==void 0&&(e=ee(t,r._$AS(t,e.values),r,s)),e}var Ge=class{constructor(e,n){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:n},parts:s}=this._$AD,r=(e?.creationScope??G).importNode(n,!0);Z.currentNode=r;let o=Z.nextNode(),i=0,l=0,c=s[0];for(;c!==void 0;){if(i===c.index){let d;c.type===2?d=new he(o,o.nextSibling,this,e):c.type===1?d=new c.ctor(o,c.name,c.strings,this,e):c.type===6&&(d=new Qe(o,this,e)),this._$AV.push(d),c=s[++l]}i!==c?.index&&(o=Z.nextNode(),i++)}return Z.currentNode=G,r}p(e){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,n),n+=s.strings.length-2):s._$AI(e[n])),n++}},he=class t{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,n,s,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=e,this._$AB=n,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,n=this._$AM;return n!==void 0&&e?.nodeType===11&&(e=n.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,n=this){e=ee(this,e,n),ue(e)?e===u||e==null||e===""?(this._$AH!==u&&this._$AR(),this._$AH=u):e!==this._$AH&&e!==U&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):ms(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==u&&ue(this._$AH)?this._$AA.nextSibling.data=e:this.T(G.createTextNode(e)),this._$AH=e}$(e){let{values:n,_$litType$:s}=e,r=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=me.createElement(Lt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(n);else{let o=new Ge(r,this),i=o.u(this.options);o.p(n),this.T(i),this._$AH=o}}_$AC(e){let n=Ot.get(e.strings);return n===void 0&&Ot.set(e.strings,n=new me(e)),n}k(e){tt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,r=0;for(let o of e)r===n.length?n.push(s=new t(this.O(de()),this.O(de()),this,this.options)):s=n[r],s._$AI(o),r++;r<n.length&&(this._$AR(s&&s._$AB.nextSibling,r),n.length=r)}_$AR(e=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);e!==this._$AB;){let s=Ct(e).nextSibling;Ct(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},te=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,n,s,r,o){this.type=1,this._$AH=u,this._$AN=void 0,this.element=e,this.name=n,this._$AM=r,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=u}_$AI(e,n=this,s,r){let o=this.strings,i=!1;if(o===void 0)e=ee(this,e,n,0),i=!ue(e)||e!==this._$AH&&e!==U,i&&(this._$AH=e);else{let l=e,c,d;for(e=o[0],c=0;c<o.length-1;c++)d=ee(this,l[s+c],n,c),d===U&&(d=this._$AH[c]),i||=!ue(d)||d!==this._$AH[c],d===u?e=u:e!==u&&(e+=(d??"")+o[c+1]),this._$AH[c]=d}i&&!r&&this.j(e)}j(e){e===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Je=class extends te{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===u?void 0:e}},Ie=class extends te{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==u)}},Xe=class extends te{constructor(e,n,s,r,o){super(e,n,s,r,o),this.type=5}_$AI(e,n=this){if((e=ee(this,e,n,0)??u)===U)return;let s=this._$AH,r=e===u&&s!==u||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,o=e!==u&&(s===u||r);r&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Qe=class{constructor(e,n,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){ee(this,e)}};var gs=et.litHtmlPolyfillSupport;gs?.(me,he),(et.litHtmlVersions??=[]).push("3.3.3");var jt=(t,e,n)=>{let s=n?.renderBefore??e,r=s._$litPart$;if(r===void 0){let o=n?.renderBefore??null;s._$litPart$=r=new he(e.insertBefore(de(),o),o,void 0,n??{})}return r._$AI(t),r};var st=globalThis,z=class extends M{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=jt(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return U}};z._$litElement$=!0,z.finalized=!0,st.litElementHydrateSupport?.({LitElement:z});var fs=st.litElementPolyfillSupport;fs?.({LitElement:z});(st.litElementVersions??=[]).push("4.2.2");var Bt=["unavailable","unknown"];var Kt="heizplan",Wt=2e3,bs=3e4;function L(t){if(t instanceof Error)return t.message;if(typeof t=="object"&&t!==null){let e=t;if(typeof e.message=="string")return e.message;if(typeof e.error?.message=="string")return e.error.message;if(typeof e.code=="string")return e.code}return String(t)}function Ft(t){return t.api_version===1}function Yt(t,e){let n=!1,s=null,r,o=Wt,i=()=>{n||(clearTimeout(r),r=setTimeout(()=>{c()},o),o=Math.min(o*2,bs))},l=d=>{if("stopped"in d){s=null,e.error("Heizplan wird neu geladen …"),i();return}o=Wt,e.update(d)},c=async()=>{try{let d=await t.connection.subscribeMessage(l,{type:"heizplan/subscribe"});if(n){await d().catch(()=>{});return}s=d}catch(d){e.error(L(d)),i()}};return c(),()=>{n=!0,clearTimeout(r);let d=s;s=null,d&&d().catch(()=>{})}}var Ce=class{constructor(e){this.hass=e}action(e,n,s){return this.hass().callWS({type:"call_service",domain:e,service:n,service_data:s})}call(e,n={}){return this.action(Kt,e,n)}async callWithResponse(e,n={}){return(await this.hass().callWS({type:"call_service",domain:Kt,service:e,service_data:n,return_response:!0})).response}setPlan(e,n){return this.call("set_plan",{entity_id:e,plan:n})}deletePlan(e){return this.call("delete_plan",{entity_id:e})}boost(e){return this.call("boost",{entity_id:e})}resetOverride(e){return this.call("reset_override",{entity_id:e})}setSettings(e){return this.call("set_settings",{values:e})}setOrder(e){return this.call("set_order",{entity_id:e})}setAbsence(e,n){return this.call("set_absence",{...n?{}:{id:e.id},name:e.name,start:e.start,end:e.end,temperature:e.temp,temperatures:e.temps})}endAbsence(e){return this.call("end_absence",e===void 0?{}:{id:e})}exportData(){return this.callWithResponse("export",{format:"native"})}importData(e,n){return this.callWithResponse("import",{...e,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}toggle(e){return this.action("switch","toggle",{entity_id:e})}setTemperature(e,n){return this.action("climate","set_temperature",{entity_id:e,temperature:n})}setPreset(e,n){return this.action("climate","set_preset_mode",{entity_id:e,preset_mode:n})}};var vs={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},qt={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function y(t){if(t==null||t==="")return"–";let e=Number(t);return Number.isNaN(e)?"–":e.toFixed(1).replace(".",",")}function ot(t){return`${Number.isInteger(t)?String(t):y(t)}°`}function ne(t){return t?vs[t]??t.charAt(0).toUpperCase()+t.slice(1):""}var A=t=>"preset"in t;function R(t,e={}){if(!t)return"–";if(!A(t))return`${y(t.temp)}°`;let n=e[t.preset];return n!==void 0?`${ne(t.preset)} ${y(n)}°`:ne(t.preset)}function Vt(t,e){if(!t)return[];if(!A(t))return[R(t),ot(t.temp)];let n=e[t.preset],s=ne(t.preset);return n!==void 0?[R(t,e),`${s} ${ot(n)}`,ot(n),s]:[s]}var it=(t,e,n=6.6)=>e>=t.length*n+8;var Zt={stops:[[16,"#5e81ac"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#bf616a"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#6d7fa3",activity:"#ebcb8b",baby:"#b48ead"}},Gt={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#c0434c"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Re={nord:{name:"Nordisch",...Zt,active:Gt},nord_kraeftig:{name:"Nordisch (kräftig)",...Gt},nord_sanft:{name:"Nordisch (sanft)",...Zt},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#e53935",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#d1495b"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#d1495b",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},Jt="nord",Pe="var(--divider-color, #ccc)",xs="#8d6e63";function It(t){return Re[t??Jt]??Re[Jt]}var ze=t=>[parseInt(t.slice(1,3),16),parseInt(t.slice(3,5),16),parseInt(t.slice(5,7),16)],Xt=t=>`#${t.map(e=>Math.round(e).toString(16).padStart(2,"0")).join("")}`;function ys(t,e){if(t==null)return Pe;let n=e.stops,s=n[0],r=n[n.length-1];if(!s||!r)return Pe;if(t<=s[0])return s[1];if(t>=r[0])return r[1];for(let o=1;o<n.length;o++){let[i,l]=n[o];if(t<=i){let[c,d]=n[o-1],p=(t-c)/(i-c),m=ze(d),h=ze(l);return Xt(m.map((b,v)=>b+((h[v]??b)-b)*p))}}return r[1]}function J(t,e){return t?A(t)?e.presets[t.preset]??xs:ys(t.temp,e):Pe}function $s(t){if(!t.startsWith("#"))return t;let[e,n,s]=ze(t).map(v=>v/255),r=Math.max(e,n,s),o=Math.min(e,n,s),i=0,l=0,c=(r+o)/2;if(r!==o){let v=r-o;l=c>.5?v/(2-r-o):v/(r+o),i=r===e?(n-s)/v+(n<s?6:0):r===n?(s-e)/v+2:(e-n)/v+4,i/=6}let d=Math.min(1,l*1.45+.12),p=Math.max(.28,Math.min(.62,c*.94)),m=p<.5?p*(1+d):p+d-p*d,h=2*p-m,b=v=>{let S=(v+1)%1;return S<1/6?h+(m-h)*6*S:S<1/2?m:S<2/3?h+(m-h)*(2/3-S)*6:h};return Xt([b(i+1/3),b(i),b(i-1/3)].map(v=>v*255))}function I(t,e){return t?e.active?J(t,e.active):$s(J(t,e)):Pe}function ge(t){if(!t.startsWith("#"))return"#fff";let[e,n,s]=ze(t).map(r=>{let o=r/255;return o<=.03928?o/12.92:Math.pow((o+.055)/1.055,2.4)});return .2126*e+.7152*n+.0722*s>.42?"#2b2b2b":"#fff"}var ws="better_thermostat";function Qt(t,e){if(Array.isArray(e.entities))return e.entities.filter(s=>t.states[s]);let n=e.exclude??[];return Object.keys(t.states).filter(s=>{if(!s.startsWith("climate."))return!1;let r=t.entities[s];return!e.all_climate&&r?.platform!==ws?!1:!n.includes(s)&&!r?.hidden})}function en(t,e){let n=t.entities[e],s=n?.area_id;return!s&&n?.device_id&&(s=t.devices[n.device_id]?.area_id),(s?t.areas[s]?.name:void 0)??t.states[e]?.attributes.friendly_name??e}function De(t,e){return(t.states[e]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var _s={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]};function tn(t,e){let n={},s=t.states[e]?.attributes.bt_preset_temperatures;if(typeof s=="string")try{s=JSON.parse(s)}catch{s=null}if(typeof s=="object"&&s!==null)for(let[o,i]of Object.entries(s))Number.isNaN(Number(i))||(n[o.toLowerCase()]=Number(i));let r=t.entities[e]?.device_id;if(!r)return n;for(let[o,i]of Object.entries(t.states)){let l=t.entities[o];if(!i||!o.startsWith("number.")||l?.device_id!==r)continue;let c=`${o} ${l.translation_key??""} ${i.attributes.friendly_name??""}`.toLowerCase();if(!c.includes("preset")&&!c.includes("voreinstellung"))continue;let d=Number(i.state);if(!Number.isNaN(d))for(let[p,m]of Object.entries(_s))n[p]===void 0&&m.some(h=>c.includes(h))&&(n[p]=d)}return n}var He=(t,e)=>t.states[e]?.attributes.friendly_name??e,Ss=t=>t.includes("nearest")||t.includes("nachstgelegen");function nn(t){let e=t.entities,n=o=>{let i=e[o]?.translation_key;if(i)return i==="nearest_dist_to_zone"||i==="dist_to_zone";let l=t.states[o]?.attributes;return l?.device_class==="distance"||["km","m","mi","ft"].includes(l?.unit_of_measurement??"")},s=Object.keys(t.states).filter(o=>o.startsWith("sensor.")&&e[o]?.platform==="proximity"&&n(o));s.length||(s=Object.keys(t.states).filter(o=>o.startsWith("sensor.")&&o.endsWith("_distance")&&o.includes("nearest")));let r=o=>e[o]?.translation_key==="nearest_dist_to_zone"||Ss(o)?0:1;return s.sort((o,i)=>r(o)-r(i)||o.localeCompare(i))}function Oe(t){return Object.keys(t.states).filter(e=>e.startsWith("person."))}function sn(t){return Object.keys(t.services.notify??{}).filter(e=>e.startsWith("mobile_app_")).map(e=>({value:`notify.${e}`,label:`📱 ${e.slice(11)}`}))}function rn(t){return Object.keys(t.states).filter(e=>e.startsWith("notify.")).map(e=>({value:e,label:He(t,e)}))}function on(t){return Object.keys(t.states).filter(e=>e.startsWith("weather.")||e.startsWith("sensor.")&&t.states[e]?.attributes.device_class==="temperature").map(e=>({value:e,label:He(t,e)})).sort((e,n)=>Number(n.value.startsWith("weather."))-Number(e.value.startsWith("weather."))||e.label.localeCompare(n.label,"de"))}function an(t){return Object.keys(t.states).filter(e=>e.startsWith("calendar.")).map(e=>({value:e,label:`${t.entities[e]?.platform==="holiday"?"🎉 ":""}${He(t,e)}`})).sort((e,n)=>Number(n.label.startsWith("🎉"))-Number(e.label.startsWith("🎉")))}function ln(t){return Object.keys(t.states).filter(e=>e.startsWith("notify.")&&(t.entities[e]?.platform??"file")==="file").map(e=>({value:e,label:He(t,e)}))}var w=["Mo","Di","Mi","Do","Fr","Sa","So"],W=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],pn=null,at=null,cn=null;function dn(t){pn=t??null}function C(t,e=pn){let n=t instanceof Date?t:new Date(t);if(!e||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(cn!==e||!at)&&(at=new Intl.DateTimeFormat("en-CA",{timeZone:e,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),cn=e);let s={};for(let r of at.formatToParts(n))s[r.type]=Number(r.value);return new Date(s.year??1970,(s.month??1)-1,s.day??1,(s.hour??0)%24,s.minute??0,s.second??0)}catch{return new Date(n.getTime())}}var un=()=>C(new Date(Date.now())),$=t=>String(t).padStart(2,"0");function se(t){let[e,n]=t.split(":").map(Number);return(e??0)*60+(n??0)||0}function re(t){let e=Math.max(0,Math.min(1439,Math.round(t)));return`${$(Math.floor(e/60))}:${$(e%60)}`}var mn=t=>t.getHours()*60+t.getMinutes(),g=t=>`${t.getFullYear()}-${$(t.getMonth()+1)}-${$(t.getDate())}`;function E(t){let[e,n,s]=t.split("-").map(Number);return new Date(e??1970,(n??1)-1,s??1)}var x=t=>(t.getDay()+6)%7;function T(t,e){let n=new Date(t.getTime());return n.setDate(n.getDate()+e),n}var H=(t,e)=>T(e,(t-x(e)+7)%7),_=t=>`${$(t.getDate())}.${$(t.getMonth()+1)}.`,lt=(t,e)=>Math.round((E(g(t)).getTime()-E(g(e)).getTime())/864e5);function fe(t,e){let n=lt(t,e);return`${n===0?"heute":n===1?"morgen":w[x(t)]}, ${_(t)}`}var F=t=>`${g(t)}T${$(t.getHours())}:${$(t.getMinutes())}`;function ks(t){let[e="1970-01-01",n="00:00"]=t.split("T"),s=E(e),[r,o]=n.split(":").map(Number);return s.setHours(r??0,o??0,0,0),s}function be(t){let e=ks(t);return`${w[x(e)]} ${_(e)} ${t.slice(11,16)}`}function hn(t){let e=C(new Date(t));return Number.isNaN(e.getTime())?"":`${w[x(e)]} ${_(e)} ${D(t)}`}function D(t){let e=C(new Date(t));return Number.isNaN(e.getTime())?"":`${$(e.getHours())}:${$(e.getMinutes())}`}function oe(t,e){let n=C(new Date(t));return Number.isNaN(n.getTime())?"":g(n)===g(e)?D(t):`${w[x(n)]} ${_(n)} ${D(t)}`}function ve(t){let e=Math.round(t/6e4);return`${Math.floor(e/60)}:${$(e%60)} h`}var fn={dates:new Map,weekday:null},xe=t=>structuredClone(t);function Ne(){return{enabled:!0,days:Array.from({length:7},(t,e)=>e<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Me=t=>t.sort((e,n)=>e.t.localeCompare(n.t));function gn(t){if(!Array.isArray(t))return[];let e=[];for(let n of t){let s=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(s)&&(typeof n.preset=="string"&&n.preset?e.push({t:s,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&e.push({t:s,temp:Number(n.temp)}))}return Me(e)}function ct(t,e){let n=t??Ne(),s=Array.isArray(n.days)&&n.days.length===7?n.days:Ne().days,r=g(e),o={};for(let[i,l]of Object.entries(n.exceptions))i>=r&&(o[i]=gn(l));return{enabled:n.enabled,days:s.map(gn),exceptions:o}}function Ue(t,e){return e.weekday!==null&&e.dates.has(g(t))}function ye(t,e){return Ue(t,e)?e.dates.get(g(t))??null:null}function $e(t,e,n){let s=Ue(e,n)?n.weekday:x(e);return t.days[s]??[]}function bn(t,e,n){return t.exceptions[g(e)]??$e(t,e,n)}function As(t,e,n){for(let s=1;s<=7;s++){let r=bn(t,T(e,-s),n),o=r[r.length-1];if(o)return o}return null}function vn(t,e,n){let s=[],r=0,o=As(t,e,n);for(let i of bn(t,e,n)){let l=se(i.t);l>r&&s.push({from:r,to:l,slot:o}),r=Math.max(r,l),o=i}return s.push({from:r,to:1440,slot:o}),s.filter(i=>i.to>i.from)}function Y(t,e){let n=F(e);return t.filter(s=>s.end>n).sort((s,r)=>s.start.localeCompare(r.start))}function pt(t,e){let n=F(e);return t.find(s=>s.start<=n&&n<s.end)??null}var we=(t,e)=>t.temps[e]??t.temp;function Le(t,e){let n=`${g(e)}T00:00`,s=`${g(T(e,1))}T00:00`;if(!(t.start<s&&t.end>n))return null;let r=t.start>n?se(t.start.slice(11)):0,o=t.end<s?se(t.end.slice(11)):1440;return o>r?{from:r,to:o}:null}function xn(t,e,n){let s=r=>{let o=e.indexOf(r);return o<0?Number.MAX_SAFE_INTEGER:o};return[...t].sort((r,o)=>s(r)-s(o)||n(r).localeCompare(n(o),"de"))}function yn(t,e,n){let s=[...t],r=s.indexOf(e),o=n==="top"?0:r+n;return r<0||o<0||o>=s.length||r===o||(s.splice(r,1),s.splice(o,0,e)),s}function X(t,e){t.run(()=>t.api.setSettings(e))}var _e=t=>!t.isAdmin;function O(t,e,n){let s=t.data?.settings[e]??!1;return a`<button
    class="switch ${s?"on":""}"
    role="switch"
    aria-checked=${s?"true":"false"}
    aria-label=${n}
    ?disabled=${_e(t)}
    @click=${()=>{X(t,{[e]:!s})}}
  >
    <span></span>
  </button>`}function je(t,e,n){let s=t.data?.settings[e];return a`<div class="seg-ctl wrap">
    ${n.map(([r,o])=>a`<button
          class=${r===s?"on":""}
          aria-pressed=${r===s?"true":"false"}
          ?disabled=${_e(t)}
          @click=${()=>{X(t,{[e]:r})}}
        >
          ${o}
        </button>`)}
  </div>`}function P(t,e,n,s,r,o){let i=t.data?.settings[e]??0,l=c=>{let d=Math.round((i+c)*10)/10;X(t,{[e]:Math.max(r,Math.min(o,d))})};return a`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${_e(t)}
      @click=${()=>{l(-s)}}
    >
      −
    </button>
    <span class="tnow">${Number.isInteger(s)?i.toFixed(0):y(i)} ${n}</span>
    <button
      aria-label="mehr"
      ?disabled=${_e(t)}
      @click=${()=>{l(s)}}
    >
      +
    </button>
  </div>`}function Q(t,e,n,s){let r=t.data?.settings[e]??"",o=[...n];return r&&!o.some(i=>i.value===r)&&o.unshift({value:r,label:`${r} (nicht gefunden)`}),a`<select
    class="wide"
    ?disabled=${_e(t)}
    @change=${i=>{let l=i.target;l.blur(),X(t,{[e]:l.value})}}
  >
    <option value="" ?selected=${!r}>${s}</option>
    ${o.map(i=>a`<option value=${i.value} ?selected=${i.value===r}>${i.label}</option>`)}
  </select>`}var Es=5,Ts=25,$n=.5,Cs=400,wn=t=>Math.max(Es,Math.min(Ts,Math.round(t*10)/10));function Rs(t){let e=T(t.now,1);t.absenceDraft={id:"",name:"",start:`${g(e)}T08:00`,end:`${g(T(e,3))}T18:00`,temp:16,temps:{},isNew:!0},t.absenceError=null,t.showAbsences=!0,t.requestUpdate()}async function Ps(t){let e=t.absenceDraft;e&&(e.start<e.end?e.end<=F(t.now)?t.absenceError="Das Ende liegt in der Vergangenheit.":await t.run(()=>t.api.setAbsence({...e,name:e.name.trim()},e.isNew))&&(t.absenceDraft=null):t.absenceError="Das Ende muss nach dem Beginn liegen.",t.requestUpdate())}function _n(t,e,n=!1){return a`<span class="stepper ${n?"inherit":""}">
    <button
      aria-label="kälter"
      @click=${()=>{e(-$n)}}
    >
      −
    </button>
    <span class="tnow">${y(t)} °C</span>
    <button
      aria-label="wärmer"
      @click=${()=>{e($n)}}
    >
      +
    </button>
  </span>`}function Sn(t,e,n){let[s="",r="00:00"]=e[n].split("T"),[o="00",i="00"]=r.split(":"),l=(p,m,h)=>{e[n]=`${p}T${m}:${h}`,t.absenceError=null,t.requestUpdate()},c=new Set(Array.from({length:Cs},(p,m)=>g(T(t.now,m))));c.add(s);let d=new Set(Array.from({length:12},(p,m)=>$(m*5)));return d.add(i),a`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${p=>{l(p.target.value,o,i)}}
    >
      ${[...c].sort().map(p=>{let m=E(p);return a`<option value=${p} ?selected=${p===s}>
          ${w[x(m)]} ${_(m)}${m.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${p=>{l(s,p.target.value,i)}}
    >
      ${Array.from({length:24},(p,m)=>a`<option ?selected=${$(m)===o}>${$(m)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${p=>{l(s,o,p.target.value)}}
    >
      ${[...d].sort().map(p=>a`<option ?selected=${p===i}>${p}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function zs(t,e){let n=t.entities.map(s=>{let r=e.temps[s]!==void 0,o=!!t.data?.rooms[s];return a`<div class="srow uroom">
      <span
        >${t.name(s)}${o?u:a` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${r?a`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{e.temps=Object.fromEntries(Object.entries(e.temps).filter(([i])=>i!==s)),t.requestUpdate()}}
              >
                ↺
              </button>`:u}
        ${_n(we(e,s),i=>{e.temps={...e.temps,[s]:wn(we(e,s)+i)},t.requestUpdate()},!r)}
      </span>
    </div>`});return a`<div class="ueditor">
    <div class="shead">${e.isNew?"Neue Abwesenheit":"Abwesenheit bearbeiten"}</div>
    <label class="srow col"
      ><span>Bezeichnung (optional)</span
      ><input
        class="utext"
        placeholder="z. B. Weihnachten bei den Eltern"
        value=${e.name}
        @input=${s=>{e.name=s.target.value}}
    /></label>
    <div class="srow col"><span>Von</span>${Sn(t,e,"start")}</div>
    <div class="srow col"><span>Bis</span>${Sn(t,e,"end")}</div>
    <div class="sub">
      Ab dem Ende gilt wieder der Wochenplan. Tipp: Ende 1–2 Stunden vor der Ankunft wählen, dann
      ist es warm.
    </div>
    <div class="srow">
      <span><b>Temperatur alle Räume</b></span>
      ${_n(e.temp,s=>{e.temp=wn(e.temp+s),t.requestUpdate()})}
    </div>
    <div class="sub">Pro Raum abweichend:</div>
    ${n} ${t.absenceError?a`<div class="alert">${t.absenceError}</div>`:u}
    <div class="chips">
      <button class="primary" @click=${()=>{Ps(t)}}>
        ${e.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{t.absenceDraft=null,t.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function kn(t,e){let n=F(t.now),s=Y(e.absences,t.now),r=t.absenceDraft,o=s.map(i=>{let l=i.start<=n,c=Object.keys(i.temps).length;return a`<div class="urow ${l?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>🧳 ${i.name||"Abwesenheit"}</b>
          <span class="badge ${l?"away":"muted"}">${l?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${be(i.start)} – ${be(i.end)} · ${y(i.temp)}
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
          @click=${()=>{(l||confirm(`Abwesenheit ${i.name?`„${i.name}“ `:""}löschen?`))&&(t.absenceDraft?.id===i.id&&(t.absenceDraft=null),t.run(()=>t.api.endAbsence(i.id)))}}
        >
          ${l?"Beenden":"Löschen"}
        </button>
      </div>
    </div>`});return a`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${r?u:a`<button
              class="primary small"
              @click=${()=>{Rs(t)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${o.length?o:r?u:a`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${r?zs(t,r):u}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${O(t,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesenheit automatisch erkennen“.
    </div>
  </div>`}function En(t){let e=t.data,n=t.now,s=e?Y(e.absences,n):[],r=e?pt(e.absences,n):null,o=e?.entities.active,i=e?.entities.away;return a`<div class="top">
    <div class="h1">${t.config.title}</div>
    <div class="topctl">
      ${e?a`<button
                class="icon gear suit ${t.showAbsences?"on":""} ${r?"active":""}"
                title="Abwesenheit planen"
                aria-label="Abwesenheit planen"
                @click=${()=>{t.showAbsences=!t.showAbsences,t.requestUpdate()}}
              >
                🧳${s.length?a`<span class="cnt">${s.length}</span>`:u}
              </button>
              <button
                class="icon gear ${t.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{t.showSettings=!t.showSettings,t.requestUpdate()}}
              >
                ⚙
              </button>`:u}
      ${e&&i?a`<button
              class="pill ${e.away?"on away":""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${e.away?"true":"false"}
              @click=${()=>{t.run(()=>t.api.toggle(i))}}
            >
              ${e.away?"🚪 Abwesend":"🏠 Zuhause"}
            </button>`:u}
      ${e&&o?a`<button
              class="switch big-switch ${e.active?"on":""}"
              role="switch"
              aria-checked=${e.active?"true":"false"}
              aria-label="Heizplan aktiv"
              title="Heizplan global ${e.active?"aus":"ein"}schalten"
              @click=${()=>{t.run(()=>t.api.toggle(o))}}
            >
              <span></span>
            </button>`:u}
    </div>
  </div>`}function An(t,e,n=""){return a`<div class="alert ${n}">
    <span>${t}</span>
    <button class="icon" aria-label="Schließen" @click=${e}>✕</button>
  </div>`}var Ds={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function Hs(t,e){let n=[t.away_source?Ds[t.away_source]??t.away_source:"",t.away_since?`seit ${oe(t.away_since,e)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function Tn(t,e){let n=t.now,s=Object.keys(e.thermostats_offline),r=pt(e.absences,n);return a`
    ${t.connectionError?a`<div class="alert">${t.connectionError}</div>`:u}
    ${e.mode==="observe"?a`<div class="alert info">
            Beobachtungsmodus: Heizplan berechnet die Vorgaben nur, das YAML-Paket steuert die
            Thermostate. Umschalten in den Optionen der Integration.
          </div>`:u}
    ${e.legacy_blocking?a`<div class="alert">
            ⚠ Die Automation des YAML-Pakets ist noch eingeschaltet – Heizplan setzt keine
            Thermostate, bis sie aus ist.
          </div>`:u}
    ${t.info?An(t.info,()=>{t.info=null,t.requestUpdate()},"ok"):u}
    ${t.error?An(t.error,()=>{t.error=null,t.requestUpdate()}):u}
    ${s.length?a`<div class="alert">
            <span
              >⚠ Nicht erreichbar:
              ${s.map((o,i)=>a`${i?", ":""}<b>${t.name(o)}</b> (seit
                    ${oe(e.thermostats_offline[o]??"",n)})`)}
              – Batterie/Funk prüfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da
              ist.</span
            >
          </div>`:u}
    ${e.orphaned.length?a`<div class="alert">
            ⚠ Thermostat fehlt: ${e.orphaned.join(", ")} – siehe Reparaturen in den
            Einstellungen.
          </div>`:u}
    ${e.active?u:a`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${r?a`<div class="alert info">
            <span
              >🧳 Geplante Abwesenheit${r.name?` „${r.name}“`:""} bis
              ${be(r.end)} – Räume mit Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{t.run(()=>t.api.endAbsence(r.id))}}
            >
              Jetzt beenden
            </button>
          </div>`:u}
    ${e.away&&!r?a`<div class="alert info">
            ${Hs(e,n)} – alle Räume mit Plan sind abgesenkt. Sobald jemand
            heimkommt${e.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:u}
    ${!e.away&&e.away_due?a`<div class="alert info">
            Niemand zu Hause – ab ${oe(e.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:u}
  `}var Os={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Rn=20,Cn=(t,e)=>Math.max(t.config.min_temp,Math.min(t.config.max_temp,Math.round(e*10)/10));function Ns(t){let e=new Set(Array.from({length:12},(n,s)=>$(s*5)));return e.add(t),[...e].sort()}function Se(t,e,n,s){let r=t.editSlots(e);s?r[n]=s:r.splice(n,1),Me(r),t.requestUpdate()}function Ms(t,e,n,s){let r=De(t.hass,e),o=t.presetTemps(e),[i="00",l="00"]=n.t.split(":"),c=(p,m)=>{Se(t,e,s,{...n,t:`${p}:${m}`})},d=p=>{A(n)||Se(t,e,s,{t:n.t,temp:Cn(t,n.temp+p)})};return a`<div class="slot">
    <span class="dot" style="background:${J(n,t.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${p=>{c(p.target.value,l)}}
      >
        ${Array.from({length:24},(p,m)=>a`<option ?selected=${$(m)===i}>${$(m)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${p=>{c(i,p.target.value)}}
      >
        ${Ns(l).map(p=>a`<option ?selected=${p===l}>${p}</option>`)}
      </select>
      <span class="uhr">Uhr</span>
    </span>
    ${r.length?a`<select
            class="kind"
            aria-label="Art"
            @change=${p=>{let m=p.target.value;Se(t,e,s,m==="__temp"?{t:n.t,temp:A(n)?Rn:n.temp}:{t:n.t,preset:m})}}
          >
            <option value="__temp" ?selected=${!A(n)}>Temperatur</option>
            ${r.map(p=>a`<option value=${p} ?selected=${A(n)&&n.preset===p}>
                  ${R({t:"",preset:p},o)}
                </option>`)}
          </select>`:u}
    ${A(n)?u:a`<div class="stepper">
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
              value=${y(n.temp)}
              @change=${p=>{let m=parseFloat(p.target.value.replace(",","."));Number.isNaN(m)?t.requestUpdate():Se(t,e,s,{t:n.t,temp:Cn(t,m)})}}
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
      @click=${()=>{Se(t,e,s,null)}}
    >
      ✕
    </button>
  </div>`}function Us(t,e){let n=t.editSlots(e),s=n[n.length-1],r=s?re(Math.min(se(s.t)+60,1439)):"12:00";n.push(s&&A(s)?{t:r,preset:s.preset}:{t:r,temp:s&&!A(s)?s.temp:Rn}),Me(n),t.requestUpdate()}function Ls(t,e,n){let s=t.copyTargets[e]??=new Set;return a`<div class="copy">
    <span class="lbl">${w[n]} kopieren nach</span>
    <div class="chips">
      ${w.map((r,o)=>a`<button
            class="chip ${s.has(o)?"on":""}"
            ?disabled=${o===n}
            @click=${()=>{s.has(o)?s.delete(o):s.add(o),t.requestUpdate()}}
          >
            ${r}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Os).map(([r,o])=>a`<button
            class="chip"
            @click=${()=>{t.copyTargets[e]=new Set(o.filter(i=>i!==n)),t.requestUpdate()}}
          >
            ${r}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!s.size}
        @click=${()=>{let r=t.draft(e),o=r.days[n]??[];for(let i of s)r.days[i]=xe(o);t.copyTargets[e]=new Set,t.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function dt(t,e,n){let s=t.edit[e];if(!s)return a``;let r=t.now,{day:o}=s,i=s.date!==null,l=s.date?E(s.date):H(o,r),c=g(H(o,r))===g(l),d=ye(l,t.holidays),p=i?n.exceptions[s.date??""]??$e(n,l,t.holidays):n.days[o]??[],m=c?a`<div class="seg-ctl">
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
          @click=${()=>{t.openEdit(e,o,g(H(o,r)))}}
        >
          Nur ${fe(l,r)}
        </button>
      </div>`:a`<div class="ed-title">
        Ausnahme ${W[x(l)]}, ${_(l)}${l.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{t.edit[e]=null,t.requestUpdate()}}
        >
          ✕
        </button>
      </div>`,h=i?a`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${W[x(l)]},
          ${_(l)}${d?` (Feiertag: ${d})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="ghost danger"
            @click=${()=>{let b=s.date??"",v=t.draft(e).exceptions;delete v[b],t.edit[e]=g(H(o,r))===b?{day:o,date:null}:null,t.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Ls(t,e,o);return a`<div class="editor ${i?"ex":""}">
    ${m}
    ${!i&&t.holidays.weekday===o?a`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:u}
    ${p.length?p.map((b,v)=>Ms(t,e,b,v)):a`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="ghost"
      @click=${()=>{Us(t,e)}}
    >
      + Zeitfenster
    </button>
    ${h}
  </div>`}function Pn(t,e,n){let s=t.edit[e],r=Object.keys(n.exceptions).sort(),o=t.now,i=Array.from({length:60},(c,d)=>T(o,d)).filter(c=>!r.includes(g(c))),l=s?.date&&g(H(s.day,o))!==s.date;return a`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${r.length?r.map(c=>a`<button
                  class="chip exchip ${s?.date===c?"on":""}"
                  @click=${()=>{t.openEdit(e,x(E(c)),c)}}
                >
                  ★ ${fe(E(c),o)}
                </button>`):a`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${c=>{let d=c.target,p=d.value;d.value="",p&&t.openEdit(e,x(E(p)),p)}}
      >
        <option value="">+ Datum wählen …</option>
        ${i.map(c=>a`<option value=${g(c)}>
              ${w[x(c)]}, ${_(c)}${Ue(c,t.holidays)?" 🎉":""}
            </option>`)}
      </select>
    </div>
    ${l?dt(t,e,n):u}`}var zn=864e5,Dn=t=>((t.getHours()*60+t.getMinutes())*60+t.getSeconds())*1e3;function js(t){return t-Dn(C(t))-6*zn}function Bs(t,e,n){let s={},r=(c,d)=>{let p=Math.max(c,e);for(;p<d;){let m=C(p),h=zn-Dn(m),b=Math.min(d,p+Math.max(h,1e3)),v=g(m);s[v]=(s[v]??0)+(b-p),p=b}},o=null,i=!1,l=null;for(let c of t){let d=c.lu!==void 0?c.lu*1e3:Date.parse(c.last_updated??c.last_changed??""),p=c.a??c.attributes;p&&"hvac_action"in p&&(l=p.hvac_action);let m=c.s??c.state??"",h=l==="heating"&&!Bt.includes(m)&&m!=="off";o!==null&&i&&r(o,d),o=d,i=h}return o!==null&&i&&r(o,n),{days:s,rows:t.length}}function Hn(t,e){return Array.from({length:7},(n,s)=>{let r=T(e,s-6);return{date:r,ms:t.days[g(r)]??0}})}async function On(t,e,n){let s=js(n),r=await t.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[e],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return Bs(r[e]??[],s,n)}var Ks=600*1e3,Ws=3600*1e3;function Nn(t,e){let n=t.stats[e];!t.hass||n&&(n.loading||Date.now()-n.at<Ks)||(t.stats[e]={...n,loading:!0,at:n?.at??0},On(t.hass,e,Date.now()).then(s=>{t.stats[e]={loading:!1,at:Date.now(),stats:s},t.requestUpdate()},s=>{t.stats[e]={loading:!1,at:Date.now(),error:L(s)},t.requestUpdate()}))}function Mn(t,e){let n=t.stats[e];if(n?.error)return a`<div class="stats sub">🔥 Heizdauer nicht verfügbar (${n.error})</div>`;let s=n?.stats;if(!s)return a`<div class="stats sub">🔥 Heizdauer wird geladen …</div>`;if(!s.rows)return a`<div class="stats sub">
      🔥 Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let r=Hn(s,t.now),o=Math.max(...r.map(d=>d.ms),Ws),i=r.reduce((d,p)=>d+p.ms,0),l=I({t:"00:00",temp:22},t.scheme),c=r[r.length-1]?.ms??0;return a`<div class="stats">
    <div class="stxt">
      🔥 Heizdauer heute <b>${ve(c)}</b> · 7 Tage <b>${ve(i)}</b>
      <span class="sub">(Ø ${ve(i/7)}/Tag)</span>
    </div>
    <div class="sbars">
      ${r.map((d,p)=>{let m=Math.round(d.ms/o*100);return a`<div
          class="sbar"
          title="${W[x(d.date)]}, ${_(d.date)}: ${ve(d.ms)}"
        >
          <div
            class="sfill ${p===6?"today":""}"
            style="height:${Math.max(m,d.ms?4:0)}%;background:${l}"
          ></div>
          <span>${w[x(d.date)]}</span>
        </div>`})}
    </div>
  </div>`}function ut(t){return t==null?null:typeof t=="number"?{t:"00:00",temp:t}:{t:"00:00",preset:t}}function Fs(t,e){if(t===null)return"bis Zurücksetzen";let n=C(t);return`bis ${g(n)===g(e)?"":`${w[x(n)]} `}${D(t)}`}function Un(t,e){let{now:n,presetTemps:s}=e;if(!t)return e.hasPlan?{}:{badge:{kind:"muted",text:"kein Plan"}};switch(t.status){case"offline":return{badge:{kind:"offline",text:`⚠ nicht erreichbar seit ${oe(e.offlineSince??t.timestamp,n)}`}};case"no_plan":return{badge:{kind:"muted",text:"kein Plan"}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{badge:{kind:"boost",text:`🚀 Boost bis ${D(t.until??"")}`},reset:"Beenden"};case"manual":return{badge:{kind:"hand",text:`✋ Manuell ${Fs(t.until,n)}`},reset:"Zurück zum Plan"};case"absence":{let r=ut(t.target);return{badge:{kind:"away",text:`🧳 bis ${hn(t.until??"")}`},current:{slot:r,label:`${y(t.target)}°`}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let r=ut(t.target),o={current:{slot:r,label:R(r,s)}};if(t.next_at){let i=C(t.next_at),l=lt(i,n)>0?`${w[x(i)]} `:"ab ";o.next=`→ ${l}${D(t.next_at)} ${R(ut(t.next_target),s)}`}return o}}}var Ln={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},jn=t=>(...e)=>({_$litDirective$:t,values:e}),Be=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,n,s){this._$Ct=e,this._$AM=n,this._$Ci=s}_$AS(e,n){return this.update(e,n)}update(e,n){return this.render(...n)}};var Bn="important",Ys=" !"+Bn,mt=jn(class extends Be{constructor(t){if(super(t),t.type!==Ln.ATTRIBUTE||t.name!=="style"||t.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(t){return Object.keys(t).reduce((e,n)=>{let s=t[n];return s==null?e:e+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(t,[e]){let{style:n}=t.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(e)),this.render(e);for(let s of this.ft)e[s]==null&&(this.ft.delete(s),s.includes("-")?n.removeProperty(s):n[s]=null);for(let s in e){let r=e[s];if(r!=null){this.ft.add(s);let o=typeof r=="string"&&r.endsWith(Ys);s.includes("-")||o?n.setProperty(s,o?r.slice(0,-11):r,o?Bn:""):n[s]=r}}return U}});var ht=t=>`${t/1440*100}%`,qs=[3,6,9,12,15,18,21],Vs=t=>Math.max(200,t-(t<560?76:110));function gt(t,e,n,s,{live:r,grid:o}){let i=t.now,l=mn(i),c=t.scheme,d=t.presetTemps(e),p=Vs(t.width),m=Y(t.absences(e)??[],i),h=F(i),b=r&&m.some(f=>f.start<=h&&h<f.end),v=vn(n,s,t.holidays).map(f=>{let k=(f.to-f.from)/1440*100,N=k/100*p,j=R(f.slot,d),B=r&&!b&&l>=f.from&&l<f.to,ie=Vt(f.slot,d).find(ss=>it(ss,N))??"",ae=f.from>0&&o&&it("00:00",N,5.6)?re(f.from):"",$t=B&&f.slot?I(f.slot,c):J(f.slot,c),wt=ge($t),ts=["seg",f.slot?"":"none",f.slot&&A(f.slot)?"pre":"",wt==="#fff"?"":"dark",r?B?"cur":"rest":""].join(" "),ns=f.to===1440?"24:00":re(f.to);return a`<div
      class=${ts}
      style=${mt({left:ht(f.from),width:`${k}%`,background:$t,color:wt})}
      title="${re(f.from)}–${ns} · ${j}${B?" (jetzt)":""}"
    >
      ${ie?a`<span class="sl"
              >${ae?a`<small>${ae}</small>`:u}<b>${ie}</b></span
            >`:u}
    </div>`}),S=m.map(f=>{let k=Le(f,s);if(!k)return u;let N=(k.to-k.from)/1440*100,j=we(f,e),B=r&&f.start<=h&&h<f.end,ie=B?I({t:"00:00",temp:j},c):J({t:"00:00",temp:j},c),ae=ge(ie);return a`<div
      class="seg uov ${ae==="#fff"?"":"dark"} ${B?"cur":""}"
      style=${mt({left:ht(k.from),width:`${N}%`,backgroundColor:ie,color:ae})}
      title="🧳 ${f.name||"Abwesenheit"} · ${y(j)} °C"
    >
      ${N>9?a`<span>🧳 ${y(j)}°</span>`:u}
    </div>`});return a`<div class="bar ${r?"live":""} ${o?"big":""}">
    ${v}${S}
    ${o?qs.map(f=>a`<i class="gl ${f%6?"":"maj"}" style="left:${f/24*100}%"></i>`):u}
    ${r?a`<div class="now" style="left:${ht(l)}"></div>`:u}
  </div>`}function ft(t){return a`<div class="row ruler ${t?"top":""}">
    <span class="dn"></span>
    <div class="ticks2">
      ${Array.from({length:9},(e,n)=>a`<span class="${n%2?"minor":""}" style="left:${n/8*100}%"
            >${$(n*3)}</span
          >`)}
    </div>
  </div>`}function Zs(t,e){return a`<span class="curpill" style="background:${e};color:${ge(e)}">${t}</span>`}function Gs(t,e){let n=t.data;if(!n||!t.hass?.states[e])return a``;let s=Un(n.decisions[e],{hasPlan:!!n.rooms[e],offlineSince:n.thermostats_offline[e],now:t.now,presetTemps:t.presetTemps(e)}),r=s.reset?a`<button
        class="link"
        @click=${()=>{t.run(()=>t.api.resetOverride(e),e)}}
      >
        ${s.reset}
      </button>`:u;return a`${s.badge?a`<span class="badge ${s.badge.kind}">${s.badge.text}</span>`:u}${r}${s.current?Zs(s.current.label,I(s.current.slot,t.scheme)):u}${s.next?a`<span class="sub">${s.next}</span>`:u}`}var Kn=(t,e)=>t.data?.decisions[e]?.can_boost??!1;function Js(t,e){let n=t.hass?.states[e],s=De(t.hass,e),r=t.presetTemps(e),o=n?.attributes.preset_mode??"none",i=t.data?.settings.boost_minutes??30,l=c=>{let d=Number(n?.attributes.temperature);if(Number.isNaN(d))return;let p=Math.max(t.config.min_temp,Math.min(t.config.max_temp,Math.round((d+c)*10)/10));t.run(()=>t.api.setTemperature(e,p))};return a`<div class="nowctl">
    <span class="lbl">Jetzt manuell:</span>
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${()=>{l(-t.config.step)}}
      >
        −
      </button>
      <span class="tnow"
        ><span class="live-tgt">${y(n?.attributes.temperature)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${()=>{l(t.config.step)}}
      >
        +
      </button>
    </div>
    ${s.length?a`<select
            aria-label="Preset"
            @change=${c=>{let d=c.target;d.blur(),t.run(()=>t.api.setPreset(e,d.value))}}
          >
            ${["none",...s].map(c=>a`<option value=${c} ?selected=${o===c}>
                  ${c==="none"?ne(c):R({t:"",preset:c},r)}
                </option>`)}
          </select>`:u}
    ${Kn(t,e)?a`<button
            class="chip"
            @click=${()=>{t.run(()=>t.api.boost(e),e)}}
          >
            🚀 Boost ${i.toFixed(0)} min
          </button>`:u}
  </div>`}function Is(t,e,n,s){let r=t.now,o=t.edit[e],i=t.data?.rooms[e],l=!!t.drafts[e],c=i?Y(t.data?.absences??[],r):[],d=T(r,1),p=t.busy[e]??!1;return a`<div class="week">
    ${Mn(t,e)} ${Js(t,e)} ${ft(!0)}
    ${w.map((m,h)=>{let b=H(h,r),v=g(b),S=h===x(r),f=n.exceptions[v]!==void 0,k=ye(b,t.holidays),N=!!o&&o.day===h&&(o.date===null||o.date===v),j=c.some(B=>Le(B,b));return a`<div
          class="row ${S?"today":""} ${N?"sel":""} ${f?"hasex":""} ${k&&!f?"hol":""}"
          @click=${()=>{N?(t.edit[e]=null,t.requestUpdate()):t.openEdit(e,h,f?v:null)}}
        >
          <span
            class="dn"
            title="${W[h]}, ${_(b)}${f?" – Ausnahme":""}${k?` – ${k}`:""}"
            >${m}<small>${b.getDate()}.</small>${f?"★":k?"🎉":""}${j?"🧳":""}</span
          >${gt(t.timeline,e,n,b,{live:S,grid:!0})}
        </div>
        ${N?dt(t,e,n):u}`})}
    ${ft(!1)} ${Pn(t,e,n)}
    <div class="actions">
      <button
        class="ghost"
        @click=${()=>{t.openEdit(e,x(r),g(r))}}
      >
        ${n.exceptions[g(r)]?"★ ":""}Nur heute anpassen
      </button>
      <button
        class="ghost"
        @click=${()=>{t.openEdit(e,x(d),g(d))}}
      >
        ${n.exceptions[g(d)]?"★ ":""}Nur morgen anpassen
      </button>
      <select
        aria-label="Wochenplan übernehmen"
        @change=${m=>{let h=m.target;h.value&&(t.draft(e).days=structuredClone(t.plan(h.value).days)),h.value="",t.requestUpdate()}}
      >
        <option value="">Wochenplan übernehmen von …</option>
        ${s.filter(m=>m!==e).map(m=>a`<option value=${m}>${t.name(m)}</option>`)}
      </select>
      <span class="spacer"></span>
      ${i&&t.isAdmin?a`<button
              class="ghost danger"
              @click=${()=>{confirm(`Plan für ${t.name(e)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`)&&(delete t.drafts[e],t.save(e,null))}}
            >
              Plan löschen
            </button>`:u}
      ${l?a`<button
              class="ghost"
              @click=${()=>{delete t.drafts[e],t.edit[e]=null,t.requestUpdate()}}
            >
              Verwerfen
            </button>`:u}
      <button
        class="primary savebtn"
        ?disabled=${!(l||!i)||p}
        @click=${()=>{t.save(e,t.drafts[e]??n)}}
      >
        ${p?"Speichert …":i?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}function Wn(t,e,n){let s=t.hass?.states[e];if(!s||!t.data)return a``;let r=t.data.rooms[e],o=t.plan(e),i=!!t.drafts[e],l=!!t.expanded[e],c=t.now,d=r?.enabled??!1,p=s.attributes.hvac_action==="heating",m=s.attributes.preset_mode??"none",h=o.exceptions[g(c)]!==void 0,b=ye(c,t.holidays),v=t.data.settings.boost_minutes,S=()=>{t.expanded[e]=!l,t.requestUpdate()};return a`<div
    class="room ${l?"open":""} ${r&&!d?"paused":""}"
    data-room=${e}
  >
    <div class="head">
      <div class="title" @click=${S}>
        <span class="act ${p?"heating":""}">🔥</span>
        <div class="tt">
          <div class="name">
            ${t.name(e)}${i?a` <span class="badge warn">ungespeichert</span>`:u}${h?a` <span class="badge ex">★ heute geändert</span>`:b&&r?a` <span class="badge ex">🎉 ${b}</span>`:u}${s.attributes.window_open?a` <span class="badge win">🪟 Fenster offen</span>`:u}
          </div>
          <div class="status">${Gs(t,e)}</div>
        </div>
      </div>
      <div class="temps" @click=${S}>
        <span class="big">${y(s.attributes.current_temperature)}°</span>
        <span class="sub"
          >Soll
          ${y(s.attributes.temperature)}°${m!=="none"?` · ${ne(m)}`:""}</span
        >
      </div>
      ${Kn(t,e)?a`<button
              class="icon boostbtn head-only"
              title="Boost für ${v.toFixed(0)} min"
              aria-label="Boost"
              @click=${()=>{t.run(()=>t.api.boost(e),e)}}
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
        @click=${()=>{let f=t.stored(e);if(!f)return;f.enabled=!f.enabled;let k=t.drafts[e];k&&(k.enabled=f.enabled),t.save(e,f)}}
      >
        <span></span>
      </button>
      <button class="icon chev" aria-label=${l?"zuklappen":"aufklappen"} @click=${S}>
        ${l?"▴":"▾"}
      </button>
    </div>
    ${l?Is(t,e,o,n):a`<div class="mini" @click=${S}>
            ${gt(t.timeline,e,o,c,{live:!0,grid:!1})}
          </div>`}
  </div>`}var Ke=t=>typeof t=="object"&&t!==null&&!Array.isArray(t);function Fn(t){if("heizplan_backup"in t&&Ke(t.plans))return{kind:"legacy",rooms:Object.keys(t.plans).filter(n=>n.startsWith("climate.")),time:typeof t.zeit=="string"?t.zeit:null};let e="version"in t&&Ke(t.data)?t.data:t;return Ke(e.rooms)?{kind:"export",rooms:Object.keys(e.rooms),time:null}:null}function Yn(t){try{let e=JSON.parse(t);return Ke(e)?e:null}catch{return null}}function Xs(t){let e=Yn(t.trim());if(e){let n=Fn(e);return n?{...n,payload:{data:e}}:null}for(let n of t.split(/\r?\n/).reverse()){let s=n.indexOf("{");if(s<0)continue;let r=Yn(n.slice(s)),o=r?Fn(r):null;if(o)return{...o,payload:{text:t}}}return null}async function qn(t,e){try{let n=await t.api.exportData(),s=JSON.stringify(n,null,e?void 0:2);if(e)try{await navigator.clipboard.writeText(s),t.info="Sicherung in die Zwischenablage kopiert."}catch{t.showPaste=!0,t.pasteText=s,t.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/json"})),r.download=`heizplan-sicherung-${g(t.now)}.json`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(r.href),r.remove()},1e3),t.info="Sicherung exportiert."}}catch(n){t.error=`Export fehlgeschlagen: ${L(n)}`}t.requestUpdate()}function Vn(t,e){t.importPreview=Xs(e),t.importSettings=!0,t.error=t.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",t.requestUpdate()}async function Qs(t){let e=t.importPreview;if(e){t.importing=!0,t.requestUpdate();try{let n=await t.api.importData(e.payload,t.importSettings);t.info=`${n.rooms} Pläne wiederhergestellt${n.warnings.length?` (${n.warnings.join("; ")})`:""}.`,t.importPreview=null,t.drafts={}}catch(n){t.error=`Import fehlgeschlagen: ${L(n)}`}t.importing=!1,t.requestUpdate()}}var Zn="/config/heizplan_backup",bt=`${Zn}/heizplan_sicherung.log`;async function er(t){try{let e=await t.api.backup();t.info=`${e} Pläne in die Sicherungsdatei geschrieben.`}catch(e){t.error=`Sichern fehlgeschlagen: ${L(e)}`}t.requestUpdate()}async function tr(t){try{await navigator.clipboard.writeText(bt),t.info="Pfad kopiert."}catch{t.info=`Kopieren nicht erlaubt – Pfad: ${bt}`}t.requestUpdate()}function nr(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function sr(t){return a`<div class="setup">
    <b>Noch keine Sicherungsdatei eingerichtet.</b> So geht's (einmalig):
    <ol>
      <li>
        In <code>configuration.yaml</code> unter <code>homeassistant:</code> eintragen (eigener
        Ordner, nie unter <code>/config/www</code>) und Home Assistant
        <b>neu starten</b>:<br /><code
          >allowlist_external_dirs:<br />&nbsp;&nbsp;- ${Zn}</code
        >
      </li>
      <li>
        Integration <b>„File“</b> hinzufügen → <b>„Einrichten eines Benachrichtigungsdienstes“</b>
      </li>
      <li>
        Dateipfad: <code>${bt}</code>
        <button class="link" @click=${()=>{tr(t)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${t.isAdmin?a`<button class="primary small" @click=${nr}>
            File-Integration hinzufügen
          </button>`:u}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </div>`}function rr(t){if(!t)return"noch keine seit dem Start";let e=C(t);return Number.isNaN(e.getTime())?t:`${_(e)}${e.getFullYear()} ${D(t)}`}function Gn(t,e,n){let s=t.importPreview,r=new Set(t.entities),o=t.hass?ln(t.hass):[],i="";if(s?.time){let l=C(s.time);i=Number.isNaN(l.getTime())?s.time:` vom ${_(l)}${l.getFullYear()} ${D(s.time)}`}return a`
    <div class="chips">
      <button class="chip" @click=${()=>{qn(t,!1)}}>⬇ Exportieren</button>
      <button class="chip" @click=${()=>{qn(t,!0)}}>⧉ Kopieren</button>
      ${t.isAdmin?a`<label class="chip filebtn"
              >⬆ Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${l=>{let c=l.target,d=c.files?.[0];c.value="",d&&d.text().then(p=>{Vn(t,p)})}}
            /></label>`:u}
    </div>
    ${t.isAdmin?a`<details ?open=${t.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export, Sicherungs-JSON oder Inhalt der Sicherungsdatei"
              .value=${t.pasteText}
              @input=${l=>{t.pasteText=l.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Vn(t,t.pasteText)}}
            >
              Prüfen
            </button>
          </details>`:u}
    ${s?a`<div class="imp">
            <div><b>${s.rooms.length} Pläne</b>${i}</div>
            <div class="chips">
              ${s.rooms.map(l=>a`<span
                    class="chip ${r.has(l)?"":"missing"}"
                    title=${r.has(l)?"":"Thermostat aktuell nicht gefunden – wird trotzdem übernommen"}
                    >${r.has(l)?t.name(l):l}</span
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
                @click=${()=>{Qs(t)}}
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
          </div>`:u}
    <div class="srow">
      <span>Automatisch in Datei sichern</span
      >${O(t,"backup","Automatisch in Datei sichern")}
    </div>
    ${o.length?a`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${Q(t,"backup_target",o,"– bitte wählen –")}
          </div>`:sr(t)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${rr(e.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!t.isAdmin||!n.backup_target||e.mode!=="control"}
        title=${e.mode==="control"?"":"Im Beobachtungsmodus sichert das YAML-Paket."}
        @click=${()=>{er(t)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${e.mode!=="control"?"Im Beobachtungsmodus sichert das YAML-Paket. ":n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var or={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function ir(t,e,n){let s=r=>r?"an":"aus";switch(t){case"abw":return`${s(e.presence_auto)} · ${e.away_delay_minutes} min`;case"man":return or[e.override_mode]??`${y(e.override_hours)} h`;case"pre":return e.preheat?`an · ${y(e.preheat_km)} km`:"aus";case"win":{let r=[e.window_notice?"Fenster":"",e.outage_notice?"Ausfall":""].filter(Boolean);return r.length?r.join(" · "):"aus"}case"ft":return e.holidays?`an · wie ${w[e.holiday_weekday]??""}`:"aus";case"boost":return`${e.boost_minutes} min`;case"bak":return e.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function ar(t,e){return t.groups[e]??=t.width>=600,t.groups[e]}function q(t,e,n,s,r){let o=ar(t,n);return a`<div class="sgroup ${o?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${o?"true":"false"}
      @click=${()=>{t.groups[n]=!o,t.requestUpdate()}}
    >
      <span>${s}</span><span class="sinfo">${ir(n,e.settings,e.order)}</span
      ><span class="gchev">▾</span>
    </button>
    <div class="sbody">${r}</div>
  </div>`}function lr(t,e){let n=t.hass,s=n?Oe(n):[],r=e.persons.filter(l=>s.includes(l)),o=r.length?r:s,i=l=>{let c=o.includes(l)?o.filter(d=>d!==l):[...o,l];c.length&&X(t,{persons:c.length===s.length?[]:c})};return a`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${O(t,"presence_auto","Abwesenheit automatisch erkennen")}
    </div>
    <div class="srow col ${e.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${s.length?s.map(l=>{let c=o.includes(l);return a`<button
                  class="chip person ${c?"on":""}"
                  title=${c?"zählt für Abwesenheit":"wird ignoriert"}
                  ?disabled=${!t.isAdmin}
                  @click=${()=>{i(l)}}
                >
                  <span class="pdot ${n?.states[l]?.state==="home"?"home":""}"></span>${n?.states[l]?.attributes.friendly_name??l}
                </button>`}):a`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${r.length?u:a`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${e.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${P(t,"away_delay_minutes","min",5,0,240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${je(t,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${e.away_mode==="temperature"?a`<div class="srow">
            <span>Absenktemperatur</span>${P(t,"away_temperature","°C",.5,5,22)}
          </div>`:u}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function cr(t,e){return a`
    <div class="srow col">
      <span>Gilt</span>${je(t,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${e.override_mode==="duration"?a`<div class="srow">
            <span>Dauer</span>${P(t,"override_hours","h",.5,.5,48)}
          </div>`:u}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function pr(t,e){let n=t.hass,s=n?nn(n):[],r=s.map(c=>({value:c,label:n?.states[c]?.attributes.friendly_name??c})),o=n?.states[e.preheat_sensor],i=e.preheat_sensor?e.preheat_direction_sensor:"",l=n?.states[i]?.state;return a`
    <div class="srow">
      <span>Aktiv</span>${O(t,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${e.presence_auto?u:a`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`}
    <div class="srow col ${e.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${Q(t,"preheat_sensor",r,"– bitte wählen –")}
      ${o?a`<span class="sub"
              >Nächste Person: ${o.state} ${o.attributes.unit_of_measurement??""} ·
              ${qt[l??""]??l??"–"}</span
            >`:s.length?u:a`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${i?a`<span class="sub">Richtung: <code>${i}</code></span>`:u}
    </div>
    <div class="srow ${e.preheat?"":"dim"}">
      <span>Heizen ab</span>${P(t,"preheat_km","km",.5,.5,50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function dr(t,e){let n=t.hass,s=n?rn(n):[],r=n?on(n):[],o=n?.states[e.outdoor_sensor],i=o?e.outdoor_sensor.startsWith("weather.")?o.attributes.temperature:o.state:void 0;return a`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${Q(t,"notify_action",n?sn(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(l=>{let c=e.notify_entities.includes(l.value);return a`<button
                  class="chip ${c?"on":""}"
                  ?disabled=${!t.isAdmin}
                  @click=${()=>{X(t,{notify_entities:c?e.notify_entities.filter(d=>d!==l.value):[...e.notify_entities,l.value]})}}
                >
                  ${l.label}
                </button>`}):a`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">🪟 Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${O(t,"window_notice","Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${e.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${P(t,"window_minutes","min",1,1,120)}
    </div>
    <div class="srow ${e.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span
      >${P(t,"window_snooze_minutes","min",5,5,120)}
    </div>
    <div class="srow col ${e.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${Q(t,"outdoor_sensor",r,"keine – immer melden")}
      ${i!==void 0?a`<span class="sub">aktuell ${y(Number(i))} °C</span>`:u}
    </div>
    ${e.outdoor_sensor?a`<div class="srow ${e.window_notice?"":"dim"}">
            <span>Nur melden unter</span
            >${P(t,"window_outdoor_max","°C",1,-20,30)}
          </div>`:u}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">⚠ Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${O(t,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${e.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${P(t,"outage_minutes","min",15,15,720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function ur(t,e){let n=e.settings,s=t.hass?an(t.hass):[],r=g(t.now),o=Object.entries(e.holidays).filter(([i])=>i>=r).sort(([i],[l])=>i.localeCompare(l)).slice(0,4).map(([i,l])=>`${fe(E(i),t.now)} ${l}`).join(" · ");return a`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${O(t,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${Q(t,"holiday_calendar",s,"– bitte wählen –")}
      ${s.length?u:a`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${je(t,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${o?a`<div class="sub">Nächste: ${o}</div>`:u}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function mr(t){return a`
    <div class="srow">
      <span>Dauer</span>${P(t,"boost_minutes","min",5,5,180)}
    </div>
    <div class="srow">
      <span>Temperatur</span>${P(t,"boost_temperature","°C",.5,15,30)}
    </div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function hr(t,e){if(Array.isArray(t.config.entities))return a`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=t.entities,s=(r,o)=>{t.setOrder(yn(n,r,o))};return a`<div class="olist">
      ${n.map((r,o)=>a`<div class="orow">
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
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function Jn(t,e){let n=e.settings;return a`<div class="settings">
    ${t.isAdmin?u:a`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${q(t,e,"abw","Abwesenheit",lr(t,n))}
    ${q(t,e,"man","Manuelle Änderungen",cr(t,n))}
    ${q(t,e,"pre","Vorheizen bei Heimkehr",pr(t,n))}
    ${q(t,e,"win","Benachrichtigungen",dr(t,n))}
    ${q(t,e,"ft","Feiertage",ur(t,e))}
    ${q(t,e,"boost","Boost 🚀",mr(t))}
    ${q(t,e,"ord","Reihenfolge der Räume",hr(t,e))}
    ${q(t,e,"bak","Sicherung",Gn(t,e,n))}
  </div>`}var vt=class{constructor(e,n=Yt){this.hass=e;this.subscribeToServer=n;this.snapshot={error:null};this.listeners=new Set;this.close=null}get current(){return this.snapshot}get listenerCount(){return this.listeners.size}subscribe(e){return this.listeners.add(e),(this.snapshot.state||this.snapshot.error)&&e(this.snapshot),this.connect(),()=>{this.listeners.delete(e),this.listeners.size||this.disconnect()}}connect(){this.close||(this.close=this.subscribeToServer(this.hass(),{update:e=>{this.publish({state:e.state,error:null})},error:e=>{this.publish({state:this.snapshot.state,error:e})}}))}disconnect(){this.close?.(),this.close=null}publish(e){this.snapshot=e;for(let n of[...this.listeners])n(e)}},In=new WeakMap;function Xn(t){let e=In.get(t.connection);return e||(e=new vt(()=>t),In.set(t.connection,e)),e}var Qn=Ye`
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
    overflow-wrap: anywhere;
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
`;var xt="0.1.0",es={title:"Heizplan",min_temp:5,max_temp:30,step:.5},We=class extends z{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...es};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.api=new Ce(()=>this.hass);this.unsubscribe=null;this.signature=[]}static{this.styles=Qn}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...es,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6}}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>{this.requestUpdate()},6e4),this.resizeObserver=new ResizeObserver(n=>{let s=n[0]?.contentRect.width;s&&Math.abs(s-this.width)>1&&(this.width=s)}),this.resizeObserver.observe(this),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=Xn(this.hass).subscribe(n=>{this.connectionError=n.error,n.state&&n.state!==this.data&&(this.data=n.state,this.localOrder&&gr(this.localOrder,n.state.order)&&(this.localOrder=null)),this.requestUpdate()}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let s=this.currentSignature();return!(s.length===this.signature.length&&s.every((r,o)=>r===this.signature[o]))}willUpdate(n){n.has("hass")&&this.hass&&(dn(this.hass.config.time_zone),this.subscribe())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&Nn(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(o=>!!o),s=[...this.entities,...n],r=this.data?.settings;return this.showSettings&&this.hass&&r&&(s.push(...Oe(this.hass),r.preheat_sensor,r.preheat_direction_sensor),s.push(r.outdoor_sensor)),s.filter(Boolean)}get scheme(){return It(this.config.farbschema)}get now(){return un()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){let n=this.data?.settings;return n?.holidays?{dates:new Map(Object.entries(this.data?.holidays??{})),weekday:n.holiday_weekday}:fn}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=Qt(this.hass,this.config);return Array.isArray(this.config.entities)?n:xn(n,this.order,s=>this.name(s))}name(n){return this.hass?en(this.hass,n):n}presetTemps(n){return this.hass?tn(this.hass,n):{}}get timeline(){return{now:this.now,scheme:this.scheme,width:this.width,holidays:this.holidays,presetTemps:n=>this.presetTemps(n),absences:n=>this.data?.rooms[n]?this.data.absences:null}}stored(n){let s=this.data?.rooms[n];return s?ct(s,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Ne()}draft(n){return this.drafts[n]??=xe(this.plan(n)),this.drafts[n]}editSlots(n){let s=this.edit[n],r=this.draft(n);return s?s.date?(r.exceptions[s.date]??=xe($e(r,E(s.date),this.holidays)),r.exceptions[s.date]??[]):r.days[s.day]??[]:[]}openEdit(n,s,r){this.expanded[n]=!0,this.edit[n]={day:s,date:r},this.copyTargets[n]=new Set,r&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return g(H(n,this.now))}async run(n,s){s&&(this.busy[s]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(r){return this.error=`Fehlgeschlagen: ${L(r)}`,!1}finally{s&&(this.busy[s]=!1),this.requestUpdate()}}async save(n,s){await this.run(()=>s?this.api.setPlan(n,ct(s,this.now)):this.api.deletePlan(n),n)&&(delete this.drafts[n],s||(this.edit[n]=null),this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,s=n?Ft(n)?this.renderBody(n):a`<div class="alert">
            Die Karte passt nicht zur Version der Integration (Schnittstelle ${n.api_version},
            erwartet ${1}). Seite neu laden – in der App: Einstellungen → Companion App →
            Frontend-Cache zurücksetzen.
          </div>`:a`<div class="hint pad">${this.connectionError??"Verbinde mit Heizplan …"}</div>`;return a`<ha-card>
      ${En(this)} ${s}
      <div class="foot">
        heizplan-card ${xt}${n?` · Integration ${n.version}`:""}
      </div>
    </ha-card>`}renderBody(n){let s=this.entities;return a`
      ${this.showAbsences?kn(this,n):u}
      ${this.showSettings?Jn(this,n):u} ${Tn(this,n)}
      ${s.length?s.map(r=>Wn(this,r,s)):a`<div class="hint pad">
              Keine Better-Thermostat-Entitäten gefunden. Mit <code>all_climate: true</code> werden
              alle Thermostate angezeigt.
            </div>`}
    `}};function gr(t,e){return t.length===e.length&&t.every((n,s)=>n===e[s])}var fr=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Re).map(([t,e])=>({value:t,label:e.name}))}}}],br={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},yt=class extends z{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(e){this.config=e}render(){return!this.hass||!this.config?u:a`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${fr}
      .computeLabel=${e=>br[e.name]??e.name}
      @value-changed=${e=>{let n={...e.detail.value};for(let[s,r]of Object.entries(n))(r===""||Array.isArray(r)&&!r.length)&&delete n[s];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",yt);customElements.get("heizplan-card")||(customElements.define("heizplan-card",We),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${xt} `,"background:#ff6f00;color:#fff;font-weight:700",""));
