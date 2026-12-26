// Shared query-string checks for the API routes, so a typo in a season or game id is
// reported instead of quietly answering with another season's or the whole season's data.

import { NextResponse } from 'next/server';
import { SUPPORTED_SEASONS, DEFAULT_SEASON } from '@/lib/seasons-data';
import { SeasonId } from '@/types/football';

export type SeasonResult = { ok: true; season: SeasonId } | { ok: false; response: NextResponse };

export function parseSeason(searchParams: URLSearchParams): SeasonResult {
  const raw = searchParams.get('season');
  if (!raw) return { ok: true, season: DEFAULT_SEASON };
  if ((SUPPORTED_SEASONS as string[]).includes(raw)) return { ok: true, season: raw as SeasonId };
  return {
    ok: false,
    response: NextResponse.json(
      { error: `Unknown season "${raw}"`, supportedSeasons: SUPPORTED_SEASONS },
      { status: 400 },
    ),
  };
}
