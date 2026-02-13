import { getServerSession } from 'next-auth/next';
import { NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import NetWorth from '../../../models/NetWorth';
import { authOptions } from '../../../lib/authOptions';

export async function GET(request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    
    let netWorth = await NetWorth.findOne({ userId: session.user.id });
    
    if (!netWorth) {
      // Create default net worth record if doesn't exist
      netWorth = await NetWorth.create({
        userId: session.user.id,
        bankBalance: 200000,
        investments: 500000,
        property: 1200000,
        otherAssets: 50000,
        totalLiabilities: 250000,
        goalAmount: 5000000,
        yearsToGoal: 10,
        expectedAnnualGrowth: 7,
        inflationRate: 6
      });
    }

    return NextResponse.json(netWorth);
  } catch (error) {
    console.error('Error fetching net worth:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    await dbConnect();

    // Validate required fields
    const requiredFields = ['bankBalance', 'investments', 'property', 'otherAssets', 'totalLiabilities', 'goalAmount', 'yearsToGoal', 'expectedAnnualGrowth', 'inflationRate'];
    for (const field of requiredFields) {
      if (typeof body[field] === 'undefined') {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 });
      }
    }

    // Update or create net worth record
    const netWorth = await NetWorth.findOneAndUpdate(
      { userId: session.user.id },
      {
        ...body,
        userId: session.user.id
      },
      { 
        new: true, 
        upsert: true,
        setDefaultsOnInsert: true 
      }
    );

    return NextResponse.json(netWorth);
  } catch (error) {
    console.error('Error updating net worth:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}