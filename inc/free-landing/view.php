<?php
/**
 * /free/ landing page markup.
 * Copy follows the free-tier flag: while JCP_FREE_APP_TIER_LIVE is false the page sells
 * today's 14-day trial and never claims a free plan.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

$free      = jcp_two_path_free_tier_live();
$limit     = jcp_two_path_free_job_limit();
$trial     = jcp_two_path_trial_url( 'free_landing' );
$pro_price = jcp_free_landing_pro_price();
$a         = static function ( string $path ): string {
	return esc_url( jcp_free_landing_asset( $path ) );
};

$cta_label = $free ? __( 'Start free', 'jcp-core' ) : __( 'Start My Free 14-Day Trial', 'jcp-core' );
$cta_micro = $free && $limit > 0
	/* translators: %d: free jobs per month */
	? sprintf( __( '%d jobs a month free. No credit card.', 'jcp-core' ), $limit )
	: __( 'No credit card required', 'jcp-core' );

$pin = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff6a51" stroke-width="2.5" aria-hidden="true"><path d="M12 22s7-7.4 7-12a7 7 0 1 0-14 0c0 4.6 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';
$chk = '<svg class="fl-chk" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff5036" stroke-width="3" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

$trades = [
	[ 'HVAC', 'assets/campaign/jcp-campaign-hvac-capture-640.webp', '60% center' ],
	[ 'Plumbing', 'assets/campaign/jcp-campaign-job-proof-640.webp', 'center' ],
	[ 'Roofing', 'assets/campaign/jobs/roofing.webp', 'center' ],
	[ 'Tree care', 'assets/campaign/jobs/tree_service.webp', 'center' ],
	[ 'Electrical', 'assets/campaign/jobs/electrical.webp', 'center' ],
	[ 'Power washing', 'assets/campaign/jobs/power_washing.webp', 'center' ],
	[ 'Remodeling', 'assets/campaign/jobs/remodeling.webp', 'center' ],
	[ 'Painting', 'assets/campaign/jobs/painting.webp', 'center' ],
	[ 'Landscaping', 'assets/campaign/jobs/landscaping.webp', 'center' ],
];
$before = array_fill( 0, 49, 'r' );
$after  = array_fill( 0, 49, 'g' );
$after[6]  = 'y';
$after[41] = 'y';

$cta = static function ( string $placement, string $extra_class = '' ) use ( $trial, $cta_label ): void {
	?>
	<a class="fl-btn <?php echo esc_attr( $extra_class ); ?>" href="<?php echo esc_url( $trial ); ?>" data-tp-track="trial" data-tp-placement="<?php echo esc_attr( $placement ); ?>"><span><?php echo esc_html( $cta_label ); ?></span><span aria-hidden="true">→</span></a>
	<?php
};
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
	<meta name="robots" content="noindex,nofollow">
	<title><?php esc_html_e( 'Get found for the work you already do | JobCapturePro', 'jcp-core' ); ?></title>
	<link rel="preload" href="<?php echo $a( 'assets/fonts/barlow-condensed-latin-800-normal.woff2' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>" as="font" type="font/woff2" crossorigin>
	<link rel="preload" href="<?php echo $a( 'assets/fonts/inter-latin-wght-normal.woff2' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>" as="font" type="font/woff2" crossorigin>
	<style id="ps-hide-chat">
		#chat-widget-container, #lc_text-widget, .lc_text-widget, [id*="chat-widget"], [class*="chat-widget"],
		iframe[src*="leadconnector"], iframe[src*="msgsndr"], button[aria-label="Open chat"], .leadconnector-chat, #leadconnector-chat, .ghl-chat-widget {
			display: none !important; visibility: hidden !important; pointer-events: none !important;
		}
	</style>
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?> data-jcp-lp-variant="free_landing" data-tp-surface="free" data-tp-free-tier="<?php echo $free ? '1' : '0'; ?>">
<?php wp_body_open(); ?>

