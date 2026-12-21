<?php
/**
 * /start/ front door.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

$surface   = 'start';
$trial     = jcp_two_path_trial_url( 'two_path_start' );
$show_trial = ! jcp_two_path_free_tier_live();
$cfg       = jcp_two_path_config();
$live      = array_filter(
	$cfg['platforms'],
	static function ( $row ) {
		return ! empty( $row['live'] );
	}
);
?><!DOCTYPE html>
<html <?php language_attributes(); ?> class="tp-pending" data-jcp-lp-variant="two_path_start">
<head>
	<?php jcp_two_path_head( __( 'Start', 'jcp-core' ) . ' · JobCapturePro', $surface ); ?>
</head>
<body <?php jcp_two_path_body_open( $surface ); ?>>
<?php wp_body_open(); ?>
<?php jcp_two_path_brandbar( false, $trial ); ?>
<main id="tp-main" class="ps-main jcp-marketing">
	<section class="jcp-section ps-hero">
		<div class="jcp-container">
			<h1 class="ps-hero__title"><?php esc_html_e( 'Turn every finished job into proof that helps win the next one.', 'jcp-core' ); ?></h1>

			<div class="tp-only-mobile">
				<p class="ps-hero__sub"><?php echo esc_html( jcp_two_path_app_subcopy() ); ?></p>
				<p class="tp-store-single tp-only-ios"><?php jcp_two_path_store_badge( 'ios', jcp_two_path_ios_url( $surface ), 'start_mobile', jcp_two_path_app_cta_label() ); ?></p>
				<p class="tp-store-single tp-only-android"><?php jcp_two_path_store_badge( 'android', jcp_two_path_play_url( $surface ), 'start_mobile', jcp_two_path_app_cta_label() ); ?></p>
				<?php $price = jcp_two_path_price_line(); ?>
				<?php if ( $price !== '' ) : ?>
					<p class="ps-micro"><?php echo esc_html( $price ); ?></p>
				<?php endif; ?>
				<?php if ( $show_trial ) : ?>
					<p class="ps-section-cta">
						<a class="btn btn-primary ps-btn-xl" href="<?php echo esc_url( $trial ); ?>" data-tp-track="trial" data-tp-placement="start_mobile"><?php esc_html_e( 'Start My Free 14-Day Trial →', 'jcp-core' ); ?></a>
						<span class="ps-micro"><?php esc_html_e( 'No credit card required', 'jcp-core' ); ?></span>
					</p>
				<?php endif; ?>
				<p class="tp-text-link">
					<a href="<?php echo esc_url( jcp_two_path_page_url( 'connect' ) ); ?>" data-tp-track="path" data-tp-path="integration"><?php esc_html_e( 'Already use CompanyCam or a CRM? Connect it instead', 'jcp-core' ); ?></a>
				</p>
			</div>

			<div class="tp-choice-grid tp-only-desktop">
				<article class="tp-card">
					<h2><?php esc_html_e( 'Use the app', 'jcp-core' ); ?></h2>
					<p><?php esc_html_e( 'Snap a photo on the job. We write it up and publish it.', 'jcp-core' ); ?></p>
					<?php jcp_two_path_store_qrs(); ?>
					<?php jcp_two_path_both_badges( $surface, 'start_desktop' ); ?>
					<?php if ( $show_trial ) : ?>
						<p class="tp-text-link">
							<a href="<?php echo esc_url( $trial ); ?>" data-tp-track="trial" data-tp-placement="start_desktop_app"><?php esc_html_e( 'Start My Free 14-Day Trial →', 'jcp-core' ); ?></a>
							<span class="ps-micro"><?php esc_html_e( 'No credit card required', 'jcp-core' ); ?></span>
						</p>
					<?php endif; ?>
				</article>
				<article class="tp-card">
					<h2><?php esc_html_e( 'Connect your tools', 'jcp-core' ); ?></h2>
					<p><?php esc_html_e( 'Already shoot jobs in CompanyCam or close them in a CRM? Connect once and finished jobs post themselves.', 'jcp-core' ); ?></p>
					<div class="tp-platform-buttons">
						<?php foreach ( $live as $key => $row ) : ?>
							<a class="btn btn-primary" href="<?php echo esc_url( jcp_two_path_page_url( 'connect', [ 'platform' => $key ] ) ); ?>" data-tp-track="path" data-tp-path="integration" data-tp-platform="<?php echo esc_attr( $key ); ?>"><?php echo esc_html( (string) $row['label'] ); ?></a>
						<?php endforeach; ?>
					</div>
				</article>
			</div>
		</div>
	</section>
	<?php jcp_two_path_proof_blocks(); ?>
</main>
<?php jcp_two_path_footer(); ?>
<?php wp_footer(); ?>
</body>
</html>
