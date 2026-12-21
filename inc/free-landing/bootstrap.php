<?php
/**
 * Assets, body classes and copy switches for the /free/ landing page.
 * Self-contained: it loads its own stylesheet and fonts and drops the rest of the theme bundle.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

/**
 * Prepare the page. Call at the top of the template, before wp_head().
 */
function jcp_free_landing_boot(): void {
	static $booted = false;
	if ( $booted ) {
		return;
	}
	$booted = true;

	add_filter( 'body_class', 'jcp_free_landing_body_class' );
	add_action( 'wp_enqueue_scripts', 'jcp_free_landing_enqueue_assets' );
	add_action( 'wp_enqueue_scripts', 'jcp_free_landing_trim_global_assets', 100 );
}

/**
 * Body classes. No theme chrome classes, so the global header and footer styles stay out.
 *
 * @param array<int, string> $classes Body classes.
 * @return array<int, string>
 */
function jcp_free_landing_body_class( array $classes ): array {
	$classes[] = 'jcp-free-landing';
	return $classes;
}

/**
 * Page assets. Tracking scripts are the same ones the two-path pages use.
 */
function jcp_free_landing_enqueue_assets(): void {
	if ( ! function_exists( 'jcp_core_enqueue_style' ) || ! function_exists( 'jcp_core_enqueue_script' ) ) {
		return;
	}

	jcp_core_enqueue_style( 'jcp-core-free-landing', 'css/pages/free-landing.css' );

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

	if ( function_exists( 'jcp_core_onboarding_app_url_raw' ) && function_exists( 'jcp_core_onboarding_hardcoded_session_id' ) ) {
		$onb = [
			'url'         => jcp_core_onboarding_app_url_raw(
				function_exists( 'jcp_core_onboarding_utm_defaults' ) ? jcp_core_onboarding_utm_defaults( 'free_landing' ) : []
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
 * Drop every other theme stylesheet and script on this page.
 */
function jcp_free_landing_trim_global_assets(): void {
	$keep = [
		'jcp-core-free-landing'       => true,
		'jcp-core-attribution'        => true,
		'jcp-core-posthog'            => true,
		'jcp-core-onboarding-handoff' => true,
		'jcp-core-two-path'           => true,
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

/**
 * Theme asset URL.
 *
 * @param string $path Path under the theme folder.
 */
function jcp_free_landing_asset( string $path ): string {
	return get_template_directory_uri() . '/' . ltrim( $path, '/' );
}

/**
 * Pro price per month for the pricing card, or '' to hide prices.
 * Set JCP_PRO_PRICE_MONTHLY (for example '149') only once the price is approved.
 */
function jcp_free_landing_pro_price(): string {
	return defined( 'JCP_PRO_PRICE_MONTHLY' ) ? (string) JCP_PRO_PRICE_MONTHLY : '';
}
