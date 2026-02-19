import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth-options";
import { prisma } from "@/lib/prisma";

// No mock orders: return real user orders from the database

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    try {
      // Try to fetch from database
      const orders = await prisma.order.findMany({
        where: {
          userId: parseInt(session.user.id),
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  title: true,
                  images: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      const formattedOrders = orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: parseFloat(order.totalAmount.toString()),
        status: order.status,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          productTitle: item.product.title,
          productImage: Array.isArray(item.product.images) && item.product.images.length > 0
            ? (item.product.images as string[])[0]
            : "/images/placeholder.jpg",
          quantity: item.quantity,
          price: parseFloat(item.price.toString()),
        })),
      }));

      return NextResponse.json(formattedOrders);
    } catch (dbError) {
      console.error("Database error:", dbError);
      return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
    }
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
