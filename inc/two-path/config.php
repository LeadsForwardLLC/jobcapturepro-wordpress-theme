<?php
/**
 * Two-path funnel config. Required from the new page templates only.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

// Flip to true only when the app's free tier is live (Devon/Chris confirm).
if ( ! defined( 'JCP_FREE_APP_TIER_LIVE' ) ) {
	define( 'JCP_FREE_APP_TIER_LIVE', false );
}

/**
 * Shared copy, store links, and integration truth for /start/, /free-app/, /get-app/, /connect/.
 *
 * @return array<string, mixed>
 */
function jcp_two_path_config(): array {
	return [
		'app_store_url'       => 'https://apps.apple.com/us/app/jobcapturepro/id6636248590',
		'play_store_url'      => 'https://play.google.com/store/apps/details?id=com.jobcapturepro.mobile',
		// Apple campaign links need a provider token. Leave empty until App Store Connect supplies it.
		'app_store_pt'        => '',
		// Shown only when the free tier is live and this is a positive number.
		'free_jobs_per_month' => 0,
		// Optional connection-help booking link; hide the button when empty.
		'connect_booking_url' => defined( 'JCP_CONNECT_BOOKING_URL' ) ? JCP_CONNECT_BOOKING_URL : '',
		'platforms'           => [
			'companycam'    => [ 'label' => 'CompanyCam', 'live' => true, 'setup_minutes' => 5 ],
			'housecall_pro' => [ 'label' => 'Housecall Pro', 'live' => true, 'setup_minutes' => 5, 'note' => 'Requires Housecall Pro API access (their MAX plan).' ],
			'jobber'        => [ 'label' => 'Jobber', 'live' => false ],
			'other'         => [ 'label' => 'Something else', 'live' => false ],
		],
	];
}