<header class="fl-top">
	<div class="fl-wrap fl-top__in">
		<a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="fl-top__logo"><img src="<?php echo $a( 'assets/brand/jcp-logo-dark-320.webp' ); // phpcs:ignore ?>" alt="JobCapturePro" width="160" height="36"></a>
		<nav class="fl-top__nav" aria-label="<?php esc_attr_e( 'Page', 'jcp-core' ); ?>">
			<a href="#how" class="fl-hide-sm"><?php esc_html_e( 'How it works', 'jcp-core' ); ?></a>
			<a href="#proof" class="fl-hide-sm"><?php esc_html_e( 'Results', 'jcp-core' ); ?></a>
			<a href="#pricing" class="fl-hide-sm"><?php esc_html_e( 'Pricing', 'jcp-core' ); ?></a>
			<a href="https://app.jobcapturepro.com/"><?php esc_html_e( 'Log in', 'jcp-core' ); ?></a>
			<a href="<?php echo esc_url( $trial ); ?>" class="fl-top__cta fl-hide-sm" data-tp-track="trial" data-tp-placement="free_topbar"><?php echo esc_html( $free ? __( 'Start free', 'jcp-core' ) : __( 'Start free trial', 'jcp-core' ) ); ?></a>
		</nav>
	</div>
</header>

<main>
<!-- Hero -->
<section class="fl-hero" id="start">
	<div class="fl-hero__copy">
		<p class="fl-kicker"><span class="fl-dot fl-pulse" aria-hidden="true"></span><?php echo esc_html( $free ? __( 'Free app for contractors', 'jcp-core' ) : __( 'For contractors · Free 14-day trial', 'jcp-core' ) ); ?></p>
		<h1 class="fl-d fl-hero__h1"><?php esc_html_e( 'You did the work.', 'jcp-core' ); ?><br><?php esc_html_e( 'Now get', 'jcp-core' ); ?> <span class="fl-coral"><?php esc_html_e( 'found', 'jcp-core' ); ?></span> <?php esc_html_e( 'for it.', 'jcp-core' ); ?></h1>
		<p class="fl-hero__sub"><?php esc_html_e( "Snap one photo on the job. JobCapturePro's AI turns it into proof that shows up on Google, Maps and AI search, and helps win you the next one.", 'jcp-core' ); ?></p>
		<div class="fl-hero__cta">
			<?php $cta( 'free_hero', 'fl-btn--lg' ); ?>
			<p class="fl-micro"><?php echo esc_html( $cta_micro ); ?></p>
		</div>
		<ul class="fl-mono fl-trust">
			<li>✓ <?php esc_html_e( 'No credit card', 'jcp-core' ); ?></li>
			<li>✓ <?php esc_html_e( 'iPhone + Android', 'jcp-core' ); ?></li>
			<li>✓ <?php esc_html_e( 'Works with CompanyCam', 'jcp-core' ); ?></li>
		</ul>
	</div>
	<div class="fl-hero__stage">
		<img class="fl-hero__photo" src="<?php echo $a( 'assets/campaign/jcp-campaign-hvac-capture.webp' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'HVAC technician photographing a finished condenser install', 'jcp-core' ); ?>" width="1200" height="799" fetchpriority="high">
		<div class="fl-hero__scrim" aria-hidden="true"></div>
		<div class="fl-phone" role="img" aria-label="<?php esc_attr_e( 'Animation: a job photo is read by the AI, written up and goes live', 'jcp-core' ); ?>">
			<div class="fl-phone__screen">
				<div class="fl-scene fl-s1" aria-hidden="true">
					<div class="fl-cam__top"><span>PHOTO</span></div>
					<img class="fl-cam__img" src="<?php echo $a( 'assets/campaign/jcp-campaign-hvac-capture-640.webp' ); // phpcs:ignore ?>" alt="">
					<div class="fl-cam__bar"><span class="fl-shutter"><span></span></span></div>
				</div>
				<div class="fl-scene fl-s2" aria-hidden="true">
					<div class="fl-scan">
						<img src="<?php echo $a( 'assets/campaign/jcp-campaign-hvac-capture-640.webp' ); // phpcs:ignore ?>" alt="">
						<div class="fl-scan__line"></div>
						<div class="fl-scan__box fl-a1"><span><?php esc_html_e( 'AC condenser', 'jcp-core' ); ?></span></div>
						<span class="fl-scan__geo fl-a2"><?php echo $pin; // phpcs:ignore ?> Round Rock, TX · GPS</span>
						<span class="fl-scan__ok fl-a3">✓ <?php esc_html_e( 'No customer info in shot', 'jcp-core' ); ?></span>
					</div>
					<div class="fl-sheet">
						<p class="fl-sheet__h"><?php esc_html_e( 'Reading your photo…', 'jcp-core' ); ?></p>
						<p class="fl-step is-done">✓ <?php esc_html_e( 'Scanning job photos', 'jcp-core' ); ?></p>
						<p class="fl-step is-done">✓ <?php esc_html_e( 'Pinning the job site', 'jcp-core' ); ?></p>
						<p class="fl-step is-busy">◌ <?php esc_html_e( 'Writing the check-in', 'jcp-core' ); ?></p>
					</div>
				</div>
				<div class="fl-scene fl-s3" aria-hidden="true">
					<div class="fl-app__bar"><?php esc_html_e( 'New check-in', 'jcp-core' ); ?></div>
					<div class="fl-app__body">
						<div class="fl-app__img"><img src="<?php echo $a( 'assets/campaign/jcp-campaign-hvac-capture-640.webp' ); // phpcs:ignore ?>" alt=""><span><?php echo $pin; // phpcs:ignore ?> <?php esc_html_e( 'Location added', 'jcp-core' ); ?></span></div>
						<p class="fl-app__title">AC condenser replacement in Round Rock, TX</p>
						<p class="fl-app__text">Swapped out an aging outdoor condenser at a Round Rock home, set the new unit on a level pad and reconnected the refrigerant lines.</p>
						<p class="fl-tags"><span class="t1">Written by JCP</span><span class="t2">Quality checked</span><span class="t3">HVAC</span></p>
						<span class="fl-app__btn"><?php esc_html_e( 'Publish', 'jcp-core' ); ?></span>
					</div>
				</div>
				<div class="fl-scene fl-s4">
					<span class="fl-live__check fl-pulse" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
					<p class="fl-live__h"><?php esc_html_e( 'Your job is live', 'jcp-core' ); ?></p>
					<p class="fl-live__sub">AC condenser replacement in Round Rock, TX</p>
					<ul class="fl-live__rows">
						<li><span><?php esc_html_e( 'Job page', 'jcp-core' ); ?></span><b class="ok"><?php esc_html_e( 'Live', 'jcp-core' ); ?></b></li>
						<li><span><?php esc_html_e( 'Built for search', 'jcp-core' ); ?></span><b class="ok">✓</b></li>
						<li><span><?php esc_html_e( 'Google Business Profile', 'jcp-core' ); ?></span><b class="ok">✓</b></li>
						<li><span><?php esc_html_e( 'Share link', 'jcp-core' ); ?></span><b class="coral"><?php esc_html_e( 'Copy', 'jcp-core' ); ?></b></li>
					</ul>
				</div>
			</div>
		</div>
		<div class="fl-chip fl-chip--l1 fl-o1"><p class="fl-mono"><?php esc_html_e( 'Google search', 'jcp-core' ); ?></p><p class="fl-chip__link">AC condenser replacement in Round Rock, TX</p></div>
		<div class="fl-chip fl-chip--l2 fl-o2"><p class="fl-mono"><?php esc_html_e( 'AI answer', 'jcp-core' ); ?></p><p>"Rivera Home Services has a verified AC replacement in Round Rock this week…"</p></div>
		<div class="fl-chip fl-chip--r1 fl-o3"><p class="fl-mono"><?php esc_html_e( 'Maps', 'jcp-core' ); ?></p><p class="fl-chip__b"><?php echo $pin; // phpcs:ignore ?> <?php esc_html_e( 'Pinned where it happened', 'jcp-core' ); ?></p></div>
		<div class="fl-chip fl-chip--r2 fl-o4"><p class="fl-mono"><?php esc_html_e( 'Your job page', 'jcp-core' ); ?></p><p class="fl-chip__b"><?php esc_html_e( 'Live · share link ready', 'jcp-core' ); ?></p></div>
		<p class="fl-mono fl-sample"><?php esc_html_e( 'Sample job', 'jcp-core' ); ?></p>
	</div>
