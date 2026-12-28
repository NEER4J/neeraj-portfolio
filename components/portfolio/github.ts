export type ContribDay = { date: string; count: number; level: number };

// The last year of contributions, from the public jogruber proxy (no key needed, and it allows browsers). The build
// asks once, so the grid is in the HTML; then each visitor's browser asks again (activity.tsx), so it's always current.
// Fails soft to an empty list.
export async function getContributions(user: string): Promise<ContribDay[]> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${user}?y=last`,
      { signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) return [];
    const json = (await res.json()) as { contributions?: ContribDay[] };
    return json.contributions ?? [];
  } catch {
    return [];
  }
}
