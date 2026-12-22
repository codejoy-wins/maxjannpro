// Shared destinations. Root-relative URLs work on nested pages, too.
(() => {
  const destinations = [
    ["DJ Aliens", "/alien.html"],
    ["Music", "/music.html"],
    ["Blog", "/blog"],
    ["Story", "/story.html"],
    ["Chess", "/chess.html"],
    ["Web Development", "/web.html"],
    ["Articles", "/articles.html"],
    ["Projects", "/projects.html"],
    ["Numerology", "/numerology.html"],
    ["Education", "/education.html"],
    ["Poem", "/poem.html"],
    ["Reviews", "/home.html"],
    ["Videos", "/videos.html"],
    ["Art", "/art.html"],
    ["Game Design", "/game.html"],
    ["Contact", "/contact.html"],

  ];

  function pagePath(pathname) {
    return pathname.replace(/\/+$/, '').replace(/\/index\.html$/i, '').replace(/\.html$/i, '') || '/';
  }

  // Flight is isolated from both the host page and the original nav themes.
  const flightIcons = {
    "DJ Aliens": "M3 12v1m4-6v11m5-15v18m5-14v10m4-7v4",
    "Blog": "M4 3h12v18H4zM8 7h5M8 11h4m7-6h2v13l-1 2-1-2z",
    "Story": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    "Chess": "M5 20h15v2H4zM6 17c0-5 7-5 6-9l-5 3-3-2 5-5V2l4 2q6 1 6 13ZM10 7h.3",
    "Articles": "M5 3h14v18H5zM9 7h6M9 11h6M9 15h4",
    "Music": "M9 17V6l11-3v11M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0",
    "Education": "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7",
    "Reviews": "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
    "Videos": "M2 5h20v14H2zM10 9l5 3-5 3z",
    "Art": "M12 3a9 9 0 1 0 0 18c4 0-2-6 4-6 8 0 6-12-4-12ZM7 11h.6M10 7h.6M15 8h.6M6 15h.6",
    "Game Design": "M8 6h8q4 0 5 6l1 5q0 5-5 0l-2-2H9l-2 2q-5 5-5 0l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.4m2-2h.4",
    "Web Development": "M8 6l-6 6 6 6M16 6l6 6-6 6M14 3l-4 18",
    "Numerology": "M10 3L6 21M18 3l-4 18M3 9h18M2 15h18",
    "Contact": "M2 5h20v14H2ZM2 6l10 8L22 6",
    "Projects": "M2 6V4h8l2 3h10v13H2ZM2 10h20",
    "Poem": "M3 21l12-12M6 18l1-8 6-6Q22-2 21 6l-3 6-5 1 2 2-3 3z"
};
  const flightStyles = `
    :host { display:block; position:relative; z-index:9; color-scheme:dark }
    * { box-sizing:border-box }
    details { position:relative; --ice:#88e6ff; --gold:#ffda93;
      font:500 14px/1.2 system-ui,sans-serif; text-align:left; letter-spacing:normal }
    svg { display:block; fill:none; stroke:currentColor; stroke-width:1.55;
      stroke-linecap:round; stroke-linejoin:round; width:23px; height:23px; flex:none }
    summary, nav { --cut:10px; clip-path:polygon(0 var(--cut),var(--cut) 0,100% 0,100% calc(100% - var(--cut)),calc(100% - var(--cut)) 100%,0 100%);
      isolation:isolate; background:linear-gradient(120deg,#ffda8c,#47799c 28%,#84eaff 51%,#315a7d 76%,#9cf1ff) }
    summary::before,nav::before { content:""; position:absolute; inset:1px; clip-path:inherit;
      z-index:-1; background:linear-gradient(125deg,#162c43,#08172a) }
    summary { position:relative; display:flex; align-items:center; justify-content:center; gap:10px;
      min-height:44px; padding:0 16px; cursor:pointer; color:#e4f8ff;
      font:600 13px/1 system-ui,sans-serif; letter-spacing:.04em; list-style:none }
    summary::-webkit-details-marker { display:none }
    summary svg { color:var(--ice); width:24px; height:24px }
    summary::after { content:""; width:6px; height:6px; border:solid var(--ice);
      border-width:0 1.5px 1.5px 0; transform:translateY(-2px) rotate(45deg) }
    details[open] summary::after { transform:translateY(2px) rotate(225deg) }
    summary:is(:hover,:focus-visible)::before,details[open] summary::before { background:linear-gradient(110deg,#154865,#0d253e) }
    summary:focus-visible::before { inset:3px }
    nav { --cut:18px; position:absolute; right:0; top:calc(100% + 9px);
      width:min(556px,90vw); color:#e2effb; padding:1px; background:linear-gradient(126deg,#ffdb94,#5298bc 20%,#254861 44%,#39779a 86%,#90efff) }
    nav::before { background:repeating-linear-gradient(115deg,#86eaff99 0 2px,transparent 2px 6px) center top/64px 4px no-repeat,
      radial-gradient(ellipse at 50% 0,#14446880,transparent 68%),linear-gradient(130deg,#101e33,#061121 75%);
      box-shadow:inset 0 0 24px #4dceff1c }
    nav::after { content:""; position:absolute; left:40%; right:40%; bottom:1px; height:2px;
      background:linear-gradient(90deg,transparent,#8deaff,transparent) }
    .deck { overflow:auto; overscroll-behavior:contain; max-height:calc(100vh - 100px);
      max-height:calc(100dvh - 100px); padding:0 14px 16px; scrollbar-width:thin; scrollbar-color:#4186a9 #081629 }
    .bar { display:flex; align-items:center; gap:13px; height:62px; padding:0 5px;
      color:var(--ice); font:600 11px/1 ui-monospace,Menlo,monospace; letter-spacing:.18em }
    a { color:inherit; text-decoration:none }
    .home { color:var(--gold); padding:4px; border-right:1px solid #95cbe041; padding-right:13px }
    .home svg { width:39px; height:34px; filter:drop-shadow(0 0 5px #ffca603d) }
    .scale { flex:1; height:16px; position:relative; background:
      repeating-linear-gradient(90deg,#8cdffc88 0 1px,transparent 1px 30px) bottom center/100% 10px no-repeat,
      repeating-linear-gradient(90deg,#85dfff66 0 1px,transparent 1px 6px) bottom center/100% 5px no-repeat;
      border-bottom:1px solid #83eaff70 }
    .scale::before { content:""; position:absolute; left:50%; top:0; border:5px solid transparent;
      border-top:7px solid var(--gold); transform:translateX(-50%) }
    .routes { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:4px }
    .routes>* { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center;
      gap:7px; min-height:82px; text-align:center; padding:5px 2px; font-size:13px;
      background:linear-gradient(#86dbff0a,#75c8ff03); border:1px solid #87dfff21; border-radius:4px }
    .routes svg { color:#93d8f4 }
    .routes [aria-current] { background:linear-gradient(#ecb94e08,#f6bd5026); color:var(--gold); border-color:#efbe6666 }
    .routes [aria-current] svg { color:inherit }
    .routes>*::after { content:""; position:absolute; bottom:-1px; width:42%; height:2px; background:currentColor;
      box-shadow:0 0 9px currentColor; transform:scaleX(0) }
    .routes :is([aria-current],a:hover,a:focus-visible)::after { transform:scaleX(1) }
    a:is(:hover,:focus-visible) { color:#bcf7ff; background-color:#49d6ff20; border-color:#91f0ff88 }
    a:focus-visible { outline:2px solid #c4f5ff; outline-offset:-2px }
    a:is(:hover,:focus-visible) svg { color:#abf5ff; transform:translateY(-2px); filter:drop-shadow(0 0 6px #5bdfffa6) }
    @media(prefers-reduced-motion:no-preference) {
      a,svg,.routes>*::after { transition:color .18s,background-color .18s,border-color .18s,transform .18s,filter .18s }
      details[open] nav { animation:engage .18s ease-out }
      @keyframes engage { from { opacity:0; transform:translateY(-5px) } }
    }
    @media(max-width:600px) {
      summary { gap:7px; padding:0 11px; font-size:12px }
      summary svg { width:19px }
      .deck { padding:0 9px 12px }
      .bar { height:54px }
      .routes { grid-template-columns:repeat(2,minmax(0,1fr)) }
      .routes>* { flex-direction:row; justify-content:start; text-align:left; min-height:46px; font-size:12px; padding:5px 8px }
      .routes svg { width:19px; height:19px }
      .routes>*::after { left:29% }
    }
    @media(max-width:365px) { summary svg { display:none } summary { padding:0 9px } }
  `;

  function buildFlight(toggle, nav) {
    const style = document.createElement('style');
    style.textContent = flightStyles;
    toggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12h7a4 4 0 0 0 8 0h7M12 8V3M3 6h4m10 0h4M5 18h3m8 0h3"/><circle cx="12" cy="12" r="1"/></svg>Explore`;
    nav.innerHTML = `<div class="deck"><div class="bar">
      <a class="home" href="/" aria-label="Max Jann home"><svg viewBox="0 0 60 50" aria-hidden="true">
      <path stroke-width="2.5" d="M3 45 25 5l22 40Z"/><ellipse cx="37" cy="21" rx="19" ry="6.7" transform="rotate(-9 37 21)"/>
      <path stroke="#ffebba" stroke-width="2.5" d="m30 14 4 7"/></svg></a>
      FLIGHT NAV<div class="scale" aria-hidden="true"></div></div><div class="routes"></div></div>`;
    nav.prepend(style);
    return nav.querySelector('.routes');
  }

  class JannNav extends HTMLElement {
    connectedCallback() {
      const menu = document.createElement('details');
      const toggle = document.createElement('summary');
      toggle.textContent = 'Explore';
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label', 'Site');

      const flight = this.getAttribute('theme') === 'flight';
      const routes = flight ? buildFlight(toggle, nav) : nav;
      const currentPage = pagePath(window.location.pathname);
      for (const [label, path] of destinations) {
        const current = pagePath(path) === currentPage;
        if (!flight && current) continue;

        const link = document.createElement(current ? 'span' : 'a');
        if (current) link.setAttribute('aria-current', 'page');
        else link.href = path;
        if (flight && flightIcons[label]) {
          link.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${flightIcons[label]}"/></svg>`;
        }
        link.append(label);
        routes.append(link);
      }

      menu.append(toggle, nav);
      const root = flight ? (this.shadowRoot || this.attachShadow({mode:'open'})) : this;
      this.replaceChildren();
      root.replaceChildren(menu);
      this.listeners = new AbortController();
      const options = { signal: this.listeners.signal };

      if (flight) {
        const position = () => {
          if (!menu.open) return;
          const box = toggle.getBoundingClientRect();
          const left = Math.max(8, Math.min(box.right - nav.offsetWidth, document.documentElement.clientWidth - nav.offsetWidth - 8));
          nav.style.right = (box.right - left - nav.offsetWidth) + 'px';
          nav.querySelector('.deck').style.maxHeight = Math.max(80, window.innerHeight - box.bottom - 24) + 'px';
        };
        menu.addEventListener('toggle', position, options);
        window.addEventListener('resize', position, options);
        menu.addEventListener('focusout', event => {
          if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
        }, options);
      }
      document.addEventListener('click', event => {
        if (!this.contains(event.target)) menu.open = false;
      }, options);

      document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !menu.open) return;
        const restoreFocus = this.contains(document.activeElement);
        menu.open = false;
        if (restoreFocus) toggle.focus();
      }, options);
    }

    disconnectedCallback() {
      this.listeners.abort();
    }
  }

  if (!customElements.get('jann-nav')) customElements.define('jann-nav', JannNav);
})();

