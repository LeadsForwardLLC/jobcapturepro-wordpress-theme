<?php
/**
 * WP Rocket compatibility — keep critical theme CSS/JS out of stale minify + Delay JS.
 *
 * Logged-in editors bypass Rocket page cache and see fresh assets. Anonymous
 * visitors get minified CSS from /cache/min/. That minify cache can lag behind
 * theme deploys, so demo-app-phone.css was serving a pre–story-phone build
 * (orbit chips unpositioned, scenes not hidden → PHOTO bleed). Delay JS also
 * deferred story-phone.js until interaction.
 *
 * @package JCP_Core
 */

/**
 * Paths/handles to exclude from Rocket CSS minify.
 *
 * @param string[] $excluded Excluded file patterns.
 * @return string[]
 */
function jcp_core_rocket_exclude_css( array $excluded ): array {
	// Match relative path fragments Rocket compares against stylesheet URLs.
	$excluded[] = '/themes/jobcapturepro-core/css/components/demo-app-phone.css';
	$excluded[] = '/themes/jobcapturepro-core/css/components/hero-live-demo.css';
	$excluded[] = '/themes/jobcapturepro-core/css/components/story-moments.css';
	$excluded[] = '/themes/jobcapturepro-core/css/pages/niche-landing.css';
	$excluded[] = '/themes/jobcapturepro-core/css/pages/home.css';
	$excluded[] = '/themes/jobcapturepro-core/css/pages/proof-sprint.css';
	$excluded[] = '/themes/jobcapturepro-core/css/pages/proof-gap.css';
	return array_values( array_unique( $excluded ) );
}
add_filter( 'rocket_exclude_css', 'jcp_core_rocket_exclude_css' );

/**
 * Scripts that must run on first paint (story phone scenes, authority counts).
 *
 * @param string[] $excluded Delay JS exclusion patterns.
 * @return string[]
 */
function jcp_core_rocket_delay_js_exclusions( array $excluded ): array {
	$excluded[] = 'jcp-core-story-phone';
	$excluded[] = 'story-phone.js';
	$excluded[] = 'jcp-core-authority';
	$excluded[] = 'authority.js';
	$excluded[] = 'jcp-core-home-interactions';
	$excluded[] = 'home-interactions.js';
	// Campaign LP: blocks start at opacity:0 until campaign.js marks .is-visible.
	$excluded[] = 'jcp-core-story-moments';
	$excluded[] = 'story-moments.js';
	$excluded[] = 'jcp-core-campaign';
	$excluded[] = 'campaign.js';
	$excluded[] = 'jcp-core-testimonials';
	$excluded[] = 'testimonials.js';
	$excluded[] = 'jcp-core-attribution';
	$excluded[] = 'jcp-attribution.js';
	// Demo funnel: gate submit + live demo must not wait for first interaction.
	$excluded[] = 'jcp-core-survey';
	$excluded[] = 'survey.js';
	$excluded[] = 'jcp-demo';
	$excluded[] = 'jcp-demo.js';
	// Must run on idle timeout even when Delay JS is on (campaign + demo TBT path).
	$excluded[] = 'jcp-campaign-delay-js';
	$excluded[] = 'jcp-delayed-analytics';
	return array_values( array_unique( $excluded ) );
}
add_filter( 'rocket_delay_js_exclusions', 'jcp_core_rocket_delay_js_exclusions' );

/**
 * Also exclude from JS minify combine so Delay exclusions stay reliable.
 *
 * @param string[] $excluded Excluded JS patterns.
 * @return string[]
 */
function jcp_core_rocket_exclude_js( array $excluded ): array {
	// Helpers resolve missing theme-root paths under /assets/.
	$excluded[] = '/themes/jobcapturepro-core/js/pages/story-phone.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/story-phone.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/authority.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/authority.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/home-interactions.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/home-interactions.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/story-moments.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/story-moments.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/campaign.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/campaign.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/testimonials.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/testimonials.js';
	$excluded[] = '/themes/jobcapturepro-core/js/core/jcp-attribution.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/core/jcp-attribution.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/survey.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/survey.js';
	$excluded[] = '/themes/jobcapturepro-core/js/features/demo/jcp-demo.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/features/demo/jcp-demo.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/proof-sprint.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/proof-sprint.js';
	$excluded[] = '/themes/jobcapturepro-core/js/pages/proof-gap.js';
	$excluded[] = '/themes/jobcapturepro-core/assets/js/pages/proof-gap.js';
	return array_values( array_unique( $excluded ) );
}
add_filter( 'rocket_exclude_js', 'jcp_core_rocket_exclude_js' );

/**
 * Keep Remove Unused CSS off the JS phone shell.
 *
 * /onboarding/ and /prototype/ render an empty #jcp-app, then jcp-demo.js
 * injects the phone. Rocket's used-CSS crawl does not keep the rules that
 * only match that injected DOM (header, home title, and the phone-shell
 * hides for .right-panel / .demo-container). The cached page then clips
 * "Check-Ins" on the bezel and stacks the demo column under the phone, so
 * the download panel drops below the fold.
 *
 * @param mixed $value Option value already set by an earlier filter, or null.
 * @return mixed
 */
