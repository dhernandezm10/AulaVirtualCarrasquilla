<?php
define('CLI_SCRIPT', true);

require('/var/www/html/config.php');
require_once($CFG->dirroot . '/course/lib.php');
require_once($CFG->dirroot . '/course/format/lib.php');

global $DB, $SITE;

$catalogpath = $CFG->dirroot . '/local/carrasquilla/db/catalog.json';
$catalogjson = file_get_contents($catalogpath);
if ($catalogjson === false) {
    throw new RuntimeException("Unable to read curriculum data at {$catalogpath}.");
}
$catalog = json_decode($catalogjson, true, 512, JSON_THROW_ON_ERROR);

$profiles = [
    [
        'name' => 'Directivos',
        'id' => 'dir',
        'project' => 'Plan de Adopción de Software Libre',
        'outcome' => 'Formular y presentar un plan institucional gradual con responsables, cronograma, recursos, indicadores y medidas de protección de datos.',
    ],
    [
        'name' => 'Docentes',
        'id' => 'doc',
        'project' => 'Portafolio pedagógico de software libre',
        'outcome' => 'Diseñar experiencias de aprendizaje y recursos didácticos abiertos, y documentar una estrategia de réplica entre pares.',
    ],
    [
        'name' => 'Estudiantes',
        'id' => 'est',
        'project' => 'Proyecto aplicado y práctica de Monitor TIC',
        'outcome' => 'Producir contenidos digitales en formatos abiertos, aplicar hábitos de ciudadanía digital y documentar soporte básico de aula.',
    ],
];

$modulebriefs = [
    'Definición de software libre, sus cuatro libertades, licencias GPL, MIT y Creative Commons, y diferencias frente al freeware y el software propietario.',
    'Sistemas operativos, ofimática, navegadores, producción de contenidos y recursos sin conexión; comparación con equivalentes propietarios.',
    'Requisitos de hardware, USB de arranque, instalación sin Internet, actualizaciones locales y copias de seguridad.',
    'Aplicación práctica de las herramientas a tareas reales según el rol institucional.',
    'Contraseñas, navegación segura y protección de datos personales de menores según la Ley 1581 de 2012.',
    'Migración gradual, Comité Líder TIC y Monitores Estudiantiles para la sostenibilidad.',
    'Desarrollo, entrega, presentación y evaluación del producto final del perfil.',
];

$institutiontools = [
    ['Linux Mint', 'linuxmint.svg', 'Sistema operativo para tareas institucionales, planeación y trabajo en el aula.'],
    ['Lubuntu', 'lubuntu.svg', 'Escritorio ligero para equipos con recursos modestos.'],
    ['LibreOffice', 'libreoffice.svg', 'Documentos, hojas de cálculo y presentaciones con formatos abiertos.'],
    ['Firefox', 'firefox.svg', 'Navegación web para consultar la plataforma y recursos educativos.'],
    ['GIMP', 'gimp.svg', 'Edición de imágenes y creación de recursos visuales.'],
    ['Audacity', 'audacity.svg', 'Grabación y edición de audio para narraciones y proyectos.'],
    ['GCompris', 'gcompris.svg', 'Actividades educativas interactivas disponibles localmente.'],
    ['Kiwix', 'kiwix.svg', 'Consulta de contenidos previamente descargados sin Internet.'],
];

function ensure_role(string $name, string $shortname, string $description): void {
    global $DB;
    if (!$DB->record_exists('role', ['shortname' => $shortname])) {
        create_role($name, $shortname, $description, 'student');
    }
}

function render_rubric(array $rubric): string {
    $html = html_writer::start_tag('div', ['class' => 'table-responsive']);
    $html .= html_writer::start_tag('table', ['class' => 'generaltable']);
    foreach ($rubric as $rowindex => $row) {
        $html .= html_writer::start_tag('tr');
        foreach ($row as $cell) {
            $tag = $rowindex === 0 ? 'th' : 'td';
            $html .= html_writer::tag($tag, s($cell));
        }
        $html .= html_writer::end_tag('tr');
    }
    $html .= html_writer::end_tag('table') . html_writer::end_tag('div');
    return $html;
}

ensure_role('Directivo (supervisión)', 'directivo', 'Acceso de participante sin permisos de edición ni consulta de calificaciones de otros usuarios.');
ensure_role('Monitor de aula', 'monitor_aula', 'Acceso de participante a recursos de soporte; no incluye permisos para ver calificaciones de otros usuarios.');

set_config('auth', 'manual');
set_config('registerauth', '');
set_config('theme', 'carrasquilla');
set_config('lang', 'es');
set_config('enablegravatar', 0);

