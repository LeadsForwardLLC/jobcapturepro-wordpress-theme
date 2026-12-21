<?php
/**
 * Template Name: Two Path Start
 * Front door: /start/
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

require_once get_template_directory() . '/inc/two-path/config.php';
require_once get_template_directory() . '/inc/two-path/helpers.php';
require_once get_template_directory() . '/inc/two-path/bootstrap.php';
require_once get_template_directory() . '/inc/two-path/chrome.php';

jcp_two_path_boot( 'start' );

require get_template_directory() . '/inc/two-path/view-start.php';
