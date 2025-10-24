import { NextRequest, NextResponse } from 'next/server';

// Mock analytics summary data
const mockSummaryData = {
  data: {
    viewsOverTime: [
      { date: '2024-01-01', views: 120, inquiries: 8 },
      { date: '2024-01-02', views: 145, inquiries: 12 },
      { date: '2024-01-03', views: 168, inquiries: 15 },
      { date: '2024-01-04', views: 189, inquiries: 18 },
      { date: '2024-01-05', views: 210, inquiries: 22 },
      { date: '2024-01-06', views: 235, inquiries: 25 },
      { date: '2024-01-07', views: 267, inquiries: 28 },
      { date: '2024-01-08', views: 289, inquiries: 32 },
      { date: '2024-01-09', views: 312, inquiries: 35 },
      { date: '2024-01-10', views: 334, inquiries: 38 },
      { date: '2024-01-11', views: 356, inquiries: 42 },
      { date: '2024-01-12', views: 378, inquiries: 45 },
      { date: '2024-01-13', views: 401, inquiries: 48 },
      { date: '2024-01-14', views: 423, inquiries: 52 },
      { date: '2024-01-15', views: 445, inquiries: 55 },
      { date: '2024-01-16', views: 467, inquiries: 58 },
      { date: '2024-01-17', views: 489, inquiries: 62 },
      { date: '2024-01-18', views: 512, inquiries: 65 },
      { date: '2024-01-19', views: 534, inquiries: 68 },
      { date: '2024-01-20', views: 556, inquiries: 72 },
      { date: '2024-01-21', views: 578, inquiries: 75 },
      { date: '2024-01-22', views: 601, inquiries: 78 },
      { date: '2024-01-23', views: 623, inquiries: 82 },
      { date: '2024-01-24', views: 645, inquiries: 85 },
      { date: '2024-01-25', views: 667, inquiries: 88 },
      { date: '2024-01-26', views: 689, inquiries: 92 },
      { date: '2024-01-27', views: 712, inquiries: 95 },
      { date: '2024-01-28', views: 734, inquiries: 98 },
      { date: '2024-01-29', views: 756, inquiries: 102 },
      { date: '2024-01-30', views: 778, inquiries: 105 }
    ],
    propertyTypes: [
      { type: 'Apartment', count: 8 },
      { type: 'House', count: 5 },
      { type: 'Villa', count: 2 },
      { type: 'Commercial', count: 3 },
      { type: 'Land', count: 2 }
    ],
    topProperties: [
      { id: 1, title: 'Modern Apartment in Masaki', views: 245, inquiries: 18 },
      { id: 2, title: 'Beachfront Villa in Msasani', views: 198, inquiries: 15 },
      { id: 3, title: 'Commercial Space in City Center', views: 167, inquiries: 12 },
      { id: 4, title: 'Family House in Mikocheni', views: 145, inquiries: 10 },
      { id: 5, title: 'Luxury Penthouse in Kinondoni', views: 123, inquiries: 8 }
    ],
    monthlyPerformance: [
      { month: 'Aug', listings: 3, views: 450, inquiries: 25 },
      { month: 'Sep', listings: 5, views: 680, inquiries: 42 },
      { month: 'Oct', listings: 7, views: 920, inquiries: 58 },
      { month: 'Nov', listings: 9, views: 1150, inquiries: 75 },
      { month: 'Dec', listings: 12, views: 1420, inquiries: 92 },
      { month: 'Jan', listings: 15, views: 1680, inquiries: 115 }
    ]
  }
};

export async function GET(request: NextRequest) {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return NextResponse.json(mockSummaryData);
  } catch (error) {
    console.error('Analytics summary API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics summary' },
      { status: 500 }
    );
  }
}