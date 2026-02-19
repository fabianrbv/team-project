import { NextRequest, NextResponse } from "next/server";
import { updateUser } from "@/app/lib/users/actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, data } = body;

    const result = await updateUser(userId, data);

    if (result.success) {
      return NextResponse.json({ message: result.message, userId: result.userId });
    }

    return NextResponse.json({ error: result.message }, { status: 400 });
  } catch (err) {
    console.error("update user error:", err);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
