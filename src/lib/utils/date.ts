export function formatDate(timestamp?: number | string): string {
	const value = Number(timestamp);
	if (!Number.isFinite(value)) return '—';

	const hours = (Date.now() - value) / 3_600_000;

	if (hours < 1) {
		const displayMinutes = Math.max(1, Math.floor(hours * 60));
		return `${displayMinutes}m`;
	}

	if (hours < 24) {
		return `${Math.floor(hours)}h`;
	}

	return new Date(value).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	});
}
