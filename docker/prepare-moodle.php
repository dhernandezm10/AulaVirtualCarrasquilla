<?php
declare(strict_types=1);

$required = [
    'MOODLE_WWWROOT',
    'MOODLE_DB_HOST',
    'MOODLE_DB_PORT',
    'MOODLE_DB_NAME',
    'MOODLE_DB_USER',
    'MOODLE_DB_PASSWORD',
    'MOODLE_ADMIN_USER',
    'MOODLE_ADMIN_PASSWORD',
    'MOODLE_ADMIN_EMAIL',
];

$values = [];
foreach ($required as $name) {
    $value = getenv($name);
    if ($value === false || $value === '') {
        fwrite(STDERR, "Required environment variable is missing: {$name}\n");
        exit(1);
    }
    $values[$name] = $value;
}

$url = parse_url($values['MOODLE_WWWROOT']);
if ($url === false || !in_array($url['scheme'] ?? '', ['http', 'https'], true) || empty($url['host'])) {
    fwrite(STDERR, "MOODLE_WWWROOT must be an absolute HTTP or HTTPS URL.\n");
    exit(1);
}
if (strlen($values['MOODLE_ADMIN_PASSWORD']) < 12) {
    fwrite(STDERR, "MOODLE_ADMIN_PASSWORD must contain at least 12 characters.\n");
    exit(1);
}

$connected = false;
mysqli_report(MYSQLI_REPORT_OFF);
for ($attempt = 1; $attempt <= 60; $attempt++) {
    $db = new mysqli(
        $values['MOODLE_DB_HOST'],
        $values['MOODLE_DB_USER'],
        $values['MOODLE_DB_PASSWORD'],
        $values['MOODLE_DB_NAME'],
        (int)$values['MOODLE_DB_PORT']
    );
    if (!$db->connect_errno) {
        $db->close();
        $connected = true;
        break;
    }
    if ($attempt < 60) {
        sleep(2);
    }
}

if (!$connected) {
    fwrite(STDERR, "Unable to connect to the configured Moodle database after 120 seconds.\n");
    exit(1);
}

$config = "<?php\n";
$config .= "unset(\$CFG);\n";
$config .= "global \$CFG;\n";
$config .= "\$CFG = new stdClass();\n";
$config .= "\$CFG->dbtype = 'mariadb';\n";
$config .= "\$CFG->dblibrary = 'native';\n";
$config .= "\$CFG->dbhost = " . var_export($values['MOODLE_DB_HOST'], true) . ";\n";
$config .= "\$CFG->dbname = " . var_export($values['MOODLE_DB_NAME'], true) . ";\n";
$config .= "\$CFG->dbuser = " . var_export($values['MOODLE_DB_USER'], true) . ";\n";
$config .= "\$CFG->dbpass = " . var_export($values['MOODLE_DB_PASSWORD'], true) . ";\n";
$config .= "\$CFG->prefix = 'mdl_';\n";
$config .= "\$CFG->dboptions = [\n";
$config .= "    'dbpersist' => false,\n";
$config .= "    'dbport' => " . var_export($values['MOODLE_DB_PORT'], true) . ",\n";
$config .= "    'dbsocket' => '',\n";
$config .= "    'dbcollation' => 'utf8mb4_unicode_ci',\n";
$config .= "];\n";
$config .= "\$CFG->wwwroot = " . var_export(rtrim($values['MOODLE_WWWROOT'], '/'), true) . ";\n";
$config .= "\$CFG->dataroot = '/var/moodledata';\n";
$config .= "\$CFG->directorypermissions = 02770;\n";
$config .= "\$CFG->admin = 'admin';\n";
$config .= "\$CFG->timezone = 'America/Bogota';\n";
$config .= "require_once(__DIR__ . '/lib/setup.php');\n";

$configPath = '/var/www/html/config.php';
if (file_put_contents($configPath, $config, LOCK_EX) === false) {
    fwrite(STDERR, "Could not write Moodle configuration to {$configPath}.\n");
    exit(1);
}
chmod($configPath, 0640);
