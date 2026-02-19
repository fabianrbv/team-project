import { NextRequest, NextResponse } from "next/server";
import { createProduct } from "@/app/lib/products/actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sellerId, data } = body;

    const result = await createProduct(sellerId, data);

    if (result.success) {
      return NextResponse.json({ message: result.message, productId: result.productId });
    }

    return NextResponse.json({ error: result.message }, { status: 400 });
  } catch (err) {
    console.error("products POST error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
