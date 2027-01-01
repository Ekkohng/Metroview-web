// MetroView · dependency-free custom elements. Load once with <script defer>.
(() => {
  const number = (n) => String(n).padStart(2, '0');
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  function value(element, name, fallback, minimum = 0) {
    const raw = element.getAttribute(name);
    return raw?.trim() && Number.isFinite(+raw) ? Math.max(minimum, +raw) : fallback;
  }

  const itemTemplate = document.createElement('template');
  itemTemplate.innerHTML = `
    <style>
      :host {
        display:block; flex:none; position:relative; overflow:hidden;
        width:var(--mv-strip); border-radius:var(--mv-radius);
        background:var(--metro-color,#085bc4); color:white;
        transition:width var(--mv-time) var(--mv-ease);
      }
      :host([active]) { width:var(--mv-open) }
      * { box-sizing:border-box }
      button { cursor:pointer; font:inherit; border:0; color:inherit; background:none; padding:0 }
      button:focus-visible { outline:3px solid #ffda32; outline-offset:-4px }
      .strip, .page { position:absolute; inset:0 }
      .strip {
        width:100%; height:100%; display:flex; flex-direction:column;
        justify-content:space-between; align-items:center; padding:26px 0;
        transition:background .2s, opacity calc(var(--mv-time)*.3);
      }
      .strip:hover { background:rgb(255 255 255 / .115) }
      .strip .name {
        writing-mode:vertical-rl; transform:rotate(180deg); white-space:nowrap;
        font-size:18px; font-weight:500; letter-spacing:-.035em; max-height:70%;
        text-overflow:ellipsis; overflow:hidden;
      }
      .icon { display:grid; place-items:center; height:26px }
      ::slotted([slot=icon]),.icon svg { width:25px; height:25px }
      .index,.count { font:500 14px/1.3 var(--metro-mono,ui-monospace,monospace); letter-spacing:.025em }
      .page {
        container:panel / inline-size; width:var(--mv-page); opacity:0;
        transition:opacity calc(var(--mv-time)*.34) ease calc(var(--mv-time)*.56);
        --inset:clamp(24px,3vw,46px);
      }
      .page.from-left { left:auto }
      :host([active]) .page { opacity:1; transition-delay:0s }
      :host([active]) .strip, [inert] { opacity:0; pointer-events:none }
      :host(:not([active])) .strip { transition-delay:0s,calc(var(--mv-time)*.7) }
      .body { height:100%; overflow:auto; scrollbar-width:thin; touch-action:var(--mv-touch) }
      .footer {
        position:absolute; bottom:0; left:0; right:0; display:flex; pointer-events:none;
        align-items:flex-end; justify-content:space-between; gap:12px; padding:var(--inset);
      }
      .heading { min-width:0 }
      h2 { margin:0; font-size:clamp(34px,6.2cqw,78px); line-height:1.06; font-weight:400;
        letter-spacing:-.064em; overflow-wrap:anywhere; text-wrap:balance }
      .controls { display:flex; align-items:center; gap:22px; flex:none }
      .count { display:flex; gap:9px; align-items:center; font-size:14px }
      .total { opacity:.78 }
      .next {
        width:58px; height:58px; border:1.5px solid currentColor; border-radius:50%;
        display:grid; place-items:center; pointer-events:auto; transition:background .2s,color .2s;
      }
      .next:hover { background:white; color:#111; border-color:white }
      .next svg { width:28px; height:28px }
      [hidden] { display:none }
      @container panel (max-width:580px) {
        .footer { --inset:20px }
        .footer { flex-direction:column; align-items:start; gap:18px }
        .controls { align-self:end; gap:14px }
        .next { width:44px; height:44px }
        .next svg { width:22px; height:22px }
        .count { font-size:12px; gap:6px }
        h2 { font-size:clamp(26px,10cqw,44px) }
      }
      @container panel (max-width:190px) {
        .footer { --inset:12px }
      }
      @media(prefers-reduced-motion:reduce) { :host, * { transition:none!important } }
    </style>
    <div class="page" part="page" inert>
      <div class="body" part="body"><slot></slot></div>
      <div class="footer" part="footer">
        <div class="heading"><slot name="caption"></slot><h2 part="title"></h2></div>
        <div class="controls">
          <div class="count" aria-hidden="true"><span></span><span class="total"></span></div>
          <button type="button" class="next" part="next">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true">
              <path d="M2 12h19m-8-8 8 8-8 8"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
    <button type="button" class="strip" part="strip">
      <span class="icon" aria-hidden="true"><slot name="icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="4" width="18" height="16"/><path d="M15 4v16"/>
        </svg>
      </slot></span>
      <span class="name"></span><span class="index"></span>
    </button>`;

  class MetroItem extends HTMLElement {
    static observedAttributes = ['header'];
    constructor() {
      super();
      const root = this.attachShadow({mode:'open'});
      root.append(itemTemplate.content.cloneNode(true));
      this.strip = root.querySelector('.strip');
      this.page = root.querySelector('.page');
      this.nextButton = root.querySelector('.next');
      this.strip.onclick = () => this.parentElement?.select(this);
      this.nextButton.onclick = () => this.parentElement?.next();
    }
    get header() { return this.getAttribute('header') || ''; }
    set header(text) { this.setAttribute('header', text); }
    get active() { return this.hasAttribute('active'); }
    attributeChangedCallback() { this.parentElement?.refresh?.(); }
    render(i, items, selected) {
      const root = this.shadowRoot;
      const name = this.header || 'Item ' + (i+1);
      const active = i === selected;
      this.setAttribute('role','group');
      this.setAttribute('aria-label', name + ', ' + (i+1) + ' of ' + items.length);
      this.toggleAttribute('active',active);
      // Keep the page attached to the moving edge, including on the return trip.
      if (!active) this.page.classList.toggle('from-left',i < selected);
      this.page.inert = !active;
      this.strip.inert = active;
      this.strip.setAttribute('aria-label','Show ' + name);
      root.querySelector('.name').textContent = root.querySelector('h2').textContent = name;
      root.querySelector('.index').textContent = root.querySelector('.count span').textContent = number(i+1);
      root.querySelector('.total').textContent = '/ ' + number(items.length);
      this.nextButton.hidden = items.length < 2;
      const next = (i+1) % items.length;
      this.nextButton.setAttribute('aria-label','Next item, ' + (items[next].header || 'Item ' + (next+1)));
    }
  }

  class MetroView extends HTMLElement {
    static observedAttributes = ['spacing','radius','strip-width','selected-index'];
    constructor() {
      super();
      this.attachShadow({mode:'open'}).innerHTML = `
        <style>
          :host {
            display:block; height:var(--metro-height,480px); overflow-x:auto;
            font-family:inherit; --mv-touch:pan-y pinch-zoom; touch-action:var(--mv-touch); scrollbar-width:thin;
            --mv-ease:cubic-bezier(.65,0,.16,1); --mv-time:0s;
          }
          :host([data-moving]) { --mv-time:var(--metro-duration,640ms) }
          .track { height:100%; display:flex; gap:var(--mv-gap); min-width:var(--mv-min) }
          .status { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%) }
          :host([data-overflow]) { --mv-touch:auto }
        </style>
        <div class="track"><slot></slot></div>
        <span class="status" aria-live="polite" aria-atomic="true"></span>`;
      this.shadowRoot.querySelector('slot').onslotchange = () => this.refresh();
      this.resize = new ResizeObserver(() => this.layout());
      this.addEventListener('keydown', e => {
        if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey ||
            ![this,...this.items].includes(e.target)) return;
        const keys = {ArrowLeft:()=>this.previous(), ArrowRight:()=>this.next(),
          Home:()=>this.select(0), End:()=>this.select(this.items.length-1)};
        if (Object.hasOwn(keys,e.key)) { e.preventDefault(); keys[e.key](); }
      });
      let start, swiped = false;
      this.addEventListener('click', e => {
        if (swiped && e.detail) { e.preventDefault(); e.stopPropagation(); }
        swiped = false;
      },true);
      this.addEventListener('pointerdown', e => {
        start = null;
        swiped = false;
        if (!e.isPrimary || e.button || this.hasAttribute('data-overflow') ||
            e.composedPath().some(el => el.matches?.('input,select,textarea,[contenteditable]'))) return;
        start = {x:e.clientX, y:e.clientY, id:e.pointerId};
        if (!e.composedPath().some(el => el.matches?.('button,a'))) this.setPointerCapture(e.pointerId);
      });
      this.addEventListener('pointercancel', () => start = null);
      this.addEventListener('pointerup', e => {
        if (!start || start.id !== e.pointerId) return;
        const dx = e.clientX-start.x, dy = e.clientY-start.y;
        start = null;
        if (Math.abs(dx) > Math.max(38,Math.abs(dy)*1.35)) {
          swiped = true;
          dx < 0 ? this.next() : this.previous();
        }
      });
      this.addEventListener('dragstart', e => { if (e.target instanceof HTMLImageElement) e.preventDefault(); });
    }
    connectedCallback() {
      if (!this.hasAttribute('role')) this.setAttribute('role','region');
      if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
      this.refresh();
      this.resize.observe(this);
    }
    disconnectedCallback() { this.resize.disconnect(); }
    attributeChangedCallback(name) {
      if (!this.isConnected) return;
      if (name === 'selected-index') this.refresh();
      else { this.removeAttribute('data-moving'); this.layout(); }
    }
    get items() { return Array.from(this.children).filter(el => el instanceof MetroItem); }
    get spacing() { return value(this,'spacing',10); }
    set spacing(px) { this.setAttribute('spacing',px); }
    get radius() { return value(this,'radius',6); }
    set radius(px) { this.setAttribute('radius',px); }
    get stripWidth() { return value(this,'strip-width',64,32); }
    set stripWidth(px) { this.setAttribute('strip-width',px); }
    get selectedIndex() { return this._index ?? -1; }
    set selectedIndex(n) { this.select(n); }
    get selectedItem() { return this._current || null; }
    next() { this.select((this.selectedIndex+1) % this.items.length); }
    previous() { this.select((this.selectedIndex+this.items.length-1) % this.items.length); }
    select(target) {
      const i = target instanceof MetroItem ? this.items.indexOf(target) : target;
      if (Number.isInteger(i) && i >= 0 && i < this.items.length) this.setAttribute('selected-index',i);
    }
    layout() {
      // Each page holds its full layout while its host clips the moving edge.
      const reserved = Math.max(0,this.items.length-1) * (this.stripWidth + this.spacing);
      const min = reserved + 144;
      this.style.setProperty('--mv-min',min+'px');
      this.style.setProperty('--mv-strip',this.stripWidth+'px');
      this.style.setProperty('--mv-gap',this.spacing+'px');
      this.style.setProperty('--mv-radius',this.radius+'px');
      this.style.setProperty('--mv-open','calc(100% - ' + reserved + 'px)');
      this.style.setProperty('--mv-page',Math.max(144,this.clientWidth-reserved)+'px');
      this.toggleAttribute('data-overflow',this.clientWidth < min);
    }
    refresh() {
      if (!this.isConnected) return;
      const items = this.items;
      const index = Math.min(items.length-1,Math.floor(value(this,'selected-index',0)));
      const old = this._current;
      const current = items[index];
      if (old !== current) this.toggleAttribute('data-moving',!!old && items.includes(old));
      const focusInside = this.contains(document.activeElement) && document.activeElement !== this;
      this._index = index;
      this._current = current;
      this.layout();
      items.forEach((item,i) => item.render(i,items,index));
      if (!current || current === old) return;
      this.shadowRoot.querySelector('.status').textContent = current.getAttribute('aria-label');
      if (focusInside) current.nextButton.focus({preventScroll:true});
      if (this.hasAttribute('data-overflow')) this.scrollLeft = index*(this.spacing+this.stripWidth);
      if (old) this.dispatchEvent(new CustomEvent('metro-change', {
        bubbles:true, detail:{index,item:current,previous:old}
      }));
    }
  }
  customElements.define('metro-item',MetroItem);
  customElements.define('metro-view',MetroView);
})();
