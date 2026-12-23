// These paths are shared by the build, navigation and language switch.
const routes = {
  en: { home: "/", services: "/services", work: "/work", about: "/about", contact: "/contact", privacy: "/privacy" },
  es: { home: "/es", services: "/es/servicios", work: "/es/proyectos", about: "/es/sobre-mi", contact: "/es/contacto", privacy: "/es/privacidad" }
};

function getPortfolio(lang, page) {
  const t = (en, es) => lang === "es" ? es : en;
  const contact = {
    email: "jbarrera.codes@gmail.com",
    github: "https://github.com/lowkeyjuanb",
    linkedin: "https://www.linkedin.com/in/juandediosbarrera/"
  };
  const metadata = {
    home: [
      t("Juan Barrera | Software Engineer for San Diego & Tijuana", "Juan Barrera | Ingeniero de software para Tijuana y San Diego"),
      t("Bilingual websites, apps and custom software for small businesses and startups in San Diego, Tijuana, Southern California and Baja California.",
        "Desarrollo sitios web bilingües, apps y software a la medida para negocios y startups de Tijuana, San Diego, Baja California y el sur de California.")
    ],
    about: [
      t("Juan Barrera | Software Engineering Experience & Skills", "Juan Barrera | Experiencia en desarrollo de software"),
      t("Explore my experience with Flutter, React, .NET and software migrations. Contact me in English or Spanish to request my CV.",
        "Conoce mi experiencia con Flutter, React, .NET y migraciones de software. Escríbeme en español o inglés para solicitar mi CV.")
    ],
    contact: [
      t("Contact Juan Barrera | Projects and Hiring", "Contacto | Juan Barrera, proyectos y vacantes"),
      t("Get in touch with Juan Barrera to discuss a project, request a quote or ask about a role. Write in English or Spanish.",
        "Contacta a Juan Barrera para cotizar un proyecto, consultar una vacante o solicitar su CV. Puedes escribir en español o inglés.")
    ],
    privacy: [
      t("Privacy | Juan Barrera", "Aviso de privacidad | Juan Barrera"),
      t("How I use your contact details and project information, and how to ask about your data.",
        "Cómo uso tus datos de contacto y la información de tu proyecto, y cómo ejercer tus derechos.")
    ],
    work: [
      t("Website, App and Software Projects | Juan Barrera", "Proyectos de sitios web, apps y software | Juan Barrera"),
      t("Explore websites, mobile apps and custom software for businesses in San Diego, Tijuana and beyond. See how to start a project with Juan Barrera.",
        "Explora sitios web, apps y software a la medida para negocios de Tijuana, San Diego y otras ciudades. Conoce cómo iniciar un proyecto con Juan Barrera.")
    ],
    services: [
      t("Websites & Apps for San Diego and Tijuana | Juan Barrera", "Sitios web y apps para Tijuana y San Diego | Juan Barrera"),
      t("Compare website development, mobile apps, business software, AI automation and support for Southern California and Baja California. Request a quote.",
        "Desarrollo web, apps, software empresarial, automatización con IA y soporte para Baja California y el sur de California. Pide una cotización.")
    ]
  };
  const categories = {
    all: t("All work", "Todos"),
    web: t("Websites", "Sitios web"),
    apps: t("Apps", "Apps"),
    systems: t("Business software", "Software empresarial")
  };
  const projects = [
    {
      id: "gaia", name: "Espacio Gaia", groups: ["web"],
      kind: t("Bilingual yoga website", "Sitio bilingüe de yoga"),
      link: "https://ejemplo-gaia.netlify.app/", image: "espacio-gaia",
      alt: t("Espacio Gaia’s homepage with Marian practicing by the ocean", "Inicio de Espacio Gaia con Marian practicando frente al mar"),
      description: t("Marian teaches yoga in San Diego and Tijuana. I designed and built a bilingual website that lets students compare classes and request a booking through Instagram.",
        "Marian da clases de yoga en Tijuana y San Diego. Diseñé y desarrollé un sitio bilingüe para que sus alumnos comparen clases y soliciten una reserva por Instagram."),
      approach: t("Students in Tijuana see prices in pesos. In San Diego they can request a quote. The site prepares a message with the class, date and location for Marian to confirm.",
        "En Tijuana, los alumnos ven precios en pesos. En San Diego, pueden pedir una cotización. El sitio prepara un mensaje con la clase, la fecha y el lugar para que Marian confirme la reserva."),
      tools: "HTML, CSS, JavaScript, Netlify"
    },
    {
      id: "jappy", name: "Jappy", groups: ["apps"],
      kind: t("Home services marketplace", "Plataforma de servicios a domicilio"),
      link: "https://jappyapp.com/", image: "jappy-site",
      alt: t("Jappy home services website", "Sitio de servicios a domicilio de Jappy"),
      description: t("Jappy connects customers with cleaning professionals. I work on the mobile apps, bookings, payments and real-time updates.",
        "Jappy conecta a clientes con profesionales de limpieza. Trabajo en las apps móviles, las reservaciones, los pagos y las actualizaciones en tiempo real."),
      approach: t("A cleaning professional should see the same earnings on a job and in their wallet. I moved that calculation into a shared .NET service and connected both Flutter screens to it.",
        "El monto que gana una persona por un servicio debe coincidir en el detalle del trabajo y en su cartera. Centralicé el cálculo en un servicio de .NET y conecté ambas pantallas de Flutter."),
      tools: "Flutter, C# / .NET, SignalR, Next.js, AWS"
    },
    {
      id: "biomonke", name: "BiOMONKE", groups: ["web", "apps"],
      kind: t("Studio identity and mobile product", "Identidad del estudio y aplicación móvil"),
      link: "https://biomonke.com/", image: "biomonke",
      alt: t("BiOMONKE’s red homepage and monochrome macaque crowd", "Portada roja de BiOMONKE con un grupo de macacos en blanco y negro"),
      description: t("I co-founded BiOMONKE, designed its identity and built the studio website. Our first product, REMAKr, is an app for planning routines and keeping a private record of what you do. It’s in development.",
        "Soy cofundador de BiOMONKE. Diseñé la identidad y desarrollé el sitio del estudio. Nuestro primer producto, REMAKr, es una app para planear rutinas y llevar un registro privado de tus actividades. Sigue en desarrollo."),
      approach: t("I work with the founding team to decide what belongs in the beta. I map each interaction, write acceptance criteria and turn prototypes into reusable Flutter components.",
        "Con el equipo fundador decido qué incluir en la versión beta. Diseño las interacciones, defino los criterios de aceptación y convierto los prototipos en componentes reutilizables de Flutter."),
      tools: "Figma, Flutter, JavaScript"
    },
    {
      id: "carlo", name: "Dr. Carlo Pedroza", groups: ["web"],
      kind: t("Medical practice website", "Sitio web para consultorio médico"),
      link: "https://carlopedrozaotorrino.com/", image: "carlo-site",
      alt: t("Dr. Pedroza’s site with navigation for treatments, services and appointments", "Sitio del Dr. Pedroza con acceso a tratamientos, servicios y citas"),
      description: t("I designed and built a Spanish website for an ear, nose and throat practice in Tijuana. Patients can explore the doctor’s services before getting in touch.",
        "Diseñé y desarrollé un sitio en español para un consultorio de otorrinolaringología en Tijuana. Los pacientes pueden consultar los servicios del médico antes de pedir una cita."),
      approach: t("I launched the original site in 2023 and revisited it in 2026 to simplify page addresses and add a quick contact page for patients.",
        "Lancé el sitio en 2023. En 2026 simplifiqué las direcciones de las páginas y agregué una sección de contacto rápido para los pacientes."),
      tools: "Figma, HTML, Tailwind CSS, JavaScript"
    },
    {
      id: "equivity", name: "Equivity", groups: ["web"],
      kind: t("Workforce homepage & web support", "Página de inicio de Workforce y soporte web"),
      websiteName: "Workforce", link: "https://workforce.equivityva.com/", image: "workforce",
      alt: t("Equivity Workforce homepage with virtual staffing options", "Página de inicio de Equivity Workforce con opciones de contratación de personal remoto"),
      supportLink: { label: "equivityva.com", href: "https://equivityva.com/" },
      description: t("I built the Workforce homepage to introduce Equivity’s staffing services. I also provided support for both Workforce and Equivity’s main website.",
        "Desarrollé la página de inicio de Workforce para presentar los servicios de contratación de personal de Equivity. También di soporte a Workforce y al sitio principal de Equivity."),
      approach: t("My work included responsive WordPress pages, custom JavaScript, Zoho CRM integrations and keyboard navigation. I tested changes in staging and supported releases.",
        "Desarrollé páginas adaptables en WordPress, funciones en JavaScript e integraciones con Zoho CRM. Mejoré la navegación con teclado, probé cambios antes de publicarlos y di soporte en producción."),
      tools: "WordPress, Divi, JavaScript, Zoho CRM"
    },
    {
      id: "weeii", name: "WEEII", groups: ["apps"],
      kind: t("Mobile commerce", "Comercio móvil"),
      description: t("I built Flutter screens for finding nearby shops, choosing products and scheduling deliveries.",
        "Desarrollé pantallas en Flutter para encontrar tiendas cercanas, elegir productos y programar entregas."),
      approach: t("I connected the app to live updates through WebSockets so shoppers could follow changes without refreshing a screen.",
        "Conecté la app a actualizaciones en tiempo real con WebSockets para que los usuarios pudieran seguir los cambios sin recargar la pantalla."),
      tools: "Flutter, Dart, WebSockets"
    },
    {
      id: "review", name: t("AI document review", "Revisión de documentos con IA"), groups: ["systems"],
      kind: t("Procurement automation", "Automatización de compras"),
      description: t("I built a tool that reads procurement PDFs and spreadsheets and classifies opportunities. Reviewers need to know where the information came from before sharing it.",
        "Desarrollé una herramienta que lee documentos PDF y hojas de cálculo para clasificar oportunidades de compra. El equipo necesita saber de dónde sale cada dato antes de compartirlo."),
      approach: t("The review screen pairs each result with its source. I added duplicate checks and retries so the team could recover from failed imports without starting over.",
        "La pantalla de revisión muestra cada resultado junto con su fuente. Agregué detección de duplicados y reintentos para recuperar importaciones fallidas sin empezar de cero."),
      tools: t("Python, Django, PostgreSQL, OCR, language models", "Python, Django, PostgreSQL, OCR, modelos de lenguaje")
    },
    {
      id: "migration", name: t("Manufacturing client", "Empresa de manufactura"), groups: ["systems"],
      kind: t("Application and database migration", "Migración de aplicación y base de datos"),
      description: t("As an independent contractor, I migrated a legacy application and its database to production. I worked with IT, quality assurance and operations to check the records and verify the rollout.",
        "Como contratista independiente, migré una aplicación y su base de datos a producción. Trabajé con los equipos de TI, calidad y operaciones para validar los registros y verificar la puesta en marcha."),
      approach: t("I documented recovery steps for the team maintaining the system and built a prototype to refresh operational reports.",
        "Documenté los pasos de recuperación para el equipo responsable del sistema y desarrollé un prototipo para actualizar reportes operativos.")
    }
  ];
  const experience = [
    ["Jappy", t("Software Engineer, IT", "Ingeniero de software, TI"), t("Dec 2025 – Present", "Dic 2025 – Actualidad"),
      t("I develop Jappy’s mobile apps, APIs and web tools, and help the team release updates.",
        "Desarrollo las apps móviles, las API y las herramientas web de Jappy y participo en el lanzamiento de nuevas versiones.")],
    [t("Client projects", "Proyectos para clientes"), t("Independent software contractor", "Ingeniero de software independiente"), t("Projects since 2023", "Desde 2023"),
      t("I built the websites for Espacio Gaia and Dr. Carlo Pedroza. Since August 2026, I’ve also worked with a manufacturing client on a production migration and operational reporting.",
        "Desarrollé los sitios de Espacio Gaia y del Dr. Carlo Pedroza. Desde agosto de 2026 también colaboro con una empresa de manufactura en una migración a producción y en reportes operativos.")],
    ["BiOMONKE", t("Co-founder, Product & Design Lead", "Cofundador y líder de producto y diseño"), t("2026 – Present", "2026 – Actualidad"),
      t("I lead product design for REMAKr, define the beta with my co-founders and build and test Flutter screens.",
        "Dirijo el diseño de REMAKr, defino el alcance de la beta con mis socios y desarrollo y pruebo pantallas en Flutter.")],
    ["Equivity", t("Web Developer, staff then freelance", "Desarrollador web, de planta y después por proyecto"), t("Jul 2025 – Aug 2026", "Jul 2025 – Ago 2026"),
      t("I built the Workforce homepage and supported both Workforce and equivityva.com. After I left my staff role, Equivity invited me back as a freelancer.",
        "Desarrollé la página de inicio de Workforce y di soporte tanto a Workforce como a equivityva.com. Al dejar mi puesto de planta, Equivity me invitó a seguir colaborando por proyecto.")],
    ["WEEII", t("Front-End Developer", "Desarrollador frontend"), "May 2024 – Feb 2025",
      t("I built mobile storefronts and location features in Flutter and integrated live updates with WebSockets.",
        "Desarrollé tiendas móviles y funciones de ubicación en Flutter e integré actualizaciones en tiempo real con WebSockets.")],
    ["TELNOR", t("Back-End Developer", "Desarrollador backend"), t("Jan – Apr 2023", "Ene – Abr 2023"),
      t("I maintained Java services and traced issues involving concurrent tasks, XML configuration and library compatibility.",
        "Di mantenimiento a servicios en Java y resolví problemas de concurrencia, configuración XML y compatibilidad entre bibliotecas.")],
    ["Aurea Capital Markets", t("Web & Mobile Developer Trainee", "Desarrollador web y móvil en formación"), t("Aug 2022 – Jan 2023", "Ago 2022 – Ene 2023"),
      t("I translated designs into Flutter interfaces, managed screen state with BLoC and implemented features in Python.",
        "Convertí diseños en interfaces de Flutter, gestioné el estado de las pantallas con BLoC e implementé funciones en Python.")]
  ];
  const services = [
    {
      id: "websites", projects: ["gaia", "carlo", "biomonke", "equivity"],
      name: t("Websites", "Sitios web"),
      summary: t("Get bookings and quote requests.", "Recibe reservas y solicitudes de cotización."),
      text: t("Make it easy for customers to book, call or request a quote.",
        "Facilita que tus clientes reserven, llamen o pidan una cotización.")
    },
    {
      id: "mobile", projects: ["jappy", "weeii"],
      name: t("Mobile apps", "Apps móviles"),
      summary: t("Reach customers on iOS and Android.", "Llega a tus clientes en iOS y Android."),
      text: t("Turn your idea into an app for iOS and Android.",
        "Convierte tu idea en una app para iOS y Android.")
    },
    {
      id: "custom", projects: ["migration"],
      name: t("Custom software", "Software a la medida"),
      summary: t("Manage orders, inventory and reports.", "Gestiona pedidos, inventario y reportes."),
      text: t("Track orders, inventory and reports in one place.",
        "Consulta pedidos, inventario y reportes en un solo lugar.")
    },
    {
      id: "automation", projects: ["review"],
      name: t("AI & automation", "IA y automatización"),
      summary: t("Automate document reviews.", "Automatiza la revisión de documentos."),
      text: t("Extract data from documents without typing it in by hand.",
        "Extrae datos de documentos sin capturarlos a mano.")
    },
    {
      id: "support", projects: ["equivity"],
      name: t("Maintenance & consulting", "Mantenimiento y asesoría"),
      summary: t("Fix bugs and improve performance.", "Corrige errores y mejora el software que ya usas."),
      text: t("Fix issues and keep your website or app running smoothly.",
        "Resuelve fallas y mantén tu sitio o app en buen estado.")
    }
  ];
  // A project can cover multiple services. Only infer a choice for unambiguous cases.
  function projectService(project) {
    const matches = services.filter(s => s.projects.includes(project.id));
    if (matches.length !== 1 || project.groups.length > 1) return undefined;
    return matches[0];
  }
  const process = [
    [t("Tell me what you need", "Cuéntame tu idea"),
      t("A few lines in English or Spanish are enough. What would you like to build or improve, and who will use it?",
        "Bastan unas líneas en español o inglés. ¿Qué quieres crear o mejorar y quién lo va a usar?")],
    [t("Review the quote", "Revisa la cotización"),
      t("I’ll ask any follow-up questions, then send a written proposal with the work involved, the timeline and the cost.",
        "Te pregunto lo que falte y te envío una propuesta por escrito con el alcance, las fechas y el costo.")],
    [t("Agree on the first step", "Definimos el primer paso"),
      t("Once you approve the proposal, we set a start date and agree on what you’ll see at our first review.",
        "Cuando apruebes la propuesta, acordamos cuándo empezar y qué te voy a mostrar en la primera revisión.")]
  ];
  const skills = [
    [t("Web & mobile", "Web y móvil"), "Flutter, Dart, React, Next.js, TypeScript, JavaScript"],
    [t("Backend & data", "Backend y datos"), "C# / .NET, Python, Django, Java, PostgreSQL, MySQL"],
    [t("Design & delivery", "Diseño y entrega"), "Figma, Git, Docker, AWS, Azure, Firebase"]
  ];
  function mail(subject, body = "") {
    return "mailto:" + contact.email + "?subject=" + encodeURIComponent(subject) + (body ? "&body=" + encodeURIComponent(body) : "");
  }
  const inquiry = (topic = "") => mail(
    t("Project inquiry", "Consulta de proyecto") + (topic ? " · " + topic : ""),
    t("Hi Juan,\n\nI’d like to discuss a project.\n\nMy business or product:\nWhat I need help with:\nIdeal launch date:\n",
      "Hola, Juan.\n\nMe gustaría platicar de un proyecto.\n\nMi negocio o producto:\nEn qué necesito ayuda:\nFecha ideal de lanzamiento:\n")
  );
  const contactTopics = [
    { id: "unsure", name: t("New project", "Nuevo proyecto") },
    { id: "hiring", name: t("Hiring or a job opportunity", "Contratación o vacante") },
    ...services
  ];
  function contactEmail(id) {
    if (id === "hiring") return mail(t("Job opportunity", "Oportunidad laboral"));
    const service = services.find(s => s.id === id);
    return inquiry(service?.name);
  }
  return {
    contactTopics, contactEmail,
    lang, page, t, projects, services, projectService, experience, skills, process, categories, contact, inquiry,
    routes: routes[lang], alternate: routes[t("es", "en")][page],
    title: metadata[page][0], description: metadata[page][1],
    cvLink: mail(t("CV request", "Solicitud de CV")),
    quote: t("Get a quote", "Pedir cotización"),
    close: t("Close", "Cerrar")
  };
}

if (typeof module !== "undefined") module.exports = { getPortfolio, routes };
