/* heizplan-card 0.1.0 – built from frontend/, do not edit */
var Ae=globalThis,Ee=Ae.ShadowRoot&&(Ae.ShadyCSS===void 0||Ae.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Fe=Symbol(),_t=new WeakMap,ce=class{constructor(t,n,s){if(this._$cssResult$=!0,s!==Fe)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=n}get styleSheet(){let t=this.o,n=this.t;if(Ee&&t===void 0){let s=n!==void 0&&n.length===1;s&&(t=_t.get(n)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&_t.set(n,t))}return t}toString(){return this.cssText}},St=e=>new ce(typeof e=="string"?e:e+"",void 0,Fe),qe=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((s,r,o)=>s+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+e[o+1],e[0]);return new ce(n,e,Fe)},kt=(e,t)=>{if(Ee)e.adoptedStyleSheets=t.map(n=>n instanceof CSSStyleSheet?n:n.styleSheet);else for(let n of t){let s=document.createElement("style"),r=Ae.litNonce;r!==void 0&&s.setAttribute("nonce",r),s.textContent=n.cssText,e.appendChild(s)}},Ve=Ee?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let n="";for(let s of t.cssRules)n+=s.cssText;return St(n)})(e):e;var{is:ns,defineProperty:ss,getOwnPropertyDescriptor:rs,getOwnPropertyNames:os,getOwnPropertySymbols:is,getPrototypeOf:as}=Object,Ce=globalThis,At=Ce.trustedTypes,ls=At?At.emptyScript:"",cs=Ce.reactiveElementPolyfillSupport,pe=(e,t)=>e,Ze={toAttribute(e,t){switch(t){case Boolean:e=e?ls:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},Ct=(e,t)=>!ns(e,t),Et={attribute:!0,type:String,converter:Ze,reflect:!1,useDefault:!1,hasChanged:Ct};Symbol.metadata??=Symbol("metadata"),Ce.litPropertyMetadata??=new WeakMap;var M=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,n=Et){if(n.state&&(n.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((n=Object.create(n)).wrapped=!0),this.elementProperties.set(t,n),!n.noAccessor){let s=Symbol(),r=this.getPropertyDescriptor(t,s,n);r!==void 0&&ss(this.prototype,t,r)}}static getPropertyDescriptor(t,n,s){let{get:r,set:o}=rs(this.prototype,t)??{get(){return this[n]},set(i){this[n]=i}};return{get:r,set(i){let l=r?.call(this);o?.call(this,i),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Et}static _$Ei(){if(this.hasOwnProperty(pe("elementProperties")))return;let t=as(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(pe("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(pe("properties"))){let n=this.properties,s=[...os(n),...is(n)];for(let r of s)this.createProperty(r,n[r])}let t=this[Symbol.metadata];if(t!==null){let n=litPropertyMetadata.get(t);if(n!==void 0)for(let[s,r]of n)this.elementProperties.set(s,r)}this._$Eh=new Map;for(let[n,s]of this.elementProperties){let r=this._$Eu(n,s);r!==void 0&&this._$Eh.set(r,n)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let n=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let r of s)n.unshift(Ve(r))}else t!==void 0&&n.push(Ve(t));return n}static _$Eu(t,n){let s=n.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,n=this.constructor.elementProperties;for(let s of n.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return kt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,n,s){this._$AK(t,s)}_$ET(t,n){let s=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,s);if(r!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:Ze).toAttribute(n,s.type);this._$Em=t,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(t,n){let s=this.constructor,r=s._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let o=s.getPropertyOptions(r),i=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:Ze;this._$Em=r;let l=i.fromAttribute(n,o.type);this[r]=l??this._$Ej?.get(r)??l,this._$Em=null}}requestUpdate(t,n,s,r=!1,o){if(t!==void 0){let i=this.constructor;if(r===!1&&(o=this[t]),s??=i.getPropertyOptions(t),!((s.hasChanged??Ct)(o,n)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(i._$Eu(t,s))))return;this.C(t,n,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,n,{useDefault:s,reflect:r,wrapped:o},i){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,i??n??this[t]),o!==!0||i!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(n=void 0),this._$AL.set(t,n)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(n){Promise.reject(n)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[r,o]of s){let{wrapped:i}=o,l=this[r];i!==!0||this._$AL.has(r)||l===void 0||this.C(r,void 0,o,l)}}let t=!1,n=this._$AL;try{t=this.shouldUpdate(n),t?(this.willUpdate(n),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(n)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(n)}willUpdate(t){}_$AE(t){this._$EO?.forEach(n=>n.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(n=>this._$ET(n,this[n])),this._$EM()}updated(t){}firstUpdated(t){}};M.elementStyles=[],M.shadowRootOptions={mode:"open"},M[pe("elementProperties")]=new Map,M[pe("finalized")]=new Map,cs?.({ReactiveElement:M}),(Ce.reactiveElementVersions??=[]).push("2.1.2");var tt=globalThis,Tt=e=>e,Te=tt.trustedTypes,Rt=Te?Te.createPolicy("lit-html",{createHTML:e=>e}):void 0,Nt="$lit$",B=`lit$${Math.random().toFixed(9).slice(2)}$`,Mt="?"+B,ps=`<${Mt}>`,G=document,ue=()=>G.createComment(""),me=e=>e===null||typeof e!="object"&&typeof e!="function",nt=Array.isArray,ds=e=>nt(e)||typeof e?.[Symbol.iterator]=="function",Ge=`[ 	
\f\r]`,de=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Pt=/-->/g,zt=/>/g,V=RegExp(`>|${Ge}(?:([^\\s"'>=/]+)(${Ge}*=${Ge}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Dt=/'/g,Ht=/"/g,Ut=/^(?:script|style|textarea|title)$/i,st=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),a=st(1),$r=st(2),yr=st(3),U=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Ot=new WeakMap,Z=G.createTreeWalker(G,129);function Lt(e,t){if(!nt(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return Rt!==void 0?Rt.createHTML(t):t}var us=(e,t)=>{let n=e.length-1,s=[],r,o=t===2?"<svg>":t===3?"<math>":"",i=de;for(let l=0;l<n;l++){let c=e[l],d,p,m=-1,g=0;for(;g<c.length&&(i.lastIndex=g,p=i.exec(c),p!==null);)g=i.lastIndex,i===de?p[1]==="!--"?i=Pt:p[1]!==void 0?i=zt:p[2]!==void 0?(Ut.test(p[2])&&(r=RegExp("</"+p[2],"g")),i=V):p[3]!==void 0&&(i=V):i===V?p[0]===">"?(i=r??de,m=-1):p[1]===void 0?m=-2:(m=i.lastIndex-p[2].length,d=p[1],i=p[3]===void 0?V:p[3]==='"'?Ht:Dt):i===Ht||i===Dt?i=V:i===Pt||i===zt?i=de:(i=V,r=void 0);let f=i===V&&e[l+1].startsWith("/>")?" ":"";o+=i===de?c+ps:m>=0?(s.push(d),c.slice(0,m)+Nt+c.slice(m)+B+f):c+B+(m===-2?l:f)}return[Lt(e,o+(e[n]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},he=class e{constructor({strings:t,_$litType$:n},s){let r;this.parts=[];let o=0,i=0,l=t.length-1,c=this.parts,[d,p]=us(t,n);if(this.el=e.createElement(d,s),Z.currentNode=this.el.content,n===2||n===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=Z.nextNode())!==null&&c.length<l;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(Nt)){let g=p[i++],f=r.getAttribute(m).split(B),v=/([.?@])?(.*)/.exec(g);c.push({type:1,index:o,name:v[2],strings:f,ctor:v[1]==="."?Xe:v[1]==="?"?Ie:v[1]==="@"?Qe:ne}),r.removeAttribute(m)}else m.startsWith(B)&&(c.push({type:6,index:o}),r.removeAttribute(m));if(Ut.test(r.tagName)){let m=r.textContent.split(B),g=m.length-1;if(g>0){r.textContent=Te?Te.emptyScript:"";for(let f=0;f<g;f++)r.append(m[f],ue()),Z.nextNode(),c.push({type:2,index:++o});r.append(m[g],ue())}}}else if(r.nodeType===8)if(r.data===Mt)c.push({type:2,index:o});else{let m=-1;for(;(m=r.data.indexOf(B,m+1))!==-1;)c.push({type:7,index:o}),m+=B.length-1}o++}}static createElement(t,n){let s=G.createElement("template");return s.innerHTML=t,s}};function te(e,t,n=e,s){if(t===U)return t;let r=s!==void 0?n._$Co?.[s]:n._$Cl,o=me(t)?void 0:t._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(e),r._$AT(e,n,s)),s!==void 0?(n._$Co??=[])[s]=r:n._$Cl=r),r!==void 0&&(t=te(e,r._$AS(e,t.values),r,s)),t}var Je=class{constructor(t,n){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=n}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:n},parts:s}=this._$AD,r=(t?.creationScope??G).importNode(n,!0);Z.currentNode=r;let o=Z.nextNode(),i=0,l=0,c=s[0];for(;c!==void 0;){if(i===c.index){let d;c.type===2?d=new ge(o,o.nextSibling,this,t):c.type===1?d=new c.ctor(o,c.name,c.strings,this,t):c.type===6&&(d=new et(o,this,t)),this._$AV.push(d),c=s[++l]}i!==c?.index&&(o=Z.nextNode(),i++)}return Z.currentNode=G,r}p(t){let n=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,n),n+=s.strings.length-2):s._$AI(t[n])),n++}},ge=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,n,s,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=t,this._$AB=n,this._$AM=s,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,n=this._$AM;return n!==void 0&&t?.nodeType===11&&(t=n.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,n=this){t=te(this,t,n),me(t)?t===u||t==null||t===""?(this._$AH!==u&&this._$AR(),this._$AH=u):t!==this._$AH&&t!==U&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ds(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==u&&me(this._$AH)?this._$AA.nextSibling.data=t:this.T(G.createTextNode(t)),this._$AH=t}$(t){let{values:n,_$litType$:s}=t,r=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=he.createElement(Lt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===r)this._$AH.p(n);else{let o=new Je(r,this),i=o.u(this.options);o.p(n),this.T(i),this._$AH=o}}_$AC(t){let n=Ot.get(t.strings);return n===void 0&&Ot.set(t.strings,n=new he(t)),n}k(t){nt(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,s,r=0;for(let o of t)r===n.length?n.push(s=new e(this.O(ue()),this.O(ue()),this,this.options)):s=n[r],s._$AI(o),r++;r<n.length&&(this._$AR(s&&s._$AB.nextSibling,r),n.length=r)}_$AR(t=this._$AA.nextSibling,n){for(this._$AP?.(!1,!0,n);t!==this._$AB;){let s=Tt(t).nextSibling;Tt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ne=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,n,s,r,o){this.type=1,this._$AH=u,this._$AN=void 0,this.element=t,this.name=n,this._$AM=r,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=u}_$AI(t,n=this,s,r){let o=this.strings,i=!1;if(o===void 0)t=te(this,t,n,0),i=!me(t)||t!==this._$AH&&t!==U,i&&(this._$AH=t);else{let l=t,c,d;for(t=o[0],c=0;c<o.length-1;c++)d=te(this,l[s+c],n,c),d===U&&(d=this._$AH[c]),i||=!me(d)||d!==this._$AH[c],d===u?t=u:t!==u&&(t+=(d??"")+o[c+1]),this._$AH[c]=d}i&&!r&&this.j(t)}j(t){t===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Xe=class extends ne{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===u?void 0:t}},Ie=class extends ne{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==u)}},Qe=class extends ne{constructor(t,n,s,r,o){super(t,n,s,r,o),this.type=5}_$AI(t,n=this){if((t=te(this,t,n,0)??u)===U)return;let s=this._$AH,r=t===u&&s!==u||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==u&&(s===u||r);r&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},et=class{constructor(t,n,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=n,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){te(this,t)}};var ms=tt.litHtmlPolyfillSupport;ms?.(he,ge),(tt.litHtmlVersions??=[]).push("3.3.3");var jt=(e,t,n)=>{let s=n?.renderBefore??t,r=s._$litPart$;if(r===void 0){let o=n?.renderBefore??null;s._$litPart$=r=new ge(t.insertBefore(ue(),o),o,void 0,n??{})}return r._$AI(e),r};var rt=globalThis,D=class extends M{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let n=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=jt(n,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return U}};D._$litElement$=!0,D.finalized=!0,rt.litElementHydrateSupport?.({LitElement:D});var hs=rt.litElementPolyfillSupport;hs?.({LitElement:D});(rt.litElementVersions??=[]).push("4.2.2");var Bt=["unavailable","unknown"];var Kt="heizplan",Wt=2e3,gs=3e4;function L(e){if(e instanceof Error)return e.message;if(typeof e=="object"&&e!==null){let t=e;if(typeof t.message=="string")return t.message;if(typeof t.error?.message=="string")return t.error.message;if(typeof t.code=="string")return t.code}return String(e)}function Yt(e){return e.api_version===1}function Ft(e,t){let n=!1,s=null,r,o=Wt,i=()=>{n||(clearTimeout(r),r=setTimeout(()=>{c()},o),o=Math.min(o*2,gs))},l=d=>{if("stopped"in d){s=null,t.error("Heizplan wird neu geladen …"),i();return}o=Wt,t.update(d)},c=async()=>{try{let d=await e.connection.subscribeMessage(l,{type:"heizplan/subscribe"});if(n){await d().catch(()=>{});return}s=d}catch(d){t.error(L(d)),i()}};return c(),()=>{n=!0,clearTimeout(r);let d=s;s=null,d&&d().catch(()=>{})}}var Re=class{constructor(t){this.hass=t}action(t,n,s){return this.hass().callWS({type:"call_service",domain:t,service:n,service_data:s})}call(t,n={}){return this.action(Kt,t,n)}async callWithResponse(t,n={}){return(await this.hass().callWS({type:"call_service",domain:Kt,service:t,service_data:n,return_response:!0})).response}setPlan(t,n){return this.call("set_plan",{entity_id:t,plan:n})}deletePlan(t){return this.call("delete_plan",{entity_id:t})}boost(t){return this.call("boost",{entity_id:t})}resetOverride(t){return this.call("reset_override",{entity_id:t})}setSettings(t){return this.call("set_settings",{values:t})}setOrder(t){return this.call("set_order",{entity_id:t})}setAbsence(t,n){return this.call("set_absence",{...n?{}:{id:t.id},name:t.name,start:t.start,end:t.end,temperature:t.temp,temperatures:t.temps})}endAbsence(t){return this.call("end_absence",t===void 0?{}:{id:t})}exportData(){return this.callWithResponse("export",{format:"native"})}importData(t,n){return this.callWithResponse("import",{...t,include_settings:n})}async backup(){return(await this.callWithResponse("backup")).rooms}toggle(t){return this.action("switch","toggle",{entity_id:t})}setTemperature(t,n){return this.action("climate","set_temperature",{entity_id:t,temperature:n})}setPreset(t,n){return this.action("climate","set_preset_mode",{entity_id:t,preset_mode:n})}};var fs={none:"Kein Preset",eco:"Eco",away:"Abwesend",boost:"Boost",comfort:"Komfort",home:"Zuhause",sleep:"Schlafen",activity:"Aktivität",baby:"Baby"},qt={towards:"nähert sich",away_from:"entfernt sich",stationary:"unverändert",arrived:"angekommen",unknown:"unbekannt"};function $(e){if(e==null||e==="")return"–";let t=Number(e);return Number.isNaN(t)?"–":t.toFixed(1).replace(".",",")}function it(e){return`${Number.isInteger(e)?String(e):$(e)}°`}function se(e){return e?fs[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var k=e=>"preset"in e;function P(e,t={}){if(!e)return"–";if(!k(e))return`${$(e.temp)}°`;let n=t[e.preset];return n!==void 0?`${se(e.preset)} ${$(n)}°`:se(e.preset)}function Vt(e,t){if(!e)return[];if(!k(e))return[P(e),it(e.temp)];let n=t[e.preset],s=se(e.preset);return n!==void 0?[P(e,t),`${s} ${it(n)}`,it(n),s]:[s]}var at=(e,t,n=6.6)=>t>=e.length*n+8;var Zt={stops:[[16,"#5e81ac"],[18,"#81a1c1"],[19.5,"#a3c4bc"],[21,"#ebcb8b"],[22.5,"#d08770"],[24,"#bf616a"]],presets:{eco:"#a3be8c",away:"#9aa5b1",boost:"#bf616a",comfort:"#d08770",home:"#8fbcbb",sleep:"#6d7fa3",activity:"#ebcb8b",baby:"#b48ead"}},Gt={stops:[[16,"#3d6fae"],[18,"#5a8fc8"],[19.5,"#5fae9f"],[21,"#e3b34a"],[22.5,"#d9703c"],[24,"#c0434c"]],presets:{eco:"#78ad5e",away:"#8794a6",boost:"#c0434c",comfort:"#d9703c",home:"#47a39c",sleep:"#5565a8",activity:"#e3b34a",baby:"#a8749a"}},Pe={nord:{name:"Nordisch",...Zt,active:Gt},nord_kraeftig:{name:"Nordisch (kräftig)",...Gt},nord_sanft:{name:"Nordisch (sanft)",...Zt},regenbogen:{name:"Regenbogen",stops:[[16,"#2f7fe0"],[18,"#1fb5c9"],[19.5,"#3cc77a"],[21,"#d9c62b"],[23,"#e2552a"]],presets:{eco:"#43a047",away:"#78909c",boost:"#e53935",comfort:"#fb8c00",home:"#26a69a",sleep:"#5c6bc0",activity:"#f9a825",baby:"#ec407a"}},glut:{name:"Glut",stops:[[16,"#fbe9d0"],[18,"#fcc98a"],[20,"#f8994a"],[21.5,"#ec6a2c"],[23,"#c8341f"],[25,"#8a1c16"]],presets:{eco:"#8aa88d",away:"#b0b3b8",boost:"#8a1c16",comfort:"#e86a1c",home:"#c9a678",sleep:"#6f7396",activity:"#e0a93b",baby:"#cf8aa5"}},ozean:{name:"Ozean",stops:[[16,"#1b5e7a"],[18,"#2f8f9d"],[19.5,"#78c2b5"],[21,"#e9d8a6"],[22.5,"#ee9b6b"],[24,"#d1495b"]],presets:{eco:"#5fa777",away:"#94a3ab",boost:"#d1495b",comfort:"#ee9b6b",home:"#2f8f9d",sleep:"#4a5a8c",activity:"#e9c46a",baby:"#e5989b"}},pastell:{name:"Pastell",stops:[[16,"#a9c8ec"],[18,"#b5e0dc"],[19.5,"#cfe8b8"],[21,"#f7e1a1"],[22.5,"#f6bd9b"],[24,"#ef9a9a"]],presets:{eco:"#b9dfb0",away:"#d3d7dc",boost:"#ef9a9a",comfort:"#f6c79b",home:"#a8dcd6",sleep:"#c4c6ea",activity:"#f8de9c",baby:"#f4c2d7"}},mono:{name:"Monochrom",stops:[[16,"#dfe7ee"],[18,"#b7c8d6"],[20,"#7f9bb3"],[22,"#4d6f8c"],[24,"#25445f"]],presets:{eco:"#8fa89a",away:"#c4c8cc",boost:"#25445f",comfort:"#5f7f99",home:"#9db2c2",sleep:"#6b6f8a",activity:"#a39a7a",baby:"#a58d9b"}}},Jt="nord",ze="var(--divider-color, #ccc)",bs="#8d6e63";function Xt(e){return Pe[e??Jt]??Pe[Jt]}var De=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)],It=e=>`#${e.map(t=>Math.round(t).toString(16).padStart(2,"0")).join("")}`;function vs(e,t){if(e==null)return ze;let n=t.stops,s=n[0],r=n[n.length-1];if(!s||!r)return ze;if(e<=s[0])return s[1];if(e>=r[0])return r[1];for(let o=1;o<n.length;o++){let[i,l]=n[o];if(e<=i){let[c,d]=n[o-1],p=(e-c)/(i-c),m=De(d),g=De(l);return It(m.map((f,v)=>f+((g[v]??f)-f)*p))}}return r[1]}function J(e,t){return e?k(e)?t.presets[e.preset]??bs:vs(e.temp,t):ze}function xs(e){if(!e.startsWith("#"))return e;let[t,n,s]=De(e).map(v=>v/255),r=Math.max(t,n,s),o=Math.min(t,n,s),i=0,l=0,c=(r+o)/2;if(r!==o){let v=r-o;l=c>.5?v/(2-r-o):v/(r+o),i=r===t?(n-s)/v+(n<s?6:0):r===n?(s-t)/v+2:(t-n)/v+4,i/=6}let d=Math.min(1,l*1.45+.12),p=Math.max(.28,Math.min(.62,c*.94)),m=p<.5?p*(1+d):p+d-p*d,g=2*p-m,f=v=>{let S=(v+1)%1;return S<1/6?g+(m-g)*6*S:S<1/2?m:S<2/3?g+(m-g)*(2/3-S)*6:g};return It([f(i+1/3),f(i),f(i-1/3)].map(v=>v*255))}function X(e,t){return e?t.active?J(e,t.active):xs(J(e,t)):ze}function fe(e){if(!e.startsWith("#"))return"#fff";let[t,n,s]=De(e).map(r=>{let o=r/255;return o<=.03928?o/12.92:Math.pow((o+.055)/1.055,2.4)});return .2126*t+.7152*n+.0722*s>.42?"#2b2b2b":"#fff"}var $s="better_thermostat";function Qt(e,t){if(Array.isArray(t.entities))return t.entities.filter(s=>e.states[s]);let n=t.exclude??[];return Object.keys(e.states).filter(s=>{if(!s.startsWith("climate."))return!1;let r=e.entities[s];return!t.all_climate&&r?.platform!==$s?!1:!n.includes(s)&&!r?.hidden})}function en(e,t){let n=e.entities[t],s=n?.area_id;return!s&&n?.device_id&&(s=e.devices[n.device_id]?.area_id),(s?e.areas[s]?.name:void 0)??e.states[t]?.attributes.friendly_name??t}function He(e,t){return(e.states[t]?.attributes.preset_modes??[]).filter(n=>n&&n!=="none")}var ys={eco:["eco"],away:["away","abwesend"],boost:["boost"],comfort:["comfort","komfort"],home:["home","zuhause"],sleep:["sleep","schlaf"],activity:["activity","aktiv"],baby:["baby"]};function tn(e,t){let n={},s=e.states[t]?.attributes.bt_preset_temperatures;if(typeof s=="string")try{s=JSON.parse(s)}catch{s=null}if(typeof s=="object"&&s!==null)for(let[o,i]of Object.entries(s))Number.isNaN(Number(i))||(n[o.toLowerCase()]=Number(i));let r=e.entities[t]?.device_id;if(!r)return n;for(let[o,i]of Object.entries(e.states)){let l=e.entities[o];if(!i||!o.startsWith("number.")||l?.device_id!==r)continue;let c=`${o} ${l.translation_key??""} ${i.attributes.friendly_name??""}`.toLowerCase();if(!c.includes("preset")&&!c.includes("voreinstellung"))continue;let d=Number(i.state);if(!Number.isNaN(d))for(let[p,m]of Object.entries(ys))n[p]===void 0&&m.some(g=>c.includes(g))&&(n[p]=d)}return n}var Oe=(e,t)=>e.states[t]?.attributes.friendly_name??t,ws=e=>e.includes("nearest")||e.includes("nachstgelegen");function nn(e){let t=e.entities,n=o=>{let i=t[o]?.translation_key;if(i)return i==="nearest_dist_to_zone"||i==="dist_to_zone";let l=e.states[o]?.attributes;return l?.device_class==="distance"||["km","m","mi","ft"].includes(l?.unit_of_measurement??"")},s=Object.keys(e.states).filter(o=>o.startsWith("sensor.")&&t[o]?.platform==="proximity"&&n(o));s.length||(s=Object.keys(e.states).filter(o=>o.startsWith("sensor.")&&o.endsWith("_distance")&&o.includes("nearest")));let r=o=>t[o]?.translation_key==="nearest_dist_to_zone"||ws(o)?0:1;return s.sort((o,i)=>r(o)-r(i)||o.localeCompare(i))}function Ne(e){return Object.keys(e.states).filter(t=>t.startsWith("person."))}function sn(e){return Object.keys(e.services.notify??{}).filter(t=>t.startsWith("mobile_app_")).map(t=>({value:`notify.${t}`,label:`📱 ${t.slice(11)}`}))}function rn(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")).map(t=>({value:t,label:Oe(e,t)}))}function on(e){return Object.keys(e.states).filter(t=>t.startsWith("weather.")||t.startsWith("sensor.")&&e.states[t]?.attributes.device_class==="temperature").map(t=>({value:t,label:Oe(e,t)})).sort((t,n)=>Number(n.value.startsWith("weather."))-Number(t.value.startsWith("weather."))||t.label.localeCompare(n.label,"de"))}function an(e){return Object.keys(e.states).filter(t=>t.startsWith("calendar.")).map(t=>({value:t,label:`${e.entities[t]?.platform==="holiday"?"🎉 ":""}${Oe(e,t)}`})).sort((t,n)=>Number(n.label.startsWith("🎉"))-Number(t.label.startsWith("🎉")))}function ln(e){return Object.keys(e.states).filter(t=>t.startsWith("notify.")&&(e.entities[t]?.platform??"file")==="file").map(t=>({value:t,label:Oe(e,t)}))}var w=["Mo","Di","Mi","Do","Fr","Sa","So"],K=["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],pn=null,lt=null,cn=null;function dn(e){pn=e??null}function T(e,t=pn){let n=e instanceof Date?e:new Date(e);if(!t||Number.isNaN(n.getTime()))return new Date(n.getTime());try{(cn!==t||!lt)&&(lt=new Intl.DateTimeFormat("en-CA",{timeZone:t,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}),cn=t);let s={};for(let r of lt.formatToParts(n))s[r.type]=Number(r.value);return new Date(s.year??1970,(s.month??1)-1,s.day??1,(s.hour??0)%24,s.minute??0,s.second??0)}catch{return new Date(n.getTime())}}var un=()=>T(new Date(Date.now())),y=e=>String(e).padStart(2,"0");function re(e){let[t,n]=e.split(":").map(Number);return(t??0)*60+(n??0)||0}function oe(e){let t=Math.max(0,Math.min(1439,Math.round(e)));return`${y(Math.floor(t/60))}:${y(t%60)}`}var mn=e=>e.getHours()*60+e.getMinutes(),h=e=>`${e.getFullYear()}-${y(e.getMonth()+1)}-${y(e.getDate())}`;function A(e){let[t,n,s]=e.split("-").map(Number);return new Date(t??1970,(n??1)-1,s??1)}var x=e=>(e.getDay()+6)%7;function E(e,t){let n=new Date(e.getTime());return n.setDate(n.getDate()+t),n}var O=(e,t)=>E(t,(e-x(t)+7)%7),_=e=>`${y(e.getDate())}.${y(e.getMonth()+1)}.`,ct=(e,t)=>Math.round((A(h(e)).getTime()-A(h(t)).getTime())/864e5);function be(e,t){let n=ct(e,t);return`${n===0?"heute":n===1?"morgen":w[x(e)]}, ${_(e)}`}var W=e=>`${h(e)}T${y(e.getHours())}:${y(e.getMinutes())}`;function _s(e){let[t="1970-01-01",n="00:00"]=e.split("T"),s=A(t),[r,o]=n.split(":").map(Number);return s.setHours(r??0,o??0,0,0),s}function ve(e){let t=_s(e);return`${w[x(t)]} ${_(t)} ${e.slice(11,16)}`}function hn(e){let t=T(new Date(e));return Number.isNaN(t.getTime())?"":`${w[x(t)]} ${_(t)} ${H(e)}`}function H(e){let t=T(new Date(e));return Number.isNaN(t.getTime())?"":`${y(t.getHours())}:${y(t.getMinutes())}`}function ie(e,t){let n=T(new Date(e));return Number.isNaN(n.getTime())?"":h(n)===h(t)?H(e):`${w[x(n)]} ${_(n)} ${H(e)}`}function xe(e){let t=Math.round(e/6e4);return`${Math.floor(t/60)}:${y(t%60)} h`}var fn={dates:new Map,weekday:null},$e=e=>structuredClone(e);function Me(){return{enabled:!0,days:Array.from({length:7},(e,t)=>t<5?[{t:"06:00",temp:21},{t:"08:30",temp:18},{t:"16:30",temp:21},{t:"22:00",temp:17}]:[{t:"08:00",temp:21},{t:"23:00",temp:17}]),exceptions:{}}}var Ue=e=>e.sort((t,n)=>t.t.localeCompare(n.t));function gn(e){if(!Array.isArray(e))return[];let t=[];for(let n of e){let s=typeof n.t=="string"?n.t.slice(0,5):"";/^\d\d:\d\d$/.test(s)&&(typeof n.preset=="string"&&n.preset?t.push({t:s,preset:n.preset}):n.temp!==null&&n.temp!==void 0&&!Number.isNaN(Number(n.temp))&&t.push({t:s,temp:Number(n.temp)}))}return Ue(t)}function pt(e,t){let n=e??Me(),s=Array.isArray(n.days)&&n.days.length===7?n.days:Me().days,r=h(t),o={};for(let[i,l]of Object.entries(n.exceptions))i>=r&&(o[i]=gn(l));return{enabled:n.enabled,days:s.map(gn),exceptions:o}}function Le(e,t){return t.weekday!==null&&t.dates.has(h(e))}function ye(e,t){return Le(e,t)?t.dates.get(h(e))??null:null}function we(e,t,n){let s=Le(t,n)?n.weekday:x(t);return e.days[s]??[]}function bn(e,t,n){return e.exceptions[h(t)]??we(e,t,n)}function Ss(e,t,n){for(let s=1;s<=7;s++){let r=bn(e,E(t,-s),n),o=r[r.length-1];if(o)return o}return null}function vn(e,t,n){let s=[],r=0,o=Ss(e,t,n);for(let i of bn(e,t,n)){let l=re(i.t);l>r&&s.push({from:r,to:l,slot:o}),r=Math.max(r,l),o=i}return s.push({from:r,to:1440,slot:o}),s.filter(i=>i.to>i.from)}function Y(e,t){let n=W(t);return e.filter(s=>s.end>n).sort((s,r)=>s.start.localeCompare(r.start))}function dt(e,t){let n=W(t);return e.find(s=>s.start<=n&&n<s.end)??null}var _e=(e,t)=>e.temps[t]??e.temp;function je(e,t){let n=`${h(t)}T00:00`,s=`${h(E(t,1))}T00:00`;if(!(e.start<s&&e.end>n))return null;let r=e.start>n?re(e.start.slice(11)):0,o=e.end<s?re(e.end.slice(11)):1440;return o>r?{from:r,to:o}:null}function xn(e,t,n){let s=r=>{let o=t.indexOf(r);return o<0?Number.MAX_SAFE_INTEGER:o};return[...e].sort((r,o)=>s(r)-s(o)||n(r).localeCompare(n(o),"de"))}function $n(e,t,n){let s=[...e],r=s.indexOf(t),o=n==="top"?0:r+n;return r<0||o<0||o>=s.length||r===o||(s.splice(r,1),s.splice(o,0,t)),s}function I(e,t){e.run(()=>e.api.setSettings(t))}var Se=e=>!e.isAdmin;function N(e,t,n){let s=e.data?.settings[t]??!1;return a`<button
    class="switch ${s?"on":""}"
    role="switch"
    aria-checked=${s?"true":"false"}
    aria-label=${n}
    ?disabled=${Se(e)}
    @click=${()=>{I(e,{[t]:!s})}}
  >
    <span></span>
  </button>`}function Be(e,t,n){let s=e.data?.settings[t];return a`<div class="seg-ctl wrap">
    ${n.map(([r,o])=>a`<button
          class=${r===s?"on":""}
          aria-pressed=${r===s?"true":"false"}
          ?disabled=${Se(e)}
          @click=${()=>{I(e,{[t]:r})}}
        >
          ${o}
        </button>`)}
  </div>`}function z(e,t,n,s,r,o){let i=e.data?.settings[t]??0,l=c=>{let d=Math.round((i+c)*10)/10;I(e,{[t]:Math.max(r,Math.min(o,d))})};return a`<div class="stepper">
    <button
      aria-label="weniger"
      ?disabled=${Se(e)}
      @click=${()=>{l(-s)}}
    >
      −
    </button>
    <span class="tnow">${Number.isInteger(s)?i.toFixed(0):$(i)} ${n}</span>
    <button
      aria-label="mehr"
      ?disabled=${Se(e)}
      @click=${()=>{l(s)}}
    >
      +
    </button>
  </div>`}function Q(e,t,n,s){let r=e.data?.settings[t]??"",o=[...n];return r&&!o.some(i=>i.value===r)&&o.unshift({value:r,label:`${r} (nicht gefunden)`}),a`<select
    class="wide"
    ?disabled=${Se(e)}
    @change=${i=>{let l=i.target;l.blur(),I(e,{[t]:l.value})}}
  >
    <option value="" ?selected=${!r}>${s}</option>
    ${o.map(i=>a`<option value=${i.value} ?selected=${i.value===r}>${i.label}</option>`)}
  </select>`}var ks=5,As=25,yn=.5,Es=400,wn=e=>Math.max(ks,Math.min(As,Math.round(e*10)/10));function Cs(e){let t=E(e.now,1);e.absenceDraft={id:"",name:"",start:`${h(t)}T08:00`,end:`${h(E(t,3))}T18:00`,temp:16,temps:{},isNew:!0},e.absenceError=null,e.showAbsences=!0,e.requestUpdate()}async function Ts(e){let t=e.absenceDraft;t&&(t.start<t.end?t.end<=W(e.now)?e.absenceError="Das Ende liegt in der Vergangenheit.":await e.run(()=>e.api.setAbsence({...t,name:t.name.trim()},t.isNew))&&(e.absenceDraft=null):e.absenceError="Das Ende muss nach dem Beginn liegen.",e.requestUpdate())}function _n(e,t,n=!1){return a`<span class="stepper ${n?"inherit":""}">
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
  </span>`}function Sn(e,t,n){let[s="",r="00:00"]=t[n].split("T"),[o="00",i="00"]=r.split(":"),l=(p,m,g)=>{t[n]=`${p}T${m}:${g}`,e.absenceError=null,e.requestUpdate()},c=new Set(Array.from({length:Es},(p,m)=>h(E(e.now,m))));c.add(s);let d=new Set(Array.from({length:12},(p,m)=>y(m*5)));return d.add(i),a`<span class="dtsel">
    <select
      class="udate"
      aria-label="Datum"
      @change=${p=>{l(p.target.value,o,i)}}
    >
      ${[...c].sort().map(p=>{let m=A(p);return a`<option value=${p} ?selected=${p===s}>
          ${w[x(m)]} ${_(m)}${m.getFullYear()}
        </option>`})}
    </select>
    <select
      aria-label="Stunde"
      @change=${p=>{l(s,p.target.value,i)}}
    >
      ${Array.from({length:24},(p,m)=>a`<option ?selected=${y(m)===o}>${y(m)}</option>`)}
    </select>
    <span class="colon">:</span>
    <select
      aria-label="Minute"
      @change=${p=>{l(s,o,p.target.value)}}
    >
      ${[...d].sort().map(p=>a`<option ?selected=${p===i}>${p}</option>`)}
    </select>
    <span class="uhr">Uhr</span>
  </span>`}function Rs(e,t){let n=e.entities.map(s=>{let r=t.temps[s]!==void 0,o=!!e.data?.rooms[s];return a`<div class="srow uroom">
      <span
        >${e.name(s)}${o?u:a` <span class="sub">(kein Plan – wird nicht gesteuert)</span>`}</span
      >
      <span class="uval">
        ${r?a`<button
                class="link"
                title="wie alle Räume"
                aria-label="wie alle Räume"
                @click=${()=>{t.temps=Object.fromEntries(Object.entries(t.temps).filter(([i])=>i!==s)),e.requestUpdate()}}
              >
                ↺
              </button>`:u}
        ${_n(_e(t,s),i=>{t.temps={...t.temps,[s]:wn(_e(t,s)+i)},e.requestUpdate()},!r)}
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
    ${n} ${e.absenceError?a`<div class="alert">${e.absenceError}</div>`:u}
    <div class="chips">
      <button class="primary" @click=${()=>{Ts(e)}}>
        ${t.isNew?"Abwesenheit planen":"Speichern"}
      </button>
      <button
        class="ghost"
        @click=${()=>{e.absenceDraft=null,e.requestUpdate()}}
      >
        Abbrechen
      </button>
    </div>
  </div>`}function kn(e,t){let n=W(e.now),s=Y(t.absences,e.now),r=e.absenceDraft,o=s.map(i=>{let l=i.start<=n,c=Object.keys(i.temps).length;return a`<div class="urow ${l?"aktiv":""}">
      <div class="uinfo">
        <div>
          <b>🧳 ${i.name||"Abwesenheit"}</b>
          <span class="badge ${l?"away":"muted"}">${l?"läuft":"geplant"}</span>
        </div>
        <div class="sub">
          ${ve(i.start)} – ${ve(i.end)} · ${$(i.temp)}
          °C${c?` · ${c} Raum${c>1?"e":""} abweichend`:""}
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
          @click=${()=>{(l||confirm(`Abwesenheit ${i.name?`„${i.name}“ `:""}löschen?`))&&(e.absenceDraft?.id===i.id&&(e.absenceDraft=null),e.run(()=>e.api.endAbsence(i.id)))}}
        >
          ${l?"Beenden":"Löschen"}
        </button>
      </div>
    </div>`});return a`<div class="upanel">
    <div class="uhead">
      <span class="h2">Geplante Abwesenheit</span>
      ${r?u:a`<button
              class="primary small"
              @click=${()=>{Cs(e)}}
            >
              + Abwesenheit planen
            </button>`}
    </div>
    ${o.length?o:r?u:a`<div class="sub">
              Noch nichts geplant. Während einer geplanten Abwesenheit heizt jeder Raum mit Plan auf
              seine Abwesenheitstemperatur – unabhängig von Wochenplan, Feiertagen und Anwesenheit.
            </div>`}
    ${r?Rs(e,r):u}
    <div class="srow">
      <span>Bei früherer Heimkehr automatisch beenden</span
      >${N(e,"absence_ends_on_return","Bei früherer Heimkehr automatisch beenden")}
    </div>
    <div class="sub">
      Endet, sobald eine der gezählten Personen nach Hause kommt – mit „Vorheizen bei Heimkehr“
      schon auf dem Heimweg. Benötigt „Abwesenheit automatisch erkennen“.
    </div>
  </div>`}function En(e){let t=e.data,n=e.now,s=t?Y(t.absences,n):[],r=t?dt(t.absences,n):null,o=t?.entities.active,i=t?.entities.away;return a`<div class="top">
    <div class="h1">${e.config.title}</div>
    <div class="topctl">
      ${t?a`<button
                class="icon gear suit ${e.showAbsences?"on":""} ${r?"active":""}"
                title="Abwesenheit planen"
                aria-label="Abwesenheit planen"
                @click=${()=>{e.showAbsences=!e.showAbsences,e.requestUpdate()}}
              >
                🧳${s.length?a`<span class="cnt">${s.length}</span>`:u}
              </button>
              <button
                class="icon gear ${e.showSettings?"on":""}"
                title="Einstellungen"
                aria-label="Einstellungen"
                @click=${()=>{e.showSettings=!e.showSettings,e.requestUpdate()}}
              >
                ⚙
              </button>`:u}
      ${t&&i?a`<button
              class="pill ${t.away?"on away":""}"
              title="Abwesenheit manuell umschalten"
              aria-label="Abwesend"
              aria-pressed=${t.away?"true":"false"}
              @click=${()=>{e.run(()=>e.api.toggle(i))}}
            >
              ${t.away?"🚪 Abwesend":"🏠 Zuhause"}
            </button>`:u}
      ${t&&o?a`<button
              class="switch big-switch ${t.active?"on":""}"
              role="switch"
              aria-checked=${t.active?"true":"false"}
              aria-label="Heizplan aktiv"
              title="Heizplan global ${t.active?"aus":"ein"}schalten"
              @click=${()=>{e.run(()=>e.api.toggle(o))}}
            >
              <span></span>
            </button>`:u}
    </div>
  </div>`}function An(e,t,n=""){return a`<div class="alert ${n}">
    <span>${e}</span>
    <button class="icon" aria-label="Schließen" @click=${t}>✕</button>
  </div>`}var Ps={manual:"von Hand gesetzt",presence:"automatisch erkannt",preheat:"Vorheizen beendet"};function zs(e,t){let n=[e.away_source?Ps[e.away_source]??e.away_source:"",e.away_since?`seit ${ie(e.away_since,t)}`:""].filter(Boolean);return`Niemand zu Hause${n.length?` (${n.join(", ")})`:""}`}function Cn(e,t){let n=e.now,s=Object.keys(t.thermostats_offline),r=dt(t.absences,n);return a`
    ${e.connectionError?a`<div class="alert">${e.connectionError}</div>`:u}
    ${t.mode==="observe"?a`<div class="alert info">
            Beobachtungsmodus: Heizplan berechnet die Vorgaben nur, das YAML-Paket steuert die
            Thermostate. Umschalten in den Optionen der Integration.
          </div>`:u}
    ${t.legacy_blocking?a`<div class="alert">
            ⚠ Die Automation des YAML-Pakets ist noch eingeschaltet – Heizplan setzt keine
            Thermostate, bis sie aus ist.
          </div>`:u}
    ${e.info?An(e.info,()=>{e.info=null,e.requestUpdate()},"ok"):u}
    ${e.error?An(e.error,()=>{e.error=null,e.requestUpdate()}):u}
    ${s.length?a`<div class="alert">
            <span
              >⚠ Nicht erreichbar:
              ${s.map((o,i)=>a`${i?", ":""}<b>${e.name(o)}</b> (seit
                    ${ie(t.thermostats_offline[o]??"",n)})`)}
              – Batterie/Funk prüfen. Der Plan wird nachgeholt, sobald das Thermostat wieder da
              ist.</span
            >
          </div>`:u}
    ${t.orphaned.length?a`<div class="alert">
            ⚠ Thermostat fehlt: ${t.orphaned.join(", ")} – siehe Reparaturen in den
            Einstellungen.
          </div>`:u}
    ${t.active?u:a`<div class="alert info">
            Heizplan ist global pausiert – Thermostate werden nicht automatisch gestellt.
          </div>`}
    ${r?a`<div class="alert info">
            <span
              >🧳 Geplante Abwesenheit${r.name?` „${r.name}“`:""} bis
              ${ve(r.end)} – Räume mit Plan auf Abwesenheitstemperatur.</span
            >
            <button
              class="ghost"
              @click=${()=>{e.run(()=>e.api.endAbsence(r.id))}}
            >
              Jetzt beenden
            </button>
          </div>`:u}
    ${t.away&&!r?a`<div class="alert info">
            ${zs(t,n)} – alle Räume mit Plan sind abgesenkt. Sobald jemand
            heimkommt${t.settings.preheat?" oder sich nähert":""}, gilt wieder der Plan.
          </div>`:u}
    ${!t.away&&t.away_due?a`<div class="alert info">
            Niemand zu Hause – ab ${ie(t.away_due,n)} wird abgesenkt, wenn bis dahin
            niemand zurückkommt.
          </div>`:u}
  `}var Ds={Werktage:[0,1,2,3,4],Wochenende:[5,6],Alle:[0,1,2,3,4,5,6]},Rn=20,Tn=(e,t)=>Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round(t*10)/10));function Hs(e){let t=new Set(Array.from({length:12},(n,s)=>y(s*5)));return t.add(e),[...t].sort()}function ke(e,t,n,s){let r=e.editSlots(t);s?r[n]=s:r.splice(n,1),Ue(r),e.requestUpdate()}function Os(e,t,n,s){let r=He(e.hass,t),o=e.presetTemps(t),[i="00",l="00"]=n.t.split(":"),c=(p,m)=>{ke(e,t,s,{...n,t:`${p}:${m}`})},d=p=>{k(n)||ke(e,t,s,{t:n.t,temp:Tn(e,n.temp+p)})};return a`<div class="slot">
    <span class="dot" style="background:${J(n,e.scheme)}"></span>
    <span class="hhmm">
      <select
        aria-label="Stunde"
        @change=${p=>{c(p.target.value,l)}}
      >
        ${Array.from({length:24},(p,m)=>a`<option ?selected=${y(m)===i}>${y(m)}</option>`)}
      </select>
      <span class="colon">:</span>
      <select
        aria-label="Minute"
        @change=${p=>{c(i,p.target.value)}}
      >
        ${Hs(l).map(p=>a`<option ?selected=${p===l}>${p}</option>`)}
      </select>
      <span class="uhr">Uhr</span>
    </span>
    ${r.length?a`<select
            class="kind"
            aria-label="Art"
            @change=${p=>{let m=p.target.value;ke(e,t,s,m==="__temp"?{t:n.t,temp:k(n)?Rn:n.temp}:{t:n.t,preset:m})}}
          >
            <option value="__temp" ?selected=${!k(n)}>Temperatur</option>
            ${r.map(p=>a`<option value=${p} ?selected=${k(n)&&n.preset===p}>
                  ${P({t:"",preset:p},o)}
                </option>`)}
          </select>`:u}
    ${k(n)?u:a`<div class="stepper">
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
              @change=${p=>{let m=parseFloat(p.target.value.replace(",","."));Number.isNaN(m)?e.requestUpdate():ke(e,t,s,{t:n.t,temp:Tn(e,m)})}}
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
      @click=${()=>{ke(e,t,s,null)}}
    >
      ✕
    </button>
  </div>`}function Ns(e,t){let n=e.editSlots(t),s=n[n.length-1],r=s?oe(Math.min(re(s.t)+60,1439)):"12:00";n.push(s&&k(s)?{t:r,preset:s.preset}:{t:r,temp:s&&!k(s)?s.temp:Rn}),Ue(n),e.requestUpdate()}function Ms(e,t,n){let s=e.copyTargets[t]??=new Set;return a`<div class="copy">
    <span class="lbl">${w[n]} kopieren nach</span>
    <div class="chips">
      ${w.map((r,o)=>a`<button
            class="chip ${s.has(o)?"on":""}"
            ?disabled=${o===n}
            @click=${()=>{s.has(o)?s.delete(o):s.add(o),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
    </div>
    <div class="chips">
      ${Object.entries(Ds).map(([r,o])=>a`<button
            class="chip"
            @click=${()=>{e.copyTargets[t]=new Set(o.filter(i=>i!==n)),e.requestUpdate()}}
          >
            ${r}
          </button>`)}
      <button
        class="primary small"
        ?disabled=${!s.size}
        @click=${()=>{let r=e.draft(t),o=r.days[n]??[];for(let i of s)r.days[i]=$e(o);e.copyTargets[t]=new Set,e.requestUpdate()}}
      >
        Übernehmen
      </button>
    </div>
  </div>`}function ut(e,t,n){let s=e.edit[t];if(!s)return a``;let r=e.now,{day:o}=s,i=s.date!==null,l=s.date?A(s.date):O(o,r),c=h(O(o,r))===h(l),d=ye(l,e.holidays),p=i?n.exceptions[s.date??""]??we(n,l,e.holidays):n.days[o]??[],m=c?a`<div class="seg-ctl">
        <button
          class=${i?"":"on"}
          aria-pressed=${i?"false":"true"}
          @click=${()=>{e.edit[t]={day:o,date:null},e.requestUpdate()}}
        >
          Jeden ${K[o]}
        </button>
        <button
          class=${i?"on":""}
          aria-pressed=${i?"true":"false"}
          @click=${()=>{e.openEdit(t,o,h(O(o,r)))}}
        >
          Nur ${be(l,r)}
        </button>
      </div>`:a`<div class="ed-title">
        Ausnahme ${K[x(l)]}, ${_(l)}${l.getFullYear()}
        <button
          class="icon"
          aria-label="Schließen"
          @click=${()=>{e.edit[t]=null,e.requestUpdate()}}
        >
          ✕
        </button>
      </div>`,g=i?a`<div class="copy">
        <span class="lbl"
          >Gilt nur am ${K[x(l)]},
          ${_(l)}${d?` (Feiertag: ${d})`:""} – danach wieder der normale
          Plan. Wird mit „Speichern“ übernommen.</span
        >
        <div class="chips">
          <button
            class="ghost danger"
            @click=${()=>{let f=s.date??"",v=e.draft(t).exceptions;delete v[f],e.edit[t]=h(O(o,r))===f?{day:o,date:null}:null,e.requestUpdate()}}
          >
            Ausnahme entfernen
          </button>
        </div>
      </div>`:Ms(e,t,o);return a`<div class="editor ${i?"ex":""}">
    ${m}
    ${!i&&e.holidays.weekday===o?a`<div class="sub">Dieser Plan gilt auch an Feiertagen.</div>`:u}
    ${p.length?p.map((f,v)=>Os(e,t,f,v)):a`<div class="hint">Keine Zeitfenster – es gilt die letzte Vorgabe vom Vortag.</div>`}
    <button
      class="ghost"
      @click=${()=>{Ns(e,t)}}
    >
      + Zeitfenster
    </button>
    ${g}
  </div>`}function Pn(e,t,n){let s=e.edit[t],r=Object.keys(n.exceptions).sort(),o=e.now,i=Array.from({length:60},(c,d)=>E(o,d)).filter(c=>!r.includes(h(c))),l=s?.date&&h(O(s.day,o))!==s.date;return a`<div class="exlist">
      <span class="lbl">Einmalige Ausnahmen:</span>
      ${r.length?r.map(c=>a`<button
                  class="chip exchip ${s?.date===c?"on":""}"
                  @click=${()=>{e.openEdit(t,x(A(c)),c)}}
                >
                  ★ ${be(A(c),o)}
                </button>`):a`<span class="sub">keine</span>`}
      <select
        class="newdate"
        aria-label="Ausnahme für ein Datum"
        @change=${c=>{let d=c.target,p=d.value;d.value="",p&&e.openEdit(t,x(A(p)),p)}}
      >
        <option value="">+ Datum wählen …</option>
        ${i.map(c=>a`<option value=${h(c)}>
              ${w[x(c)]}, ${_(c)}${Le(c,e.holidays)?" 🎉":""}
            </option>`)}
      </select>
    </div>
    ${l?ut(e,t,n):u}`}var zn=864e5,Dn=e=>((e.getHours()*60+e.getMinutes())*60+e.getSeconds())*1e3;function Us(e){return e-Dn(T(e))-6*zn}function Ls(e,t,n){let s={},r=(c,d)=>{let p=Math.max(c,t);for(;p<d;){let m=T(p),g=zn-Dn(m),f=Math.min(d,p+Math.max(g,1e3)),v=h(m);s[v]=(s[v]??0)+(f-p),p=f}},o=null,i=!1,l=null;for(let c of e){let d=c.lu!==void 0?c.lu*1e3:Date.parse(c.last_updated??c.last_changed??""),p=c.a??c.attributes;p&&"hvac_action"in p&&(l=p.hvac_action);let m=c.s??c.state??"",g=l==="heating"&&!Bt.includes(m)&&m!=="off";o!==null&&i&&r(o,d),o=d,i=g}return o!==null&&i&&r(o,n),{days:s,rows:e.length}}function Hn(e,t){return Array.from({length:7},(n,s)=>{let r=E(t,s-6);return{date:r,ms:e.days[h(r)]??0}})}async function On(e,t,n){let s=Us(n),r=await e.callWS({type:"history/history_during_period",start_time:new Date(s).toISOString(),end_time:new Date(n).toISOString(),entity_ids:[t],minimal_response:!1,no_attributes:!1,significant_changes_only:!1});return Ls(r[t]??[],s,n)}var js=600*1e3,Bs=3600*1e3;function Nn(e,t){let n=e.stats[t];!e.hass||n&&(n.loading||Date.now()-n.at<js)||(e.stats[t]={...n,loading:!0,at:n?.at??0},On(e.hass,t,Date.now()).then(s=>{e.stats[t]={loading:!1,at:Date.now(),stats:s},e.requestUpdate()},s=>{e.stats[t]={loading:!1,at:Date.now(),error:L(s)},e.requestUpdate()}))}function Mn(e,t){let n=e.stats[t];if(n?.error)return a`<div class="stats sub">🔥 Heizdauer nicht verfügbar (${n.error})</div>`;let s=n?.stats;if(!s)return a`<div class="stats sub">🔥 Heizdauer wird geladen …</div>`;if(!s.rows)return a`<div class="stats sub">
      🔥 Keine Verlaufsdaten – ist der Thermostat im Recorder ausgeschlossen?
    </div>`;let r=Hn(s,e.now),o=Math.max(...r.map(d=>d.ms),Bs),i=r.reduce((d,p)=>d+p.ms,0),l=X({t:"00:00",temp:22},e.scheme),c=r[r.length-1]?.ms??0;return a`<div class="stats">
    <div class="stxt">
      🔥 Heizdauer heute <b>${xe(c)}</b> · 7 Tage <b>${xe(i)}</b>
      <span class="sub">(Ø ${xe(i/7)}/Tag)</span>
    </div>
    <div class="sbars">
      ${r.map((d,p)=>{let m=Math.round(d.ms/o*100);return a`<div
          class="sbar"
          title="${K[x(d.date)]}, ${_(d.date)}: ${xe(d.ms)}"
        >
          <div
            class="sfill ${p===6?"today":""}"
            style="height:${Math.max(m,d.ms?4:0)}%;background:${l}"
          ></div>
          <span>${w[x(d.date)]}</span>
        </div>`})}
    </div>
  </div>`}function mt(e){return e==null?null:typeof e=="number"?{t:"00:00",temp:e}:{t:"00:00",preset:e}}function Ks(e,t){if(e===null)return"bis Zurücksetzen";let n=T(e);return`bis ${h(n)===h(t)?"":`${w[x(n)]} `}${H(e)}`}function Un(e,t){let{now:n,presetTemps:s}=t;if(!e)return t.hasPlan?{}:{badge:{kind:"muted",text:"kein Plan"}};switch(e.status){case"offline":return{badge:{kind:"offline",text:`⚠ nicht erreichbar seit ${ie(t.offlineSince??e.timestamp,n)}`}};case"no_plan":return{badge:{kind:"muted",text:"kein Plan"}};case"paused":return{badge:{kind:"muted",text:"pausiert"}};case"boost":return{badge:{kind:"boost",text:`🚀 Boost bis ${H(e.until??"")}`},reset:"Beenden"};case"manual":return{badge:{kind:"hand",text:`✋ Manuell ${Ks(e.until,n)}`},reset:"Zurück zum Plan"};case"absence":{let r=mt(e.target);return{badge:{kind:"away",text:`🧳 bis ${hn(e.until??"")}`},current:{slot:r,label:`${$(e.target)}°`}}}case"away":return{badge:{kind:"away",text:"Abwesend"}};case"plan":{let r=mt(e.target),o={current:{slot:r,label:P(r,s)}};if(e.next_at){let i=T(e.next_at),l=ct(i,n)>0?`${w[x(i)]} `:"ab ";o.next=`→ ${l}${H(e.next_at)} ${P(mt(e.next_target),s)}`}return o}}}var Ln={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},jn=e=>(...t)=>({_$litDirective$:e,values:t}),Ke=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,n,s){this._$Ct=t,this._$AM=n,this._$Ci=s}_$AS(t,n){return this.update(t,n)}update(t,n){return this.render(...n)}};var Bn="important",Ws=" !"+Bn,ht=jn(class extends Ke{constructor(e){if(super(e),e.type!==Ln.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let s=e[n];return s==null?t:t+`${n=n.includes("-")?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${s};`},"")}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let s of this.ft)t[s]==null&&(this.ft.delete(s),s.includes("-")?n.removeProperty(s):n[s]=null);for(let s in t){let r=t[s];if(r!=null){this.ft.add(s);let o=typeof r=="string"&&r.endsWith(Ws);s.includes("-")||o?n.setProperty(s,o?r.slice(0,-11):r,o?Bn:""):n[s]=r}}return U}});var gt=e=>`${e/1440*100}%`,Ys=[3,6,9,12,15,18,21],Fs=e=>Math.max(200,e-(e<560?76:110));function ft(e,t,n,s,{live:r,grid:o}){let i=e.now,l=mn(i),c=e.scheme,d=e.presetTemps(t),p=Fs(e.width),g=!!e.data?.rooms[t]?Y(e.data?.absences??[],i):[],f=W(i),v=r&&g.some(b=>b.start<=f&&f<b.end),S=vn(n,s,e.holidays).map(b=>{let R=(b.to-b.from)/1440*100,q=R/100*p,j=P(b.slot,d),ee=r&&!v&&l>=b.from&&l<b.to,ae=Vt(b.slot,d).find(ts=>at(ts,q))??"",le=b.from>0&&o&&at("00:00",q,5.6)?oe(b.from):"",yt=ee&&b.slot?X(b.slot,c):J(b.slot,c),wt=fe(yt),Qn=["seg",b.slot?"":"none",b.slot&&k(b.slot)?"pre":"",wt==="#fff"?"":"dark",r?ee?"cur":"rest":""].join(" "),es=b.to===1440?"24:00":oe(b.to);return a`<div
      class=${Qn}
      style=${ht({left:gt(b.from),width:`${R}%`,background:yt,color:wt})}
      title="${oe(b.from)}–${es} · ${j}${ee?" (jetzt)":""}"
    >
      ${ae?a`<span class="sl"
              >${le?a`<small>${le}</small>`:u}<b>${ae}</b></span
            >`:u}
    </div>`}),C=g.map(b=>{let R=je(b,s);if(!R)return u;let q=(R.to-R.from)/1440*100,j=_e(b,t),ee=r&&b.start<=f&&f<b.end,ae=ee?X({t:"00:00",temp:j},c):J({t:"00:00",temp:j},c),le=fe(ae);return a`<div
      class="seg uov ${le==="#fff"?"":"dark"} ${ee?"cur":""}"
      style=${ht({left:gt(R.from),width:`${q}%`,backgroundColor:ae,color:le})}
      title="🧳 ${b.name||"Abwesenheit"} · ${$(j)} °C"
    >
      ${q>9?a`<span>🧳 ${$(j)}°</span>`:u}
    </div>`});return a`<div class="bar ${r?"live":""} ${o?"big":""}">
    ${S}${C}
    ${o?Ys.map(b=>a`<i class="gl ${b%6?"":"maj"}" style="left:${b/24*100}%"></i>`):u}
    ${r?a`<div class="now" style="left:${gt(l)}"></div>`:u}
  </div>`}function bt(e){return a`<div class="row ruler ${e?"top":""}">
    <span class="dn"></span>
    <div class="ticks2">
      ${Array.from({length:9},(t,n)=>a`<span class="${n%2?"minor":""}" style="left:${n/8*100}%"
            >${y(n*3)}</span
          >`)}
    </div>
  </div>`}function qs(e,t){return a`<span class="curpill" style="background:${t};color:${fe(t)}">${e}</span>`}function Vs(e,t){let n=e.data;if(!n||!e.hass?.states[t])return a``;let s=Un(n.decisions[t],{hasPlan:!!n.rooms[t],offlineSince:n.thermostats_offline[t],now:e.now,presetTemps:e.presetTemps(t)}),r=s.reset?a`<button
        class="link"
        @click=${()=>{e.run(()=>e.api.resetOverride(t),t)}}
      >
        ${s.reset}
      </button>`:u;return a`${s.badge?a`<span class="badge ${s.badge.kind}">${s.badge.text}</span>`:u}${r}${s.current?qs(s.current.label,X(s.current.slot,e.scheme)):u}${s.next?a`<span class="sub">${s.next}</span>`:u}`}var Kn=(e,t)=>e.data?.decisions[t]?.can_boost??!1;function Zs(e,t){let n=e.hass?.states[t],s=He(e.hass,t),r=e.presetTemps(t),o=n?.attributes.preset_mode??"none",i=e.data?.settings.boost_minutes??30,l=c=>{let d=Number(n?.attributes.temperature);if(Number.isNaN(d))return;let p=Math.max(e.config.min_temp,Math.min(e.config.max_temp,Math.round((d+c)*10)/10));e.run(()=>e.api.setTemperature(t,p))};return a`<div class="nowctl">
    <span class="lbl">Jetzt manuell:</span>
    <div class="stepper">
      <button
        aria-label="kälter"
        @click=${()=>{l(-e.config.step)}}
      >
        −
      </button>
      <span class="tnow"
        ><span class="live-tgt">${$(n?.attributes.temperature)}</span> °C</span
      >
      <button
        aria-label="wärmer"
        @click=${()=>{l(e.config.step)}}
      >
        +
      </button>
    </div>
    ${s.length?a`<select
            aria-label="Preset"
            @change=${c=>{let d=c.target;d.blur(),e.run(()=>e.api.setPreset(t,d.value))}}
          >
            ${["none",...s].map(c=>a`<option value=${c} ?selected=${o===c}>
                  ${c==="none"?se(c):P({t:"",preset:c},r)}
                </option>`)}
          </select>`:u}
    ${Kn(e,t)?a`<button
            class="chip"
            @click=${()=>{e.run(()=>e.api.boost(t),t)}}
          >
            🚀 Boost ${i.toFixed(0)} min
          </button>`:u}
  </div>`}function Gs(e,t,n,s){let r=e.now,o=e.edit[t],i=e.data?.rooms[t],l=!!e.drafts[t],c=i?Y(e.data?.absences??[],r):[],d=E(r,1),p=e.busy[t]??!1;return a`<div class="week">
    ${Mn(e,t)} ${Zs(e,t)} ${bt(!0)}
    ${w.map((m,g)=>{let f=O(g,r),v=h(f),S=g===x(r),C=n.exceptions[v]!==void 0,b=ye(f,e.holidays),R=!!o&&o.day===g&&(o.date===null||o.date===v),q=c.some(j=>je(j,f));return a`<div
          class="row ${S?"today":""} ${R?"sel":""} ${C?"hasex":""} ${b&&!C?"hol":""}"
          @click=${()=>{R?(e.edit[t]=null,e.requestUpdate()):e.openEdit(t,g,C?v:null)}}
        >
          <span
            class="dn"
            title="${K[g]}, ${_(f)}${C?" – Ausnahme":""}${b?` – ${b}`:""}"
            >${m}<small>${f.getDate()}.</small>${C?"★":b?"🎉":""}${q?"🧳":""}</span
          >${ft(e,t,n,f,{live:S,grid:!0})}
        </div>
        ${R?ut(e,t,n):u}`})}
    ${bt(!1)} ${Pn(e,t,n)}
    <div class="actions">
      <button
        class="ghost"
        @click=${()=>{e.openEdit(t,x(r),h(r))}}
      >
        ${n.exceptions[h(r)]?"★ ":""}Nur heute anpassen
      </button>
      <button
        class="ghost"
        @click=${()=>{e.openEdit(t,x(d),h(d))}}
      >
        ${n.exceptions[h(d)]?"★ ":""}Nur morgen anpassen
      </button>
      <select
        aria-label="Wochenplan übernehmen"
        @change=${m=>{let g=m.target;g.value&&(e.draft(t).days=structuredClone(e.plan(g.value).days)),g.value="",e.requestUpdate()}}
      >
        <option value="">Wochenplan übernehmen von …</option>
        ${s.filter(m=>m!==t).map(m=>a`<option value=${m}>${e.name(m)}</option>`)}
      </select>
      <span class="spacer"></span>
      ${i&&e.isAdmin?a`<button
              class="ghost danger"
              @click=${()=>{confirm(`Plan für ${e.name(t)} wirklich löschen? Das Thermostat wird dann nicht mehr automatisch gesteuert.`)&&(delete e.drafts[t],e.save(t,null))}}
            >
              Plan löschen
            </button>`:u}
      ${l?a`<button
              class="ghost"
              @click=${()=>{delete e.drafts[t],e.edit[t]=null,e.requestUpdate()}}
            >
              Verwerfen
            </button>`:u}
      <button
        class="primary savebtn"
        ?disabled=${!(l||!i)||p}
        @click=${()=>{e.save(t,e.drafts[t]??n)}}
      >
        ${p?"Speichert …":i?"Speichern":"Plan anlegen"}
      </button>
    </div>
  </div>`}function Wn(e,t,n){let s=e.hass?.states[t];if(!s||!e.data)return a``;let r=e.data.rooms[t],o=e.plan(t),i=!!e.drafts[t],l=!!e.expanded[t],c=e.now,d=r?.enabled??!1,p=s.attributes.hvac_action==="heating",m=s.attributes.preset_mode??"none",g=o.exceptions[h(c)]!==void 0,f=ye(c,e.holidays),v=e.data.settings.boost_minutes,S=()=>{e.expanded[t]=!l,e.requestUpdate()};return a`<div
    class="room ${l?"open":""} ${r&&!d?"paused":""}"
    data-room=${t}
  >
    <div class="head">
      <div class="title" @click=${S}>
        <span class="act ${p?"heating":""}">🔥</span>
        <div class="tt">
          <div class="name">
            ${e.name(t)}${i?a` <span class="badge warn">ungespeichert</span>`:u}${g?a` <span class="badge ex">★ heute geändert</span>`:f&&r?a` <span class="badge ex">🎉 ${f}</span>`:u}${s.attributes.window_open?a` <span class="badge win">🪟 Fenster offen</span>`:u}
          </div>
          <div class="status">${Vs(e,t)}</div>
        </div>
      </div>
      <div class="temps" @click=${S}>
        <span class="big">${$(s.attributes.current_temperature)}°</span>
        <span class="sub"
          >Soll
          ${$(s.attributes.temperature)}°${m!=="none"?` · ${se(m)}`:""}</span
        >
      </div>
      ${Kn(e,t)?a`<button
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
        @click=${()=>{let C=e.stored(t);if(!C)return;C.enabled=!C.enabled;let b=e.drafts[t];b&&(b.enabled=C.enabled),e.save(t,C)}}
      >
        <span></span>
      </button>
      <button class="icon chev" aria-label=${l?"zuklappen":"aufklappen"} @click=${S}>
        ${l?"▴":"▾"}
      </button>
    </div>
    ${l?Gs(e,t,o,n):a`<div class="mini" @click=${S}>
            ${ft(e,t,o,c,{live:!0,grid:!1})}
          </div>`}
  </div>`}var We=e=>typeof e=="object"&&e!==null&&!Array.isArray(e);function Yn(e){if("heizplan_backup"in e&&We(e.plans))return{kind:"legacy",rooms:Object.keys(e.plans).filter(n=>n.startsWith("climate.")),time:typeof e.zeit=="string"?e.zeit:null};let t="version"in e&&We(e.data)?e.data:e;return We(t.rooms)?{kind:"export",rooms:Object.keys(t.rooms),time:null}:null}function Fn(e){try{let t=JSON.parse(e);return We(t)?t:null}catch{return null}}function Js(e){let t=Fn(e.trim());if(t){let n=Yn(t);return n?{...n,payload:{data:t}}:null}for(let n of e.split(/\r?\n/).reverse()){let s=n.indexOf("{");if(s<0)continue;let r=Fn(n.slice(s)),o=r?Yn(r):null;if(o)return{...o,payload:{text:e}}}return null}async function qn(e,t){try{let n=await e.api.exportData(),s=JSON.stringify(n,null,t?void 0:2);if(t)try{await navigator.clipboard.writeText(s),e.info="Sicherung in die Zwischenablage kopiert."}catch{e.showPaste=!0,e.pasteText=s,e.info="Kopieren nicht erlaubt – Text unten markieren und kopieren."}else{let r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/json"})),r.download=`heizplan-sicherung-${h(e.now)}.json`,document.body.appendChild(r),r.click(),setTimeout(()=>{URL.revokeObjectURL(r.href),r.remove()},1e3),e.info="Sicherung exportiert."}}catch(n){e.error=`Export fehlgeschlagen: ${L(n)}`}e.requestUpdate()}function Vn(e,t){e.importPreview=Js(t),e.importSettings=!0,e.error=e.importPreview?null:"Keine gültige Heizplan-Sicherung gefunden.",e.requestUpdate()}async function Xs(e){let t=e.importPreview;if(t){e.importing=!0,e.requestUpdate();try{let n=await e.api.importData(t.payload,e.importSettings);e.info=`${n.rooms} Pläne wiederhergestellt${n.warnings.length?` (${n.warnings.join("; ")})`:""}.`,e.importPreview=null,e.drafts={}}catch(n){e.error=`Import fehlgeschlagen: ${L(n)}`}e.importing=!1,e.requestUpdate()}}var Zn="/config/heizplan_backup",vt=`${Zn}/heizplan_sicherung.log`;async function Is(e){try{let t=await e.api.backup();e.info=`${t} Pläne in die Sicherungsdatei geschrieben.`}catch(t){e.error=`Sichern fehlgeschlagen: ${L(t)}`}e.requestUpdate()}async function Qs(e){try{await navigator.clipboard.writeText(vt),e.info="Pfad kopiert."}catch{e.info=`Kopieren nicht erlaubt – Pfad: ${vt}`}e.requestUpdate()}function er(){history.pushState(null,"","/config/integrations/dashboard/add?domain=file"),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}function tr(e){return a`<div class="setup">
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
        Dateipfad: <code>${vt}</code>
        <button class="link" @click=${()=>{Qs(e)}}>kopieren</button> ·
        Zeitstempel <b>aus</b>
      </li>
      <li>Hierher zurück – die Datei erscheint dann zur Auswahl.</li>
    </ol>
    ${e.isAdmin?a`<button class="primary small" @click=${er}>
            File-Integration hinzufügen
          </button>`:u}
    <div class="sub">
      Meldung „Zugriff auf den Dateipfad ist nicht zulässig“? Dann fehlt Schritt 1 oder der Neustart
      danach.
    </div>
  </div>`}function nr(e){if(!e)return"noch keine seit dem Start";let t=T(e);return Number.isNaN(t.getTime())?e:`${_(t)}${t.getFullYear()} ${H(e)}`}function Gn(e,t,n){let s=e.importPreview,r=new Set(e.entities),o=e.hass?ln(e.hass):[],i="";if(s?.time){let l=T(s.time);i=Number.isNaN(l.getTime())?s.time:` vom ${_(l)}${l.getFullYear()} ${H(s.time)}`}return a`
    <div class="chips">
      <button class="chip" @click=${()=>{qn(e,!1)}}>⬇ Exportieren</button>
      <button class="chip" @click=${()=>{qn(e,!0)}}>⧉ Kopieren</button>
      ${e.isAdmin?a`<label class="chip filebtn"
              >⬆ Importieren<input
                type="file"
                accept=".json,.log,.txt,application/json,text/plain"
                hidden
                @change=${l=>{let c=l.target,d=c.files?.[0];c.value="",d&&d.text().then(p=>{Vn(e,p)})}}
            /></label>`:u}
    </div>
    ${e.isAdmin?a`<details ?open=${e.showPaste}>
            <summary class="sub">Text einfügen statt Datei</summary>
            <textarea
              class="paste"
              rows="3"
              placeholder="Export, Sicherungs-JSON oder Inhalt der Sicherungsdatei"
              .value=${e.pasteText}
              @input=${l=>{e.pasteText=l.target.value}}
            ></textarea>
            <button
              class="ghost"
              @click=${()=>{Vn(e,e.pasteText)}}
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
                    >${r.has(l)?e.name(l):l}</span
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
                @click=${()=>{Xs(e)}}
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
      >${N(e,"backup","Automatisch in Datei sichern")}
    </div>
    ${o.length?a`<div class="srow col ${n.backup?"":"dim"}">
            <span>Sicherungsdatei (File-Benachrichtigung)</span>
            ${Q(e,"backup_target",o,"– bitte wählen –")}
          </div>`:tr(e)}
    <div class="srow ${n.backup_target?"":"dim"}">
      <span class="sub">Letzte: ${nr(t.backup_last)}</span>
      <button
        class="ghost"
        ?disabled=${!e.isAdmin||!n.backup_target||t.mode!=="control"}
        title=${t.mode==="control"?"":"Im Beobachtungsmodus sichert das YAML-Paket."}
        @click=${()=>{Is(e)}}
      >
        Jetzt sichern
      </button>
    </div>
    <div class="sub">
      ${t.mode!=="control"?"Im Beobachtungsmodus sichert das YAML-Paket. ":n.backup?"Sichert 2 Minuten nach jeder Änderung und täglich um 03:17 Uhr (inkl. Einstellungen). ":""}Wiederherstellen:
      Datei importieren – bei einer Sicherungsdatei gilt die neueste Zeile.
    </div>
  `}var sr={next_slot:"bis nächstes Fenster",unlimited:"bis Reset"};function rr(e,t,n){let s=r=>r?"an":"aus";switch(e){case"abw":return`${s(t.presence_auto)} · ${t.away_delay_minutes} min`;case"man":return sr[t.override_mode]??`${$(t.override_hours)} h`;case"pre":return t.preheat?`an · ${$(t.preheat_km)} km`:"aus";case"win":{let r=[t.window_notice?"Fenster":"",t.outage_notice?"Ausfall":""].filter(Boolean);return r.length?r.join(" · "):"aus"}case"ft":return t.holidays?`an · wie ${w[t.holiday_weekday]??""}`:"aus";case"boost":return`${t.boost_minutes} min`;case"bak":return t.backup?"automatisch":"manuell";case"ord":return n.length?"eigene":"alphabetisch";default:return""}}function or(e,t){return e.groups[t]??=e.width>=600,e.groups[t]}function F(e,t,n,s,r){let o=or(e,n);return a`<div class="sgroup ${o?"":"closed"}">
    <button
      class="shead"
      aria-expanded=${o?"true":"false"}
      @click=${()=>{e.groups[n]=!o,e.requestUpdate()}}
    >
      <span>${s}</span><span class="sinfo">${rr(n,t.settings,t.order)}</span
      ><span class="gchev">▾</span>
    </button>
    <div class="sbody">${r}</div>
  </div>`}function ir(e,t){let n=e.hass,s=n?Ne(n):[],r=t.persons.filter(l=>s.includes(l)),o=r.length?r:s,i=l=>{let c=o.includes(l)?o.filter(d=>d!==l):[...o,l];c.length&&I(e,{persons:c.length===s.length?[]:c})};return a`
    <div class="srow">
      <span>Automatisch erkennen</span
      >${N(e,"presence_auto","Abwesenheit automatisch erkennen")}
    </div>
    <div class="srow col ${t.presence_auto?"":"dim"}">
      <span>Zählt, wenn diese Personen weg sind <span class="sub">(● = zu Hause)</span></span>
      <div class="chips">
        ${s.length?s.map(l=>{let c=o.includes(l);return a`<button
                  class="chip person ${c?"on":""}"
                  title=${c?"zählt für Abwesenheit":"wird ignoriert"}
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{i(l)}}
                >
                  <span class="pdot ${n?.states[l]?.state==="home"?"home":""}"></span>${n?.states[l]?.attributes.friendly_name??l}
                </button>`}):a`<span class="hint">Keine person-Entitäten gefunden</span>`}
      </div>
      ${r.length?u:a`<span class="sub">Alle Personen ausgewählt.</span>`}
    </div>
    <div class="srow ${t.presence_auto?"":"dim"}">
      <span>Abwesend nach</span>${z(e,"away_delay_minutes","min",5,0,240)}
    </div>
    <div class="srow col">
      <span>Bei Abwesenheit</span>${Be(e,"away_mode",[["away","Preset Abwesend"],["eco","Preset Eco"],["temperature","Absenktemperatur"]])}
    </div>
    ${t.away_mode==="temperature"?a`<div class="srow">
            <span>Absenktemperatur</span>${z(e,"away_temperature","°C",.5,5,22)}
          </div>`:u}
    <div class="sub">
      Fehlt ein Preset am Thermostat, wird automatisch die Absenktemperatur genutzt.
    </div>
  `}function ar(e,t){return a`
    <div class="srow col">
      <span>Gilt</span>${Be(e,"override_mode",[["next_slot","Bis zum nächsten Zeitfenster"],["duration","Feste Dauer"],["unlimited","Bis zum Zurücksetzen"]])}
    </div>
    ${t.override_mode==="duration"?a`<div class="srow">
            <span>Dauer</span>${z(e,"override_hours","h",.5,.5,48)}
          </div>`:u}
    <div class="sub">
      Fenster-, Tür- und Außentemperatur-Abschaltung von Better Thermostat zählen nicht als manuelle
      Änderung.
    </div>
  `}function lr(e,t){let n=e.hass,s=n?nn(n):[],r=s.map(c=>({value:c,label:n?.states[c]?.attributes.friendly_name??c})),o=n?.states[t.preheat_sensor],i=t.preheat_sensor?t.preheat_direction_sensor:"",l=n?.states[i]?.state;return a`
    <div class="srow">
      <span>Aktiv</span>${N(e,"preheat","Vorheizen bei Heimkehr")}
    </div>
    ${t.presence_auto?u:a`<div class="sub warnt">Wirkt nur mit „Abwesenheit automatisch erkennen“.</div>`}
    <div class="srow col ${t.preheat?"":"dim"}">
      <span>Entfernungssensor (Proximity)</span>
      ${Q(e,"preheat_sensor",r,"– bitte wählen –")}
      ${o?a`<span class="sub"
              >Nächste Person: ${o.state} ${o.attributes.unit_of_measurement??""} ·
              ${qt[l??""]??l??"–"}</span
            >`:s.length?u:a`<span class="sub"
                >Kein Proximity-Sensor gefunden. Integration „Proximity“ mit Zone „Zuhause“
                einrichten.</span
              >`}
      ${i?a`<span class="sub">Richtung: <code>${i}</code></span>`:u}
    </div>
    <div class="srow ${t.preheat?"":"dim"}">
      <span>Heizen ab</span>${z(e,"preheat_km","km",.5,.5,50)}
    </div>
    <div class="sub">
      Startet, sobald jemand in diesen Radius hineinfährt (Ampelstopps egal) oder darin 2 min auf
      Zuhause zufährt. Erneutes Absenken erst ab doppelter Entfernung.
    </div>
  `}function cr(e,t){let n=e.hass,s=n?rn(n):[],r=n?on(n):[],o=n?.states[t.outdoor_sensor],i=o?t.outdoor_sensor.startsWith("weather.")?o.attributes.temperature:o.state:void 0;return a`
    <div class="srow col">
      <span>Companion App (Aktion mit Tasten)</span>
      ${Q(e,"notify_action",n?sn(n):[],"– keine –")}
    </div>
    <div class="srow col">
      <span>Benachrichtigungs-Entitäten</span>
      <div class="chips">
        ${s.length?s.map(l=>{let c=t.notify_entities.includes(l.value);return a`<button
                  class="chip ${c?"on":""}"
                  ?disabled=${!e.isAdmin}
                  @click=${()=>{I(e,{notify_entities:c?t.notify_entities.filter(d=>d!==l.value):[...t.notify_entities,l.value]})}}
                >
                  ${l.label}
                </button>`}):a`<span class="hint">Keine notify-Entitäten gefunden</span>`}
      </div>
    </div>
    <div class="sub2">🪟 Fenster offen</div>
    <div class="srow">
      <span>Hinweis bei offenem Fenster</span
      >${N(e,"window_notice","Hinweis bei offenem Fenster")}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Hinweis nach</span>${z(e,"window_minutes","min",1,1,120)}
    </div>
    <div class="srow ${t.window_notice?"":"dim"}">
      <span>Taste „Erinnern“ nach</span
      >${z(e,"window_snooze_minutes","min",5,5,120)}
    </div>
    <div class="srow col ${t.window_notice?"":"dim"}">
      <span>Außentemperatur</span
      >${Q(e,"outdoor_sensor",r,"keine – immer melden")}
      ${i!==void 0?a`<span class="sub">aktuell ${$(Number(i))} °C</span>`:u}
    </div>
    ${t.outdoor_sensor?a`<div class="srow ${t.window_notice?"":"dim"}">
            <span>Nur melden unter</span
            >${z(e,"window_outdoor_max","°C",1,-20,30)}
          </div>`:u}
    <div class="sub">
      In der Companion App mit Tasten „Erinnern“ und „Ignorieren“; die Meldung verschwindet, sobald
      das Fenster zu ist.
    </div>
    <div class="sub2">⚠ Thermostat nicht erreichbar</div>
    <div class="srow">
      <span>Warnung bei Ausfall</span>${N(e,"outage_notice","Warnung bei Ausfall")}
    </div>
    <div class="srow ${t.outage_notice?"":"dim"}">
      <span>Warnen nach</span>${z(e,"outage_minutes","min",15,15,720)}
    </div>
    <div class="sub">
      Gilt für Thermostate mit Plan (leere Batterie, Funkproblem). Ist es wieder da, verschwindet
      die Meldung und der Heizplan holt verpasste Schaltzeiten sofort nach.
    </div>
  `}function pr(e,t){let n=t.settings,s=e.hass?an(e.hass):[],r=h(e.now),o=Object.entries(t.holidays).filter(([i])=>i>=r).sort(([i],[l])=>i.localeCompare(l)).slice(0,4).map(([i,l])=>`${be(A(i),e.now)} ${l}`).join(" · ");return a`
    <div class="srow">
      <span>Wie Wochenende heizen</span
      >${N(e,"holidays","Feiertage wie Wochenende heizen")}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Kalender</span>${Q(e,"holiday_calendar",s,"– bitte wählen –")}
      ${s.length?u:a`<span class="sub"
              >Integration „Holiday“ hinzufügen (Land, Bundesland), dann hier auswählen.</span
            >`}
    </div>
    <div class="srow col ${n.holidays?"":"dim"}">
      <span>Feiertage nutzen den Plan von</span>${Be(e,"holiday_weekday",[[5,"Samstag"],[6,"Sonntag"]])}
    </div>
    ${o?a`<div class="sub">Nächste: ${o}</div>`:u}
    <div class="sub">Eine eigene Ausnahme für das Datum hat immer Vorrang.</div>
  `}function dr(e){return a`
    <div class="srow">
      <span>Dauer</span>${z(e,"boost_minutes","min",5,5,180)}
    </div>
    <div class="srow">
      <span>Temperatur</span>${z(e,"boost_temperature","°C",.5,15,30)}
    </div>
    <div class="sub">
      Nutzt das Boost-Preset von Better Thermostat, falls vorhanden – sonst diese Temperatur. Danach
      gilt automatisch wieder der Plan.
    </div>
  `}function ur(e,t){if(Array.isArray(e.config.entities))return a`<div class="sub">
      Die Reihenfolge ist in der Kartenkonfiguration (<code>entities:</code>) festgelegt.
    </div>`;let n=e.entities,s=(r,o)=>{e.setOrder($n(n,r,o))};return a`<div class="olist">
      ${n.map((r,o)=>a`<div class="orow">
            <span class="onr">${o+1}</span><span class="oname">${e.name(r)}</span>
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
      <button class="ghost" ?disabled=${!t.order.length} @click=${()=>{e.setOrder([])}}>
        Alphabetisch sortieren
      </button>
    </div>
    <div class="sub">Gilt auf allen Geräten. Neue Thermostate erscheinen am Ende.</div>`}function Jn(e,t){let n=t.settings;return a`<div class="settings">
    ${e.isAdmin?u:a`<div class="alert info wide">Einstellungen können nur Administratoren ändern.</div>`}
    ${F(e,t,"abw","Abwesenheit",ir(e,n))}
    ${F(e,t,"man","Manuelle Änderungen",ar(e,n))}
    ${F(e,t,"pre","Vorheizen bei Heimkehr",lr(e,n))}
    ${F(e,t,"win","Benachrichtigungen",cr(e,n))}
    ${F(e,t,"ft","Feiertage",pr(e,t))}
    ${F(e,t,"boost","Boost 🚀",dr(e))}
    ${F(e,t,"ord","Reihenfolge der Räume",ur(e,t))}
    ${F(e,t,"bak","Sicherung",Gn(e,t,n))}
  </div>`}var Xn=qe`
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
`;var xt="0.1.0",In={title:"Heizplan",min_temp:5,max_temp:30,step:.5},Ye=class extends D{constructor(){super(...arguments);this.config={type:"custom:heizplan-card",...In};this.width=800;this.drafts={};this.expanded={};this.edit={};this.copyTargets={};this.busy={};this.error=null;this.info=null;this.connectionError=null;this.showSettings=!1;this.showAbsences=!1;this.absenceDraft=null;this.absenceError=null;this.groups={};this.importPreview=null;this.importSettings=!0;this.importing=!1;this.pasteText="";this.showPaste=!1;this.localOrder=null;this.stats={};this.api=new Re(()=>this.hass);this.unsubscribe=null;this.signature=[]}static{this.styles=Xn}static get properties(){return{hass:{attribute:!1},config:{state:!0},data:{state:!0},width:{state:!0}}}setConfig(n){if(typeof n!="object")throw new Error("Ungültige Konfiguration");this.config={...In,...n}}static getStubConfig(){return{}}static getConfigElement(){return document.createElement("heizplan-card-editor")}getCardSize(){return 3+this.entities.length*2}getGridOptions(){return{columns:"full",min_columns:6}}connectedCallback(){super.connectedCallback(),this.timer=setInterval(()=>{this.requestUpdate()},6e4),this.resizeObserver=new ResizeObserver(n=>{let s=n[0]?.contentRect.width;s&&Math.abs(s-this.width)>1&&(this.width=s)}),this.resizeObserver.observe(this),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this.timer),this.resizeObserver?.disconnect(),this.unsubscribe?.(),this.unsubscribe=null}subscribe(){this.unsubscribe||!this.hass||!this.isConnected||(this.unsubscribe=Ft(this.hass,{update:n=>{this.connectionError=null,this.data=n.state,this.localOrder&&mr(this.localOrder,n.state.order)&&(this.localOrder=null)},error:n=>{this.connectionError=n,this.requestUpdate()}}))}shouldUpdate(n){if(n.size!==1||!n.has("hass")||!this.hass)return!0;let s=this.currentSignature();return!(s.length===this.signature.length&&s.every((r,o)=>r===this.signature[o]))}willUpdate(n){n.has("hass")&&this.hass&&(dn(this.hass.config.time_zone),this.subscribe())}currentSignature(){return this.watchedEntities().map(n=>this.hass?.states[n])}updated(){this.signature=this.currentSignature();for(let n of this.entities)this.expanded[n]&&Nn(this,n)}watchedEntities(){let n=Object.values(this.data?.entities??{}).filter(o=>!!o),s=[...this.entities,...n],r=this.data?.settings;return this.showSettings&&this.hass&&r&&(s.push(...Ne(this.hass),r.preheat_sensor,r.preheat_direction_sensor),s.push(r.outdoor_sensor)),s.filter(Boolean)}get scheme(){return Xt(this.config.farbschema)}get now(){return un()}get isAdmin(){return this.hass?.user?.is_admin??!1}get holidays(){let n=this.data?.settings;return n?.holidays?{dates:new Map(Object.entries(this.data?.holidays??{})),weekday:n.holiday_weekday}:fn}get order(){return this.localOrder??this.data?.order??[]}get entities(){if(!this.hass)return[];let n=Qt(this.hass,this.config);return Array.isArray(this.config.entities)?n:xn(n,this.order,s=>this.name(s))}name(n){return this.hass?en(this.hass,n):n}presetTemps(n){return this.hass?tn(this.hass,n):{}}stored(n){let s=this.data?.rooms[n];return s?pt(s,this.now):null}plan(n){return this.drafts[n]??this.stored(n)??Me()}draft(n){return this.drafts[n]??=$e(this.plan(n)),this.drafts[n]}editSlots(n){let s=this.edit[n],r=this.draft(n);return s?s.date?(r.exceptions[s.date]??=$e(we(r,A(s.date),this.holidays)),r.exceptions[s.date]??[]):r.days[s.day]??[]:[]}openEdit(n,s,r){this.expanded[n]=!0,this.edit[n]={day:s,date:r},this.copyTargets[n]=new Set,r&&this.editSlots(n),this.requestUpdate()}weekdayKey(n){return h(O(n,this.now))}async run(n,s){s&&(this.busy[s]=!0),this.error=null,this.requestUpdate();try{return await n(),!0}catch(r){return this.error=`Fehlgeschlagen: ${L(r)}`,!1}finally{s&&(this.busy[s]=!1),this.requestUpdate()}}async save(n,s){await this.run(()=>s?this.api.setPlan(n,pt(s,this.now)):this.api.deletePlan(n),n)&&(delete this.drafts[n],s||(this.edit[n]=null),this.requestUpdate())}async setOrder(n){this.localOrder=n,this.requestUpdate(),await this.run(()=>this.api.setOrder(n))}render(){let n=this.data,s=n?Yt(n)?this.renderBody(n):a`<div class="alert">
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
      ${this.showSettings?Jn(this,n):u} ${Cn(this,n)}
      ${s.length?s.map(r=>Wn(this,r,s)):a`<div class="hint pad">
              Keine Better-Thermostat-Entitäten gefunden. Mit <code>all_climate: true</code> werden
              alle Thermostate angezeigt.
            </div>`}
    `}};function mr(e,t){return e.length===t.length&&e.every((n,s)=>n===t[s])}var hr=[{name:"title",selector:{text:{}}},{name:"entities",selector:{entity:{domain:"climate",multiple:!0}}},{name:"exclude",selector:{entity:{domain:"climate",multiple:!0}}},{name:"all_climate",selector:{boolean:{}}},{type:"grid",name:"",schema:[{name:"min_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"max_temp",selector:{number:{min:5,max:30,step:.5,unit_of_measurement:"°C"}}},{name:"step",selector:{number:{min:.1,max:1,step:.1,unit_of_measurement:"°C"}}}]},{name:"farbschema",selector:{select:{mode:"dropdown",options:Object.entries(Pe).map(([e,t])=>({value:e,label:t.name}))}}}],gr={title:"Titel",entities:"Thermostate (feste Liste statt automatischer Erkennung)",exclude:"Ausblenden",all_climate:"Alle Klima-Entitäten statt nur Better Thermostat",min_temp:"Minimum",max_temp:"Maximum",step:"Schrittweite",farbschema:"Farbschema"},$t=class extends D{static get properties(){return{hass:{attribute:!1},config:{state:!0}}}setConfig(t){this.config=t}render(){return!this.hass||!this.config?u:a`<ha-form
      .hass=${this.hass}
      .data=${this.config}
      .schema=${hr}
      .computeLabel=${t=>gr[t.name]??t.name}
      @value-changed=${t=>{let n={...t.detail.value};for(let[s,r]of Object.entries(n))(r===""||Array.isArray(r)&&!r.length)&&delete n[s];this.config=n,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}}
    ></ha-form>`}};customElements.get("heizplan-card-editor")||customElements.define("heizplan-card-editor",$t);customElements.get("heizplan-card")||(customElements.define("heizplan-card",Ye),window.customCards=window.customCards??[],window.customCards.push({type:"heizplan-card",name:"Heizplan",description:"Wochenplan-Editor für Better Thermostat",preview:!1,documentationURL:"https://github.com/jldillmann/ha-heizplan"}),console.info(`%c HEIZPLAN-CARD %c ${xt} `,"background:#ff6f00;color:#fff;font-weight:700",""));
