import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// No mock fallbacks: this API returns real data from the database or errors.

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const productId = parseInt(id);

    // Try to fetch from database first
    try {
      const product = await prisma.product.findUnique({
        where: { id: productId },
        include: {
          seller: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          category: true,
          reviews: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
      });

      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }

      // Calculate average rating
      const avgRating = product.reviews.length > 0
        ? product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length
        : 0;

      // Format response
      const formattedProduct = {
        id: product.id,
        title: product.title,
        price: parseFloat(product.price.toString()),
        seller: product.seller.businessName,
        category: product.category?.name || 'Uncategorized',
        description: product.description,
        materials: product.materials || 'Not specified',
        dimensions: product.dimensions || 'Not specified',
        weight: product.weight || 'Not specified',
        images: Array.isArray(product.images) ? product.images as string[] : ['/images/placeholder.jpg'],
        rating: Math.round(avgRating * 10) / 10,
        reviews: product.reviews.map(review => ({
          id: review.id,
          user: `${review.user.firstName} ${review.user.lastName}`,
          rating: review.rating,
          comment: review.comment || '',
          date: new Date(review.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          }),
        })),
      };

      return NextResponse.json(formattedProduct);
    } catch (dbError) {
      console.error('Database error:', dbError);
      return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
    }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (_error) {
    return NextResponse.json(
      { error: 'Error fetching product' },
      { status: 500 }
    );
  }
}