</section>

<!-- Trades -->
<section class="fl-trades" aria-label="<?php esc_attr_e( 'Trades', 'jcp-core' ); ?>">
	<div class="fl-wrap fl-trades__head"><p class="fl-mono"><?php esc_html_e( 'Built for every trade that takes job photos', 'jcp-core' ); ?></p><p class="fl-muted"><?php esc_html_e( 'Sample photos', 'jcp-core' ); ?></p></div>
	<div class="fl-marquee">
		<div class="fl-marquee__track">
			<?php for ( $pass = 0; $pass < 2; $pass++ ) : ?>
				<?php foreach ( $trades as $t ) : ?>
					<div class="fl-tile"<?php echo $pass ? ' aria-hidden="true"' : ''; ?>><img src="<?php echo $a( $t[1] ); // phpcs:ignore ?>" alt="<?php echo $pass ? '' : esc_attr( $t[0] . ' job' ); ?>" loading="lazy" style="object-position: <?php echo esc_attr( $t[2] ); ?>"><span class="fl-mono"><?php echo esc_html( $t[0] ); ?></span></div>
				<?php endforeach; ?>
			<?php endfor; ?>
		</div>
	</div>
</section>

<!-- How -->
<section class="fl-sec" id="how">
	<div class="fl-wrap">
		<div class="fl-head">
			<h2 class="fl-d fl-h2"><?php esc_html_e( 'One photo.', 'jcp-core' ); ?><br><?php esc_html_e( "That's the whole job.", 'jcp-core' ); ?></h2>
			<p class="fl-lead"><?php esc_html_e( 'No typing, no posting, no marketing degree. Your crew snaps the finished job like they already do. JobCapturePro handles everything after that.', 'jcp-core' ); ?></p>
		</div>
		<ol class="fl-steps">
			<li><p class="fl-d fl-num fl-num--o">01</p><p class="fl-mono fl-muted"><?php esc_html_e( 'On the job', 'jcp-core' ); ?></p><h3 class="fl-d fl-h3"><?php esc_html_e( 'Snap it', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'Before you pack up the truck. One photo or a few.', 'jcp-core' ); ?></p></li>
			<li><p class="fl-d fl-num fl-num--o">02</p><p class="fl-mono fl-muted"><?php esc_html_e( 'Automatic', 'jcp-core' ); ?></p><h3 class="fl-d fl-h3"><?php esc_html_e( 'The AI writes it up', 'jcp-core' ); ?></h3><p><?php esc_html_e( "It figures out the job and the location, writes it for search and checks it's safe to post.", 'jcp-core' ); ?></p></li>
			<li><p class="fl-d fl-num">03</p><p class="fl-mono fl-muted"><?php esc_html_e( 'Online', 'jcp-core' ); ?></p><h3 class="fl-d fl-h3"><?php esc_html_e( 'Homeowners find it', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'A real job in a real town, on pages built for Google, Maps and AI search.', 'jcp-core' ); ?></p></li>
		</ol>
	</div>