function jcp_core_rocket_disable_rucss_on_phone_shell( $value ) {
	if ( is_admin() || wp_doing_ajax() || wp_doing_cron() ) {
		return $value;
	}
	if ( ! function_exists( 'jcp_core_get_page_detection' ) ) {
		return $value;
	}
	$pages = jcp_core_get_page_detection();
	if ( ! empty( $pages['is_onboarding'] ) || ! empty( $pages['is_prototype'] ) ) {
		return 0;
	}
	return $value;
}
add_filter( 'pre_get_rocket_option_remove_unused_css', 'jcp_core_rocket_disable_rucss_on_phone_shell', 20 );

/**
 * If a used-CSS job is still generated, keep the phone stylesheets whole.
 *
 * @param string[] $safelist RUCSS safelist patterns.
 * @return string[]
 */
function jcp_core_rocket_rucss_safelist( array $safelist ): array {
	$safelist[] = 'themes/jobcapturepro-core/assets/shared/assets/demo.css';
	$safelist[] = 'themes/jobcapturepro-core/css/pages/demo.css';
	$safelist[] = 'themes/jobcapturepro-core/css/pages/onboarding.css';
	$safelist[] = '(.*).app-header';
	$safelist[] = '(.*).home-title';
	$safelist[] = '(.*).demo-container';
	$safelist[] = '(.*).right-panel';
	$safelist[] = '(.*).tour-dock';
	$safelist[] = '(.*).org-switcher';
	$safelist[] = '(.*).notch';
	$safelist[] = '(.*).modal-overlay';
	$safelist[] = '(.*).demo-publish-overlay';
	return array_values( array_unique( $safelist ) );
}
add_filter( 'rocket_rucss_safelist', 'jcp_core_rocket_rucss_safelist' );

/**
 * One-shot Rocket cache purge after this compatibility fix lands.
 * Bump $bust when critical front-end assets change and anonymous CSS must refresh.
 */
function jcp_core_rocket_bust_stale_minify(): void {
	$bust = '2026-12-04-onboarding-rucss-phone-shell';
	if ( get_option( 'jcp_core_rocket_bust' ) === $bust ) {
		return;
	}
	update_option( 'jcp_core_rocket_bust', $bust, false );

	if ( function_exists( 'rocket_clean_minify' ) ) {
		rocket_clean_minify();
	}
	if ( function_exists( 'rocket_clean_domain' ) ) {
		rocket_clean_domain();
	}
	// Paid LP URLs must not serve pre-attribution HTML.
	if ( function_exists( 'rocket_clean_files' ) ) {
		rocket_clean_files(
			[
				home_url( '/contractor-demo/' ),
				home_url( '/contractor-demo' ),
				home_url( '/contractor-formula/' ),
				home_url( '/contractor-nature/' ),
				home_url( '/job-proof/' ),
				home_url( '/job-proof-demo/' ),
				home_url( '/job-proof-demo/demo/' ),
				home_url( '/proof-sprint/' ),
				home_url( '/proof-sprint' ),
				home_url( '/proof-gap/' ),
				home_url( '/proof-gap' ),
				home_url( '/why-we-built-jcp/' ),
				home_url( '/demo/' ),
				home_url( '/demo' ),
				home_url( '/onboarding/' ),
				home_url( '/onboarding' ),
				home_url( '/prototype/' ),
				home_url( '/prototype' ),
			]
		);
	}

	// Drop the broken used-CSS rows so the next anonymous hit is not treeshaken.
	foreach ( array( '/onboarding/', '/prototype/' ) as $path ) {
		$post_id = url_to_postid( home_url( $path ) );
		if ( $post_id ) {
			clean_post_cache( $post_id );
		}
	}
}
add_action( 'init', 'jcp_core_rocket_bust_stale_minify', 20 );

/**
 * Keep brandbar logo + campaign LCP photo out of Rocket lazyload.
 *
 * @param string[] $attributes Excluded attribute names/values.
 * @return string[]
 */
function jcp_core_rocket_lazyload_excluded_attributes( array $attributes ): array {
	$attributes[] = 'data-no-lazy';
	$attributes[] = 'data-skip-lazy';
	$attributes[] = 'jcp-landing-brandbar__logo';
	$attributes[] = 'jcp-story-checkin-card__photo';
	return array_values( array_unique( $attributes ) );
}
add_filter( 'rocket_lazyload_excluded_attributes', 'jcp_core_rocket_lazyload_excluded_attributes' );

/**
 * @param string[] $src Excluded src fragments.
 * @return string[]
 */
function jcp_core_rocket_lazyload_excluded_src( array $src ): array {
	$src[] = 'jcp-logo-dark-320';
	$src[] = 'jcp-campaign-hvac-capture-360';
	$src[] = 'jcp-story-checkin-card__photo';
	return array_values( array_unique( $src ) );
}
add_filter( 'rocket_lazyload_excluded_src', 'jcp_core_rocket_lazyload_excluded_src' );

