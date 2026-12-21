<?php
/**
 * Shared chrome and blocks for the two-path pages.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

/**
 * Critical device-variant CSS. Inline so a cache's unused-CSS pass cannot drop it.
 */
function jcp_two_path_device_css(): void {
	?>
	<style id="tp-device">
		html.tp-pending .tp-only-mobile,
		html.tp-pending .tp-only-desktop,
		html.tp-pending .tp-only-ios,
		html.tp-pending .tp-only-android { display: none !important; }
		html[data-jcp-device="desktop"] .tp-only-mobile,
		html[data-jcp-device="ios"] .tp-only-desktop,
		html[data-jcp-device="android"] .tp-only-desktop,
		html[data-jcp-device="desktop"] .tp-only-ios,
		html[data-jcp-device="desktop"] .tp-only-android,
		html[data-jcp-device="ios"] .tp-only-android,
		html[data-jcp-device="android"] .tp-only-ios { display: none !important; }
		html[data-jcp-platform] .tp-platform-picker { display: none !important; }
		html[data-jcp-platform] .tp-platform-panel { display: none !important; }
		html[data-jcp-platform="companycam"] .tp-platform-panel[data-platform="companycam"],
		html[data-jcp-platform="housecall_pro"] .tp-platform-panel[data-platform="housecall_pro"],
		html[data-jcp-platform="jobber"] .tp-platform-panel[data-platform="jobber"],
		html[data-jcp-platform="other"] .tp-platform-panel[data-platform="other"] { display: block !important; }
	</style>
	<noscript>
		<style id="tp-device-noscript">
			html.tp-pending .tp-only-mobile,
			html.tp-pending .tp-only-desktop,
			html.tp-pending .tp-only-ios,
			html.tp-pending .tp-only-android { display: revert !important; }
		</style>
	</noscript>
	<?php
}

/**
 * Inline the device classifier. No dependencies; runs before first paint.
 */