</section>

<!-- X-ray -->
<section class="fl-sec fl-dark">
	<div class="fl-wrap">
		<p class="fl-mono fl-eyebrow-d"><?php esc_html_e( 'The intelligence', 'jcp-core' ); ?></p>
		<h2 class="fl-d fl-h2 fl-h2--wide"><?php esc_html_e( 'You see a water heater.', 'jcp-core' ); ?><br><?php esc_html_e( 'Google sees a reason to', 'jcp-core' ); ?> <span class="fl-coral"><?php esc_html_e( 'rank you.', 'jcp-core' ); ?></span></h2>
		<div class="fl-xray">
			<figure class="fl-xray__img">
				<img src="<?php echo $a( 'assets/campaign/jcp-campaign-job-proof.webp' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'Water heater install in a garage with copper lines and an expansion tank', 'jcp-core' ); ?>" width="1200" height="799">
				<span class="fl-box fl-box--main"><span class="fl-mono"><?php esc_html_e( 'Water heater · new', 'jcp-core' ); ?></span></span>
				<span class="fl-box fl-box--tank"><span class="fl-mono"><?php esc_html_e( 'Expansion tank', 'jcp-core' ); ?></span></span>
				<span class="fl-box fl-box--skip"><span class="fl-mono"><?php esc_html_e( 'Not the job', 'jcp-core' ); ?></span></span>
				<span class="fl-geo fl-mono"><?php echo $pin; // phpcs:ignore ?> Cedar Park, TX 78613 · GPS</span>
				<figcaption class="fl-sr"><?php esc_html_e( 'Sample job', 'jcp-core' ); ?></figcaption>
			</figure>
			<dl class="fl-spec">
				<div><dt class="fl-mono"><?php esc_html_e( 'Page title', 'jcp-core' ); ?></dt><dd><strong>Water heater replacement in Cedar Park, TX</strong></dd></div>
				<div><dt class="fl-mono"><?php esc_html_e( 'Write-up', 'jcp-core' ); ?></dt><dd>Replaced an aging tank water heater in a Cedar Park garage, re-ran the copper supply lines and added a thermal expansion tank.</dd></div>
				<div><dt class="fl-mono"><?php esc_html_e( 'Image file', 'jcp-core' ); ?></dt><dd class="fl-code">water-heater-replacement-cedar-park-tx.webp</dd></div>
				<div><dt class="fl-mono"><?php esc_html_e( 'Alt text', 'jcp-core' ); ?></dt><dd>New water heater with copper lines and expansion tank, Cedar Park, TX</dd></div>
				<div><dt class="fl-mono"><?php esc_html_e( 'Schema', 'jcp-core' ); ?></dt><dd class="fl-code">{ "@type": "Service", "areaServed": "Cedar Park, TX", "provider": "Rivera Home Services" }</dd></div>
				<p class="fl-spec__note"><?php esc_html_e( 'A photo in your camera roll tells Google nothing.', 'jcp-core' ); ?> <strong><?php esc_html_e( 'This tells Google and AI assistants exactly what you did, where and when.', 'jcp-core' ); ?></strong></p>
			</dl>
		</div>
		<div class="fl-held">
			<div class="fl-held__img"><img src="<?php echo $a( 'assets/campaign/jobs/roofing.webp' ); // phpcs:ignore ?>" alt="<?php esc_attr_e( 'Roofers on a steep roof', 'jcp-core' ); ?>" loading="lazy"><span class="fl-mono"><?php esc_html_e( 'Held back · no visible tie-off', 'jcp-core' ); ?></span></div>
			<div><h3 class="fl-d fl-h3 fl-h3--lg"><?php esc_html_e( 'And it knows what', 'jcp-core' ); ?> <span class="fl-coral"><?php esc_html_e( 'not', 'jcp-core' ); ?></span> <?php esc_html_e( 'to post.', 'jcp-core' ); ?></h3><p><?php esc_html_e( "Every photo is checked first: unsafe work, customer details and paperwork, near-duplicates and photos that aren't the job stay off the internet.", 'jcp-core' ); ?></p></div>
		</div>
	</div>
