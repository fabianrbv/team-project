"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export type ProductInput = {
  title: string;
  description: string;
  price: number;
  category: string;
  materials: string;
  dimensions: string;
  weight: string;
  images: string[];
};

export type ActionResult = {
  success: boolean;
  message: string;
  productId?: number;
  errors?: Record<string, string[]>;
};

export async function createProduct(
  _sellerId: string,
  data: ProductInput
): Promise<ActionResult> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, message: "Unauthorized" };
    }

    const userId = parseInt(session.user.id as string);

    // Ensure seller exists for current user; create if missing
    let seller = await prisma.seller.findUnique({ where: { userId } });
    if (!seller) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      const businessName = user ? `${user.firstName} ${user.lastName}`.trim() || user.email : "Seller";
      seller = await prisma.seller.create({
        data: {
          userId,
          businessName,
          bio: null,
        },
      });
    }

    // Find or create category
    let category = await prisma.category.findUnique({ where: { name: data.category } });
    if (!category) {
      category = await prisma.category.create({ data: { name: data.category } });
    }

    const created = await prisma.product.create({
      data: {
        sellerId: seller.id,
        categoryId: category.id,
        title: data.title,
        description: data.description,
        price: new Prisma.Decimal(data.price),
        stockQuantity: 1,
        images: data.images as any,
        materials: data.materials,
        dimensions: data.dimensions,
        weight: data.weight,
        isActive: true,
      },
    });

    return { success: true, message: "Product created", productId: created.id };
  } catch (err) {
    console.error("createProduct error:", err);
    return { success: false, message: "Failed to create product" };
  }
}

export async function updateProduct(
  productId: number,
  data: Partial<ProductInput>
): Promise<ActionResult> {
  try {
    await prisma.product.update({ where: { id: productId }, data: data as any });
    return { success: true, message: "Product updated" };
  } catch (err) {
    console.error("updateProduct error:", err);
    return { success: false, message: "Failed to update product" };
  }
}

export async function deleteProduct(productId: number): Promise<ActionResult> {
  try {
    await prisma.product.delete({ where: { id: productId } });
    return { success: true, message: "Product deleted" };
  } catch (err) {
    console.error("deleteProduct error:", err);
    return { success: false, message: "Failed to delete product" };
  }
}
