const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const roles = ['Directivos', 'Docentes', 'Estudiantes'];
const coursePhotos = [
  'assets/photos/curso-directivos.jpg',
  'assets/photos/curso-docentes.jpg',
  'assets/photos/curso-estudiantes.jpg'
];
const profileOutcomes = [
  'Formaliza una adopción gradual con responsables, recursos y metas claras.',
  'Integra herramientas libres a la planeación, la enseñanza y la evaluación.',
  'Crea productos digitales y desarrolla habilidades para apoyar el aula TIC.'
];
const finalProjects = [
  'Plan de Adopción de Software Libre',
  'Portafolio pedagógico con recursos abiertos',
  'Proyecto aplicado y práctica de Monitor TIC'
];
const routeNames = ['curso-directivos', 'curso-docentes', 'curso-estudiantes'];
const toolCards = [
  {name: 'Linux Mint', icon: 'linuxmint', description: 'Un sistema operativo amigable para renovar equipos del aula y aprender con libertad.', use: 'Prueba el modo live desde una USB antes de instalar.', href: 'https://linuxmint.com/'},
  {name: 'Lubuntu', icon: 'lubuntu', description: 'Escritorio ligero basado en Linux para equipos con recursos modestos.', use: 'Alternativa de escritorio para ampliar la vida útil de computadores.', href: 'https://lubuntu.me/'},
  {name: 'LibreOffice', icon: 'libreoffice', description: 'Suite de oficina para producir textos, hojas de cálculo y presentaciones.', use: 'Trabaja con documentos ODF y exporta a PDF sin conexión.', href: 'https://www.libreoffice.org/'},
  {name: 'Firefox', icon: 'firefox', description: 'Navegador libre para acceder a la plataforma y explorar la web.', use: 'Consulta recursos web cuando haya conectividad disponible.', href: 'https://www.mozilla.org/firefox/'},
  {name: 'GIMP', icon: 'gimp', description: 'Herramienta de edición de imágenes para crear material didáctico y proyectos.', use: 'Diseña afiches, infografías y piezas visuales.', href: 'https://www.gimp.org/'},
  {name: 'Audacity', icon: 'audacity', description: 'Editor de audio libre para grabar, editar y mezclar sonido.', use: 'Produce narraciones y pódcast en el computador local.', href: 'https://www.audacityteam.org/'},
  {name: 'GCompris', icon: 'gcompris', description: 'Colección de actividades educativas para explorar y practicar.', use: 'Recurso interactivo disponible para el aula.', href: 'https://gcompris.net/'},
  {name: 'Kiwix', icon: 'kiwix', description: 'Lector de bibliotecas y contenidos educativos sin conexión.', use: 'Consulta recursos preparados para la red local del colegio.', href: 'https://www.kiwix.org/'}
];
const navigationItems = [
  ['Inicio', '#panel/inicio', 'home'],
  ['Mi aprendizaje', '#panel/inicio', 'book'],
  ['Mis cursos', '#catalogo', 'graduation'],
  ['Calendario', '#panel/calendario', 'calendar'],
  ['Evaluaciones', '#panel/evaluaciones', 'list'],
  ['Calificaciones', '#panel/calificaciones', 'award'],
  ['Certificados', '#panel/certificados', 'file'],
  ['Insignias', '#panel/insignias', 'award'],
  ['Biblioteca digital', '#biblioteca', 'book'],
  ['Soporte', '#foro', 'shield'],
  ['Configuración', '#panel/configuracion', 'settings']
];

let profile = Number(localStorage.getItem('profile') || 0);
if (!Number.isInteger(profile) || profile < 0 || profile >= roles.length) profile = 0;
let learnerName = localStorage.getItem('learner') || 'Participante';
let searchTerm = '';