</section>

<!-- Where -->
<section class="fl-sec fl-concrete">
	<div class="fl-wrap">
		<div class="fl-head">
			<h2 class="fl-d fl-h2"><?php esc_html_e( 'Where homeowners', 'jcp-core' ); ?><br><?php esc_html_e( 'look now.', 'jcp-core' ); ?></h2>
			<p class="fl-lead"><?php esc_html_e( "Google, Maps and AI assistants all reward the same thing: proof you really do the work, right here, recently. Generic blog posts don't cut it anymore.", 'jcp-core' ); ?></p>
		</div>
		<div class="fl-where">
			<div class="fl-card">
				<p class="fl-mono fl-muted">01 · <?php esc_html_e( 'Google search', 'jcp-core' ); ?></p>
				<p class="fl-q">water heater replacement cedar park</p>
				<p class="fl-serp-url">jobcapturepro.com › rivera-home</p>
				<p class="fl-serp-t">Water heater replacement in Cedar Park, TX</p>
				<p class="fl-serp-d">Replaced an aging tank water heater in a Cedar Park garage…</p>
			</div>
			<div class="fl-card">
				<p class="fl-mono fl-muted">02 · <?php esc_html_e( 'Google Maps', 'jcp-core' ); ?></p>
				<svg viewBox="0 0 300 130" width="100%" height="130" role="img" aria-label="<?php esc_attr_e( 'Map with job pins spread across a service area', 'jcp-core' ); ?>" class="fl-map"><path d="M0 90 C60 70 110 110 180 86 S270 60 300 68" stroke="#fff" stroke-width="9" fill="none"/><path d="M100 0 L124 130" stroke="#fff" stroke-width="7"/><path d="M222 0 C214 44 236 90 226 130" stroke="#cfe0f4" stroke-width="14" fill="none"/><circle cx="50" cy="52" r="7" fill="#ff5036" stroke="#fff" stroke-width="2"/><circle cx="150" cy="42" r="7" fill="#ff5036" stroke="#fff" stroke-width="2"/><circle cx="178" cy="104" r="7" fill="#ff5036" stroke="#fff" stroke-width="2"/><circle cx="256" cy="94" r="7" fill="#ff5036" stroke="#fff" stroke-width="2"/><circle cx="80" cy="104" r="7" fill="#ff5036" stroke="#fff" stroke-width="2"/><circle cx="264" cy="34" r="7" fill="#ff5036" stroke="#fff" stroke-width="2"/><circle cx="118" cy="80" r="12" fill="#ff5036" stroke="#fff" stroke-width="3"/></svg>
				<p class="fl-small"><?php esc_html_e( 'Every job pinned where it happened. Your service area fills up, street by street.', 'jcp-core' ); ?></p>
			</div>
			<div class="fl-card fl-card--dark">
				<p class="fl-mono"><?php esc_html_e( '03 · AI assistants', 'jcp-core' ); ?></p>
				<p class="fl-bub fl-bub--me">Who's good for water heater replacement near Cedar Park?</p>
				<p class="fl-bub">Rivera Home Services has recent, verified water heater jobs in Cedar Park, with photos…</p>
				<p class="fl-mono fl-src"><?php esc_html_e( 'Source · jobcapturepro.com', 'jcp-core' ); ?></p>
			</div>
		</div>
		<p class="fl-fine"><?php esc_html_e( 'Illustrations with a sample business. JobCapturePro is built to help you get found; nobody can guarantee rankings.', 'jcp-core' ); ?></p>
	</div>
