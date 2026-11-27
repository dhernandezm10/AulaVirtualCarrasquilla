<?php
defined('MOODLE_INTERNAL') || die();

$THEME->name = 'carrasquilla';
$THEME->parents = ['boost'];
$THEME->sheets = [];
$THEME->editor_sheets = [];
$THEME->scss = static function($theme) {
    return file_get_contents(__DIR__ . '/scss/carrasquilla.scss');
};
