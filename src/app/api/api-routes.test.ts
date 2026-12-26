import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as games } from './games/route';
import { GET as players } from './players/route';
import { GET as analytics } from './analytics/route';
import { getSeasonGames, SUPPORTED_SEASONS } from '@/lib/seasons-data';

const req = (path: string) => new NextRequest(`http://localhost${path}`);

describe('season parameter', () => {
  it.each([
    ['games', games],
    ['players', players],
    ['analytics', analytics],
  ])('%s rejects an unknown season instead of answering with 2025-26', async (_name, handler) => {
    const res = await handler(req('/api/x?season=2099'));
    expect(res.status).toBe(400);
    expect((await res.json()).supportedSeasons).toEqual(SUPPORTED_SEASONS);
  });

  it('defaults to the current season when none is given', async () => {
    const body = await (await games(req('/api/games'))).json();
    expect(body.seasonId).toBe('2025-2026');
  });

  it('serves each supported season', async () => {
    for (const s of SUPPORTED_SEASONS) {
      const res = await players(req(`/api/players?season=${s}`));
      expect(res.status).toBe(200);
      expect((await res.json()).seasonId).toBe(s);
    }
  });
});

describe('analytics', () => {
  it('returns 404 for an unknown game instead of the whole season', async () => {
    const res = await analytics(req('/api/analytics?gameId=nope'));
    expect(res.status).toBe(404);
  });

  it('counts only the chosen game', async () => {
    const game = getSeasonGames('2025-2026')[0];
    const body = await (await analytics(req(`/api/analytics?gameId=${game.id}`))).json();
    expect(body.totalPlaysSampled).toBe(game.plays.length);
  });

  it('uses the requested season', async () => {
    const plays = getSeasonGames('2024-2025').flatMap(g => g.plays).length;
    const body = await (await analytics(req('/api/analytics?season=2024-2025'))).json();
    expect(body.season).toBe('2024-2025');
    expect(body.totalPlaysSampled).toBe(plays);
  });

  it('never reports NaN percentages', async () => {
    const text = await (await analytics(req('/api/analytics'))).text();
    expect(text).not.toContain('NaN');
    expect(text).not.toContain('null,"successRatePct"');
  });
});
