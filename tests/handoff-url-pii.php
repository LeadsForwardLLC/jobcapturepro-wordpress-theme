<?php
/**
 * CLI checks: trial CTA handoff must not force email into the URL.
 *
 * Run: php tests/handoff-url-pii.php
 *
 * @package JCP_Core
 */

declare(strict_types=1);

$root = dirname( __DIR__ );
$js   = file_get_contents( $root . '/assets/js/pages/proof-gap.js' );
$survey = file_get_contents( $root . '/assets/js/pages/survey.js' );
$job_proof = file_get_contents( $root . '/assets/js/pages/job-proof-demo.js' );
$handoff = file_get_contents( $root . '/assets/js/core/jcp-onboarding-handoff.js' );
$rocket  = file_get_contents( $root . '/inc/wp-rocket.php' );

if ( $js === false ) {
	fwrite( STDERR, "FAIL: could not read proof-gap.js\n" );
	exit( 1 );
}
if ( $handoff === false ) {
	fwrite( STDERR, "FAIL: could not read jcp-onboarding-handoff.js\n" );
	exit( 1 );
}
if ( $rocket === false ) {
	fwrite( STDERR, "FAIL: could not read wp-rocket.php\n" );
	exit( 1 );
}

$failures = 0;
function assert_true( bool $cond, string $msg ): void {
	global $failures;
	if ( ! $cond ) {
		fwrite( STDERR, "FAIL: $msg\n" );
		$failures++;
		return;
	}
	echo "OK: $msg\n";
}

assert_true( str_contains( $js, 'jcp_pg_prefill' ), 'sets jcp_pg_prefill cookie' );
assert_true( str_contains( $js, 'scrubHandoffUrlPii' ), 'defines URL PII scrubber' );
assert_true( str_contains( $js, 'HANDOFF_URL_PII_KEYS' ), 'lists PII keys to strip' );
assert_true( ! str_contains( $js, "parsed.searchParams.set('email'" ), 'does not force email into CTA URL' );
assert_true( ! str_contains( $js, "searchParams.set('email', state.email)" ), 'does not set email query from state' );
assert_true( str_contains( $js, 'scrubHandoffUrlPii(href)' ), 'scrubs href before assigning CTA' );
assert_true( str_contains( $js, 'domain=.jobcapturepro.com' ), 'prefill cookie scoped to registrable domain' );
assert_true( str_contains( $js, 'SameSite=Lax' ), 'prefill cookie SameSite=Lax for top-level handoff' );
assert_true( str_contains( $js, 'Secure' ), 'prefill cookie marked Secure' );
assert_true( str_contains( $js, 'max-age=604800' ), 'prefill cookie expires in 7 days' );
assert_true( str_contains( $js, 'weekly_job_volume' ), 'survey weekly volume rides in prefill cookie' );
assert_true( str_contains( $js, 'photo_workflow' ), 'survey workflow rides in prefill cookie' );
assert_true( str_contains( $js, 'marketing_usage' ), 'survey marketing usage rides in prefill cookie' );
assert_true( str_contains( $js, 'applyPhotosDeepLink' ), 'proof-gap reads ?photos= deep link' );
assert_true( str_contains( $js, 'jobber' ), 'proof-gap accepts jobber photo workflow' );
assert_true( $survey !== false && ! str_contains( $survey, "searchParams.set('email'" ), 'demo survey does not put email in the URL' );
assert_true( $job_proof !== false && ! str_contains( $job_proof, "searchParams.set('email'" ), 'job-proof demo does not put email in the URL' );
assert_true( str_contains( $handoff, 'rememberOptIn' ), 'handoff remembers the latest opt-in email' );
assert_true( str_contains( $handoff, 'jcp_latest_optin' ), 'handoff prefers the session opt-in over a stale demoUser' );

// Shared handoff decorator must scrub AFTER merge (decorateAll / click capture).
assert_true( str_contains( $handoff, 'HANDOFF_URL_PII_KEYS' ), 'handoff.js lists PII keys' );
assert_true( str_contains( $handoff, 'scrubHandoffUrlPii' ), 'handoff.js defines scrubber' );
assert_true( str_contains( $handoff, "'email'" ), 'handoff.js strips email' );
assert_true( str_contains( $handoff, 'scrubHandoffUrlPii(u)' ), 'handoff.js scrubs URL object before return' );
$scrub_pos = strpos( $handoff, 'scrubHandoffUrlPii(u)' );
$return_pos = $scrub_pos !== false ? strpos( $handoff, 'return u.toString()', $scrub_pos ) : false;
assert_true( $scrub_pos !== false && $return_pos !== false && $scrub_pos < $return_pos, 'handoff scrub runs before decorateHref return' );
assert_true( str_contains( $rocket, '2026-12-04-onboarding-rucss-phone-shell' ), 'Rocket bust bumped for onboarding phone-shell RUCSS' );
assert_true( str_contains( $rocket, 'jcp_core_rocket_disable_rucss_on_phone_shell' ), 'RUCSS disabled on phone-shell pages' );
assert_true( str_contains( $rocket, 'home_url( \'/onboarding/\' )' ), 'onboarding URL included in Rocket file purge' );

if ( $failures > 0 ) {
	fwrite( STDERR, "\n$failures failure(s)\n" );
	exit( 1 );
}
echo "\nAll handoff URL PII checks passed.\n";
exit( 0 );
