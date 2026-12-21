<?php
/**
 * /get-app/ smart store redirect. Fallback stays on the page if the redirect is blocked.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

$surface = 'get_app';
?><!DOCTYPE html>
<html <?php language_attributes(); ?> class="tp-pending" data-jcp-lp-variant="two_path_get_app">
<head>
	<?php jcp_two_path_head( __( 'Get the app', 'jcp-core' ) . ' · JobCapturePro', $surface ); ?>
</head>
<body <?php jcp_two_path_body_open( $surface ); ?>>
<?php wp_body_open(); ?>
<?php jcp_two_path_brandbar( false, '' ); ?>
<main id="tp-main" class="ps-main jcp-marketing">
	<section class="jcp-section ps-hero">
		<div class="jcp-container">
			<h1 class="ps-hero__title"><?php echo esc_html( jcp_two_path_app_cta_label() ); ?></h1>
			<p class="ps-hero__sub"><?php echo esc_html( jcp_two_path_app_subcopy() ); ?></p>
			<?php $price = jcp_two_path_price_line(); ?>
			<?php if ( $price !== '' ) : ?>
				<p class="ps-micro"><?php echo esc_html( $price ); ?></p>
			<?php endif; ?>

			<div class="tp-only-mobile">
				<p class="tp-store-single tp-only-ios"><?php jcp_two_path_store_badge( 'ios', jcp_two_path_ios_url( $surface ), 'get_app_fallback', jcp_two_path_app_cta_label() ); ?></p>
				<p class="tp-store-single tp-only-android"><?php jcp_two_path_store_badge( 'android', jcp_two_path_play_url( $surface ), 'get_app_fallback', jcp_two_path_app_cta_label() ); ?></p>
			</div>
			<div class="tp-only-desktop">
				<p class="ps-section-sub"><?php esc_html_e( 'Open this on your phone to get the app.', 'jcp-core' ); ?></p>
				<?php jcp_two_path_store_qrs(); ?>
				<?php jcp_two_path_both_badges( $surface, 'get_app_desktop' ); ?>
			</div>
		</div>
	</section>
</main>
<?php jcp_two_path_footer(); ?>
<?php wp_footer(); ?>
</body>
</html>
