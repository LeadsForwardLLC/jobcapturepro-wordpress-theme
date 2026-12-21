<?php
/**
 * /connect/ integration path. Every platform panel is in the HTML; the browser picks one.
 *
 * @package JCP_Core
 */

defined( 'ABSPATH' ) || exit;

$surface = 'connect';
$cfg     = jcp_two_path_config();
$booking = trim( (string) ( $cfg['connect_booking_url'] ?? '' ) );
$logos   = [
	'companycam'    => 'companycam.svg',
	'housecall_pro' => 'housecall-pro.svg',
];
$integ   = trailingslashit( get_template_directory_uri() ) . 'assets/integrations/';

$headlines = [
	'companycam'    => [
		'h1'  => __( 'Your CompanyCam photos, working as proof.', 'jcp-core' ),
		'sub' => __( 'CompanyCam stores the photos. JobCapturePro gets them found: on your website, your Google profile and AI search.', 'jcp-core' ),
	],
	'housecall_pro' => [
		'h1'  => __( 'Housecall Pro closes the job. JobCapturePro turns it into proof.', 'jcp-core' ),
		'sub' => __( 'Your crew already takes the photos. Your techs do not become marketers.', 'jcp-core' ),
	],
];
?><!DOCTYPE html>
<html <?php language_attributes(); ?> class="tp-pending" data-jcp-lp-variant="two_path_connect">
<head>
	<?php jcp_two_path_head( __( 'Connect', 'jcp-core' ) . ' · JobCapturePro', $surface ); ?>
