<?php
/**
 * URLs and flag-aware copy for the two-path pages.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether the app free tier is live. Default false.
 */
function jcp_two_path_free_tier_live(): bool {
	return defined( 'JCP_FREE_APP_TIER_LIVE' ) && JCP_FREE_APP_TIER_LIVE;
}

/**
 * Jobs included on the free plan, or 0 when the number is not set.
 */
function jcp_two_path_free_job_limit(): int {
	$cfg = jcp_two_path_config();
	$n   = (int) ( $cfg['free_jobs_per_month'] ?? 0 );
	return $n > 0 ? $n : 0;
}

/**
 * Page URL for one of the four slugs.
 */
function jcp_two_path_page_url( string $slug, array $args = [] ): string {
	$url = home_url( '/' . trim( $slug, '/' ) . '/' );
	if ( $args !== [] ) {
		$url = add_query_arg( $args, $url );
	}
	return $url;
}

/**
 * App Store URL. Campaign params are appended only when a provider token exists.
 */
function jcp_two_path_ios_url( string $surface ): string {
	$cfg = jcp_two_path_config();
	$url = (string) $cfg['app_store_url'];
	$pt  = trim( (string) ( $cfg['app_store_pt'] ?? '' ) );
	if ( $pt === '' ) {
		return $url;
	}
	return add_query_arg(
		[
			'pt' => $pt,
			'ct' => sanitize_key( $surface ),
		],
		$url
	);
}

/**
 * Play Store URL with a referrer string of non-personal UTMs.
 */
function jcp_two_path_play_url( string $surface ): string {
	$cfg      = jcp_two_path_config();
	$base     = (string) $cfg['play_store_url'];
	$referrer = rawurlencode(
		http_build_query(
			[
				'utm_source'   => 'jobcapturepro',
				'utm_medium'   => 'two_path',
				'utm_campaign' => sanitize_key( $surface ),
			]
		)
	);
	$join = str_contains( $base, '?' ) ? '&' : '?';
	return $base . $join . 'referrer=' . $referrer;
}

/**
 * Onboarding trial URL for a two-path source. Uses the existing helpers.
 */
function jcp_two_path_trial_url( string $source ): string {
	$extra = function_exists( 'jcp_core_onboarding_utm_defaults' )
		? jcp_core_onboarding_utm_defaults( $source )
		: [];
	if ( function_exists( 'jcp_core_onboarding_app_url_raw' ) ) {
		return jcp_core_onboarding_app_url_raw( $extra );
	}
	return 'https://app.jobcapturepro.com/onboarding';
}

/**
 * Known platform key from ?platform=, or empty when missing or unknown.
 */
function jcp_two_path_requested_platform(): string {
	$key = isset( $_GET['platform'] ) ? sanitize_key( wp_unslash( (string) $_GET['platform'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$cfg = jcp_two_path_config();
	return isset( $cfg['platforms'][ $key ] ) ? $key : '';
}

/**
 * App-path primary button label.
 */
function jcp_two_path_app_cta_label(): string {
	return jcp_two_path_free_tier_live()
		? __( 'Get the free app', 'jcp-core' )
		: __( 'Get the app', 'jcp-core' );
}

/**
 * App-path supporting line. Never claims a free plan while the flag is off.
 */
function jcp_two_path_app_subcopy(): string {
	return jcp_two_path_free_tier_live()
		? __( 'Free to start. Take a picture, see your job live.', 'jcp-core' )
		: __( 'Download JobCapturePro and turn your next job into proof.', 'jcp-core' );
}

/**
 * Price line, or empty when the flag is off or the job limit is not set.
 */
function jcp_two_path_price_line(): string {
	if ( ! jcp_two_path_free_tier_live() ) {
		return '';
	}
	$n = jcp_two_path_free_job_limit();
	if ( $n < 1 ) {
		return '';
	}
	return sprintf(
		/* translators: %d: jobs included on the free plan */
		__( 'Free plan includes %d jobs a month. Upgrade any time.', 'jcp-core' ),
		$n
	);
}