// ============================================================
// AI LIGHTSABER — SOLAS
// Protocol Gold · Precision intelligence
//
// Usage:
// <ai-lightsaber>
//     A brief, carefully considered insight.
// </ai-lightsaber>
//
// Add the "open" attribute to start expanded.
// ============================================================

(() => {
    if (customElements.get("ai-lightsaber")) return;

    const template = document.createElement("template");

    template.innerHTML = `
        <style>
            :host {
                display: inline;
                text-align: left;
            }

            :host([hidden]),
            [hidden] {
                display: none !important;
            }

            button {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                min-height: 36px;
                margin: 0 3px;
                padding: 0 12px 0 9px;
                vertical-align: middle;
                color: #ffdb8b;
                background: linear-gradient(
                    115deg,
                    #242327,
                    #0c0c10
                );
                border: 1px solid #a88c55;
                border-radius: 30px;
                cursor: pointer;
                font: 600 11px/1 system-ui, sans-serif;
                letter-spacing: .15em;
                text-transform: uppercase;
                touch-action: manipulation;
                transition:
                    border-color .25s,
                    box-shadow .25s;
            }

            button:focus-visible {
                outline: 2px solid #51dcd9;
                outline-offset: 4px;
            }

            button:hover,
            :host([open]) button {
                border-color: #ffdb8b;
                box-shadow: 0 0 15px #ffb23232;
            }

            .saber {
                display: flex;
                align-items: center;
                width: 48px;
                height: 12px;
            }

            .hilt {
                width: 14px;
                height: 6px;
                border-radius: 2px 0 0 2px;
                border-left: 2px solid #d3bb8d;
                border-right: 3px solid #edc16b;

                background:
                    repeating-linear-gradient(
                        90deg,
                        #25252b 0 2px,
                        transparent 2px 3px
                    ),
                    linear-gradient(
                        #fff,
                        #606069 55%,
                        #a1a1ab
                    );
            }

            .blade {
                flex: 1;
                height: 3px;
                background: #fffce2;
                border-radius: 0 4px 4px 0;

                box-shadow:
                    0 0 2px 1px #ffe390,
                    0 0 7px 2px #ffa300,
                    0 0 11px #ff7b00;

                transform-origin: left;
                transform: scaleX(.66);
                transition: transform .2s ease-out;
            }

            button:is(:hover, :focus-visible) .blade,
            :host([open]) .blade {
                transform: scaleX(1);
            }

            .plus {
                font: 16px/1 system-ui;
                letter-spacing: 0;
                transition: transform .2s;
            }

            :host([open]) .plus {
                transform: rotate(45deg);
            }

            #insight {
                display: block;
                position: relative;
                box-sizing: border-box;
                max-width: 58ch;
                margin: 12px 0 18px;
                padding: 16px 20px;

                background: linear-gradient(
                    105deg,
                    #241f17,
                    #101013 80%
                );

                border-radius: 2px 12px 12px 2px;
                color: #fff5e0;
                font: 400 17px/1.55 system-ui, sans-serif;
                letter-spacing: normal;
                text-transform: none;
                white-space: normal;
                overflow-wrap: anywhere;
            }

            #insight::before {
                content: "";
                position: absolute;
                inset: 3px auto 3px 0;
                width: 2px;
                background: #fff9cb;
                border-radius: 2px;
                transform-origin: top;

                box-shadow:
                    0 0 4px #ffce5c,
                    0 0 14px #ff9d00;
            }

            @media (prefers-reduced-motion: no-preference) {
                #insight::before {
                    animation: ignite .24s ease-out;
                }

                @keyframes ignite {
                    from {
                        transform: scaleY(0);
                    }

                    to {
                        transform: scaleY(1);
                    }
                }
            }

            @media (prefers-reduced-motion: reduce) {
                .blade,
                .plus,
                button {
                    transition: none;
                }
            }

            @media (pointer: coarse) {
                button {
                    min-height: 44px;
                }
            }

            @media (forced-colors: active) {
                #insight {
                    border-left: 2px solid CanvasText;
                }
            }
        </style>

        <button
            type="button"
            aria-label="Solas AI insight"
            aria-controls="insight"
            aria-expanded="false"
        >
            <span class="saber" aria-hidden="true">
                <span class="hilt"></span>
                <span class="blade"></span>
            </span>

            Solas

            <span class="plus" aria-hidden="true">+</span>
        </button>

        <span
            id="insight"
            role="note"
            aria-label="Solas AI insight"
            hidden
        >
            <slot></slot>
        </span>
    `;

    class AILightsaber extends HTMLElement {

        static get observedAttributes() {
            return ["open"];
        }

        constructor() {
            super();

            const root = this.attachShadow({
                mode: "open"
            });

            root.append(template.content.cloneNode(true));

            const button = root.querySelector("button");

            button.addEventListener("click", () => {
                this.toggleAttribute("open");
            });

            root.addEventListener("keydown", (event) => {
                if (
                    event.key === "Escape" &&
                    this.hasAttribute("open")
                ) {
                    event.stopPropagation();
                    this.removeAttribute("open");
                    button.focus();
                }
            });
        }

        attributeChangedCallback() {
            const expanded = this.hasAttribute("open");

            this.shadowRoot
                .querySelector("button")
                .setAttribute("aria-expanded", String(expanded));

            this.shadowRoot
                .getElementById("insight")
                .hidden = !expanded;
        }
    }

    customElements.define("ai-lightsaber", AILightsaber);

})();