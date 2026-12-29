import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  // پاک کردن کوکی
  cookies().delete('admin_session');
  return NextResponse.json({ success: true });
}