import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Lấy query params từ URL
  const searchParams = request.nextUrl.searchParams;
  const name = searchParams.get('name') || 'Anonymous';

  // Tạo đối tượng phản hồi
  const responseData = {
    message: `Hello, ${name}!`
  };

  // Trả về phản hồi JSON
  return NextResponse.json(responseData, { status: 200 });
}

export async function POST(request: NextRequest) {
  try {
    // Phân tích dữ liệu từ body request
    const body = await request.json();

    // Tạo đối tượng phản hồi
    const responseData = {
      message: 'Data received successfully',
      receivedData: body,
      timestamp: new Date().toISOString(),
      method: 'POST',
    };

    // Trả về phản hồi JSON
    return NextResponse.json(responseData, { status: 201 });
  } catch (error) {
    // Xử lý lỗi
    return NextResponse.json(
      { error: 'Invalid JSON data' },
      { status: 400 }
    );
  }
}