$courses = [];
foreach ($profiles as $index => $profile) {
    $categoryidnumber = 'AVC-' . strtoupper($profile['id']);
    $categoryrecord = $DB->get_record('course_categories', ['idnumber' => $categoryidnumber], 'id');
    if ($categoryrecord) {
        $category = core_course_category::get($categoryrecord->id);
    } else {
        $category = core_course_category::create([
            'name' => $profile['name'],
            'idnumber' => $categoryidnumber,
            'parent' => 0,
            'visible' => 1,
        ]);
    }

    $coursedata = $catalog['courses'][$index];
    $shortname = 'AVC-' . strtoupper($profile['id']);
    $course = $DB->get_record('course', ['shortname' => $shortname]);
    if (!$course) {
        $course = create_course((object)[
            'fullname' => $coursedata[0],
            'shortname' => $shortname,
            'idnumber' => $shortname,
            'category' => $category->id,
            'summary' => '<p>' . s($coursedata[2]) . '</p>',
            'summaryformat' => FORMAT_HTML,
            'format' => 'topics',
            'numsections' => 7,
            'enablecompletion' => 1,
            'visible' => 1,
        ]);
    }

    course_create_sections_if_missing($course, range(1, 7));
    $courseweeks = $catalog['weeks'][$index];
    foreach ($catalog['modules'] as $moduleindex => $module) {
        if ($moduleindex === 0 || $module[0] === 'Total') {
            continue;
        }
        $modulenumber = $moduleindex;
        $sectionnumber = $modulenumber;
        $section = get_fast_modinfo($course)->get_section_info($sectionnumber, MUST_EXIST);
        $summary = html_writer::tag('p', '<strong>Duración:</strong> ' . s($module[$index + 1]));
        $summary .= html_writer::tag('p', s($modulebriefs[$moduleindex - 1]));

        foreach ($courseweeks as $week) {
            if (preg_match('/\bM' . $modulenumber . '\s*\(/', $week[1])) {
                $summary .= html_writer::tag('h4', 'Semana ' . s($week[0]) . ' · ' . s($week[1]));
                $summary .= html_writer::tag('p', s($week[2]));
                $summary .= html_writer::tag('p', '<strong>Evaluación:</strong> ' . s($week[3]));
            }
        }

        if ($modulenumber === 7) {
            $summary .= html_writer::tag('h3', 'Rúbrica del producto final');
            $summary .= render_rubric($catalog['rubrics'][$index]);
            $summary .= html_writer::tag(
                'p',
                'La aprobación institucional requiere completar al menos el 80 % de las actividades obligatorias, presentar pre-test y post-test y obtener nivel Básico o superior en el producto final. El certificado es una constancia institucional, no un título ni una certificación laboral.'
            );
        }

        course_update_section($course, $section, [
            'name' => $module[0],
            'summary' => $summary,
            'summaryformat' => FORMAT_HTML,
        ]);
    }
    rebuild_course_cache($course->id, true);
    $courses[] = ['course' => $course, 'profile' => $profile, 'data' => $coursedata];
}