</head>
<body <?php jcp_two_path_body_open( $surface ); ?>>
<?php wp_body_open(); ?>
<?php jcp_two_path_brandbar( true, jcp_two_path_trial_url( 'two_path_connect' ) ); ?>
<main id="tp-main" class="ps-main jcp-marketing">
	<section class="jcp-section ps-hero">
		<div class="jcp-container">
			<div class="tp-platform-picker">
				<p class="ps-eyebrow"><?php esc_html_e( 'Connect your tools', 'jcp-core' ); ?></p>
				<h1 class="ps-hero__title"><?php esc_html_e( 'Turn every finished job into proof that helps win the next one.', 'jcp-core' ); ?></h1>
				<p class="ps-hero__sub"><?php esc_html_e( 'Already shoot jobs in CompanyCam or close them in a CRM? Connect once and finished jobs post themselves.', 'jcp-core' ); ?></p>
				<div class="tp-platform-buttons">
					<?php foreach ( $cfg['platforms'] as $key => $row ) : ?>
						<a class="<?php echo ! empty( $row['live'] ) ? 'btn btn-primary' : 'tp-btn-quiet'; ?>" href="<?php echo esc_url( jcp_two_path_page_url( 'connect', [ 'platform' => $key ] ) ); ?>" data-tp-track="path" data-tp-path="integration" data-tp-platform="<?php echo esc_attr( $key ); ?>">
							<?php echo esc_html( (string) $row['label'] ); ?>
							<?php if ( empty( $row['live'] ) ) : ?>
								<span class="ps-micro"><?php esc_html_e( 'Next', 'jcp-core' ); ?></span>
							<?php endif; ?>
						</a>
					<?php endforeach; ?>
				</div>
			</div>

			<?php foreach ( $cfg['platforms'] as $key => $row ) : ?>
				<?php
				$live    = ! empty( $row['live'] );
				$label   = (string) $row['label'];
				$minutes = isset( $row['setup_minutes'] ) ? (int) $row['setup_minutes'] : 0;
				$trial   = jcp_two_path_trial_url( 'two_path_connect_' . $key );
				$copy    = $headlines[ $key ] ?? [
					'h1'  => sprintf(
						/* translators: %s: platform name */
						__( 'We’re building %s next.', 'jcp-core' ),
						$label
					),
					'sub' => __( 'It is not connected today. You can use the app, or start a trial and we will tell you when this one is ready.', 'jcp-core' ),
				];
				?>
				<div class="tp-platform-panel" data-platform="<?php echo esc_attr( $key ); ?>" hidden>
					<?php if ( isset( $logos[ $key ] ) ) : ?>
						<p class="ps-logo-row"><img class="ps-logo-badge" src="<?php echo esc_url( $integ . $logos[ $key ] ); ?>" alt="<?php echo esc_attr( $label ); ?>" width="160" height="40" decoding="async" /></p>
					<?php endif; ?>
					<h1 class="ps-hero__title"><?php echo esc_html( $copy['h1'] ); ?></h1>
					<p class="ps-hero__sub"><?php echo esc_html( $copy['sub'] ); ?></p>

					<?php if ( $live && $minutes > 0 ) : ?>
						<p class="ps-section-sub">
							<?php
							echo esc_html(
								sprintf(
									/* translators: 1: minutes, 2: platform name */
									__( 'Setup takes about %1$d minutes on a computer. You’ll create a read-only key in %2$s and paste it in. We can do it with you.', 'jcp-core' ),
									$minutes,
									$label
								)
							);
							?>
						</p>
						<?php if ( ! empty( $row['note'] ) ) : ?>
							<p class="ps-micro"><?php echo esc_html( (string) $row['note'] ); ?></p>
						<?php endif; ?>
					<?php else : ?>
						<p class="ps-section-sub"><?php esc_html_e( 'You already paid to create the proof. Then it disappears.', 'jcp-core' ); ?></p>
						<p><a href="<?php echo esc_url( jcp_two_path_page_url( 'free-app' ) ); ?>" data-tp-track="path" data-tp-path="app" data-tp-platform="<?php echo esc_attr( $key ); ?>"><?php echo esc_html( jcp_two_path_app_cta_label() ); ?></a></p>
					<?php endif; ?>

					<div class="tp-only-desktop">
						<p class="ps-section-cta">
							<a class="btn btn-primary ps-btn-xl" href="<?php echo esc_url( $trial ); ?>" data-tp-track="trial" data-tp-action="trial" data-tp-platform="<?php echo esc_attr( $key ); ?>" data-tp-placement="connect_desktop"><?php esc_html_e( 'Start My Free 14-Day Trial →', 'jcp-core' ); ?></a>
							<span class="ps-micro"><?php esc_html_e( 'No credit card required', 'jcp-core' ); ?></span>
						</p>
						<?php if ( $booking !== '' && $live ) : ?>
							<p><a class="tp-btn-quiet" href="<?php echo esc_url( $booking ); ?>" data-tp-track="interest" data-tp-action="booking" data-tp-platform="<?php echo esc_attr( $key ); ?>"><?php esc_html_e( 'Book a 15-minute connection session', 'jcp-core' ); ?></a></p>
						<?php endif; ?>
					</div>

					<div class="tp-only-mobile">
						<p class="ps-section-sub"><?php esc_html_e( 'Connecting works best on a computer.', 'jcp-core' ); ?></p>
						<p>
							<button type="button" class="btn btn-primary" data-tp-share data-tp-platform="<?php echo esc_attr( $key ); ?>"><?php esc_html_e( 'Send this to my computer', 'jcp-core' ); ?></button>
						</p>
						<p>
							<button type="button" class="tp-btn-quiet" data-tp-copy data-tp-platform="<?php echo esc_attr( $key ); ?>"><?php esc_html_e( 'Copy link', 'jcp-core' ); ?></button>
						</p>
						<?php if ( $booking !== '' && $live ) : ?>
							<p><a class="tp-btn-quiet" href="<?php echo esc_url( $booking ); ?>" data-tp-track="interest" data-tp-action="booking" data-tp-platform="<?php echo esc_attr( $key ); ?>"><?php esc_html_e( 'Book a 15-minute connection session', 'jcp-core' ); ?></a></p>
						<?php endif; ?>
						<p class="tp-text-link">
							<a href="<?php echo esc_url( $trial ); ?>" data-tp-track="trial" data-tp-action="trial" data-tp-platform="<?php echo esc_attr( $key ); ?>" data-tp-placement="connect_mobile"><?php esc_html_e( 'Start My Free 14-Day Trial →', 'jcp-core' ); ?></a>
							<span class="ps-micro"><?php esc_html_e( 'No credit card required', 'jcp-core' ); ?></span>
						</p>
						<p class="tp-text-link"><a href="<?php echo esc_url( jcp_two_path_page_url( 'free-app' ) ); ?>" data-tp-track="path" data-tp-path="app"><?php esc_html_e( 'Want to try it on your phone first?', 'jcp-core' ); ?></a></p>
					</div>
				</div>
			<?php endforeach; ?>
		</div>
	</section>
	<?php jcp_two_path_faq(); ?>
</main>
<?php jcp_two_path_footer(); ?>
<?php wp_footer(); ?>
</body>
</html>
