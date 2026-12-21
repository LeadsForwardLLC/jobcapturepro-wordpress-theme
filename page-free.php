<?php
/**
 * Template Name: Free Landing
 * Contractor landing page: /free/ (unlisted, noindex while in test).
 * Design source: Claude design canvas "Free signup funnel (v2)".
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

require_once get_template_directory() . '/inc/two-path/config.php';
require_once get_template_directory() . '/inc/two-path/helpers.php';
require_once get_template_directory() . '/inc/free-landing/bootstrap.php';

jcp_free_landing_boot();

require get_template_directory() . '/inc/free-landing/view.php';