</section>

<!-- Proof -->
<section class="fl-sec fl-dark" id="proof">
	<div class="fl-wrap fl-proof">
		<div class="fl-proof__l">
			<p class="fl-mono fl-eyebrow-d"><?php esc_html_e( 'Real Google Maps results', 'jcp-core' ); ?></p>
			<p class="fl-d fl-big">0%<span class="fl-arrow"> → </span><span class="fl-coral">96%</span></p>
			<p class="fl-lead fl-lead--d"><?php esc_html_e( 'Share of the map where a foundation repair company in Monroe, MI showed up top 3, in about 12 weeks. Each dot is a spot where a homeowner searched.', 'jcp-core' ); ?></p>
			<div class="fl-grids">
				<?php foreach ( [ [ 'before', $before, __( 'Before', 'jcp-core' ) ], [ 'after', $after, __( 'After · 12 weeks', 'jcp-core' ) ] ] as $g ) : ?>
					<figure class="fl-grid fl-grid--<?php echo esc_attr( $g[0] ); ?>">
						<div class="fl-grid__map"><img src="<?php echo $a( 'assets/campaign/lf-map-monroe-640.webp' ); // phpcs:ignore ?>" alt="<?php echo esc_attr( sprintf( /* translators: %s: before or after */ __( 'Map of Monroe, MI, %s', 'jcp-core' ), $g[0] ) ); ?>" loading="lazy"><div class="fl-grid__dots"><?php foreach ( $g[1] as $c ) : ?><i class="d-<?php echo esc_attr( $c ); ?>"></i><?php endforeach; ?></div></div>
						<figcaption class="fl-mono"><?php echo esc_html( $g[2] ); ?></figcaption>
					</figure>
				<?php endforeach; ?>
			</div>
			<p class="fl-fine fl-fine--d"><?php esc_html_e( "One service, one area, one business. Past results don't guarantee future rankings.", 'jcp-core' ); ?></p>
		</div>
		<div class="fl-proof__r">
			<blockquote class="fl-quote fl-quote--big"><p>One of the easiest marketing wins we've had for an HVAC client. Techs already take photos. Now those become GBP updates, website content, social posts, and an on-site review ask. The review flow alone has been worth it.</p><cite class="fl-mono"><b>Peter Bonk</b> · Marketing agency</cite></blockquote>
			<div class="fl-quotes">
				<blockquote class="fl-quote"><p>"Easy to use and really smart. Makes it super simple to turn completed work into useful online content, and the review side is amazing."</p><cite class="fl-mono"><b>Trent Ellison</b> · Home service operator</cite></blockquote>
				<blockquote class="fl-quote"><p>"Awesome. It takes my work site pictures and turns them into a marketing campaign."</p><cite class="fl-mono"><b>Brian Hardy</b> · Contractor</cite></blockquote>
			</div>
		</div>
	</div>
</section>

<!-- Truck -->
<section class="fl-sec">
	<div class="fl-wrap">
		<div class="fl-head">
			<h2 class="fl-d fl-h2"><?php esc_html_e( 'Built for the truck,', 'jcp-core' ); ?><br><?php esc_html_e( 'not the office.', 'jcp-core' ); ?></h2>
			<p class="fl-lead"><?php esc_html_e( 'Not another SEO retainer. Not another app your crew ignores. Just your real work, finally doing your marketing.', 'jcp-core' ); ?></p>
		</div>
		<div class="fl-points">
			<div><p class="fl-mono fl-coral-t"><?php esc_html_e( 'No typing', 'jcp-core' ); ?></p><h3 class="fl-d fl-h3"><?php esc_html_e( 'The AI writes it', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'Your crew takes the photo. The write-up, title and location happen on their own.', 'jcp-core' ); ?></p></div>
			<div><p class="fl-mono fl-coral-t"><?php esc_html_e( 'Nothing to learn', 'jcp-core' ); ?></p><h3 class="fl-d fl-h3"><?php esc_html_e( "It's a camera", 'jcp-core' ); ?></h3><p><?php esc_html_e( "If they can take a picture, they can use it. That's the whole training.", 'jcp-core' ); ?></p></div>
			<div><p class="fl-mono fl-coral-t"><?php esc_html_e( 'Checked first', 'jcp-core' ); ?></p><h3 class="fl-d fl-h3"><?php esc_html_e( 'Nothing embarrassing', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'Unsafe work, customer details and off-topic photos never go public.', 'jcp-core' ); ?></p></div>
			<div><p class="fl-mono fl-coral-t"><?php esc_html_e( 'Integrations', 'jcp-core' ); ?></p><h3 class="fl-d fl-h3"><?php esc_html_e( 'Works with your tools', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'Already on CompanyCam or Housecall Pro? Connect it and finished jobs post themselves.', 'jcp-core' ); ?></p></div>
		</div>
		<div class="fl-logos"><p class="fl-mono"><?php esc_html_e( 'Connects with', 'jcp-core' ); ?></p><img src="<?php echo $a( 'assets/integrations/companycam.svg' ); // phpcs:ignore ?>" alt="CompanyCam" height="26"><img src="<?php echo $a( 'assets/integrations/housecall-pro.svg' ); // phpcs:ignore ?>" alt="Housecall Pro" height="26"><p class="fl-logos__end"><?php esc_html_e( 'Your crew keeps working exactly how they do today.', 'jcp-core' ); ?></p></div>
	</div>
