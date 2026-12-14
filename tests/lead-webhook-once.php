<?php
/**
 * CLI checks: demo-opt-in is once per session, and proof-gap-lead requires an email.
 *
 * @package JCP_Core
 */

declare(strict_types=1);

$root   = dirname( __DIR__ );
$survey = file_get_contents( $root . '/assets/js/pages/survey.js' );
$demo   = file_get_contents( $root . '/inc/rest-demo-survey.php' );
$proof  = file_get_contents( $root . '/inc/rest-proof-gap-survey.php' );
$pgjs   = file_get_contents( $root . '/assets/js/pages/proof-gap.js' );

$fail = 0;
$assert = static function ( bool $ok, string $msg ) use ( &$fail ): void {
	if ( $ok ) {
		echo "OK  {$msg}\n";
		return;
	}
	$fail++;
	echo "FAIL {$msg}\n";
};

$assert( is_string( $survey ) && $survey !== '', 'survey.js readable' );
$assert( is_string( $demo ) && $demo !== '', 'rest-demo-survey.php readable' );
$assert( is_string( $proof ) && $proof !== '', 'rest-proof-gap-survey.php readable' );

$enrich = '';
if ( is_string( $survey ) && preg_match( '/const enrichDemoContact = async[\s\S]*?catch \(err\) \{\s*console\.warn\(\'JCP Demo Survey: contact enrich failed\'/', $survey, $m ) ) {
	$enrich = $m[0];
}
$assert( $enrich !== '', 'enrichDemoContact block found' );
$assert( str_contains( $enrich, "event: 'demo-company-enrich'" ), 'name/business step uses demo-company-enrich' );
$assert( ! str_contains( $enrich, "event: 'demo-opt-in'" ), 'name/business step does not re-send demo-opt-in' );

$assert( is_string( $survey ) && str_contains( $survey, 'jcp_demo_optin_sent_' ), 'opt-in is remembered per email for the session' );
$assert( is_string( $survey ) && str_contains( $survey, "event: 'demo-opt-in'" ), 'email step still sends demo-opt-in' );

$assert( is_string( $demo ) && str_contains( $demo, 'function jcp_demo_lead_opt_in_already_queued' ), 'server drops a second demo-opt-in for the same session' );

$assert( is_string( $proof ) && str_contains( $proof, 'if ( $email === \'\' || ! is_email( $email ) )' ), 'proof-gap webhook is not built without an email' );
$assert( is_string( $proof ) && str_contains( $proof, 'JCP_GHL_KEY_CANONICAL_EMAIL' ), 'proof-gap sends the email field HighLevel maps' );
$assert( is_string( $pgjs ) && str_contains( $pgjs, 'Enter a valid email address.' ), 'proof-gap client refuses to submit before an email' );
$assert( is_string( $pgjs ) && ! str_contains( $pgjs, "event: 'proof-gap-lead'" ), 'proof-gap client does not fire the lead event on its own' );

if ( $fail > 0 ) {
	fwrite( STDERR, "{$fail} assertion(s) failed\n" );
	exit( 1 );
}

echo "All lead-webhook checks passed\n";
exit( 0 );