function icon(name, extraClass = '') {
  return `<svg class="icon ${extraClass}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(`route${profile}`) || '{}');
    return {
      done: Array.isArray(saved.done) ? saved.done : [],
      posts: Array.isArray(saved.posts) ? saved.posts : [],
      files: saved.files && typeof saved.files === 'object' ? saved.files : {},
      pre: saved.pre || null,
      post: saved.post || null
    };
  } catch {
    return {done: [], posts: [], files: {}, pre: null, post: null};
  }
}

function saveState(state) {
  localStorage.setItem(`route${profile}`, JSON.stringify(state));
}

function progressPercent(state = readState()) {
  const total = D.weeks[profile].length;
  return total ? Math.round((state.done.length / total) * 100) : 0;
}

function table(rows, className = '') {
  return `<div class="table-wrap"><table class="${className}">${rows.map((row, rowIndex) => `
    <tr>${row.map(cell => {
      const tag = rowIndex === 0 ? 'th' : 'td';
      return `<${tag}>${esc(cell)}</${tag}>`;
    }).join('')}</tr>
  `).join('')}</table></div>`;
}

function openDialog(content) {
  modal.innerHTML = `<div class="dialog-content">${content}
    <button class="button button-outline dialog-close" type="button" onclick="closeDialog()">Cerrar</button>
  </div>`;
  if (!modal.open) modal.showModal();
}

function closeDialog() {
  if (modal.open) modal.close();
}

function login() {
  openDialog(`
    <div class="dialog-heading">${icon('lock')}<span>Acceso institucional</span></div>
    <h2 id="modal-title">Entra a tu espacio de aprendizaje</h2>
    <p>La autenticación real se realiza en Moodle. Esta vista estática no valida contraseñas ni crea sesiones.</p>
    <div class="notice notice-info"><strong>Presentación:</strong> puedes abrir una vista de demostración por perfil. El avance de esta vista se conserva solo en este navegador y no representa una cuenta real.</div>
    <label class="file-label" for="demo-name">Nombre para la vista de demostración<input id="demo-name" type="text" maxlength="60" value="${esc(learnerName)}" autocomplete="off"></label>
    <div class="preview-roles">${roles.map((role, index) => `
      <button class="button button-outline" type="button" onclick="chooseProfile(${index})">Vista demo · ${esc(role)}</button>
    `).join('')}</div>
    <p class="muted small-copy">Al desplegar Moodle, su pantalla de acceso institucional será la que autentique al usuario con las credenciales asignadas por la administración.</p>
  `);
}

function chooseProfile(index) {
  profile = index;
  learnerName = document.querySelector('#demo-name')?.value.trim() || learnerName || 'Participante';
  localStorage.setItem('profile', String(index));
  localStorage.setItem('learner', learnerName);
  localStorage.setItem('previewMode', 'true');
  closeDialog();
  location.hash = 'panel/inicio';
  render();
}

function toggleNavigation() {
  const nav = document.querySelector('#primary-nav');
  const button = document.querySelector('.mobile-menu-button');
  const open = nav.classList.toggle('is-open');
  button.setAttribute('aria-expanded', String(open));
}

function searchCourses(event) {
  event.preventDefault();
  searchTerm = event.currentTarget.querySelector('input[type="search"]').value.trim().toLocaleLowerCase('es');
  location.hash = 'catalogo';
  render();
}

function courseCard(course, index) {
  const duration = D.courses[index][1].match(/(\d+)\s*horas?/)?.[1] || '';
  const weeks = D.weeks[index].length;
  const previewMode = localStorage.getItem('previewMode') === 'true' && Number(localStorage.getItem('profile')) === index;
  const state = previewMode ? readState() : {done: []};
  const percent = previewMode ? progressPercent(state) : 0;
  const imageLabel = [
    'Vista de un laboratorio escolar con equipos de cómputo.',
    'Docente y estudiantes trabajando en una clase de informática.',
    'Estudiantes de secundaria aprendiendo en un aula de computadores.'
  ][index];

  return `
    <article class="course-card">
      <a class="course-image-link" href="#curso/${index}" aria-label="Ver programa: ${esc(D.courses[index][0])}">
        <img class="course-image" src="${coursePhotos[index]}" alt="${imageLabel}" loading="lazy" width="900" height="600">
        <span class="course-category">${roles[index]}</span>
      </a>
      <div class="course-card-body">
        <p class="course-eyebrow">${esc(D.courses[index][1])} <span aria-hidden="true">·</span> 7 módulos</p>
        <h3><a href="#curso/${index}">${esc(D.courses[index][0].split(': ').slice(1).join(': '))}</a></h3>
        <p class="course-description">${esc(D.courses[index][2])}</p>
        <div class="course-facts">
          <span>${icon('clock')} ${duration} horas</span>
          <span>${icon('book')} ${weeks} semanas</span>
          <span>${icon('graduation')} Nivel inicial*</span>
          <span>${icon('award')} Constancia institucional*</span>
        </div>
        ${previewMode ? `
          <div class="course-progress">
            <div class="progress-label"><span>Tu avance de demostración</span><strong>${percent}%</strong></div>
            <progress max="100" value="${percent}" aria-label="Avance de demostración: ${percent}%"></progress>
          </div>
        ` : ''}
        <a class="button button-course" href="#curso/${index}">Ver programa ${icon('arrow-right')}</a>
      </div>
    </article>
  `;
}

function home() {
  const preview = localStorage.getItem('previewMode') === 'true';
  return `
    <section class="hero-shell" aria-labelledby="hero-title">
      <div class="hero-copy">
        <span class="eyebrow"><span class="eyebrow-dot"></span> Formación digital para todos</span>
        <h1 id="hero-title">Aprende, crea y transforma tu futuro.</h1>
        <p>Software libre para fortalecer la educación, la autonomía y las oportunidades de la comunidad Carrasquilla en Quibdó.</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#catalogo">Explorar cursos ${icon('arrow-right')}</a>
          <a class="button button-link" href="#acerca">Conoce el proyecto ${icon('arrow-up-right')}</a>
        </div>
        <div class="hero-promises" aria-label="Características de la formación">
          <span>${icon('check')} Formación gratuita</span>
          <span>${icon('award')} Certificación institucional*</span>
          <span>${icon('wifi')} Acceso desde la red local</span>
        </div>
      </div>
      <div class="hero-visual">
        <img class="hero-photo" src="assets/photos/hero-aula.jpg" alt="Estudiantes colaboran en una actividad de aula frente a un computador." width="1100" height="730">
        <div class="photo-caption">${icon('graduation')} <span>Aprendizaje con sentido local</span></div>
        <div class="floating-card floating-progress">
          <span class="floating-icon floating-icon-blue">${icon('book')}</span>
          <span><strong>Tu ruta de aprendizaje</strong><small>7 módulos · paso a paso</small></span>
        </div>
        <div class="floating-card floating-open">
          <span class="floating-icon floating-icon-green">${icon('wifi')}</span>
          <span><strong>Funciona en la LAN</strong><small>Sin Internet externo</small></span>
        </div>
        <span class="hero-orbit orbit-one" aria-hidden="true"></span>
        <span class="hero-orbit orbit-two" aria-hidden="true"></span>
      </div>
    </section>

    ${preview ? `<div class="preview-banner">${icon('user')} <span>Estás viendo una experiencia de demostración. No es una sesión autenticada.</span><button type="button" class="text-button" onclick="login()">Cambiar perfil</button></div>` : ''}

    <section class="section-block course-section" aria-labelledby="courses-title">
      <div class="section-heading">
        <div><span class="eyebrow">Rutas de aprendizaje</span><h2 id="courses-title">Elige el camino que te impulsa.</h2></div>
        <a class="button button-outline" href="#catalogo">Ver los 3 cursos ${icon('arrow-right')}</a>
      </div>
      <p class="section-lead">Tres experiencias diseñadas para las necesidades de directivos, docentes y estudiantes de la institución.</p>
      <div class="course-grid">${D.courses.map(courseCard).join('')}</div>
      <p class="footnote">*Nivel inicial propuesto, pendiente de validación institucional. La institución debe definir los criterios de aprobación y certificación antes de abrir cohortes.</p>
    </section>

    <section class="benefit-band" aria-labelledby="benefits-title">
      <div class="section-heading section-heading-light">
        <div><span class="eyebrow eyebrow-light">Una plataforma pensada para nuestra comunidad</span><h2 id="benefits-title">Aprender con libertad, desde donde estamos.</h2></div>
        <p>Formación útil, cercana y preparada para las condiciones reales de conectividad de la región.</p>
      </div>
      <div class="benefit-grid">
        ${benefitCard('award', 'Acceso gratuito', 'Cursos basados en herramientas libres, sin costo de licencia.')}
        ${benefitCard('book', 'A tu propio ritmo', 'Lecciones organizadas por semanas, con práctica y orientación clara.')}
        ${benefitCard('wifi', 'Disponible en la red local', 'El servidor institucional ofrece los recursos esenciales sin Internet externo.')}
        ${benefitCard('shield', 'Aprendizaje responsable', 'Seguridad digital y cuidado de los datos como parte de cada ruta.')}
        ${benefitCard('graduation', 'Competencias digitales', 'Practica habilidades aplicables a la gestión, el aula y la creación de contenidos.')}
        ${benefitCard('monitor', 'Apropiación del software libre', 'Fortalece la autonomía tecnológica y el uso de formatos abiertos.')}
      </div>
    </section>

    <section class="section-block tools-section" aria-labelledby="tools-title">
      <div class="section-heading">
        <div><span class="eyebrow">Tecnología para aprender y crear</span><h2 id="tools-title">Herramientas libres, posibilidades abiertas.</h2></div>
        <a class="button button-outline" href="#biblioteca">Explorar biblioteca ${icon('arrow-right')}</a>
      </div>
      <p class="section-lead">Conoce las aplicaciones del catálogo del proyecto y las tareas educativas para las que sirven.</p>
      <div class="tool-grid">${toolCards.map(toolCard).join('')}</div>
    </section>

    <section class="closing-banner">
      <div class="closing-icon">${icon('graduation')}</div>
      <div><span class="eyebrow eyebrow-light">I.E.T.I. Carrasquilla Industrial · Quibdó</span><h2>El conocimiento crece cuando se comparte.</h2><p>Explora las rutas creadas para directivos, docentes y estudiantes.</p></div>
      <a class="button button-gold" href="#catalogo">Encontrar mi curso ${icon('arrow-right')}</a>
    </section>
  `;
}

function benefitCard(symbol, title, copy) {
  return `<article class="benefit-card"><span class="benefit-icon">${icon(symbol)}</span><h3>${title}</h3><p>${copy}</p></article>`;
}

function toolCard(tool) {
  return `
    <article class="tool-card">
      <div class="tool-brand">
        <img src="assets/logos/${tool.icon}.svg" alt="" width="42" height="42" loading="lazy">
        <h3>${esc(tool.name)}</h3>
      </div>
      <p>${esc(tool.description)}</p>
      <span class="tool-use">${icon('check')} ${esc(tool.use)}</span>
      <a class="tool-link" href="${tool.href}" target="_blank" rel="noopener noreferrer">Sitio oficial (si hay Internet) ${icon('arrow-up-right')}</a>
    </article>
  `;
}

function catalog() {
  const filtered = D.courses.map((course, index) => ({course, index})).filter(({course, index}) => {
    const haystack = `${course.join(' ')} ${roles[index]}`.toLocaleLowerCase('es');
    return !searchTerm || haystack.includes(searchTerm);
  });
  return `
    <section class="page-intro">
      <span class="eyebrow">Catálogo de formación</span>
      <h1>Encuentra tu próxima ruta.</h1>
      <p>Tres cursos, siete módulos por ruta y contenidos enfocados en el contexto de la comunidad educativa Carrasquilla.</p>
      <form class="catalog-search" role="search" onsubmit="searchCourses(event)">
        <label class="sr-only" for="catalog-search">Filtrar cursos</label>
        ${icon('search')}<input id="catalog-search" type="search" value="${esc(searchTerm)}" placeholder="Filtrar por curso o perfil">
        <button class="button button-primary" type="submit">Buscar</button>
      </form>
    </section>
    ${filtered.length
      ? `<div class="course-grid catalog-grid">${filtered.map(({course, index}) => courseCard(course, index)).join('')}</div>`
      : `<div class="empty-state">${icon('search')}<h2>No encontramos cursos con ese término.</h2><p>Prueba con “docentes”, “estudiantes” o “software libre”.</p><button class="button button-outline" onclick="clearSearch()">Ver todos los cursos</button></div>`}
    <p class="footnote">*El nivel inicial es una propuesta por validar. La matrícula, las actividades evaluadas y los criterios de certificación corresponden a Moodle y a la institución.</p>
  `;
}

function clearSearch() {
  searchTerm = '';
  const field = document.querySelector('#course-search');
  if (field) field.value = '';
  render();
}

function selectedCourseIndex() {
  const match = location.hash.match(/^#curso\/(\d+)/);
  const index = match ? Number(match[1]) : profile;
  return index >= 0 && index < D.courses.length ? index : 0;
}

function coursePage() {
  const index = selectedCourseIndex();
  const course = D.courses[index];
  const activeProfile = roles[index];
  const moduleNumber = Number(location.hash.match(/\/M(\d+)/)?.[1] || 0);
  const modules = D.modules.slice(1, 8);
  const weeks = D.weeks[index];
  const selectedModule = moduleNumber > 0 ? modules[moduleNumber - 1] : null;
  const relevantWeeks = moduleNumber
    ? weeks.filter(week => new RegExp(`M${moduleNumber}\\s*\\(`).test(week[1]))
    : weeks;
  const tableRows = [
    ['Módulo', 'Directivos', 'Docentes', 'Estudiantes'],
    ...modules.map(module => module)
  ];

  return `
    <div class="course-hero">
      <a class="back-link" href="#catalogo">${icon('arrow-left')} Volver al catálogo</a>
      <div class="course-hero-layout">
        <div><span class="course-category-static">${activeProfile}</span><span class="eyebrow">Programa de formación</span>
          <h1>${esc(course[0].split(': ').slice(1).join(': '))}</h1>
          <p>${esc(course[2])}</p>
          <div class="course-hero-facts"><span>${icon('clock')} ${esc(course[1])}</span><span>${icon('book')} 7 módulos</span><span>${icon('award')} Proyecto final</span></div>
          <button class="button button-primary" onclick="openPreviewForCourse(${index})">Ver mi ruta ${icon('arrow-right')}</button>
        </div>
        <img src="${coursePhotos[index]}" alt="" width="900" height="600">
      </div>
    </div>
    <section class="course-detail-grid">
      <aside class="module-nav" aria-label="Módulos del curso">
        <div class="module-nav-title"><strong>Programa del curso</strong><span>7 módulos</span></div>
        <a class="${moduleNumber === 0 ? 'is-current' : ''}" href="#curso/${index}">Vista general</a>
        ${modules.map((module, i) => `
          <a class="${moduleNumber === i + 1 ? 'is-current' : ''}" href="#curso/${index}/M${i + 1}">
            <span class="module-number">M${i + 1}</span><span>${esc(module[0].replace(/^M\d+\.\s*/, ''))}</span>
          </a>
        `).join('')}
      </aside>
      <div class="course-detail-content">
        <span class="eyebrow">${moduleNumber ? `Módulo ${moduleNumber}` : 'La experiencia de aprendizaje'}</span>
        <h2>${selectedModule ? esc(selectedModule[0]) : 'Un programa práctico, pensado para tu perfil.'}</h2>
        ${selectedModule
          ? `<p>${esc(moduleDescription(moduleNumber))}</p><p class="module-duration">${icon('clock')} Duración de esta ruta: <strong>${esc(selectedModule[index + 1])}</strong></p>`
          : `<p>${esc(profileOutcomes[index])} El programa semanal sigue las actividades, horas y evaluaciones definidas para la ruta en el documento institucional.</p>
             <div class="course-outcome"><span>${icon('check')}</span><div><strong>Proyecto final</strong><p>${esc(finalProjects[index])}</p></div></div>
             <h3>Horas por módulo según la ruta</h3>${table(tableRows, 'hours-table')}`
        }
        <h3>${moduleNumber ? 'Actividades semanales relacionadas' : 'Programa semanal'}</h3>
        <div class="week-list">
          ${relevantWeeks.map((week, i) => {
            const originalIndex = weeks.indexOf(week);
            return `<article class="week-row">
              <span class="week-number">SEMANA ${esc(week[0])}</span>
              <div><h4>${esc(week[1])}</h4><p>${esc(week[2])}</p><p class="week-evaluation"><strong>Evaluación:</strong> ${esc(week[3])}</p></div>
              <button class="button button-small button-outline" onclick="openLesson(${originalIndex}, ${index})">Ver actividad</button>
            </article>`;
          }).join('')}
          ${relevantWeeks.length === 0 ? `<p>No hay actividades asignadas a este módulo en el programa semanal de la ruta.</p>` : ''}
        </div>
        ${moduleNumber === 7 ? `<div class="notice notice-info">La rúbrica y los criterios institucionales se consultan en el módulo de proyecto final. La calificación real requiere Moodle.</div>` : ''}
      </div>
    </section>
  `;
}

function moduleDescription(number) {
  const descriptions = [
    'Define el software libre, sus cuatro libertades y licencias; distingue el software libre del freeware y del software propietario.',
    'Explora sistemas operativos, ofimática, navegadores, producción digital y recursos educativos offline.',
    'Conoce requisitos de hardware, USB de arranque, instalación, actualizaciones locales y copias de seguridad.',
    `Aplica herramientas libres a tareas reales del perfil ${roles[selectedCourseIndex()].toLocaleLowerCase('es')}.`,
    'Practica el manejo seguro de contraseñas, navegación y protección de datos personales de menores.',
    'Planifica una adopción gradual, la sostenibilidad y el trabajo del Comité Líder TIC y de Monitores.',
    'Integra lo aprendido en el producto final y utiliza la rúbrica de evaluación de la ruta.'
  ];
  return descriptions[number - 1] || '';
}

function openPreviewForCourse(index) {
  profile = index;
  localStorage.setItem('profile', String(index));
  localStorage.setItem('previewMode', 'true');
  location.hash = 'panel/inicio';
}

function panel() {
  const state = readState();
  const panelTab = location.hash.split('/')[1] || 'inicio';
  const activeWeekIndex = D.weeks[profile].findIndex((_, i) => !state.done.includes(i));
  const nextWeekIndex = activeWeekIndex < 0 ? D.weeks[profile].length - 1 : activeWeekIndex;
  const nextWeek = D.weeks[profile][nextWeekIndex];
  const percent = progressPercent(state);
  const currentRole = roles[profile];

  const sideBar = `
    <aside class="dashboard-sidebar">
      <div class="sidebar-profile"><span class="profile-avatar">${esc(currentRole.charAt(0))}</span><div><strong>Vista demo</strong><small>${esc(currentRole)}</small></div></div>
      <span class="sidebar-label">ESPACIO DE APRENDIZAJE</span>
      <nav class="dashboard-nav" aria-label="Navegación del tablero">
        ${navigationItems.map(([label, href, symbol]) => `
          <a class="${isActiveNavigation(label, panelTab) ? 'is-active' : ''}" href="${href}">${icon(symbol)}<span>${label}</span></a>
        `).join('')}
      </nav>
      <button class="sidebar-logout" type="button" onclick="leavePreview()">${icon('close')} <span>Salir de la demo</span></button>
      <p class="sidebar-disclaimer">Vista local de demostración; no representa permisos ni sesión de Moodle.</p>
    </aside>
  `;

  return `<div class="dashboard-layout">${sideBar}<section class="dashboard-main">${dashboardContent(panelTab, state, nextWeek, nextWeekIndex, percent, currentRole)}</section></div>`;
}

function isActiveNavigation(label, panelTab) {
  if (panelTab === 'inicio' && ['Inicio', 'Mi aprendizaje'].includes(label)) return true;
  const map = {
    calendario: 'Calendario',
    evaluaciones: 'Evaluaciones',
    calificaciones: 'Calificaciones',
    certificados: 'Certificados',
    insignias: 'Insignias',
    configuracion: 'Configuración'
  };
  return map[panelTab] === label;
}

function dashboardContent(tab, state, nextWeek, weekIndex, percent, currentRole) {
  if (tab === 'calendario') return calendarPage();
  if (tab === 'evaluaciones') return evaluationsPage(state);
  if (tab === 'calificaciones') return gradesPage(state);
  if (tab === 'certificados') return certificatesPage(percent);
  if (tab === 'insignias') return badgesPage(state);
  if (tab === 'configuracion') return settingsPage();

  return `
    <div class="dashboard-heading">
      <div><span class="eyebrow">MI ESPACIO · ${esc(currentRole.toLocaleUpperCase('es'))}</span><h1>Hola, ${esc(learnerName)}.</h1><p>Continuemos construyendo tu ruta de aprendizaje, paso a paso.</p></div>
      <a class="button button-outline" href="#curso/${profile}">${icon('book')} Explorar programa</a>
    </div>
    <article class="current-course-card">
      <div class="current-course-image"><img src="${coursePhotos[profile]}" alt="" width="900" height="600"><span class="course-category">${currentRole}</span></div>
      <div class="current-course-copy">
        <span class="eyebrow">TU RUTA DE APRENDIZAJE</span>
        <h2>${esc(D.courses[profile][0].split(': ').slice(1).join(': '))}</h2>
        <p>${esc(profileOutcomes[profile])}</p>
        <div class="progress-label"><span>Avance semanal de demostración</span><strong>${percent}%</strong></div>
        <progress max="100" value="${percent}" aria-label="Avance semanal de demostración: ${percent}%"></progress>
        <div class="current-course-actions"><button class="button button-primary" onclick="openLesson(${weekIndex}, ${profile})">${icon('play')} ${state.done.length === D.weeks[profile].length ? 'Repasar última semana' : 'Continuar aprendiendo'}</button><span>${state.done.length} de ${D.weeks[profile].length} semanas marcadas</span></div>
      </div>
    </article>
    <div class="dashboard-stat-grid">
      ${dashboardStat('calendar', 'Siguiente semana', `Semana ${nextWeek[0]}`, nextWeek[1])}
      ${dashboardStat('list', 'Semanas completadas', `${state.done.length} / ${D.weeks[profile].length}`, 'Marcadas en esta vista local')}
      ${dashboardStat('award', 'Evaluaciones', `${state.pre ? 'Pre-test listo' : 'Pre-test pendiente'}`, state.post ? 'Post-test realizado' : 'El curso aún no está calificado')}
    </div>
    <div class="dashboard-lower-grid">
      <section class="panel-card">
        <div class="panel-card-heading"><div><span class="eyebrow">SIGUIENTE EN TU RUTA</span><h2>Semana ${esc(nextWeek[0])}</h2></div><button class="text-button" onclick="location.hash='panel/calendario'">Ver programa ${icon('arrow-right')}</button></div>
        <p class="week-modules">${esc(nextWeek[1])}</p>
        <p>${esc(nextWeek[2])}</p>
        <div class="notice notice-info"><strong>Evaluación de la semana</strong><br>${esc(nextWeek[3])}</div>
        <button class="button button-primary" onclick="openLesson(${weekIndex}, ${profile})">Abrir actividad ${icon('arrow-right')}</button>
      </section>
      <section class="panel-card">
        <div class="panel-card-heading"><div><span class="eyebrow">EVALUACIÓN FORMATIVA</span><h2>Prepárate para aprender</h2></div>${icon('award', 'heading-icon')}</div>
        <p>Las pruebas de esta vista son ejemplos locales y no generan notas en el LMS.</p>
        <div class="quiz-shortcuts"><button class="button button-outline" onclick="quiz('pre')">Pre-test de práctica</button><button class="button button-outline" onclick="quiz('post')">Post-test de práctica</button></div>
        <a class="inline-link" href="#panel/evaluaciones">Ver mis evaluaciones ${icon('arrow-right')}</a>
      </section>
    </div>
    <section class="panel-card schedule-card">
      <div class="panel-card-heading"><div><span class="eyebrow">PROGRAMA</span><h2>Tu camino, semana a semana</h2></div><a class="text-button" href="#curso/${profile}">Abrir curso ${icon('arrow-right')}</a></div>
      <div class="schedule-list">${D.weeks[profile].map((week, i) => `
        <button type="button" class="schedule-row ${state.done.includes(i) ? 'is-done' : ''}" onclick="openLesson(${i}, ${profile})">
          <span class="schedule-status">${state.done.includes(i) ? icon('check') : String(i + 1).padStart(2, '0')}</span>
          <span><strong>Semana ${esc(week[0])}</strong><small>${esc(week[1])}</small></span>
          <span class="schedule-action">${state.done.includes(i) ? 'Completada' : 'Ver actividad'} ${icon('arrow-right')}</span>
        </button>
      `).join('')}</div>
    </section>
  `;
}

function dashboardStat(symbol, label, value, note) {
  return `<article class="dashboard-stat"><span class="stat-icon">${icon(symbol)}</span><span class="stat-label">${label}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></article>`;
}

function calendarPage() {
  return `<div class="dashboard-heading"><div><span class="eyebrow">PROGRAMA DE ESTUDIO</span><h1>Calendario académico</h1><p>El curso se organiza por semanas. Las fechas exactas dependen del calendario aprobado por la institución.</p></div></div>
    <section class="panel-card"><div class="schedule-list">${D.weeks[profile].map((week, i) => `
      <article class="schedule-row schedule-row-static"><span class="schedule-status">${String(i + 1).padStart(2, '0')}</span><span><strong>Semana ${esc(week[0])} · ${esc(week[1])}</strong><small>${esc(week[2])}</small><small class="calendar-evaluation">Evaluación: ${esc(week[3])}</small></span><button class="button button-small button-outline" onclick="openLesson(${i}, ${profile})">Ver</button></article>
    `).join('')}</div></section>`;
}

function evaluationsPage(state) {
  return `<div class="dashboard-heading"><div><span class="eyebrow">PRACTICA Y REFLEXIONA</span><h1>Evaluaciones</h1><p>Los cuestionarios aquí son demostrativos. Las evaluaciones calificadas pertenecen a la plataforma Moodle.</p></div></div>
    <div class="evaluation-grid">${[['pre','Pre-test de práctica','Explora tus conocimientos antes de iniciar.'],['post','Post-test de práctica','Repasa lo aprendido al avanzar por la ruta.']].map(([key,title,copy])=>`
      <article class="panel-card evaluation-card">${icon('list','heading-icon')}<span class="eyebrow">${key === 'pre' ? 'DIAGNÓSTICO' : 'REPASO'}</span><h2>${title}</h2><p>${copy}</p><p class="evaluation-status">${state[key] ? `Intento local guardado: ${state[key].score}/3` : 'Sin intento registrado en este navegador'}</p><button class="button button-primary" onclick="quiz('${key}')">Abrir prueba ${icon('arrow-right')}</button></article>
    `).join('')}</div>`;
}

function gradesPage(state) {
  return `<div class="dashboard-heading"><div><span class="eyebrow">SEGUIMIENTO PERSONAL</span><h1>Calificaciones</h1><p>Las notas oficiales y la retroalimentación docente se consultan al iniciar sesión en Moodle.</p></div></div>
    <section class="panel-card empty-panel">${icon('award')}<h2>No hay calificaciones docentes en esta vista.</h2><p>Los resultados ${state.pre || state.post ? 'de tus pruebas de práctica solo se guardan en este navegador y no se envían a la institución.' : 'aparecerán cuando la ruta tenga actividades evaluadas en Moodle.'}</p>${state.pre || state.post ? `<p>Práctica local: ${state.pre ? `pre-test ${state.pre.score}/3` : ''} ${state.post ? `post-test ${state.post.score}/3` : ''}</p>` : ''}</section>`;
}

function certificatesPage(percent) {
  return `<div class="dashboard-heading"><div><span class="eyebrow">RECONOCIMIENTO</span><h1>Certificados</h1><p>El certificado institucional requiere una instancia Moodle y validación de los criterios de aprobación.</p></div></div>
    <section class="certificate-preview"><span class="certificate-seal">${icon('award')}</span><span class="eyebrow">CONSTANCIA DE DEMOSTRACIÓN</span><h2>${esc(learnerName)}</h2><p>${esc(D.courses[profile][0])}</p><div class="certificate-progress">Avance de semanas de demostración <strong>${percent}%</strong></div><p class="footnote">Esta vista no es un certificado oficial y no acredita aprobación.</p><button class="button button-outline" onclick="certificate()">Vista imprimible de demostración</button></section>`;
}

function badgesPage(state) {
  return `<div class="dashboard-heading"><div><span class="eyebrow">LOGROS DE APRENDIZAJE</span><h1>Insignias</h1><p>Las insignias institucionales se emitirán desde Moodle al cumplir las condiciones aprobadas.</p></div></div>
    <section class="panel-card empty-panel">${icon('award')}<h2>Las insignias oficiales aún no están configuradas.</h2><p>En esta demostración hay ${state.done.length} semanas marcadas como completadas; no se convierten automáticamente en insignias.</p><a class="button button-outline" href="#curso/${profile}">Consultar los módulos ${icon('arrow-right')}</a></section>`;
}

function settingsPage() {
  return `<div class="dashboard-heading"><div><span class="eyebrow">PREFERENCIAS LOCALES</span><h1>Configuración</h1><p>Estas preferencias solo afectan esta vista de demostración.</p></div></div>
    <section class="panel-card settings-panel"><h2>Aspecto</h2><p>Activa un tema oscuro de alto contraste para reducir el brillo de la pantalla.</p><button class="button button-outline" onclick="toggleTheme()">${icon(document.documentElement.classList.contains('theme-dark') ? 'sun' : 'moon')} ${document.documentElement.classList.contains('theme-dark') ? 'Usar tema claro' : 'Usar tema oscuro'}</button></section>
    <section class="panel-card settings-panel"><h2>Perfil de demostración</h2><p>Ruta seleccionada: <strong>${esc(roles[profile])}</strong>. No es un rol ni una cuenta autenticada.</p><button class="button button-outline" onclick="login()">Cambiar vista demo</button></section>`;
}

function toggleTheme() {
  const enabled = document.documentElement.classList.toggle('theme-dark');
  localStorage.setItem('theme-dark', String(enabled));
  render();
}

function leavePreview() {
  localStorage.removeItem('previewMode');
  location.hash = 'inicio';
  render();
}

function openLesson(weekIndex, courseIndex = profile) {
  const originalProfile = profile;
  profile = courseIndex;
  const week = D.weeks[courseIndex][weekIndex];
  profile = originalProfile;
  if (!week) return;
  openDialog(`
    <span class="course-category-static">${roles[courseIndex]} · Semana ${esc(week[0])}</span>
    <h2 id="modal-title">${esc(week[1])}</h2>
    <h3>Lecciones y actividades</h3><p>${esc(week[2])}</p>
    <h3>Evaluación</h3><p>${esc(week[3])}</p>
    <div class="notice notice-info">Los videos y materiales se publicarán en Moodle. El documento define las actividades, pero no incluye archivos multimedia.</div>
    <label class="file-label">Evidencia local (solo se guarda el nombre del archivo)
      <input id="evidence-file" type="file" onchange="saveEvidence(${weekIndex}, this, ${courseIndex})">
    </label>
    <p class="muted" id="evidence-name">${esc(readStateFor(courseIndex).files[weekIndex] || 'No se ha seleccionado evidencia local.')}</p>
    <button class="button button-primary" type="button" onclick="completeWeek(${weekIndex}, ${courseIndex})">Marcar semana como completada ${icon('check')}</button>
  `);
}

function readStateFor(courseIndex) {
  try {
    const state = JSON.parse(localStorage.getItem(`route${courseIndex}`) || '{}');
    return {
      done: Array.isArray(state.done) ? state.done : [],
      posts: Array.isArray(state.posts) ? state.posts : [],
      files: state.files || {},
      pre: state.pre || null,
      post: state.post || null
    };
  } catch {
    return {done: [], posts: [], files: {}, pre: null, post: null};
  }
}

function saveEvidence(weekIndex, input, courseIndex = profile) {
  const state = readStateFor(courseIndex);
  state.files[weekIndex] = input.files[0]?.name || '';
  localStorage.setItem(`route${courseIndex}`, JSON.stringify(state));
  const label = document.querySelector('#evidence-name');
  if (label) label.textContent = state.files[weekIndex] || 'No se ha seleccionado evidencia local.';
}

function completeWeek(weekIndex, courseIndex = profile) {
  const state = readStateFor(courseIndex);
  if (!state.done.includes(weekIndex)) state.done.push(weekIndex);
  localStorage.setItem(`route${courseIndex}`, JSON.stringify(state));
  closeDialog();
  render();
}

const quizQuestions = [
  ['¿Qué caracteriza al software libre?', ['Las cuatro libertades de uso, estudio, modificación y distribución', 'Que todo programa debe ser siempre gratuito', 'Que solo funciona con Internet'], 0],
  ['¿Qué herramienta permite consultar contenidos preparados para uso sin conexión?', ['GIMP', 'Kiwix', 'Audacity'], 1],
  ['¿Qué ley colombiana regula la protección de datos personales?', ['Ley 1581 de 2012', 'Ley 115 de 1994', 'No existe regulación'], 0]
];

function quiz(type) {
  openDialog(`
    <span class="eyebrow">CUESTIONARIO DE PRÁCTICA</span><h2 id="modal-title">${type === 'pre' ? 'Antes de comenzar' : 'Repasa lo aprendido'}</h2>
    <p>Este ejercicio es una demostración local. No constituye una evaluación institucional ni envía resultados a Moodle.</p>
    ${quizQuestions.map((question, index) => `
      <fieldset class="quiz-question"><legend>${esc(question[0])}</legend>
        ${question[1].map((answer, answerIndex) => `
          <label class="quiz-option"><input type="radio" name="question-${index}" value="${answerIndex}"><span>${esc(answer)}</span></label>
        `).join('')}
      </fieldset>
    `).join('')}
    <div class="quiz-result" id="quiz-result" aria-live="polite"></div>
    <button class="button button-primary" type="button" onclick="gradeQuiz('${type}')">Revisar respuestas ${icon('arrow-right')}</button>
  `);
}

function gradeQuiz(type) {
  const answers = quizQuestions.map((_, index) => document.querySelector(`input[name="question-${index}"]:checked`));
  const result = document.querySelector('#quiz-result');
  if (answers.some(answer => !answer)) {
    result.textContent = 'Responde todas las preguntas antes de revisar.';
    result.className = 'quiz-result is-error';
    return;
  }
  const score = answers.filter((answer, index) => Number(answer.value) === quizQuestions[index][2]).length;
  const state = readState();
  state[type] = {score};
  saveState(state);
  result.textContent = `Resultado de práctica: ${score} de ${quizQuestions.length}. Este resultado se guarda solo en este navegador.`;
  result.className = 'quiz-result is-success';
}

function certificate() {
  const percent = progressPercent();
  openDialog(`
    <div class="certificate-print">
      <span class="certificate-seal">${icon('award')}</span>
      <span class="eyebrow">CONSTANCIA DE DEMOSTRACIÓN</span>
      <h2 id="modal-title">${esc(learnerName)}</h2>
      <p>Vista de perfil: ${esc(roles[profile])}</p>
      <p>${esc(D.courses[profile][0])}</p>
      <p>Semanas marcadas: ${readState().done.length} de ${D.weeks[profile].length} (${percent}%).</p>
      <div class="notice notice-warning">No es un certificado oficial y no acredita la aprobación del curso.</div>
    </div>
    <button class="button button-primary" onclick="window.print()">${icon('file')} Imprimir vista</button>
  `);
}

function library() {
  return `
    <section class="page-intro">
      <span class="eyebrow">Recursos educativos</span><h1>Biblioteca digital</h1>
      <p>Una guía de herramientas libres para el aprendizaje, la creación y la vida académica. Los enlaces oficiales requieren conexión; la operación de los programas puede ser local.</p>
      <a class="button button-outline" href="Documento-proyecto.docx" download>${icon('download')} Descargar documento del proyecto</a>
    </section>
    <div class="tool-grid library-grid">${toolCards.map(toolCard).join('')}</div>
    <section class="section-block"><div class="section-heading"><div><span class="eyebrow">Criterios del catálogo</span><h2>Formatos, licencias y uso sin conexión</h2></div></div>${table(D.tools)}</section>
    <div class="notice notice-info">Los instaladores, los archivos ZIM, los videos y los materiales descargables deberán cargarse y verificarse en el repositorio institucional antes de operar sin Internet externo.</div>
  `;
}

function about() {
  return `
    <section class="page-intro">
      <span class="eyebrow">Una iniciativa educativa local</span><h1>Aprendizaje abierto para Carrasquilla.</h1>
      <p>Aula Virtual Carrasquilla acompaña a la comunidad de la Institución Educativa Técnica Integrado Carrasquilla Industrial de Quibdó, Chocó, en la apropiación de software libre.</p>
    </section>
    <section class="about-grid">
      <article class="about-feature"><span class="about-feature-icon">${icon('graduation')}</span><span class="eyebrow">PROPÓSITO</span><h2>Competencias que nacen del contexto.</h2><p>El programa propone rutas distintas para la gestión institucional, la práctica pedagógica y la formación de estudiantes como usuarios y Monitores TIC.</p></article>
      <article class="about-feature"><span class="about-feature-icon">${icon('wifi')}</span><span class="eyebrow">INTRANET FIRST</span><h2>Aprender en la red local.</h2><p>La arquitectura Moodle autoalojada permite consultar recursos desde el servidor escolar. El acceso fuera de línea depende de que contenidos y materiales se hayan preparado localmente.</p></article>
      <article class="about-feature"><span class="about-feature-icon">${icon('shield')}</span><span class="eyebrow">PRIVACIDAD</span><h2>Datos protegidos con responsabilidad.</h2><p>La institución debe publicar su política de tratamiento de datos aprobada y obtener las autorizaciones pertinentes antes de cargar información de estudiantes menores de edad.</p></article>
    </section>
    <section class="section-block">
      <div class="section-heading"><div><span class="eyebrow">Resultados de aprendizaje</span><h2>Lo que aprenderás en las rutas.</h2></div></div>
      <div class="learning-list">${D.modules.slice(1, 8).map((module, index) => `
        <article class="learning-item"><span class="module-number">M${index + 1}</span><div><h3>${esc(module[0])}</h3><p>${esc(moduleDescription(index + 1))}</p></div></article>
      `).join('')}</div>
    </section>
    <section class="privacy-note"><h2>Tratamiento de datos personales</h2><p>Los criterios de certificación y las obligaciones de privacidad que aparecen en la propuesta requieren aprobación institucional. Esta demo no recolecta credenciales ni transmite las publicaciones y el progreso almacenados en el navegador.</p></section>
  `;
}

function forum() {
  const state = readState();
  return `
    <section class="page-intro"><span class="eyebrow">Acompañamiento local</span><h1>Bitácora de aprendizaje.</h1><p>Esta libreta de demostración se almacena en tu navegador; no es un foro compartido ni moderado por la institución.</p></section>
    <section class="panel-card"><form onsubmit="publishPost(event)">
      <label for="post-message"><strong>Comparte una pregunta o reflexión</strong></label>
      <textarea id="post-message" rows="4" maxlength="800" placeholder="Escribe una nota de práctica. No compartas datos personales."></textarea>
      <button class="button button-primary" type="submit">Guardar nota local ${icon('arrow-right')}</button>
    </form></section>
    <div class="post-list">${state.posts.length ? state.posts.map(post => `<article class="panel-card post-card"><span class="eyebrow">NOTA LOCAL · ${esc(roles[profile])}</span><p>${esc(post.text || '')}</p></article>`).join('') : `<div class="empty-state">${icon('book')}<h2>Aún no hay notas en esta bitácora.</h2><p>Las publicaciones locales solo se muestran en este navegador.</p></div>`}</div>
  `;
}

function publishPost(event) {
  event.preventDefault();
  const field = document.querySelector('#post-message');
  const text = field.value.trim();
  if (!text) {
    field.focus();
    return;
  }
  const state = readState();
  state.posts.unshift({text});
  saveState(state);
  render();
}

function project() {
  return `<section class="page-intro"><span class="eyebrow">Proyecto de cierre</span><h1>${esc(finalProjects[profile])}</h1><p>Rúbrica de evaluación del documento de referencia. La evaluación oficial, entrega de archivos y retroalimentación requieren actividades de Moodle.</p></section>
    <section class="panel-card rubric-panel">${table(D.rubrics[profile], 'rubric-table')}</section>
    <section class="panel-card"><label class="file-label">Seleccionar una evidencia de demostración (no se sube a un servidor)<input type="file" onchange="saveProjectEvidence(this)"></label><p class="muted" id="project-evidence">${esc(readState().files.final || 'No se ha seleccionado evidencia local.')}</p><p>Esta demo guarda solo el nombre del archivo en el almacenamiento local.</p></section>`;
}

function saveProjectEvidence(input) {
  const state = readState();
  state.files.final = input.files[0]?.name || '';
  saveState(state);
  document.querySelector('#project-evidence').textContent = state.files.final || 'No se ha seleccionado evidencia local.';
}

function technical() {
  return `<section class="page-intro"><span class="eyebrow">Arquitectura de referencia</span><h1>Construida para operar localmente.</h1><p>El documento del proyecto define Moodle autoalojado y una arquitectura monolítica modular en tres capas.</p></section>${D.technical.map(table).join('<br>')}`;
}

function currentRoute() {
  return location.hash.replace(/^#/, '').split('/')[0] || 'inicio';
}

function render() {
  const route = currentRoute();
  const routes = {
    inicio: home,
    catalogo: catalog,
    curso: coursePage,
    panel: panel,
    ruta: panel,
    biblioteca: library,
    recursos: library,
    acerca: about,
    foro: forum,
    proyecto: project,
    tecnica: technical
  };
  const page = (routes[route] || home)();
  app.innerHTML = `<div class="page-shell">${page}</div>`;
  document.title = `${route === 'inicio' ? 'Inicio' : route === 'curso' ? 'Programa del curso' : route === 'panel' || route === 'ruta' ? 'Mi aprendizaje' : 'Aula Virtual Carrasquilla'} | Aula Virtual Carrasquilla`;
  document.querySelectorAll('.primary-nav a').forEach(link => {
    const active = link.getAttribute('href') === `#${route}`;
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const headerSearch = document.querySelector('#course-search');
  if (headerSearch) headerSearch.value = searchTerm;
  if (route === 'catalogo') {
    const catalogSearch = document.querySelector('#catalog-search');
    if (catalogSearch) catalogSearch.value = searchTerm;
  }
  const headerAccount = document.querySelector('#account');
  if (headerAccount) headerAccount.innerHTML = `${icon('user')}<span>${localStorage.getItem('previewMode') === 'true' ? 'Vista de demo' : 'Iniciar sesión'}</span>`;
  const nav = document.querySelector('#primary-nav');
  nav.classList.remove('is-open');
  const menuButton = document.querySelector('.mobile-menu-button');
  menuButton.setAttribute('aria-expanded', 'false');
  window.scrollTo({top: 0, behavior: 'instant'});
}

modal.addEventListener('click', event => {
  if (event.target === modal) closeDialog();
});
window.addEventListener('hashchange', render);
window.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.querySelector('#course-search')?.focus();
  }
});

if (localStorage.getItem('theme-dark') === 'true') document.documentElement.classList.add('theme-dark');
render();