</section>

<!-- Pricing -->
<section class="fl-sec fl-concrete" id="pricing">
	<div class="fl-wrap fl-wrap--narrow">
		<div class="fl-head fl-head--center">
			<p class="fl-mono fl-coral-t"><?php esc_html_e( 'Pricing', 'jcp-core' ); ?></p>
			<h2 class="fl-d fl-h2"><?php echo $free ? esc_html__( 'Start free.', 'jcp-core' ) : esc_html__( 'Try it free.', 'jcp-core' ); ?><br><?php esc_html_e( "Upgrade when it's working.", 'jcp-core' ); ?></h2>
		</div>
		<?php if ( $free ) : ?>
			<div class="fl-plans">
				<div class="fl-plan">
					<div class="fl-plan__top"><p class="fl-d fl-plan__name"><?php esc_html_e( 'Free app', 'jcp-core' ); ?></p><span class="fl-mono fl-pill"><?php esc_html_e( 'No card', 'jcp-core' ); ?></span></div>
					<p class="fl-d fl-plan__price">$0<span><?php esc_html_e( ' forever', 'jcp-core' ); ?></span></p>
					<ul>
						<?php if ( $limit > 0 ) : ?><li><?php echo $chk; // phpcs:ignore ?><?php echo esc_html( sprintf( /* translators: %d: jobs */ __( '%d jobs a month', 'jcp-core' ), $limit ) ); ?></li><?php endif; ?>
						<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'The full AI: write-ups, location, safety and quality checks', 'jcp-core' ); ?></li>
						<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Your public page of verified jobs, built for search', 'jcp-core' ); ?></li>
						<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'A link to share with customers', 'jcp-core' ); ?></li>
					</ul>
					<?php $cta( 'free_pricing_free' ); ?>
				</div>
				<div class="fl-plan fl-plan--dark">
					<div class="fl-plan__top"><p class="fl-d fl-plan__name"><?php esc_html_e( 'Pro', 'jcp-core' ); ?></p><span class="fl-mono fl-pill fl-pill--coral"><?php esc_html_e( 'Set it and forget it', 'jcp-core' ); ?></span></div>
					<?php if ( $pro_price !== '' ) : ?><p class="fl-d fl-plan__price">$<?php echo esc_html( $pro_price ); ?><span><?php esc_html_e( ' /month per location', 'jcp-core' ); ?></span></p><?php endif; ?>
					<ul>
						<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Unlimited jobs', 'jcp-core' ); ?></li>
						<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Every job on your website, Google Business Profile and Facebook', 'jcp-core' ); ?></li>
						<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Connect CompanyCam or Housecall Pro: no app needed', 'jcp-core' ); ?></li>
						<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Review requests, your whole crew, setup help', 'jcp-core' ); ?></li>
					</ul>
					<a class="fl-btn fl-btn--ghost" href="<?php echo esc_url( home_url( '/pricing/' ) ); ?>"><span><?php esc_html_e( 'See Pro', 'jcp-core' ); ?></span><span aria-hidden="true">→</span></a>
				</div>
			</div>
		<?php else : ?>
			<div class="fl-plan fl-plan--dark fl-plan--solo">
				<div class="fl-plan__top"><p class="fl-d fl-plan__name"><?php esc_html_e( '14-day free trial', 'jcp-core' ); ?></p><span class="fl-mono fl-pill fl-pill--coral"><?php esc_html_e( 'No credit card', 'jcp-core' ); ?></span></div>
				<ul>
					<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'The full AI: write-ups, location, safety and quality checks', 'jcp-core' ); ?></li>
					<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Jobs on your Google Business Profile, social and your website', 'jcp-core' ); ?></li>
					<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Connect CompanyCam or Housecall Pro', 'jcp-core' ); ?></li>
					<li><?php echo $chk; // phpcs:ignore ?><?php esc_html_e( 'Review requests and your whole crew', 'jcp-core' ); ?></li>
				</ul>
				<div class="fl-plan__ctas"><?php $cta( 'free_pricing_trial' ); ?><a class="fl-textlink" href="<?php echo esc_url( home_url( '/pricing/' ) ); ?>"><?php esc_html_e( 'See plans and pricing →', 'jcp-core' ); ?></a></div>
			</div>
		<?php endif; ?>
	</div>