function jcp_two_path_device_script(): void {
	$path = get_template_directory() . '/assets/js/pages/two-path-device.js';
	$js   = is_readable( $path ) ? (string) file_get_contents( $path ) : '';
	if ( $js === '' ) {
		return;
	}
	echo "<script id=\"tp-device-js\">\n" . $js . "\n</script>\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}

/**
 * Document head shared by all four pages.
 *
 * @param string $title   Document title.
 * @param string $surface Tracking surface.
 */
function jcp_two_path_head( string $title, string $surface ): void {
	$ios  = jcp_two_path_ios_url( $surface );
	$play = jcp_two_path_play_url( $surface );
	?>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
	<meta name="robots" content="noindex,nofollow">
	<title><?php echo esc_html( $title ); ?></title>
	<style id="ps-hide-chat">
		#chat-widget-container, #lc_text-widget, .lc_text-widget,
		[id*="chat-widget"], [class*="chat-widget"],
		iframe[src*="leadconnector"], iframe[src*="msgsndr"],
		button[aria-label="Open chat"], .leadconnector-chat, #leadconnector-chat, .ghl-chat-widget {
			display: none !important; visibility: hidden !important; pointer-events: none !important;
		}
	</style>
	<?php
	jcp_two_path_device_script();
	jcp_two_path_device_css();
	wp_head();
	// Store URLs are read by the device script's storeUrl() after boot.
	echo '<script>window.JCPTwoPath=window.JCPTwoPath||{};window.JCPTwoPath.iosUrl=' . wp_json_encode( $ios ) . ';window.JCPTwoPath.playUrl=' . wp_json_encode( $play ) . ';</script>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}

/**
 * Opening body tag with tracking attributes. No personal data.
 *
 * @param string $surface Tracking surface.
 */
function jcp_two_path_body_open( string $surface ): void {
	$variant = 'two_path_' . $surface;
	body_class();
	echo ' data-jcp-lp-variant="' . esc_attr( $variant ) . '"';
	echo ' data-tp-surface="' . esc_attr( $surface ) . '"';
	echo ' data-tp-free-tier="' . ( jcp_two_path_free_tier_live() ? '1' : '0' ) . '"';
	echo ' data-tp-ios-url="' . esc_attr( jcp_two_path_ios_url( $surface ) ) . '"';
	echo ' data-tp-play-url="' . esc_attr( jcp_two_path_play_url( $surface ) ) . '"';
}

/**
 * Brand bar. Trial link is omitted on the app path while the free tier is off-screen there.
 *
 * @param bool $show_trial Whether to show the trial link in the bar.
 * @param string $trial_href Trial URL.
 */
function jcp_two_path_brandbar( bool $show_trial, string $trial_href ): void {
	$logo = get_template_directory_uri() . '/assets/brand/jcp-logo-dark-320.webp';
	?>
	<header class="jcp-landing-brandbar is-compact ps-brandbar" role="banner">
		<div class="jcp-landing-brandbar__inner">
			<span class="jcp-landing-brandbar__link ps-brandbar__logo" aria-label="<?php esc_attr_e( 'JobCapturePro', 'jcp-core' ); ?>">
				<img
					src="<?php echo esc_url( $logo ); ?>"
					alt="JobCapturePro"
					class="jcp-landing-brandbar__logo"
					width="160"
					height="36"
					decoding="async"
					fetchpriority="high"
					data-no-lazy
				/>
			</span>
			<?php if ( $show_trial ) : ?>
				<div class="ps-brandbar__actions">
					<a class="jcp-landing-brandbar__cta" href="<?php echo esc_url( $trial_href ); ?>" data-tp-track="trial" data-tp-placement="brandbar"><?php esc_html_e( 'Start My Free 14-Day Trial →', 'jcp-core' ); ?></a>
				</div>
			<?php endif; ?>
		</div>
	</header>
	<?php
}

/**
 * Minimal landing footer.
 */
function jcp_two_path_footer(): void {
	?>
	<footer class="jcp-footer jcp-footer--landing-minimal ps-footer" role="contentinfo">
		<div class="jcp-container ps-footer__inner">
			<p class="jcp-footer-landing-copy ps-footer__copy">&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> JobCapturePro</p>
			<nav class="jcp-footer-legal ps-footer__nav" aria-label="<?php esc_attr_e( 'Legal', 'jcp-core' ); ?>">
				<a href="<?php echo esc_url( home_url( '/privacy-policy/' ) ); ?>"><?php esc_html_e( 'Privacy', 'jcp-core' ); ?></a>
				<a href="<?php echo esc_url( home_url( '/terms/' ) ); ?>"><?php esc_html_e( 'Terms', 'jcp-core' ); ?></a>
			</nav>
		</div>
	</footer>
	<?php
}

/**
 * One store badge.
 *
 * @param string $store     ios|android.
 * @param string $href      Store URL.
 * @param string $placement Placement name for the click event.
 */
function jcp_two_path_store_badge( string $store, string $href, string $placement, string $label = '' ): void {
	$base = trailingslashit( get_template_directory_uri() ) . 'assets/badges/';
	$ios  = 'ios' === $store;
	$src  = $base . ( $ios ? 'app-store-black.svg' : 'google-play-badge.svg' );
	$alt  = $ios ? __( 'Download on the App Store', 'jcp-core' ) : __( 'Get it on Google Play', 'jcp-core' );
	?>
	<a class="jcp-footer-app-badge tp-store-link" href="<?php echo esc_url( $href ); ?>" target="_blank" rel="noopener noreferrer" data-tp-track="app_store" data-tp-store="<?php echo esc_attr( $ios ? 'app_store' : 'play_store' ); ?>" data-tp-placement="<?php echo esc_attr( $placement ); ?>">
		<?php if ( $label !== '' ) : ?>
			<span class="tp-store-link__label"><?php echo esc_html( $label ); ?></span>
		<?php endif; ?>
		<img src="<?php echo esc_url( $src ); ?>" alt="<?php echo esc_attr( $alt ); ?>" width="120" height="40" decoding="async" />
	</a>
	<?php
}

/**
 * Both store badges.
 *
 * @param string $surface   Tracking surface, used to build store URLs.
 * @param string $placement Placement name.
 */
function jcp_two_path_both_badges( string $surface, string $placement ): void {
	echo '<div class="tp-badges">';
	jcp_two_path_store_badge( 'ios', jcp_two_path_ios_url( $surface ), $placement );
	jcp_two_path_store_badge( 'android', jcp_two_path_play_url( $surface ), $placement );
	echo '</div>';
}

/**
 * Existing store QR codes. Destinations are baked into the SVG artwork.
 */
function jcp_two_path_store_qrs(): void {
	$base = trailingslashit( get_template_directory_uri() ) . 'assets/brand/qr/';
	?>
	<div class="tp-qrs">
		<figure class="tp-qr">
			<img src="<?php echo esc_url( $base . 'app-store-ios.svg' ); ?>" alt="<?php esc_attr_e( 'QR code for the App Store', 'jcp-core' ); ?>" width="148" height="148" decoding="async" />
			<figcaption><?php esc_html_e( 'App Store', 'jcp-core' ); ?></figcaption>
		</figure>
		<figure class="tp-qr">
			<img src="<?php echo esc_url( $base . 'google-play-android.svg' ); ?>" alt="<?php esc_attr_e( 'QR code for Google Play', 'jcp-core' ); ?>" width="148" height="148" decoding="async" />
			<figcaption><?php esc_html_e( 'Google Play', 'jcp-core' ); ?></figcaption>
		</figure>
	</div>
	<?php
}

/**
 * Outcome chips and the three job steps from Proof Sprint.
 */
function jcp_two_path_proof_blocks(): void {
	?>
	<section class="jcp-section" aria-label="<?php esc_attr_e( 'Outcomes', 'jcp-core' ); ?>">
		<div class="jcp-container">
			<ul class="ps-outcome-chips">
				<li><?php esc_html_e( 'Get Found', 'jcp-core' ); ?></li>
				<li><?php esc_html_e( 'Build Trust', 'jcp-core' ); ?></li>
				<li><?php esc_html_e( 'Win the Next Job', 'jcp-core' ); ?></li>
			</ul>
		</div>
	</section>
	<section class="jcp-section ps-how" aria-labelledby="tp-steps-title">
		<div class="jcp-container">
			<header class="ps-section-head">
				<h2 id="tp-steps-title" class="ps-section-title"><?php esc_html_e( 'Finish the job. Take photos like normal. JCP puts them to work.', 'jcp-core' ); ?></h2>
			</header>
			<ol class="ps-how__steps">
				<li>
					<span class="ps-how__num">1</span>
					<h3><?php esc_html_e( 'Finish the job', 'jcp-core' ); ?></h3>
					<p><?php esc_html_e( 'Your crew already takes the photos.', 'jcp-core' ); ?></p>
				</li>
				<li>
					<span class="ps-how__num">2</span>
					<h3><?php esc_html_e( 'Take photos like normal', 'jcp-core' ); ?></h3>
					<p><?php esc_html_e( 'Your techs do not become marketers.', 'jcp-core' ); ?></p>
				</li>
				<li>
					<span class="ps-how__num">3</span>
					<h3><?php esc_html_e( 'JCP puts them to work', 'jcp-core' ); ?></h3>
					<p><?php esc_html_e( 'One finished job. Five ways it can keep working.', 'jcp-core' ); ?></p>
				</li>
			</ol>
			<p class="ps-micro"><?php esc_html_e( 'Website, Google, Social, Reviews, Directory.', 'jcp-core' ); ?></p>
		</div>
	</section>
	<section class="jcp-section ps-authority-block" aria-labelledby="tp-authority-title">
		<div class="jcp-container">
			<header class="ps-section-head">
				<h2 id="tp-authority-title" class="ps-section-title"><?php esc_html_e( 'A decade helping contractors grow exposed the missing piece.', 'jcp-core' ); ?></h2>
			</header>
			<ul class="ps-authority__stats ps-authority__stats--block">
				<li>
					<strong>10+</strong>
					<span><?php esc_html_e( 'Years helping home-service companies grow', 'jcp-core' ); ?></span>
				</li>
				<li>
					<strong>250K+</strong>
					<span><?php esc_html_e( 'Leads generated for contractor clients', 'jcp-core' ); ?></span>
				</li>
				<li>
					<strong>$150M+</strong>
					<span><?php esc_html_e( 'Client revenue booked from those leads', 'jcp-core' ); ?></span>
				</li>
			</ul>
			<p class="ps-authority__note"><?php esc_html_e( 'Figures reflect LeadsForward client history, not JobCapturePro alone.', 'jcp-core' ); ?></p>
			<p class="ps-case__disclaimer"><?php esc_html_e( 'Past performance does not guarantee future rankings.', 'jcp-core' ); ?></p>
		</div>
	</section>
	<?php
}

/**
 * The four Proof Sprint FAQ answers these pages are allowed to reuse word for word.
 */
function jcp_two_path_faq(): void {
	$faqs = [
		[
			'q' => __( 'Will my technicians have to use another app?', 'jcp-core' ),
			'a' => __( 'Not necessarily. If a supported workflow already captures the job photos and information JCP needs, your crew can keep working the way they already do. Teams can also use the JobCapturePro app when that fits better.', 'jcp-core' ),
		],
		[
			'q' => __( 'Can JobCapturePro work with the CRM or photo system we already use?', 'jcp-core' ),
			'a' => __( 'Yes for supported workflows such as Housecall Pro and CompanyCam. Availability depends on your setup and plan. If your system isn’t listed, use the JobCapturePro app or ask us about current options.', 'jcp-core' ),
		],
		[
			'q' => __( 'Does JobCapturePro guarantee Google rankings?', 'jcp-core' ),
			'a' => __( 'No. Rankings depend on many factors. JCP helps create and publish real job activity and local proof that can support visibility and trust. Past results do not guarantee future rankings.', 'jcp-core' ),
		],
		[
			'q' => __( 'Do I need a credit card?', 'jcp-core' ),
			'a' => __( 'No. The 14-day trial does not require a credit card to start.', 'jcp-core' ),
		],
	];
	?>
	<section class="jcp-section ps-faq" aria-labelledby="tp-faq-title">
		<div class="jcp-container">
			<header class="ps-section-head">
				<h2 id="tp-faq-title" class="ps-section-title"><?php esc_html_e( 'Clear answers before you start.', 'jcp-core' ); ?></h2>
			</header>
			<div class="faq-grid">
				<?php foreach ( $faqs as $i => $faq ) : ?>
					<details class="faq-item"<?php echo 0 === $i ? ' open' : ''; ?>>
						<summary><?php echo esc_html( $faq['q'] ); ?></summary>
						<p><?php echo esc_html( $faq['a'] ); ?></p>
					</details>
				<?php endforeach; ?>
			</div>
		</div>
	</section>
	<?php
}
