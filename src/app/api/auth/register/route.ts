import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/app/lib/users/actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, userType, bio } = body;

    const result = await createUser(name, email, password, userType, bio);

    if (result.success) {
      return NextResponse.json({ message: result.message, userId: result.userId });
    }

    return NextResponse.json({ error: result.message }, { status: 400 });
  } catch (err) {
    console.error("register error:", err);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}
