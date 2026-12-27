<script lang="ts">
	const loadQRCode = () => import('qrcode').then((m) => m.default);

	interface Props {
		value: string;
		scale?: number;
		darkColor?: string;
		lightColor?: string;
	}

	let { value, scale = 4, darkColor = '#000000', lightColor = '#ffffff' }: Props = $props();

	let canvas: HTMLCanvasElement | undefined = $state();

	$effect(() => {
		if (canvas && value) {
			const target = canvas;
			loadQRCode()
				.then((QRCodeLib) =>
					QRCodeLib.toCanvas(target, value, {
						scale: scale,
						color: {
							dark: darkColor,
							light: lightColor
						},
						margin: 2
					})
				)
				.catch(console.error);
		}
	});

	export async function toDataURL(downloadScale?: number): Promise<string | null> {
		if (!value) return null;
		const effectiveScale = downloadScale ?? scale;
		const QRCodeLib = await loadQRCode();
		return QRCodeLib.toDataURL(value, {
			scale: effectiveScale,
			color: {
				dark: darkColor,
				light: lightColor
			},
			margin: 2
		});
	}
</script>

<canvas bind:this={canvas} class="block h-64 w-64"></canvas>
