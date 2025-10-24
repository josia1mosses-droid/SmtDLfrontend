import { NextRequest, NextResponse } from 'next/server';

// Mock agent analytics data
const mockAgentData = {
  data: {
    totalListings: 20,
    activeListings: 15,
    totalViews: 778,
    totalInquiries: 105,
    monthlyViews: 168,
    monthlyInquiries: 13,
    conversionRate: 4.2,
    avgResponseTime: 2.5
  }
};

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return NextResponse.json(mockAgentData);
  } catch (error) {
    console.error('Agent analytics API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch agent analytics' },
      { status: 500 }
    );
  }
}