import { NextRequest, NextResponse } from 'next/server';
import { DeviceProfileNameSchema } from '@core/contracts/project';
import { setDeviceProfileOverride } from '@core/device/profile';
import { HttpError, assertLocalhostRequest } from '@/server/paths';
import { getStudioSettings } from '@/server/projects';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    assertLocalhostRequest(req.headers);
    const settings = await getStudioSettings();
    return NextResponse.json(settings);
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 500;
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    assertLocalhostRequest(req.headers);
    const body = (await req.json()) as { profile?: string };
    const name = DeviceProfileNameSchema.parse(body.profile);
    const updated = await setDeviceProfileOverride(name, process.cwd());
    return NextResponse.json({ profile: updated });
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 400;
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status });
  }
}
