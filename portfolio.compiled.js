function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// The same components render the static pages at build time and hydrate in the browser.
const React = typeof window === "undefined" ? require("react") : window.React;
const {
  useEffect,
  useRef,
  useState,
  useContext
} = React;
const Site = React.createContext(null);
function languageChoice(language) {
  try {
    localStorage.setItem("portfolio-language", language);
  } catch {/* Private browsing */}
}
function Languages() {
  const {
    lang,
    alternate,
    t
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("div", {
    className: "languages",
    role: "group",
    "aria-label": t("Language", "Idioma")
  }, ["en", "es"].map(code => {
    const label = code === "en" ? "English" : "Español";
    return code === lang ? /*#__PURE__*/React.createElement("span", {
      key: code,
      lang: code,
      title: label,
      "aria-current": "true"
    }, code.toUpperCase()) : /*#__PURE__*/React.createElement("a", {
      key: code,
      href: alternate,
      lang: code,
      hrefLang: code,
      "aria-label": code.toUpperCase() + " · " + label,
      onClick: event => {
        languageChoice(code);
        event.currentTarget.href = alternate + location.search + location.hash;
      }
    }, code.toUpperCase());
  }));
}
function Arrow({
  direction = "out"
}) {
  return /*#__PURE__*/React.createElement("svg", {
    className: "arrow " + direction,
    "aria-hidden": "true",
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.85"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M3 12h17m-7.5-7.5L20 12l-7.5 7.5"
  }));
}
function Header() {
  const {
    routes,
    page,
    t,
    close
  } = useContext(Site);
  const nav = [[routes.services, t("Services", "Servicios")], [routes.work, t("Work", "Proyectos")], [routes.about, t("About", "Sobre mí")]];
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const header = useRef(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!header.current.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return /*#__PURE__*/React.createElement("header", {
    ref: header
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap bar"
  }, /*#__PURE__*/React.createElement("a", {
    href: routes.home,
    className: "logo",
    "aria-label": t("Juan Barrera home", "Juan Barrera, inicio"),
    onClick: () => setOpen(false)
  }, /*#__PURE__*/React.createElement("span", {
    className: "ring",
    "aria-hidden": "true"
  }), "juan", /*#__PURE__*/React.createElement("span", null, "."), "barrera"), /*#__PURE__*/React.createElement(Languages, null), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "menu",
    ref: menu,
    "aria-expanded": open,
    "aria-controls": "nav",
    onClick: () => setOpen(!open)
  }, open ? close : t("Menu", "Menú"), " ", /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, open ? "−" : "+")), /*#__PURE__*/React.createElement("nav", {
    id: "nav",
    "aria-label": t("Main", "Principal"),
    className: open ? "open" : ""
  }, nav.map(([href, label]) => /*#__PURE__*/React.createElement("a", {
    href: href,
    "aria-current": routes[page] === href ? "page" : undefined,
    key: href,
    onClick: () => setOpen(false)
  }, label)), /*#__PURE__*/React.createElement("a", {
    className: "contact-link",
    href: routes.contact,
    "aria-current": page === "contact" ? "page" : undefined,
    onClick: () => setOpen(false)
  }, t("Contact", "Contacto"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  })))));
}
function ProjectMark({
  id,
  playing,
  direction,
  children,
  ...events
}) {
  const canvas = useRef(null);
  const [stage, setStage] = useState(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const surface = canvas.current;
    let viewer,
      closed = false;
    const unavailable = () => setFallback(true);
    surface.addEventListener("webglcontextlost", unavailable);
    // Avoid CPU-backed 3D contexts and large scripts on constrained devices.
    // The local marks and all slideshow controls work without WebGL.
    if (!navigator.connection?.saveData && surface.getContext("webgl2", {
      antialias: true,
      alpha: true,
      failIfMajorPerformanceCaveat: true
    })) {
      import("./showcase.js").then(({
        createStage
      }) => {
        if (closed) return;
        viewer = createStage(surface, () => setReady(true));
        setStage(viewer);
      }).catch(unavailable);
    } else unavailable();
    return () => {
      closed = true;
      surface.removeEventListener("webglcontextlost", unavailable);
      viewer?.dispose();
    };
  }, []);
  useEffect(() => {
    if (!stage || fallback) return;
    stage.show(id, direction).catch(() => setFallback(true));
  }, [stage, fallback, id, direction]);
  useEffect(() => {
    stage?.play(playing && !fallback);
  }, [stage, playing, fallback]);
  function aim(event) {
    if (!playing || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    stage?.point((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1);
  }
  const rendered = ready && !fallback;
  return /*#__PURE__*/React.createElement("div", _extends({
    className: "art"
  }, events, {
    onPointerMove: aim,
    onPointerLeave: () => stage?.point(0, 0)
  }), !rendered && /*#__PURE__*/React.createElement("img", {
    key: id,
    className: "flat-mark",
    src: "/assets/" + id + "-mark.svg",
    alt: ""
  }), /*#__PURE__*/React.createElement("canvas", {
    ref: canvas,
    "aria-hidden": "true",
    className: rendered ? "rendered" : ""
  }), /*#__PURE__*/React.createElement("span", {
    className: "ground",
    "aria-hidden": "true"
  }), children);
}
function Showcase({
  covered,
  onOpen
}) {
  const {
    projects,
    t
  } = useContext(Site);
  const marks = ["jappy", "biomonke", "gaia"].map(id => projects.find(p => p.id === id));
  const reel = useRef(null);
  const clock = useRef(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(true);
  const [visible, setVisible] = useState(false);
  const [away, setAway] = useState(false);
  const [direction, setDirection] = useState(1);
  const project = marks[index];
  const playing = !paused && visible && !away && !covered;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .15), {
      threshold: .15
    });
    observer.observe(reel.current);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    setPaused(motion.matches);
    setAway(document.hidden);
    const stop = () => {
      if (motion.matches) setPaused(true);
    };
    const visibility = () => setAway(document.hidden);
    motion.addEventListener("change", stop);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  function step(by) {
    setDirection(by);
    setIndex(i => (i + by + marks.length) % marks.length);
  }

  // The same clock drives the progress line and the slide change.
  useEffect(() => {
    const fill = reel.current.querySelector(".elapsed");
    const timer = fill.animate([{
      transform: "scaleX(0)"
    }, {
      transform: "scaleX(1)"
    }], {
      duration: 6500,
      fill: "forwards"
    });
    timer.pause();
    clock.current = timer;
    timer.onfinish = () => step(1);
    return () => {
      timer.onfinish = null;
      timer.cancel();
    };
  }, [index]);
  useEffect(() => {
    const timer = clock.current;
    if (playing) timer?.play();else timer?.pause();
  }, [playing, index]);
  const start = useRef(null);
  const swipe = useRef(false);
  return /*#__PURE__*/React.createElement("figure", {
    className: "showcase",
    "aria-roledescription": t("carousel", "carrusel"),
    "aria-label": t("Featured projects", "Proyectos destacados"),
    ref: reel,
    "data-playing": playing,
    "data-direction": direction,
    onFocus: event => {
      if (event.target.matches(":focus-visible")) setPaused(true);
    }
  }, /*#__PURE__*/React.createElement(ProjectMark, {
    id: project.id,
    playing: playing,
    direction: direction,
    onTouchStart: e => {
      swipe.current = false;
      start.current = e.touches[0];
    },
    onTouchEnd: e => {
      const end = e.changedTouches[0];
      if (!start.current) return;
      const dx = end.clientX - start.current.clientX;
      swipe.current = Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY - start.current.clientY);
      if (swipe.current) step(dx < 0 ? 1 : -1);
    },
    onClickCapture: event => {
      if (swipe.current && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      swipe.current = false;
    }
  }, /*#__PURE__*/React.createElement(ProjectLink, {
    className: "art-target",
    project: project,
    onOpen: onOpen,
    "aria-label": t("See project ", "Ver proyecto ") + project.name
  })), /*#__PURE__*/React.createElement("figcaption", null, /*#__PURE__*/React.createElement(ProjectLink, {
    className: "slide-title",
    project: project,
    onOpen: onOpen,
    "aria-live": paused ? "polite" : "off"
  }, /*#__PURE__*/React.createElement("span", {
    key: project.id
  }, project.name, " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))), /*#__PURE__*/React.createElement("span", {
    className: "meter",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("span", {
    className: "elapsed"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": t("Previous project", "Proyecto anterior"),
    onClick: () => step(-1)
  }, /*#__PURE__*/React.createElement(Arrow, {
    direction: "left"
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": paused ? t("Play slideshow", "Reproducir carrusel") : t("Pause slideshow", "Pausar carrusel"),
    onClick: () => setPaused(!paused)
  }, /*#__PURE__*/React.createElement("svg", {
    width: "18",
    height: "18",
    viewBox: "0 0 18 18",
    fill: "currentColor",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: paused ? "M4 2L16 9L4 16Z" : "M4 2h3v14H4ZM11 2h3v14h-3Z"
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": t("Next project", "Proyecto siguiente"),
    onClick: () => step(1)
  }, /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))));
}
function Hero({
  covered,
  onOpen
}) {
  const {
    t,
    routes
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("section", {
    id: "home",
    className: "hero",
    "aria-labelledby": "name"
  }, /*#__PURE__*/React.createElement("div", {
    className: "intro"
  }, /*#__PURE__*/React.createElement("h1", {
    id: "name"
  }, "Juan ", /*#__PURE__*/React.createElement("br", null), "Barrera", /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("p", {
    className: "role"
  }, /*#__PURE__*/React.createElement("span", null, t("Independent Software Engineer", "Ingeniero de software independiente"))), /*#__PURE__*/React.createElement("p", {
    className: "bio"
  }, t("I build bilingual websites, apps and custom software for small businesses and startups in San Diego and Tijuana.", "Desarrollo sitios web bilingües, apps y software a la medida para pequeños negocios y startups de Tijuana y San Diego.")), /*#__PURE__*/React.createElement("p", {
    className: "availability"
  }, t("Southern California · Baja California · Worldwide", "Baja California · Sur de California · Todo el mundo")), /*#__PURE__*/React.createElement("div", {
    className: "actions"
  }, /*#__PURE__*/React.createElement("a", {
    className: "button",
    href: routes.services
  }, t("Explore services", "Ver servicios"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  })), /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: routes.work
  }, t("View my work", "Ver proyectos"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  })))), /*#__PURE__*/React.createElement(Showcase, {
    covered: covered,
    onOpen: onOpen
  }));
}

// The compact view fits a service row. The same artwork fills a project cover.
// All interface labels and values are illustrative, independent of client data.
function OrdersGraphic({
  compact
}) {
  const {
    t
  } = useContext(Site);
  const bars = [18, 29, 24, 43, 38, 60, 33, 47, 61, 52, 68, 75];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("g", {
    transform: compact ? "translate(48 13)" : "translate(54 46) scale(1.62)"
  }, /*#__PURE__*/React.createElement("rect", {
    width: "234",
    height: "110",
    fill: "#0055ff"
  }), /*#__PURE__*/React.createElement("text", {
    x: "14",
    y: "26",
    fill: "white"
  }, t("Orders", "Pedidos")), /*#__PURE__*/React.createElement("text", {
    x: "14",
    y: "66",
    fill: "white",
    fontSize: "35",
    fontWeight: "720"
  }, "128"), /*#__PURE__*/React.createElement("path", {
    d: "M14 96H220",
    stroke: "white",
    opacity: ".5"
  }), bars.map((height, i) => /*#__PURE__*/React.createElement("rect", {
    key: i,
    className: "order-bar",
    x: 84 + i * 11.5,
    y: 96 - height,
    width: "8",
    height: height,
    fill: "white",
    opacity: i < 8 ? .55 : 1
  }))), /*#__PURE__*/React.createElement("g", {
    transform: compact ? "translate(295 13)" : "translate(140 174) scale(1.56)"
  }, /*#__PURE__*/React.createElement("rect", {
    width: "257",
    height: "110",
    fill: "white"
  }), [t("Shipped", "Enviado"), t("Packing", "En empaque"), t("New", "Nuevo")].map((label, i) => /*#__PURE__*/React.createElement("g", {
    key: label,
    transform: "translate(0 " + i * 36 + ")"
  }, i > 0 && /*#__PURE__*/React.createElement("path", {
    d: "M14 0H243",
    stroke: "#d8deeb"
  }), /*#__PURE__*/React.createElement("text", {
    x: "14",
    y: "25",
    fill: "#121211"
  }, "#", 1042 + i), /*#__PURE__*/React.createElement("circle", {
    cx: "115",
    cy: "19",
    r: "5",
    fill: "#0055ff",
    opacity: 1 - i * .32
  }), /*#__PURE__*/React.createElement("text", {
    x: "129",
    y: "25",
    fill: "#121211"
  }, label)))));
}
function ExtractionGraphic({
  compact
}) {
  const {
    t
  } = useContext(Site);
  const date = t("Mar 7", "7 mar");
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("g", {
    transform: compact ? "translate(63 10)" : "translate(42 96) scale(1.72)"
  }, /*#__PURE__*/React.createElement("path", {
    fill: "white",
    d: "M0 0H124L150 26V116H0Z"
  }), /*#__PURE__*/React.createElement("path", {
    fill: "#94b8ff",
    d: "M124 0V26H150Z"
  }), /*#__PURE__*/React.createElement("path", {
    stroke: "#121211",
    strokeWidth: "6",
    d: "M13 15H80"
  }), /*#__PURE__*/React.createElement("path", {
    stroke: "#8995ac",
    strokeWidth: "3",
    d: "M13 29H111M13 76H137M13 85H121M13 94H131M13 103H91"
  }), /*#__PURE__*/React.createElement("rect", {
    className: "extract-line",
    x: "7",
    y: "38",
    width: "136",
    height: "28",
    fill: "#d8e6ff",
    stroke: "#0055ff",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("text", {
    x: "13",
    y: "58",
    fill: "#003cb5"
  }, "#1042"), /*#__PURE__*/React.createElement("text", {
    x: "137",
    y: "58",
    textAnchor: "end",
    fill: "#003cb5"
  }, date)), /*#__PURE__*/React.createElement("path", {
    d: compact ? "M228 68H309m-13-13 13 13-13 13" : "M316 200H357m-13-13 13 13-13 13",
    stroke: "white",
    strokeWidth: "4",
    fill: "none"
  }), /*#__PURE__*/React.createElement("g", {
    transform: compact ? "translate(329 16)" : "translate(379 147)"
  }, [[t("Order", "Pedido"), "#1042"], [t("Date", "Fecha"), date]].map(([field, value], i) => /*#__PURE__*/React.createElement("g", {
    key: field,
    transform: "translate(0 " + i * 58 + ")"
  }, /*#__PURE__*/React.createElement("g", {
    className: "extract-field"
  }, /*#__PURE__*/React.createElement("rect", {
    width: "208",
    height: "48",
    fill: "white"
  }), /*#__PURE__*/React.createElement("text", {
    x: "12",
    y: "30",
    fill: "#535353"
  }, field), /*#__PURE__*/React.createElement("text", {
    x: "148",
    y: "30",
    textAnchor: "end",
    fill: "#121211"
  }, value), /*#__PURE__*/React.createElement("path", {
    d: "M168 23l7 7 15-16",
    stroke: "#0055ff",
    strokeWidth: "4",
    fill: "none"
  }))))));
}
function SupportGraphic({
  compact
}) {
  const {
    t
  } = useContext(Site);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("g", {
    transform: compact ? "translate(42 13)" : "translate(52 28) scale(1.48)"
  }, /*#__PURE__*/React.createElement("rect", {
    width: "230",
    height: "110",
    fill: "#faf9f6"
  }), /*#__PURE__*/React.createElement("text", {
    x: "14",
    y: "25",
    fill: "#121211"
  }, t("Contact form", "Formulario")), /*#__PURE__*/React.createElement("path", {
    d: "M14 36H216M14 52H151",
    stroke: "#ced1d9",
    strokeWidth: "6"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14",
    y: "65",
    width: "202",
    height: "33",
    fill: "#121211"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 75l13 13m0-13-13 13",
    stroke: "white",
    strokeWidth: "3"
  }), /*#__PURE__*/React.createElement("text", {
    x: "51",
    y: "88",
    fill: "white"
  }, t("Failed to send", "Error de envío"))), /*#__PURE__*/React.createElement("g", {
    transform: compact ? "translate(328 13)" : "translate(208 208) scale(1.48)"
  }, /*#__PURE__*/React.createElement("rect", {
    width: "230",
    height: "110",
    fill: "#0055ff"
  }), /*#__PURE__*/React.createElement("g", {
    className: "message-sent"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M86 23H144V60H86ZM86 23L115 46L144 23",
    fill: "none",
    stroke: "white",
    strokeWidth: "3"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "143",
    cy: "56",
    r: "16",
    fill: "white"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M135 56l6 6 10-12",
    fill: "none",
    stroke: "#0055ff",
    strokeWidth: "3"
  })), /*#__PURE__*/React.createElement("text", {
    x: "115",
    y: "94",
    textAnchor: "middle",
    fill: "white"
  }, t("Message sent", "Mensaje enviado"))), /*#__PURE__*/React.createElement("path", {
    d: compact ? "M282 68H316m-12-12 12 12-12 12" : "M106 214V288H182m-16-16 16 16-16 16",
    fill: "none",
    stroke: "white",
    strokeWidth: "4"
  }));
}
function WorkflowGraphic({
  id,
  compact
}) {
  const Graphic = {
    migration: OrdersGraphic,
    review: ExtractionGraphic,
    equivity: SupportGraphic
  }[id];
  return /*#__PURE__*/React.createElement("svg", {
    className: "workflow",
    viewBox: compact ? "0 0 600 136" : "0 0 600 400",
    "aria-hidden": "true",
    fontSize: "18",
    fontWeight: "590"
  }, /*#__PURE__*/React.createElement(Graphic, {
    compact: compact
  }));
}
function Cover({
  id,
  compact = false
}) {
  const {
    t,
    page
  } = useContext(Site);
  const sizes = compact ? undefined : "(max-width: 780px) min(90vw, 360px), (max-width: 1500px) 42vw, 650px";
  switch (id) {
    case "biomonke":
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("img", {
        className: "cut",
        src: "/assets/biomonke.svg",
        alt: "",
        loading: "lazy"
      }), /*#__PURE__*/React.createElement("img", {
        className: "crowd",
        src: "/assets/biomonke-crowd-720.webp",
        srcSet: compact ? undefined : "/assets/biomonke-crowd-720.webp 720w, /assets/biomonke-crowd.webp 1536w",
        sizes: sizes,
        loading: "lazy",
        alt: t("A crowd of macaques. Most look left. One on the right looks straight at the camera.", "Un grupo de macacos. La mayoría mira a la izquierda y uno mira a la cámara.")
      }), /*#__PURE__*/React.createElement("span", {
        className: "credit"
      }, t("Image created with AI", "Imagen creada con IA")));
    case "gaia":
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("picture", null, !compact && /*#__PURE__*/React.createElement("source", {
        media: "(min-width: 481px)",
        srcSet: "/assets/gaia-sunset-640.webp 640w, /assets/gaia-sunset.webp 1050w",
        sizes: "(max-width: 780px) 90vw, (max-width: 1520px) 44vw, 668px"
      }), /*#__PURE__*/React.createElement("img", {
        className: "sunset",
        src: "/assets/gaia-sunset-640.webp",
        loading: page === "home" ? "lazy" : "eager",
        fetchpriority: page === "home" ? undefined : "high",
        alt: t("Marian practicing yoga by the ocean at sunset", "Marian practica yoga frente al mar al atardecer")
      })), /*#__PURE__*/React.createElement("img", {
        className: "seal",
        src: "/assets/gaia-seal-240.webp",
        alt: "",
        loading: "lazy"
      }));
    case "jappy":
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("img", {
        className: "jappy-word",
        src: "/assets/jappy.svg",
        loading: "lazy",
        alt: ""
      }), /*#__PURE__*/React.createElement("img", {
        className: "supplies",
        src: "/assets/jappy-640.webp",
        srcSet: compact ? undefined : "/assets/jappy-640.webp 640w, /assets/jappy.webp 1200w",
        sizes: sizes,
        loading: "lazy",
        alt: t("Jappy’s phone illustration with a basket of cleaning supplies", "Ilustración de Jappy con un teléfono y artículos de limpieza")
      }));
    case "equivity":
    case "migration":
    case "review":
      return /*#__PURE__*/React.createElement(WorkflowGraphic, {
        id: id,
        compact: compact
      });
    case "weeii":
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("img", {
        className: "weeii-logo",
        src: "/assets/weeii.webp",
        alt: "",
        loading: "lazy"
      }), /*#__PURE__*/React.createElement("img", {
        className: "device home-screen",
        src: "/assets/weeii-hs.webp",
        alt: t("WEEII delivery options", "Opciones de entrega en WEEII"),
        loading: "lazy"
      }), /*#__PURE__*/React.createElement("img", {
        className: "device store-screen",
        src: "/assets/weeii-store.webp",
        alt: t("WEEII storefront", "Tienda de WEEII"),
        loading: "lazy"
      }));
    case "carlo":
      return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("img", {
        className: "clinic",
        src: "/assets/clinic-720.webp",
        srcSet: compact ? undefined : "/assets/clinic-720.webp 720w, /assets/clinic.webp 1280w",
        sizes: sizes,
        alt: t("Dr. Pedroza examining a scan", "El Dr. Pedroza revisando un estudio"),
        loading: "lazy"
      }), /*#__PURE__*/React.createElement("img", {
        className: "clinic-mark",
        src: "/assets/carlo.webp",
        alt: "",
        loading: "lazy"
      }));
  }
}
function ProjectLink({
  project,
  service,
  onOpen,
  children,
  ...props
}) {
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button"
  }, props, {
    "aria-haspopup": "dialog",
    onClick: () => onOpen(project, service)
  }), children);
}
function Project({
  project,
  onOpen
}) {
  const {
    page
  } = useContext(Site);
  const {
    id,
    name,
    kind
  } = project;
  const Heading = page === "home" ? "h3" : "h2";
  return /*#__PURE__*/React.createElement("article", {
    id: id
  }, /*#__PURE__*/React.createElement("span", {
    className: "cover " + id
  }, /*#__PURE__*/React.createElement(Cover, {
    id: id
  })), /*#__PURE__*/React.createElement(Heading, {
    className: "project-title"
  }, /*#__PURE__*/React.createElement(ProjectLink, {
    className: "project-link",
    project: project,
    onOpen: onOpen,
    "aria-describedby": id + "-kind"
  }, name, /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))), /*#__PURE__*/React.createElement("span", {
    className: "project-kind",
    id: id + "-kind"
  }, kind));
}
function QuoteLink({
  className = "text-link",
  service
}) {
  const {
    quote,
    routes
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("a", {
    className: className,
    href: routes.contact + "?service=" + (service?.id || "unsure"),
    "aria-label": service ? quote + " · " + service.name : undefined
  }, quote, " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }));
}
function Reader({
  project,
  service,
  dismiss
}) {
  const {
    t,
    close
  } = useContext(Site);
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    const el = dialog.current;
    el.scrollTop = 0;
    el.querySelector("h2").focus({
      preventScroll: true
    });
  }, [project]);
  return /*#__PURE__*/React.createElement("dialog", {
    ref: dialog,
    className: "case",
    "aria-labelledby": "detail-name",
    onClose: dismiss,
    onClick: e => {
      if (e.target === e.currentTarget) e.currentTarget.close();
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "case-bar"
  }, /*#__PURE__*/React.createElement("span", null, project.kind), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => dialog.current.close(),
    "aria-label": t("Close project", "Cerrar proyecto")
  }, close, " ", /*#__PURE__*/React.createElement("span", {
    className: "plus",
    "aria-hidden": "true"
  }))), /*#__PURE__*/React.createElement(ProjectDetail, {
    project: project,
    service: service
  })));
}
let turnstileScript;
function loadTurnstile() {
  if (!turnstileScript) {
    turnstileScript = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        turnstileScript = null;
        script.remove();
        reject(new Error("Verification unavailable"));
      };
      document.head.appendChild(script);
    });
  }
  return turnstileScript;
}
function Verification({
  lang,
  siteKey,
  onToken
}) {
  const slot = useRef(null);
  useEffect(() => {
    let active = true;
    let widget;
    const failed = () => {
      if (active) onToken(null);
    };
    const timeout = setTimeout(failed, 15000);
    loadTurnstile().then(api => {
      if (!active) return;
      widget = api.render(slot.current, {
        sitekey: siteKey,
        language: lang,
        action: "quote",
        size: "flexible",
        theme: "light",
        callback(token) {
          clearTimeout(timeout);
          if (active) onToken(token);
        },
        "error-callback": failed,
        "expired-callback": failed
      });
    }).catch(failed);
    return () => {
      active = false;
      clearTimeout(timeout);
      if (widget != null) window.turnstile.remove(widget);
    };
  }, [lang, siteKey, onToken]);
  return /*#__PURE__*/React.createElement("div", {
    ref: slot,
    className: "verification"
  });
}
function ServiceSummary() {
  const {
    t,
    services,
    routes
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("section", {
    className: "block service-summary",
    "aria-labelledby": "service-summary-title"
  }, /*#__PURE__*/React.createElement("div", {
    className: "heading-row"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "service-summary-title"
  }, t("Services", "Servicios")), /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: routes.services
  }, t("All services", "Ver detalles"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))), /*#__PURE__*/React.createElement("ul", null, services.map(({
    id,
    name,
    summary
  }) => /*#__PURE__*/React.createElement("li", {
    key: id
  }, /*#__PURE__*/React.createElement("a", {
    href: routes.services + "#" + id
  }, /*#__PURE__*/React.createElement("strong", null, name), /*#__PURE__*/React.createElement("span", null, summary), /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))))));
}
function CopyEmail() {
  const {
    t,
    contact
  } = useContext(Site);
  const [result, setResult] = useState("");
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(""), 4000);
    return () => clearTimeout(timer);
  }, [result]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setResult(t("Email address copied", "Correo copiado"));
    } catch {
      setResult(t("Select and copy the address above.", "Selecciona y copia el correo de arriba."));
    }
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "email-option",
    onClick: copy
  }, t("Copy email address", "Copiar correo")), /*#__PURE__*/React.createElement("span", {
    className: "notice",
    role: "status"
  }, result));
}
function Contact({
  form
}) {
  const {
    t,
    contact,
    contactEmail,
    cvLink,
    contactTopics,
    routes,
    page
  } = useContext(Site);
  const embedded = page === "home";
  const defaultTopic = "unsure";
  // Only the non-sensitive topic is shareable. Names, messages and addresses
  // stay in the form and are never serialized into navigation or storage.
  const [topic, setTopic] = useState(null);
  useEffect(() => {
    const url = new URL(location.href);
    const value = url.searchParams.get("service");
    const known = contactTopics.some(option => option.id === value);
    if (value !== null && !known) {
      url.searchParams.delete("service");
      history.replaceState(history.state, "", url);
    }
    setTopic(known ? value : defaultTopic);
  }, [contactTopics, defaultTopic]);
  function changeTopic(event) {
    const next = event.target.value;
    setTopic(next);
    const url = new URL(location.href);
    if (next === defaultTopic) url.searchParams.delete("service");else url.searchParams.set("service", next);
    history.replaceState(null, "", url);
  }
  const email = contactEmail(topic || defaultTopic);
  const picker = /*#__PURE__*/React.createElement("label", null, t("How can I help?", "¿En qué puedo ayudarte?"), /*#__PURE__*/React.createElement("select", {
    name: "service",
    value: topic || defaultTopic,
    onChange: changeTopic
  }, contactTopics.map(({
    id,
    name
  }) => /*#__PURE__*/React.createElement("option", {
    key: id,
    value: id
  }, name))));
  return /*#__PURE__*/React.createElement("section", {
    className: embedded ? "block contact-page home-contact" : "wrap contact-page",
    id: embedded ? "start" : "contact",
    "aria-labelledby": "contact-title"
  }, /*#__PURE__*/React.createElement("div", {
    className: "contact-intro"
  }, embedded ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", {
    id: "contact-title"
  }, t("Let’s work together", "Trabajemos juntos"), /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("p", null, t("What would you like to build or improve for your business? Write in English or Spanish.", "¿Qué te gustaría crear o mejorar para tu negocio? Escríbeme en español o inglés."))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h1", {
    id: "contact-title"
  }, t("Contact", "Contacto"), /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("p", null, t("Tell me about a project for your business or an open role on your team. Write in English or Spanish.", "Cuéntame sobre un proyecto para tu negocio o una vacante en tu equipo. Escríbeme en español o inglés."))), /*#__PURE__*/React.createElement("a", {
    className: "text-link contact-address",
    href: email
  }, contact.email, " ", /*#__PURE__*/React.createElement(Arrow, null)), !embedded && /*#__PURE__*/React.createElement("a", {
    className: "text-link cv-request",
    href: cvLink
  }, t("Request my CV", "Solicitar mi CV"), " ", /*#__PURE__*/React.createElement(Arrow, null))), form && topic ? /*#__PURE__*/React.createElement(ContactForm, {
    form: form,
    service: topic,
    email: email,
    picker: picker
  }) : /*#__PURE__*/React.createElement("div", {
    className: "quote-body email-contact"
  }, picker, /*#__PURE__*/React.createElement("div", {
    className: "no-script"
  }, contactTopics.map(option => /*#__PURE__*/React.createElement("a", {
    key: option.id,
    className: "text-link",
    href: contactEmail(option.id)
  }, option.name, " ", /*#__PURE__*/React.createElement(Arrow, null)))), /*#__PURE__*/React.createElement("p", null, t("Open a draft in your email app. You can review it before sending.", "Abre un borrador en tu aplicación de correo. Puedes revisarlo antes de enviarlo.")), /*#__PURE__*/React.createElement("div", {
    className: "quote-actions"
  }, /*#__PURE__*/React.createElement("a", {
    className: "button",
    href: email
  }, t("Write an email", "Redactar correo"), " ", /*#__PURE__*/React.createElement(Arrow, null)), topic && /*#__PURE__*/React.createElement(CopyEmail, null)), /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: routes.privacy
  }, t("Privacy notice", "Aviso de privacidad"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))));
}
function ContactForm({
  form,
  service,
  email: fallbackEmail,
  picker
}) {
  const {
    t,
    lang,
    routes,
    page,
    contact
  } = useContext(Site);
  const embedded = page === "home";
  const [status, setStatus] = useState("idle");
  const [errors, setErrors] = useState({});
  const live = form.mode === "live";
  const offline = form.mode === "offline";
  const [token, setToken] = useState(offline ? "local-preview" : "");
  const [attempt, setAttempt] = useState(0);
  const pending = useRef(null);
  const success = useRef(null);
  const busy = status === "sending";
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (status === "complete") success.current.focus();
  }, [status]);
  function retryVerification() {
    setToken("");
    setAttempt(n => n + 1);
  }
  async function submit(event) {
    event.preventDefault();
    if (pending.current || !token) return;
    const fields = event.currentTarget.elements;
    const email = fields.email.value.trim();
    const message = fields.message.value.trim();
    const issues = {};
    setStatus("idle");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !fields.email.validity.valid) {
      issues.email = t("Enter a valid email address.", "Escribe un correo electrónico válido.");
    }
    if (!message) issues.message = t("Please include a message.", "Escribe un mensaje.");
    setErrors(issues);
    if (issues.email || issues.message) {
      fields[issues.email ? "email" : "message"].focus();
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setStatus("sending");
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        signal: controller.signal,
        body: JSON.stringify({
          service,
          name: fields.namedItem("name").value.trim(),
          email,
          message,
          locale: lang,
          turnstileToken: token
        })
      });
      if (response.ok && (await response.json()).status === (live ? "sent" : "preview")) {
        setStatus("complete");
        return;
      }
      setStatus(response.status === 429 ? "limited" : response.status === 403 ? "challenge" : "failed");
    } catch {
      setStatus("failed");
    } finally {
      clearTimeout(timeout);
      pending.current = null;
    }
    if (!offline) retryVerification();
  }
  const fallback = !embedded && /*#__PURE__*/React.createElement("a", {
    className: "email-option",
    href: fallbackEmail
  }, t("Email me directly", "Escríbeme por correo"), " ", /*#__PURE__*/React.createElement(Arrow, null));
  if (status === "complete") {
    const Heading = embedded ? "h3" : "h2";
    return /*#__PURE__*/React.createElement("div", {
      className: "quote-body confirmation"
    }, /*#__PURE__*/React.createElement(Heading, {
      tabIndex: "-1",
      ref: success
    }, live ? t("Message sent", "Mensaje enviado") : t("Preview complete", "Prueba completada"), /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("p", null, live ? t("Thanks for getting in touch. I’ll reply by email.", "Gracias por escribirme. Te responderé por correo.") : t("Your test request passed. No email was sent and your details weren’t saved.", "La prueba salió bien. No se envió ningún correo ni se guardaron tus datos.")), /*#__PURE__*/React.createElement("div", {
      className: "quote-actions"
    }, embedded ? /*#__PURE__*/React.createElement("a", {
      className: "button",
      href: "#top"
    }, t("Back to top", "Volver al inicio"), " ", /*#__PURE__*/React.createElement(Arrow, {
      direction: "up"
    })) : /*#__PURE__*/React.createElement("a", {
      className: "button",
      href: routes.home
    }, t("Back home", "Ir al inicio"), " ", /*#__PURE__*/React.createElement(Arrow, {
      direction: "right"
    })), fallback));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "quote-body"
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    noValidate: true,
    "aria-busy": busy,
    autoComplete: "off",
    method: "post",
    action: "/api/quote"
  }, /*#__PURE__*/React.createElement("fieldset", {
    disabled: busy
  }, picker), /*#__PURE__*/React.createElement("div", {
    className: "contact-fields"
  }, /*#__PURE__*/React.createElement("label", null, t("Name", "Nombre"), " ", /*#__PURE__*/React.createElement("span", null, t("(optional)", "(opcional)")), /*#__PURE__*/React.createElement("input", {
    name: "name",
    type: "text",
    maxLength: 100,
    readOnly: busy
  })), /*#__PURE__*/React.createElement("label", null, t("Email", "Correo electrónico"), /*#__PURE__*/React.createElement("input", {
    type: "email",
    name: "email",
    maxLength: 254,
    required: true,
    readOnly: busy,
    "aria-invalid": !!errors.email,
    "aria-describedby": errors.email ? "email-error" : undefined,
    onChange: () => setErrors(current => ({
      ...current,
      email: null
    }))
  }), errors.email && /*#__PURE__*/React.createElement("small", {
    id: "email-error",
    role: "alert"
  }, errors.email))), /*#__PURE__*/React.createElement("label", null, service === "hiring" ? t("Tell me about the role", "Cuéntame de la vacante") : t("Tell me about your project", "Cuéntame de tu proyecto"), /*#__PURE__*/React.createElement("textarea", {
    name: "message",
    rows: "3",
    maxLength: 3000,
    required: true,
    readOnly: busy,
    "aria-invalid": !!errors.message,
    "aria-describedby": errors.message ? "message-error" : undefined,
    onChange: () => setErrors(current => ({
      ...current,
      message: null
    }))
  }), errors.message && /*#__PURE__*/React.createElement("small", {
    id: "message-error",
    role: "alert"
  }, errors.message)), /*#__PURE__*/React.createElement("p", {
    className: "notice"
  }, t("Juan de Dios Barrera uses your email, optional name, topic, language and message to reply or prepare a quote.", "Juan de Dios Barrera usa tu correo, nombre opcional, tema, idioma y mensaje para responderte o cotizar."), " ", !offline && /*#__PURE__*/React.createElement(React.Fragment, null, t("Cloudflare checks your IP and browser data for spam.", "Cloudflare analiza tu IP y datos del navegador para filtrar spam."), " "), /*#__PURE__*/React.createElement("a", {
    href: "mailto:" + contact.email
  }, t("Limit use of my data", "Limitar el uso de mis datos")), " · ", /*#__PURE__*/React.createElement("a", {
    href: routes.privacy,
    target: "_blank",
    rel: "noopener"
  }, t("Privacy notice", "Aviso de privacidad"), " ", /*#__PURE__*/React.createElement(Arrow, null))), !live && /*#__PURE__*/React.createElement("small", {
    className: "notice"
  }, t("Preview only. Use sample data. No email is sent.", "Vista previa. Usa datos de ejemplo. No se envían correos.")), !offline && /*#__PURE__*/React.createElement(Verification, {
    key: attempt,
    lang: lang,
    siteKey: form.siteKey,
    onToken: setToken
  }), token === null && /*#__PURE__*/React.createElement("p", {
    role: "alert"
  }, t("Verification failed.", "Falló la verificación."), " ", /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: retryVerification
  }, t("Try again", "Volver a intentar"))), status === "limited" && /*#__PURE__*/React.createElement("p", {
    role: "alert"
  }, t("Too many attempts. Wait a minute and try again.", "Demasiados intentos. Espera un minuto e inténtalo de nuevo.")), status === "failed" && /*#__PURE__*/React.createElement("p", {
    role: "alert"
  }, live ? t("I couldn’t confirm delivery. Try again or email me directly.", "No se pudo confirmar el envío. Inténtalo de nuevo o escríbeme por correo.") : t("The test failed. Try again or email me directly.", "La prueba falló. Inténtalo de nuevo o escríbeme por correo.")), status === "challenge" && /*#__PURE__*/React.createElement("p", {
    role: "alert"
  }, t("Verification expired. Please try again.", "La verificación venció. Inténtalo de nuevo.")), /*#__PURE__*/React.createElement("div", {
    className: "quote-actions"
  }, /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "button",
    disabled: busy || !token
  }, live ? busy ? t("Sending…", "Enviando…") : t("Send message", "Enviar mensaje") : busy ? t("Checking…", "Verificando…") : t("Test request", "Probar envío"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  })), fallback)));
}
function ProjectDetail({
  project,
  service
}) {
  const {
    t
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("div", {
    className: "case-body"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "detail-name",
    tabIndex: "-1"
  }, project.name), /*#__PURE__*/React.createElement("p", null, project.description), /*#__PURE__*/React.createElement("p", null, project.approach), project.tools && /*#__PURE__*/React.createElement("p", {
    className: "tools"
  }, project.tools), /*#__PURE__*/React.createElement("div", {
    className: "case-actions"
  }, project.link && /*#__PURE__*/React.createElement("a", {
    className: "button",
    href: project.link,
    target: "_blank",
    rel: "noopener noreferrer"
  }, project.websiteName ? t("Visit ", "Visitar ") + project.websiteName : t("Visit website", "Visitar sitio"), " ", /*#__PURE__*/React.createElement(Arrow, null)), project.supportLink && /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: project.supportLink.href,
    target: "_blank",
    rel: "noopener noreferrer"
  }, project.supportLink.label, " ", /*#__PURE__*/React.createElement(Arrow, null)), /*#__PURE__*/React.createElement(QuoteLink, {
    service: service
  })), project.image && /*#__PURE__*/React.createElement("img", {
    className: "site-view",
    src: "/assets/" + project.image + ".webp",
    alt: project.alt
  }), project.id === "weeii" && /*#__PURE__*/React.createElement("div", {
    className: "screenshots"
  }, /*#__PURE__*/React.createElement("img", {
    src: "/assets/weeii-hs.webp",
    alt: t("Delivery scheduling", "Programación de entregas")
  }), /*#__PURE__*/React.createElement("img", {
    src: "/assets/weeii-store.webp",
    alt: t("Product selection", "Selección de productos")
  })));
}
function ProcessLink() {
  const {
    t
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: "#process"
  }, t("How to get started", "Cómo empezar"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "down"
  }));
}
function ProjectProcess() {
  const {
    t,
    process,
    routes,
    page
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("section", {
    className: "process",
    id: "process",
    "aria-labelledby": "process-title"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "process-title"
  }, t("How to start a project", "Cómo iniciar un proyecto")), /*#__PURE__*/React.createElement("div", {
    className: "process-steps"
  }, /*#__PURE__*/React.createElement("ol", null, process.map(([title, text]) => /*#__PURE__*/React.createElement("li", {
    key: title
  }, /*#__PURE__*/React.createElement("h3", null, title), /*#__PURE__*/React.createElement("p", null, text)))), /*#__PURE__*/React.createElement("details", {
    id: "estimate"
  }, /*#__PURE__*/React.createElement("summary", null, t("How do payments work?", "¿Cómo funcionan los pagos?"), " ", /*#__PURE__*/React.createElement("span", {
    className: "plus",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("p", null, t("We agree on the currency, payment method and dates before work begins. The proposal covers any deposit, milestone payments and changes to the scope.", "Antes de empezar acordamos la moneda, la forma de pago y las fechas. La propuesta detalla el anticipo, si aplica, los pagos por etapa y cómo manejamos los cambios de alcance.")))), /*#__PURE__*/React.createElement("div", {
    className: "process-actions"
  }, /*#__PURE__*/React.createElement("a", {
    className: "button",
    href: routes.contact + "?service=unsure"
  }, t("Start a project", "Iniciar un proyecto"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  })), page === "work" && /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: routes.services
  }, t("Explore services", "Ver servicios"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))));
}
function Work({
  onOpen
}) {
  const {
    t,
    page,
    projects,
    categories,
    routes
  } = useContext(Site);
  const full = page === "work";
  const [group, setGroup] = useState("all");
  useEffect(() => {
    if (!full) return;
    const filter = new URLSearchParams(location.search).get("type");
    if (Object.hasOwn(categories, filter)) setGroup(filter);
  }, [full, categories]);
  function filterProjects(id) {
    setGroup(id);
    const url = new URL(location.href);
    if (id === "all") url.searchParams.delete("type");else url.searchParams.set("type", id);
    url.hash = "";
    history.replaceState(null, "", url);
  }
  const list = full ? projects.filter(p => group === "all" || p.groups.includes(group)) : projects.filter(p => p.id === "gaia" || p.id === "jappy");
  return /*#__PURE__*/React.createElement("section", {
    id: "work",
    className: full ? "wrap subpage" : "block"
  }, full ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-intro"
  }, /*#__PURE__*/React.createElement("h1", null, t("Work", "Proyectos"), /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", null, t("Websites, mobile apps and custom software I’ve built for businesses in San Diego, Tijuana and beyond.", "Sitios web, apps y software a la medida que he desarrollado para negocios de Tijuana, San Diego y otras ciudades.")), /*#__PURE__*/React.createElement(ProcessLink, null))), /*#__PURE__*/React.createElement("div", {
    className: "filters",
    role: "group",
    "aria-label": t("Filter projects", "Filtrar proyectos")
  }, Object.entries(categories).map(([id, label]) => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: id,
    "aria-pressed": id === group,
    onClick: () => filterProjects(id)
  }, label)))) : /*#__PURE__*/React.createElement("div", {
    className: "heading-row"
  }, /*#__PURE__*/React.createElement("h2", null, t("Selected work", "Proyectos destacados")), /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: routes.work
  }, t("All projects", "Ver todos"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "projects"
  }, list.map(p => /*#__PURE__*/React.createElement(Project, {
    key: p.id,
    project: p,
    onOpen: onOpen
  }))), full && /*#__PURE__*/React.createElement(ProjectProcess, null));
}
function Experience() {
  const {
    experience,
    t,
    cvLink
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("section", {
    id: "experience",
    className: "dark"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap block split"
  }, /*#__PURE__*/React.createElement("div", {
    className: "side-heading"
  }, /*#__PURE__*/React.createElement("h2", null, t("Experience", "Experiencia")), /*#__PURE__*/React.createElement("a", {
    className: "text-link",
    href: cvLink
  }, t("Request my CV", "Solicitar mi CV"), " ", /*#__PURE__*/React.createElement(Arrow, null))), /*#__PURE__*/React.createElement("div", {
    className: "positions"
  }, experience.map(([company, role, dates, description], i) => /*#__PURE__*/React.createElement("details", {
    key: company,
    open: i === 0
  }, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("strong", null, company), /*#__PURE__*/React.createElement("span", {
    className: "dates"
  }, dates), /*#__PURE__*/React.createElement("span", {
    className: "job"
  }, role), /*#__PURE__*/React.createElement("span", {
    className: "plus",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("p", null, description))))));
}
function ServiceExample({
  project,
  service,
  onOpen
}) {
  const website = service.id === "websites";
  const {
    id,
    image
  } = project;
  const name = website && project.websiteName ? project.websiteName : project.name;
  return /*#__PURE__*/React.createElement("div", {
    className: "example"
  }, /*#__PURE__*/React.createElement("span", {
    className: "cover " + id,
    "aria-hidden": "true"
  }, website ? /*#__PURE__*/React.createElement("img", {
    className: "site-thumb",
    src: "/assets/" + image + "-thumb.webp",
    alt: "",
    loading: "lazy"
  }) : /*#__PURE__*/React.createElement(Cover, {
    id: id,
    compact: true
  })), /*#__PURE__*/React.createElement(ProjectLink, {
    className: "project-link",
    project: project,
    service: service,
    onOpen: onOpen
  }, /*#__PURE__*/React.createElement("span", {
    className: "example-caption"
  }, name)));
}
function Services({
  onOpen
}) {
  const {
    t,
    projects,
    services
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("section", {
    id: "services",
    className: "wrap subpage"
  }, /*#__PURE__*/React.createElement("div", {
    className: "page-intro"
  }, /*#__PURE__*/React.createElement("h1", null, t("Services", "Servicios"), /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", null, t("I work in English and Spanish with businesses in San Diego and Tijuana. Pick a service to see examples and get a quote.", "Trabajo con negocios de Tijuana y San Diego en español e inglés. Elige un servicio para ver ejemplos y pedir una cotización.")), /*#__PURE__*/React.createElement(ProcessLink, null))), /*#__PURE__*/React.createElement("div", {
    className: "service-options"
  }, services.map(service => /*#__PURE__*/React.createElement("section", {
    className: "service-option",
    key: service.id,
    id: service.id,
    "aria-labelledby": service.id + "-name"
  }, /*#__PURE__*/React.createElement("h2", {
    id: service.id + "-name"
  }, service.name), /*#__PURE__*/React.createElement("p", null, service.text), /*#__PURE__*/React.createElement("div", {
    className: "examples"
  }, service.projects.map(id => /*#__PURE__*/React.createElement(ServiceExample, {
    key: id,
    project: projects.find(project => project.id === id),
    service: service,
    onOpen: onOpen
  }))), /*#__PURE__*/React.createElement(QuoteLink, {
    className: "text-link quote-link",
    service: service
  })))), /*#__PURE__*/React.createElement(ProjectProcess, null));
}
function About() {
  const {
    t,
    skills
  } = useContext(Site);
  return /*#__PURE__*/React.createElement("section", {
    id: "about",
    className: "wrap split"
  }, /*#__PURE__*/React.createElement("img", {
    className: "portrait",
    src: "/assets/juan.webp",
    width: "640",
    height: "641",
    alt: "Juan Barrera",
    fetchpriority: "high"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", null, t("About me", "Sobre mí"), /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("p", null, t("I’m Juan de Dios Barrera. Most of my projects are in California and Baja California. I work in English and Spanish, so teams on both sides of the border can plan and review a project together.", "Soy Juan de Dios Barrera. Trabajo entre California y Baja California. Hablo español e inglés y colaboro con equipos de ambos lados de la frontera.")), /*#__PURE__*/React.createElement("p", null, t("Alongside my client work, I develop software for Jappy and lead product design at BiOMONKE, the studio I co-founded. I studied Electronic Cybernetics Engineering at CETYS University and Management at City University of Seattle.", "Además de mis proyectos independientes, desarrollo software para Jappy y dirijo el diseño de producto en BiOMONKE, el estudio que cofundé. Estudié Ingeniería en Cibernética Electrónica en CETYS Universidad y Administración en City University of Seattle.")), /*#__PURE__*/React.createElement("dl", {
    id: "stack"
  }, skills.map(([label, tools]) => /*#__PURE__*/React.createElement("div", {
    key: label
  }, /*#__PURE__*/React.createElement("dt", null, label), /*#__PURE__*/React.createElement("dd", null, tools))))));
}
function Privacy({
  form
}) {
  const {
    t,
    contact
  } = useContext(Site);
  const email = /*#__PURE__*/React.createElement("a", {
    href: "mailto:" + contact.email
  }, contact.email);
  const preview = form && form.mode !== "live";
  return /*#__PURE__*/React.createElement("section", {
    className: "wrap subpage privacy"
  }, /*#__PURE__*/React.createElement("div", {
    className: "page-intro"
  }, /*#__PURE__*/React.createElement("h1", null, t("Privacy", "Privacidad"), /*#__PURE__*/React.createElement("span", null, ".")), /*#__PURE__*/React.createElement("p", null, t("I’m Juan de Dios Barrera, responsible for your data. You can reach me at ", "Soy Juan de Dios Barrera, responsable de tus datos. Puedes escribirme a "), email, ".")), preview && /*#__PURE__*/React.createElement("p", {
    className: "preview-note"
  }, t("Local preview. Test messages are discarded without sending email.", "Vista previa local. Los mensajes de prueba se descartan sin enviar correos."), form.mode === "turnstile" && t(" This test uses Cloudflare Turnstile.", " Esta prueba usa Cloudflare Turnstile.")), /*#__PURE__*/React.createElement("div", {
    className: "privacy-row"
  }, /*#__PURE__*/React.createElement("h2", null, t("When you write", "Cuando me escribes")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", null, t("I use your email, message, topic, language and optional name to reply, prepare a quote, discuss a role or send my CV. Please leave out sensitive information.", "Uso tu correo, mensaje, tema, idioma y nombre opcional para responderte, cotizar un proyecto, hablar de una vacante o enviarte mi CV. Evita incluir datos sensibles.")), /*#__PURE__*/React.createElement("p", null, t("I keep messages in Gmail only as long as needed for follow-up, agreed work or legal obligations. I don’t sell your data or use it for marketing.", "Conservo tus mensajes en Gmail solo mientras sean necesarios para dar seguimiento, realizar el trabajo acordado o cumplir obligaciones legales. No vendo tus datos ni los uso para publicidad.")))), /*#__PURE__*/React.createElement("div", {
    className: "privacy-row"
  }, /*#__PURE__*/React.createElement("h2", null, t("Contact form", "Formulario de contacto")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", null, t("Cloudflare delivers messages to Gmail. The site keeps no separate copy.", "Cloudflare entrega los mensajes en Gmail. El sitio no guarda otra copia.")), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("a", {
    href: "https://www.cloudflare.com/turnstile-privacy-policy/"
  }, "Cloudflare Turnstile"), t(" checks your IP and browser data to filter spam and improve bot detection. I also use your IP to limit repeated submissions.", " revisa tu IP y datos del navegador para filtrar spam y mejorar la detección de bots. También uso tu IP para limitar envíos repetidos.")))), /*#__PURE__*/React.createElement("div", {
    className: "privacy-row"
  }, /*#__PURE__*/React.createElement("h2", null, t("On this site", "Al navegar")), /*#__PURE__*/React.createElement("p", null, t("Cloudflare uses your IP and connection data to serve and protect this site. Your browser remembers your language until you change it or clear site data. I don’t use advertising trackers, regardless of your Do Not Track setting.", "Cloudflare usa tu IP y datos de conexión para mostrar y proteger el sitio. Tu navegador recuerda el idioma hasta que lo cambies o borres los datos del sitio. No uso rastreadores de publicidad, independientemente de tu opción «No rastrear»."))), /*#__PURE__*/React.createElement("div", {
    className: "privacy-row"
  }, /*#__PURE__*/React.createElement("h2", null, t("Your rights", "Tus derechos")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", null, t("Email ", "Escríbeme a "), email, t(" to access, correct or delete your data, object to its use (ARCO rights), limit use or disclosure, or withdraw consent where applicable.", " para ejercer tus derechos de acceso, rectificación, cancelación u oposición (ARCO), limitar el uso o divulgación de tus datos o revocar tu consentimiento cuando corresponda.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, t("How to make a request", "Cómo hacer una solicitud"), " ", /*#__PURE__*/React.createElement("span", {
    className: "plus",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("p", null, t("Include your name, reply address, request and details to locate the conversation. For corrections, explain the change and how you can support it. I’ll explain how to verify your identity or your representative’s authority. Please leave ID documents out of the first email.", "Incluye tu nombre, un correo de respuesta, tu solicitud y datos para ubicar la conversación. Si pides una corrección, indica el cambio y cómo puedes acreditarlo. Te explicaré cómo acreditar tu identidad o la representación legal. Evita enviar identificaciones en el primer correo.")), /*#__PURE__*/React.createElement("p", null, t("For ARCO requests in Mexico, I’ll email my decision within 20 business days of receipt and act on approved requests within 15 business days of my reply. Each period may be extended once for the same length if justified.", "En México, te comunicaré mi decisión sobre tu solicitud ARCO por correo en los 20 días hábiles siguientes a la recepción. Si procede, la haré efectiva en los 15 días hábiles siguientes a mi respuesta. Cada plazo puede ampliarse una vez por el mismo periodo si se justifica."))))), /*#__PURE__*/React.createElement("p", {
    className: "notice"
  }, t("I’ll publish updates here. Effective December 23, 2026.", "Publicaré aquí los cambios. Vigente desde el 23 de diciembre de 2026.")));
}
function Footer() {
  const {
    t,
    contact,
    contactEmail,
    cvLink,
    routes,
    page
  } = useContext(Site);
  const showContact = page !== "contact" && page !== "home";
  return /*#__PURE__*/React.createElement("footer", {
    id: "footer"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, showContact && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h2", null, t("Get in touch", "Hablemos")), /*#__PURE__*/React.createElement("a", {
    className: "email",
    href: contactEmail(page === "about" ? "hiring" : "unsure")
  }, contact.email, " ", /*#__PURE__*/React.createElement(Arrow, null)), /*#__PURE__*/React.createElement("p", null, t("Write in English or Spanish. I work with clients worldwide.", "Escríbeme en español o inglés. Trabajo con clientes de todo el mundo."))), /*#__PURE__*/React.createElement("div", {
    className: "social"
  }, showContact && /*#__PURE__*/React.createElement("a", {
    href: routes.contact
  }, t("Contact", "Contacto"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "right"
  })), /*#__PURE__*/React.createElement("a", {
    href: contact.linkedin
  }, "LinkedIn ", /*#__PURE__*/React.createElement(Arrow, null)), /*#__PURE__*/React.createElement("a", {
    href: contact.github
  }, "GitHub ", /*#__PURE__*/React.createElement(Arrow, null)), page !== "contact" && /*#__PURE__*/React.createElement("a", {
    href: cvLink
  }, t("Request my CV", "Solicitar mi CV"), " ", /*#__PURE__*/React.createElement(Arrow, null)), /*#__PURE__*/React.createElement("a", {
    href: routes.privacy
  }, t("Privacy", "Aviso de privacidad"))), /*#__PURE__*/React.createElement("div", {
    className: "bottom"
  }, /*#__PURE__*/React.createElement("span", null, "\xA9 ", new Date().getFullYear(), " Juan Barrera"), /*#__PURE__*/React.createElement("a", {
    href: "#top"
  }, t("Back to top", "Volver al inicio"), " ", /*#__PURE__*/React.createElement(Arrow, {
    direction: "up"
  })))));
}