course_create_sections_if_missing($SITE, 0);
$frontpagesection = get_fast_modinfo($SITE)->get_section_info(0, MUST_EXIST);
$home = html_writer::start_tag('section', ['class' => 'avc-hero']);
$home .= html_writer::start_tag('div', ['class' => 'avc-hero-copy']);
$home .= html_writer::tag('p', 'FORMACIÓN DIGITAL PARA TODOS', ['class' => 'avc-eyebrow']);
$home .= html_writer::tag('h1', 'Aprende, crea y transforma tu futuro.');
$home .= html_writer::tag('p', 'Software libre para fortalecer la educación, la autonomía y las oportunidades de la comunidad Carrasquilla en Quibdó.');
$home .= html_writer::link(new moodle_url('/course/index.php'), 'Explorar cursos', ['class' => 'btn btn-primary avc-cta']);
$home .= html_writer::link(new moodle_url('/login/index.php'), 'Iniciar sesión', ['class' => 'btn btn-outline-primary avc-login-link']);
$home .= html_writer::tag('div',
    html_writer::tag('span', 'Formación gratuita') .
    html_writer::tag('span', 'Aprendizaje a ritmo propio') .
    html_writer::tag('span', 'Acceso desde la red local'),
    ['class' => 'avc-hero-facts']
);
$home .= html_writer::end_tag('div');
$home .= html_writer::start_tag('div', ['class' => 'avc-hero-visual']);
$home .= html_writer::empty_tag('img', [
    'src' => (new moodle_url('/theme/carrasquilla/pix/photos/hero-aula.jpg'))->out(false),
    'alt' => 'Estudiantes colaboran en una actividad de aula frente a un computador.',
]);
$home .= html_writer::tag('span', 'Aprendizaje con sentido local', ['class' => 'avc-photo-caption']);
$home .= html_writer::end_tag('div');
$home .= html_writer::end_tag('section');
$home .= html_writer::tag('h2', 'Aprendizaje abierto para nuestra comunidad');
$home .= html_writer::tag('p', 'El software libre promueve el acceso, la colaboración, la autonomía tecnológica y el uso de formatos abiertos. Las tres rutas conectan las necesidades directivas, pedagógicas y prácticas de la institución.');
$home .= html_writer::tag('h2', 'Rutas de formación');
$home .= html_writer::start_tag('div', ['class' => 'avc-courses']);
foreach ($courses as $entry) {
    $course = $entry['course'];
    $profile = $entry['profile'];
    $data = $entry['data'];
    $card = html_writer::tag('span', s($profile['name']), ['class' => 'badge bg-success']);
    $photofiles = ['curso-directivos.jpg', 'curso-docentes.jpg', 'curso-estudiantes.jpg'];
    $card .= html_writer::empty_tag('img', [
        'src' => (new moodle_url('/theme/carrasquilla/pix/photos/' . $photofiles[$index]))->out(false),
        'alt' => '',
        'class' => 'avc-course-image',
        'loading' => 'lazy',
    ]);
    $card .= html_writer::tag('h3', html_writer::link(new moodle_url('/course/view.php', ['id' => $course->id]), s($data[0])));
    $card .= html_writer::tag('p', s($data[1]) . ' · 7 módulos');
    $card .= html_writer::tag('p', s($profile['outcome']));
    $card .= html_writer::tag('p', '<strong>Proyecto final:</strong> ' . s($profile['project']));
    $home .= html_writer::div($card, 'card avc-course-card');
}
$home .= html_writer::end_tag('div');
$home .= html_writer::tag('h2', 'Herramientas libres para aprender y crear');
$home .= html_writer::tag('p', 'Aplicaciones locales para producir, enseñar y consultar contenidos desde la red del colegio.');
$home .= html_writer::start_tag('div', ['class' => 'avc-tools']);
foreach ($institutiontools as [$toolname, $iconfile, $description]) {
    $toolcard = html_writer::empty_tag('img', [
        'src' => (new moodle_url('/theme/carrasquilla/pix/logos/' . $iconfile))->out(false),
        'alt' => '',
        'loading' => 'lazy',
    ]);
    $toolcard .= html_writer::tag('h3', s($toolname));
    $toolcard .= html_writer::tag('p', s($description));
    $home .= html_writer::div($toolcard, 'avc-tool-card');
}
$home .= html_writer::end_tag('div');
$home .= html_writer::tag('p', 'Los enlaces de descarga oficiales son opcionales y solo están disponibles cuando hay conexión a Internet.');
$home .= html_writer::tag('h2', 'Qué aprenderás');
$home .= html_writer::tag('p', 'Contextualizar el software libre; reconocer herramientas y licencias; instalar y trabajar sin conexión; aplicar las herramientas a cada perfil; proteger la seguridad y los datos personales; planear la adopción sostenible; y presentar un proyecto evaluado con rúbrica.');
$home .= html_writer::tag('h2', 'Certificación y evaluación');
$home .= html_writer::tag('p', 'Las rutas proponen insignias por módulo y una constancia institucional al completar las actividades obligatorias, el pre-test, el post-test y un producto final en nivel Básico o superior. La institución debe validar estos criterios con su Sistema Institucional de Evaluación antes del piloto.');
$home .= html_writer::tag('h2', 'Funciona en la red local');
$home .= html_writer::tag('p', 'El LMS y sus recursos se alojan en el servidor institucional. Las clases pueden continuar en la LAN sin Internet; las actualizaciones y nuevos contenidos se preparan en ventanas de sincronización. La descarga y sincronización móvil depende de las actividades compatibles con Moodle App.');
$home .= html_writer::tag('h2', 'Preguntas frecuentes');
$home .= html_writer::tag('h3', '¿Necesito Internet para estudiar?');
$home .= html_writer::tag('p', 'No para acceder al servidor cuando estás conectado a la red local del colegio. Los recursos deben cargarse previamente en el LMS.');
$home .= html_writer::tag('h3', '¿Cómo obtengo una cuenta?');
$home .= html_writer::tag('p', 'El registro público está deshabilitado. La administración crea las cuentas o importa usuarios autorizados mediante CSV.');
$home .= html_writer::tag('h3', '¿El certificado es un título oficial?');
$home .= html_writer::tag('p', 'No. Es una constancia institucional de participación y aprobación, sujeta a validación por las directivas.');
$home .= html_writer::tag('h2', 'Tratamiento de datos personales');
$home .= html_writer::tag('p', 'Antes de cargar datos reales, la institución debe publicar su política de tratamiento aprobada, definir el responsable de privacidad y verificar las autorizaciones requeridas para estudiantes menores de edad.');
$home .= html_writer::tag('p', 'Aula Virtual Carrasquilla · Institución Educativa Técnica Integrado Carrasquilla Industrial · Quibdó, Chocó, Colombia.');

course_update_section($SITE, $frontpagesection, [
    'summary' => $home,
    'summaryformat' => FORMAT_HTML,
]);
rebuild_course_cache($SITE->id, true);

echo "Carrasquilla roles, course sections, curriculum and institutional home page are ready.\n";
