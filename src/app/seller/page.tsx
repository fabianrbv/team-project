import Navigation from "@/components/Navigation";
import SellerProfile from "@/components/seller/SellerProfile";
import SellerProducts from "@/components/seller/SellerProducts";
import ProductForm from "@/components/seller/ProductForm";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth-options";

interface SellerProfilePageProps {
  params: Promise<{ id?: string }>;
}

export default async function SellerProfilePage({ params }: SellerProfilePageProps) {
  const { id } = await params;

  let seller: any = null;
  let isOwnProfile = false;

  if (!id || id === "own") {
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      const userId = parseInt(session.user.id as string);
      seller = await prisma.seller.findFirst({ where: { userId }, include: { user: true } });
      isOwnProfile = true;
    }
  } else {
    // try to find seller by id (allow numeric id or slug)
    const sid = parseInt(id);
    if (!Number.isNaN(sid)) {
      seller = await prisma.seller.findUnique({ where: { id: sid }, include: { user: true } });
    }
  }

  if (!seller) {
    // Fallback: minimal placeholder
    seller = {
      id: "",
      businessName: "Unknown Seller",
      bio: "",
      profileImage: "/images/seller-profile.jpg",
      user: { firstName: "", lastName: "", email: "" },
    };
  }

  const products = await prisma.product.findMany({ where: { sellerId: typeof seller.id === 'number' ? seller.id : undefined, isActive: true }, take: 50 });

  const mappedProducts = products.map((p) => ({
    id: p.id,
    title: p.title,
    price: Number(p.price.toString()),
    category: p.categoryId ? p.categoryId : undefined,
    description: p.description,
    images: Array.isArray(p.images) ? p.images : ["/images/placeholder.jpg"],
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Navigation />

      <div className="max-w-6xl mx-auto px-6 py-8">
        <SellerProfile seller={seller} isOwnProfile={isOwnProfile} />

        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Products</h2>
            {isOwnProfile && <ProductForm sellerId={String(seller.id ?? "")}/>}
          </div>

          <SellerProducts products={mappedProducts} isOwnProfile={isOwnProfile} />
        </div>
      </div>
    </div>
  );
}
