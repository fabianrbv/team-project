"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export type ActionResult = {
  success: boolean;
  message: string;
  errors?: Record<string, { _errors?: string[] } | string[]>;
  userId?: number;
};

export async function createUser(
  name: string,
  email: string,
  password: string,
  userType: "basic" | "seller",
  bio?: string
): Promise<ActionResult> {
  if (!name || !email || !password) {
    return { success: false, message: "Missing required fields" };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, message: "Email already in use" };
  }

  const [firstName, ...rest] = name.trim().split(" ");
  const lastName = rest.join(" ") || "";

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
      },
    });

    // If the user registers as a seller, create a Seller row
    if (userType === "seller") {
      await prisma.seller.create({
        data: {
          userId: user.id,
          businessName: name,
          bio: bio ?? null,
        },
      });
    }

    return { success: true, message: "Account created", userId: user.id };
  } catch (err) {
    console.error("createUser error:", err);
    return { success: false, message: "Failed to create user" };
  }
}

export async function updateUser(
  userId: string,
  data: { name: string; email: string; bio?: string }
): Promise<ActionResult> {
  const [firstName, ...rest] = data.name.trim().split(" ");
  const lastName = rest.join(" ") || "";

  try {
    const updated = await prisma.user.update({
      where: { id: parseInt(userId) },
      data: {
        firstName,
        lastName,
        email: data.email,
      },
    });

    return { success: true, message: "User updated", userId: updated.id };
  } catch (err) {
    console.error("updateUser error:", err);
    return { success: false, message: "Failed to update user" };
  }
}

// Client-side login should use `signIn('credentials', ...)` from next-auth/react.
export async function loginUser(
  _email: string,
  _password: string
): Promise<ActionResult> {
  return { success: false, message: "Use signIn from next-auth on the client" };
}
