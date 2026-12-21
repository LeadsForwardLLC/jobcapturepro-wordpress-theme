<?php
/**
 * Enqueue and body classes for the two-path templates.
 * Registered from each template before wp_head() / body_class().
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

/**
 * Prepare one two-path page. Call at the top of the template.
 *
 * @param string $surface start|free_app|get_app|connect.
 */
function jcp_two_path_boot( string $surface ): void {
	static $booted = false;
	if ( $booted ) {
		return;
	}
	$booted = true;

	$surface = sanitize_key( $surface );
	$GLOBALS['jcp_two_path_surface'] = $surface;

	add_filter( 'body_class', 'jcp_two_path_body_class' );
	add_action( 'wp_enqueue_scripts', 'jcp_two_path_enqueue_assets' );
}

/**
 * Same marketing chrome classes as Proof Sprint, plus the class its CSS is scoped to.
 *
 * @param array<int, string> $classes Body classes.
 * @return array<int, string>
 */
function jcp_two_path_body_class( array $classes ): array {
	$classes[] = 'jcp-marketing';
	$classes[] = 'jcp-page-marketing';
	$classes[] = 'jcp-page-campaign';
	$classes[] = 'jcp-landing-chrome-hidden';
	// proof-sprint.css is scoped to this class. Adding it here reuses that file unchanged.
	$classes[] = 'jcp-proof-sprint';
	$classes[] = 'jcp-two-path';
	return $classes;
}

/**
 * Lean stack mirrored from the /proof-sprint/ block in inc/enqueue.php.
 */
function jcp_two_path_enqueue_assets(): void {
	if ( ! function_exists( 'jcp_core_enqueue_style' ) || ! function_exists( 'jcp_core_enqueue_script' ) ) {
		return;
	}

	jcp_core_enqueue_style( 'jcp-core-base', 'css/base.css' );
	jcp_core_enqueue_style( 'jcp-core-proof-sprint', 'css/pages/proof-sprint.css', [ 'jcp-core-base' ] );
	jcp_core_enqueue_style( 'jcp-core-two-path', 'css/pages/two-path.css', [ 'jcp-core-proof-sprint' ] );

	jcp_core_enqueue_script( 'jcp-core-attribution', 'js/core/jcp-attribution.js', [] );
	jcp_core_enqueue_script( 'jcp-core-posthog', 'js/core/jcp-posthog.js', [ 'jcp-core-attribution' ] );
	jcp_core_enqueue_script( 'jcp-core-onboarding-handoff', 'js/core/jcp-onboarding-handoff.js', [ 'jcp-core-attribution' ] );
	jcp_core_enqueue_script(
		'jcp-core-two-path',
		'js/pages/two-path.js',
		[ 'jcp-core-attribution', 'jcp-core-posthog', 'jcp-core-onboarding-handoff' ]
	);

	if ( function_exists( 'jcp_core_localize_posthog_script' ) ) {
		jcp_core_localize_posthog_script();
	}

	$surface = isset( $GLOBALS['jcp_two_path_surface'] ) ? (string) $GLOBALS['jcp_two_path_surface'] : 'start';
	$source  = 'connect' === $surface ? 'two_path_connect' : 'two_path_' . $surface;

	add_action( 'wp_enqueue_scripts', 'jcp_two_path_trim_global_assets', 100 );

	if ( function_exists( 'jcp_core_onboarding_app_url_raw' ) && function_exists( 'jcp_core_onboarding_hardcoded_session_id' ) ) {
		$onb = [
			'url'         => jcp_core_onboarding_app_url_raw(
				function_exists( 'jcp_core_onboarding_utm_defaults' ) ? jcp_core_onboarding_utm_defaults( $source ) : []
			),
			'sessionId'   => jcp_core_onboarding_hardcoded_session_id(),
			'utmDefaults' => function_exists( 'jcp_core_onboarding_utm_defaults' ) ? jcp_core_onboarding_utm_defaults() : [],
		];
		wp_add_inline_script(
			'jcp-core-two-path',
			'window.JCP_ONBOARDING = window.JCP_ONBOARDING || ' . wp_json_encode( $onb ) . ';',
			'before'
		);
	}
}

/**
 * Drop the rest of the theme bundle on these pages.
 * The /proof-sprint/ early return that does this lives in inc/enqueue.php, which this PR does not edit.
 */
function jcp_two_path_trim_global_assets(): void {
	$keep = [
		'jcp-core-base'               => true,
		'jcp-core-proof-sprint'       => true,
		'jcp-core-two-path'           => true,
		'jcp-core-attribution'        => true,
		'jcp-core-posthog'            => true,
		'jcp-core-onboarding-handoff' => true,
	];

	foreach ( [ 'wp_styles', 'wp_scripts' ] as $global ) {
		$registry = $GLOBALS[ $global ] ?? null;
		if ( ! $registry instanceof WP_Dependencies ) {
			continue;
		}
		foreach ( (array) $registry->queue as $handle ) {
			if ( ! is_string( $handle ) || ! str_starts_with( $handle, 'jcp-core-' ) || isset( $keep[ $handle ] ) ) {
				continue;
			}
			if ( 'wp_styles' === $global ) {
				wp_dequeue_style( $handle );
			} else {
				wp_dequeue_script( $handle );
			}
		}
	}
}