// Resolve links shared before each section had a dedicated page.
function useLegacyLinks(onOpen) {
  const {
    page,
    projects,
    services,
    routes
  } = useContext(Site);
  useEffect(() => {
    function followHash() {
      const id = location.hash.slice(1);
      if (!id) return;
      if (id === "contact" && page !== "contact") {
        location.replace(routes.contact);
        return;
      }
      const project = projects.find(p => p.id === id);
      if (page === "home") {
        let target;
        if (["about", "experience", "stack"].includes(id)) target = routes.about;
        if (["services", "process", "estimate"].includes(id) || services.some(s => s.id === id)) target = routes.services;
        if (id === "work" || project) target = routes.work;
        if (target) {
          const anchor = ["about", "services", "work"].includes(id) ? "" : location.hash;
          location.replace(target + location.search + anchor);
          return;
        }
      }
      if (page === "work" && project) {
        document.getElementById(id)?.querySelector("button")?.focus({
          preventScroll: true
        });
        onOpen(project);
      }
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [page, projects, services, routes, onOpen]);
}
function App() {
  const {
    t,
    page,
    projects,
    projectService
  } = useContext(Site);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState(null);
  useEffect(() => {
    if (!["home", "contact", "privacy"].includes(page)) return;
    const {
      quotePreview: mode,
      testSiteKey
    } = document.documentElement.dataset;
    if (["127.0.0.1", "localhost"].includes(location.hostname)) {
      if (mode === "offline" || mode === "turnstile" && testSiteKey) setForm({
        mode,
        siteKey: testSiteKey
      });
      return;
    }
    // Privacy is rendered in full even if verification is unavailable.
    if (page === "privacy") return;
    // Stay on direct email until the Worker confirms the live configuration.
    if (!["https://jbarrera.dev", "https://www.jbarrera.dev"].includes(location.origin)) return;
    const controller = new AbortController();
    fetch("/api/quote", {
      signal: controller.signal,
      cache: "no-store"
    }).then(response => response.ok ? response.json() : null).then(config => {
      if (typeof config?.siteKey === "string" && config.siteKey.trim()) {
        setForm({
          mode: "live",
          siteKey: config.siteKey.trim()
        });
      }
    }).catch(() => {/* The email fallback is already visible. */});
    return () => controller.abort();
  }, [page]);
  const openProject = React.useCallback((project, service = projectService(project)) => {
    setActive({
      project,
      service
    });
  }, [projectService]);
  useLegacyLinks(openProject);
  function dismiss() {
    if (page === "work" && projects.some(p => location.hash === "#" + p.id)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    setActive(null);
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("a", {
    className: "skip",
    href: "#main"
  }, t("Skip to content", "Saltar al contenido")), /*#__PURE__*/React.createElement(Header, null), /*#__PURE__*/React.createElement("main", {
    id: "main"
  }, page === "home" && /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement(Hero, {
    covered: !!active,
    onOpen: openProject
  }), /*#__PURE__*/React.createElement(ServiceSummary, null), /*#__PURE__*/React.createElement(Work, {
    onOpen: openProject
  }), /*#__PURE__*/React.createElement(Contact, {
    form: form
  })), page === "services" && /*#__PURE__*/React.createElement(Services, {
    onOpen: openProject
  }), page === "work" && /*#__PURE__*/React.createElement(Work, {
    onOpen: openProject
  }), page === "about" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(About, null), /*#__PURE__*/React.createElement(Experience, null)), page === "contact" && /*#__PURE__*/React.createElement(Contact, {
    form: form
  }), page === "privacy" && /*#__PURE__*/React.createElement(Privacy, {
    form: form
  })), active && /*#__PURE__*/React.createElement(Reader, _extends({}, active, {
    dismiss: dismiss
  })), /*#__PURE__*/React.createElement(Footer, null));
}
function portfolio(site) {
  return /*#__PURE__*/React.createElement(Site.Provider, {
    value: site
  }, /*#__PURE__*/React.createElement(App, null));
}
if (typeof window === "undefined") {
  module.exports = portfolio;
} else {
  const {
    lang,
    dataset
  } = document.documentElement;
  const site = getPortfolio(lang, dataset.page);
  window.ReactDOM.hydrateRoot(document.getElementById("app"), portfolio(site));
}
