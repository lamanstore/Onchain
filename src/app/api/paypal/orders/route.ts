import { NextResponse } from 'next/server';
import {
  PAYPAL_CLIENT_ID,
  PAYPAL_CLIENT_SECRET,
  PAYPAL_ENVIRONMENT,
} from 'src/config';
import { PAYPAL_API_URL } from 'src/links';

async function getAccessToken() {
  if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
    throw new Error(
      'Missing PayPal credentials. Set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET.',
    );
  }
  const res = await fetch(`${PAYPAL_API_URL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'en_US',
      Authorization: `Basic ${Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
    cache: 'no-store',
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(
      `Failed to get PayPal access token: ${res.status} ${err}. Env: ${PAYPAL_ENVIRONMENT}`,
    );
  }
  const json = await res.json();
  return json.access_token as string;
}

export async function POST(request: Request) {
  try {
    const accessToken = await getAccessToken();
    const order = await request.json();

    const res = await fetch(`${PAYPAL_API_URL}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(order),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: err }, { status: res.status });
    }

    const data = await res.json();
    const approvalUrl = (data.links || []).find(
      (l: { rel: string; href: string }) => l.rel === 'approve',
    )?.href;
    return NextResponse.json({ orderId: data.id, approvalUrl });
  } catch (e: unknown) {
    return NextResponse.json(
      { error: (e as Error)?.message || 'Failed to create PayPal order' },
      { status: 500 },
    );
  }
}
