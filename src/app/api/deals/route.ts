import { NextRequest, NextResponse } from 'next/server';
import { getDeals, createDeal } from '@/lib/data';

export async function GET() {
  try {
    const deals = await getDeals();
    return NextResponse.json(deals);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch deals' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const deal = await createDeal(body);
    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create deal' }, { status: 500 });
  }
}
