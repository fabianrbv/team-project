import Navigation from "@/components/Navigation";
import ProductGridClient from "@/components/ProductGridClient";
import { prisma } from "@/lib/prisma";

type ProductDTO = {
  id: number;
  title: string;
  price: number;
  sellerName: string;
  category: string;
  image: string;
  rating?: number;
  reviews?: number;
};

export default async function BrowsePage() {
  // fetch active products from DB
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { seller: { include: { user: true } }, category: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const dto: ProductDTO[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    price: Number(p.price.toString()),
    sellerName: p.seller?.businessName ?? (p.seller?.user ? `${p.seller.user.firstName} ${p.seller.user.lastName}`.trim() : "Seller"),
    category: p.category?.name ?? "Other",
    image: Array.isArray(p.images) && p.images.length > 0 ? (p.images as string[])[0] : "/images/placeholder.jpg",
    rating: undefined,
    reviews: undefined,
  }));

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors">
      <Navigation />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-2 transition-colors">Explore <span className="text-amber-600 dark:text-amber-400">Handcrafted</span> Products</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-12 transition-colors">Discover unique, artisan-made items from talented creators</p>

        <ProductGridClient products={dto} />
      </main>
    </div>
  );
}
