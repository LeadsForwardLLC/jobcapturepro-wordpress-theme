<?php
/**
 * /free-app/ app path.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

$surface    = 'free_app';
$trial      = jcp_two_path_trial_url( 'two_path_free_app' );
$show_trial = ! jcp_two_path_free_tier_live();
$price      = jcp_two_path_price_line();
$campaign   = trailingslashit( get_template_directory_uri() ) . 'assets/campaign/';
$photo      = $campaign . 'jcp-campaign-job-proof-640.webp';
$photo_360  = $campaign . 'jcp-campaign-job-proof-360.webp';
?><!DOCTYPE html>
<html <?php language_attributes(); ?> class="tp-pending" data-jcp-lp-variant="two_path_free_app">
<head>
	<?php jcp_two_path_head( __( 'Get the app', 'jcp-core' ) . ' · JobCapturePro', $surface ); ?>
</head>
<body <?php jcp_two_path_body_open( $surface ); ?>>
<?php wp_body_open(); ?>
<?php jcp_two_path_brandbar( $show_trial, $trial ); ?>
<main id="tp-main" class="ps-main jcp-marketing">
	<section class="jcp-section ps-hero">
		<div class="jcp-container">
			<p class="ps-eyebrow"><?php echo esc_html( jcp_two_path_app_cta_label() ); ?></p>
			<h1 class="ps-hero__title"><?php esc_html_e( "Take the picture. We'll do the rest.", 'jcp-core' ); ?></h1>
			<p class="ps-hero__sub"><?php echo esc_html( jcp_two_path_app_subcopy() ); ?></p>
			<?php if ( $price !== '' ) : ?>
				<p class="ps-micro"><?php echo esc_html( $price ); ?></p>
			<?php endif; ?>

			<div class="tp-only-mobile">
				<p class="tp-store-single tp-only-ios"><?php jcp_two_path_store_badge( 'ios', jcp_two_path_ios_url( $surface ), 'free_app_mobile', jcp_two_path_app_cta_label() ); ?></p>
				<p class="tp-store-single tp-only-android"><?php jcp_two_path_store_badge( 'android', jcp_two_path_play_url( $surface ), 'free_app_mobile', jcp_two_path_app_cta_label() ); ?></p>
			</div>
			<div class="tp-only-desktop">
				<?php jcp_two_path_store_qrs(); ?>
				<?php jcp_two_path_both_badges( $surface, 'free_app_desktop' ); ?>
			</div>
			<?php if ( $show_trial ) : ?>
				<p class="ps-section-cta">
					<a class="btn btn-primary ps-btn-xl" href="<?php echo esc_url( $trial ); ?>" data-tp-track="trial" data-tp-placement="free_app"><?php esc_html_e( 'Start My Free 14-Day Trial →', 'jcp-core' ); ?></a>
					<span class="ps-micro"><?php esc_html_e( 'No credit card required', 'jcp-core' ); ?></span>
				</p>
			<?php endif; ?>
		</div>
	</section>

	<section class="jcp-section ps-how" aria-labelledby="tp-free-how">
		<div class="jcp-container">
			<header class="ps-section-head">
				<h2 id="tp-free-how" class="ps-section-title"><?php esc_html_e( 'Finish the job. Take photos like normal. JCP puts them to work.', 'jcp-core' ); ?></h2>
			</header>
			<div class="tp-how-visual">
				<img src="<?php echo esc_url( $photo ); ?>" srcset="<?php echo esc_url( $photo_360 ); ?> 360w, <?php echo esc_url( $photo ); ?> 640w" sizes="(max-width: 640px) 360px, 640px" alt="<?php esc_attr_e( 'A finished job photo', 'jcp-core' ); ?>" width="640" height="480" decoding="async" />
				<div class="ps-dir">
					<span class="ps-dir__label"><?php esc_html_e( 'JobCapturePro Directory', 'jcp-core' ); ?></span>
					<article class="ps-dir__card">
						<span class="ps-dir__badge"><?php esc_html_e( 'Active', 'jcp-core' ); ?></span>
						<div class="ps-dir__head">
							<span class="ps-dir__avatar" aria-hidden="true">Y</span>
							<div class="ps-dir__identity">
								<strong><?php esc_html_e( 'Your Company', 'jcp-core' ); ?></strong>
								<span><?php esc_html_e( 'Sample job · Your city', 'jcp-core' ); ?></span>
							</div>
						</div>
						<p class="ps-dir__latest"><?php esc_html_e( 'Water heater replacement. Photos from the finished job.', 'jcp-core' ); ?></p>
					</article>
				</div>
			</div>
			<ol class="ps-how__steps">
				<li>
					<span class="ps-how__num">1</span>
					<h3><?php esc_html_e( 'Snap a photo of the finished job.', 'jcp-core' ); ?></h3>
				</li>
				<li>
					<span class="ps-how__num">2</span>
					<h3><?php esc_html_e( 'JobCapturePro writes it up with the location and service.', 'jcp-core' ); ?></h3>
				</li>
				<li>
					<span class="ps-how__num">3</span>
					<h3><?php esc_html_e( 'It shows up as proof: your public page today; your website, Google profile and social when you’re ready.', 'jcp-core' ); ?></h3>
				</li>
			</ol>
			<p class="ps-section-sub"><?php esc_html_e( 'No website yet? Your jobs can still be found.', 'jcp-core' ); ?></p>
		</div>
	</section>

	<section class="jcp-section ps-final ps-final--navy">
		<div class="jcp-container ps-final__inner">
			<h2 class="ps-final__title"><?php esc_html_e( 'Run a crew and use CompanyCam or a CRM?', 'jcp-core' ); ?></h2>
			<p class="ps-final__sub"><?php esc_html_e( 'Your techs do not become marketers.', 'jcp-core' ); ?></p>
			<a class="btn btn-primary ps-btn-xl" href="<?php echo esc_url( jcp_two_path_page_url( 'connect' ) ); ?>" data-tp-track="path" data-tp-path="integration"><?php esc_html_e( 'Connect it instead', 'jcp-core' ); ?></a>
		</div>
	</section>
</main>
<?php jcp_two_path_footer(); ?>
<?php wp_footer(); ?>
</body>
</html>