</section>

<!-- FAQ -->
<section class="fl-sec">
	<div class="fl-wrap fl-faq">
		<h2 class="fl-d fl-h2 fl-h2--sm"><?php esc_html_e( 'Straight', 'jcp-core' ); ?><br><?php esc_html_e( 'answers.', 'jcp-core' ); ?></h2>
		<div class="fl-faq__grid">
			<?php if ( $free ) : ?>
				<div><h3><?php esc_html_e( 'Is it really free?', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'Yes. No credit card and no time limit. Go past the monthly limit and extra jobs wait until next month or until you upgrade.', 'jcp-core' ); ?></p></div>
			<?php else : ?>
				<div><h3><?php esc_html_e( 'How does the trial work?', 'jcp-core' ); ?></h3><p><?php esc_html_e( '14 days, everything included, no credit card. Pick a plan when you see it working.', 'jcp-core' ); ?></p></div>
			<?php endif; ?>
			<div><h3><?php esc_html_e( 'Do I need a website?', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'No. Jobs can post to your Google Business Profile and your JobCapturePro page. If you have a WordPress site, they can go there too.', 'jcp-core' ); ?></p></div>
			<div><h3><?php esc_html_e( "Will it post something I don't want?", 'jcp-core' ); ?></h3><p><?php esc_html_e( "Every photo is checked first. Unsafe work, customer details and photos that aren't the job are held back.", 'jcp-core' ); ?></p></div>
			<div><h3><?php esc_html_e( 'Does my crew have to change anything?', 'jcp-core' ); ?></h3><p><?php esc_html_e( 'No. They take photos like they already do, in our app or in CompanyCam or Housecall Pro.', 'jcp-core' ); ?></p></div>
		</div>
	</div>
</section>

<!-- Final -->
<section class="fl-final">
	<img src="<?php echo $a( 'assets/campaign/jobs/tree_service.webp' ); // phpcs:ignore ?>" alt="" loading="lazy">
	<div class="fl-final__in">
		<h2 class="fl-d fl-final__h"><?php esc_html_e( 'Your next job could be', 'jcp-core' ); ?><br><?php esc_html_e( 'online', 'jcp-core' ); ?> <span class="fl-coral"><?php esc_html_e( 'tonight.', 'jcp-core' ); ?></span></h2>
		<?php $cta( 'free_final', 'fl-btn--lg' ); ?>
		<p class="fl-micro fl-micro--d"><?php echo esc_html( $cta_micro ); ?></p>
		<p class="fl-final__link"><?php esc_html_e( 'Already on CompanyCam or a CRM?', 'jcp-core' ); ?> <a href="<?php echo esc_url( jcp_two_path_page_url( 'connect' ) ); ?>" data-tp-track="path" data-tp-path="connect"><?php esc_html_e( 'Connect it instead', 'jcp-core' ); ?></a></p>
		<p class="fl-final__lf"><?php esc_html_e( "Built by LeadsForward: 10+ years helping home-service companies grow, 250K+ leads and $150M+ in client revenue booked. Agency track record, not a promise of results for your business.", 'jcp-core' ); ?></p>
	</div>
</section>
</main>

<footer class="fl-foot"><p>© <?php echo esc_html( gmdate( 'Y' ) ); ?> JobCapturePro · <a href="<?php echo esc_url( home_url( '/privacy-policy/' ) ); ?>"><?php esc_html_e( 'Privacy', 'jcp-core' ); ?></a> · <a href="<?php echo esc_url( home_url( '/terms/' ) ); ?>"><?php esc_html_e( 'Terms', 'jcp-core' ); ?></a></p></footer>

<?php wp_footer(); ?>
</body>
</html>
