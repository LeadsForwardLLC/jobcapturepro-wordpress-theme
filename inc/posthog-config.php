<?php
/**
 * PostHog public project config for the marketing site.
 *
 * Rocket minify/combine often strips wp_add_inline_script() attached to a
 * script handle. Config is therefore delivered three ways:
 * 1) Hardcoded fallback inside jcp-posthog.js
 * 2) wp_localize_script on the posthog handle
 * 3) A standalone <script id="jcp-posthog-config"> in wp_head (not handle-bound)
 *
 * @package JCP_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Public PostHog project API key (same token as web SDK / GTM).
 */
function jcp_core_posthog_project_api_key(): string {
	return (string) apply_filters(
		'jcp_posthog_project_api_key',
		defined( 'JCP_POSTHOG_PROJECT_KEY_DEFAULT' )
			? JCP_POSTHOG_PROJECT_KEY_DEFAULT
			: 'phc_v8emzqtZ8beAjLsqj2byb5fK8wRHbW2g6hXBqAEZPMyS'
	);
}

/**
 * @return array{apiKey:string,apiHost:string,uiHost:string}
 */
function jcp_core_posthog_public_config(): array {
	return [
		'apiKey'  => jcp_core_posthog_project_api_key(),
		'apiHost' => (string) apply_filters( 'jcp_posthog_api_host', 'https://us.i.posthog.com' ),
		'uiHost'  => (string) apply_filters( 'jcp_posthog_ui_host', 'https://us.posthog.com' ),
	];
}

/**
 * Localize config onto the enqueue handle (Rocket usually keeps this).
 */
function jcp_core_localize_posthog_script(): void {
	if ( ! wp_script_is( 'jcp-core-posthog', 'enqueued' ) && ! wp_script_is( 'jcp-core-posthog', 'registered' ) ) {
		return;
	}
	wp_localize_script( 'jcp-core-posthog', 'JCP_POSTHOG_CFG', jcp_core_posthog_public_config() );
	// Also keep window.JCP_POSTHOG for older callers; prefer localize + head script.
	wp_add_inline_script(
		'jcp-core-posthog',
		'window.JCP_POSTHOG=window.JCP_POSTHOG||(typeof JCP_POSTHOG_CFG!=="undefined"?JCP_POSTHOG_CFG:{});',
		'before'
	);
}

/**
 * Standalone head config — survives Rocket handle minify stripping.
 */
function jcp_core_print_posthog_config_head(): void {
	if ( is_admin() ) {
		return;
	}
	$cfg = jcp_core_posthog_public_config();
	echo '<script id="jcp-posthog-config" type="text/javascript">window.JCP_POSTHOG=window.JCP_POSTHOG||'
		. wp_json_encode( $cfg )
		. ';</script>' . "\n";
}
add_action( 'wp_head', 'jcp_core_print_posthog_config_head', 0 );

/**
 * Strip email and other identity params from the URL before PostHog or the
 * Meta pixel read location.href. Stash them for the demo script to recover.
 */
function jcp_core_print_url_pii_scrub(): void {
	if ( is_admin() ) {
		return;
	}
	echo <<<'HTML'
<script id="jcp-url-pii-scrub">
(function () {
  try {
    var u = new URL(location.href);
    var keys = ['email', 'first_name', 'last_name', 'name', 'full_name', 'fullName', 'phone', 'mobile', 'mobile_phone'];
    var found = {};
    var dirty = false;
    keys.forEach(function (k) {
      if (!u.searchParams.has(k)) return;
      found[k] = u.searchParams.get(k) || '';
      u.searchParams.delete(k);
      dirty = true;
    });
    if (!dirty) return;
    try { sessionStorage.setItem('jcp_url_pii', JSON.stringify(found)); } catch (e) {}
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
  } catch (e2) {}
})();
</script>
HTML;
	echo "\n";
}
add_action( 'wp_head', 'jcp_core_print_url_pii_scrub', -1000 );

/**
 * Official posthog-js on pages that defer GTM.
 *
 * /demo/ and /proof-gap/ strip the GTM PostHog tag until the first tap, so
 * window.posthog never exists for a visitor who lands from an ad. jcp-posthog.js
 * then keeps its own cookie id and the alias/identify merge never runs.
 * Session recording stays off so this does not pull the replay bundle.
 */
function jcp_core_print_posthog_snippet(): void {
	if ( is_admin() ) {
		return;
	}
	if ( ! function_exists( 'jcp_core_should_delay_third_party_analytics' ) || ! jcp_core_should_delay_third_party_analytics() ) {
		return;
	}
	$cfg  = jcp_core_posthog_public_config();
	$key  = (string) $cfg['apiKey'];
	$host = (string) $cfg['apiHost'];
	if ( $key === '' || $host === '' ) {
		return;
	}
	$opts = wp_json_encode(
		[
			'api_host'                  => $host,
			'person_profiles'           => 'identified_only',
			'capture_pageview'          => true,
			'autocapture'               => true,
			'disable_session_recording' => true,
		]
	);
	echo '<script id="jcp-posthog-js">' . "\n";
	echo '!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register identify alias get_distinct_id".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);' . "\n";
	echo 'posthog.init(' . wp_json_encode( $key ) . ',' . $opts . ');' . "\n";
	echo '</script>' . "\n";
}
add_action( 'wp_head', 'jcp_core_print_posthog_snippet', 1 );

/**
 * Keep PostHog config + helper out of Rocket Delay / Exclude minify where possible.
 *
 * @param string[] $excluded Patterns.
 * @return string[]
 */
function jcp_core_posthog_rocket_exclusions( array $excluded ): array {
	$excluded[] = 'jcp-url-pii-scrub';
	$excluded[] = 'jcp-posthog-js';
	$excluded[] = 'jcp-posthog-config';
	$excluded[] = 'jcp-core-posthog';
	$excluded[] = 'jcp-posthog.js';
	$excluded[] = 'JCP_POSTHOG';
	$excluded[] = 'JCP_POSTHOG_CFG';
	return array_values( array_unique( $excluded ) );
}
add_filter( 'rocket_delay_js_exclusions', 'jcp_core_posthog_rocket_exclusions' );
add_filter( 'rocket_exclude_js', 'jcp_core_posthog_rocket_exclusions' );
add_filter( 'rocket_exclude_defer_js', 'jcp_core_posthog_rocket_exclusions' );
