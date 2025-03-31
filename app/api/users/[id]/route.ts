// app/api/users/[id]/route.ts
import { NextResponse } from 'next/server';
import {prisma} from '@/lib/prisma'; 

export async function DELETE(
  request: Request, 
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    // Kiểm tra xem user có tồn tại không
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return NextResponse.json(
        { message: "User not found" }, 
        { status: 404 }
      );
    }

    // Xóa user
    await prisma.user.delete({
      where: { id: userId }
    });

    return NextResponse.json(
      { message: "User deleted successfully" }, 
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { message: "Failed to delete user" }, 
      { status: 500 }
    );
  }
}