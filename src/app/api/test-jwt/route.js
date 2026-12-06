import { NextResponse } from 'next/server';
import { getUserToken } from '@/lib/auth-token';

export async function GET() {
  try {
    const token = await getUserToken();

    if (!token) {
      return NextResponse.json(
        { message: 'JWT token not found. Please login first.' },
        { status: 401 }
      );
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/auth-test`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      }
    );

    const responseText = await res.text();

    console.log('Backend Status:', res.status);
    console.log('Backend Response:', responseText);

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        {
          message: 'Backend returned HTML instead of JSON',
          status: res.status,
          response: responseText.slice(0, 500),
        },
        { status: 500 }
      );
    }

    return NextResponse.json(data, {
      status: res.status,
    });

  } catch (error) {
    console.error('JWT test error:', error);

    return NextResponse.json(
      { message: 'JWT test failed' },
      { status: 500 }
    );
  }
}
