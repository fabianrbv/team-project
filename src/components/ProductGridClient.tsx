"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/contexts/CartContext";
import { useComparison } from "@/contexts/ComparisonContext";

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

export default function ProductGridClient({ products }: { products: ProductDTO[] }) {
  const { addItem } = useCart();
  const { addToCompare, isInCompare, removeFromCompare } = useComparison();
  const [justAdded, setJustAdded] = useState<Record<string | number, boolean>>({});

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [products]);

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [ratingFilter, setRatingFilter] = useState("All");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== "All" && p.category !== categoryFilter) return false;
      if (maxPrice !== "" && p.price > Number(maxPrice)) return false;
      return true;
    });
  }, [products, categoryFilter, maxPrice, ratingFilter]);

  return (
    <div>
      <div className="mb-8 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100 mb-4 transition-colors">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">Category</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700">
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-300 mb-2">Max Price</label>
            <input type="number" value={maxPrice === "" ? "" : String(maxPrice)} onChange={(e) => setMaxPrice(e.target.value === "" ? "" : Number(e.target.value))} placeholder="$500" className="w-full border border-gray-300 dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700" />
          </div>
          <div />
          <div className="flex items-end">
            <button className="w-full bg-amber-600 dark:bg-amber-500 text-white py-2 rounded hover:bg-amber-700 dark:hover:bg-amber-600 transition-colors" onClick={() => { setCategoryFilter("All"); setMaxPrice(""); setRatingFilter("All"); }}>Clear filters</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((product) => (
          <div key={product.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg dark:hover:shadow-gray-900/20 transition-all">
            <div className="h-64 bg-gray-100 dark:bg-gray-700 overflow-hidden flex items-center justify-center">
              <Link href={`/products/${product.id}`} className="w-full h-full block">
                <Image src={product.image} alt={product.title} width={300} height={300} className="w-full h-full object-cover" />
              </Link>
            </div>
            <div className="p-4">
              <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mb-2">{product.category}</p>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2 line-clamp-2"><Link href={`/products/${product.id}`}>{product.title}</Link></h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{product.sellerName}</p>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">${product.price}</span>
                <div className="flex items-center gap-1">
                  <span className="text-yellow-500">★</span>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{product.rating ?? "-"}</span>
                </div>
              </div>
              <div className="flex gap-2 mb-2">
                <button onClick={() => { if (isInCompare(product.id)) removeFromCompare(product.id); else addToCompare({ id: product.id, title: product.title, price: product.price, description: product.sellerName, image: product.image, category: product.category, rating: product.rating ?? 0 }); }} className={`flex-1 py-2 rounded font-semibold transition-colors ${isInCompare(product.id) ? "bg-blue-600 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"}`}>{isInCompare(product.id) ? "✓ Comparing" : "Compare"}</button>
              </div>
              <div className="flex gap-3">
                <Link href={`/products/${product.id}`} className="flex-1">
                  <button className="w-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 py-2 rounded font-semibold">View Details</button>
                </Link>
                <button onClick={() => { addItem({ id: product.id, title: product.title, price: product.price, image: product.image }); setJustAdded((s) => ({ ...s, [product.id]: true })); setTimeout(() => { setJustAdded((s) => { const copy = { ...s }; delete copy[product.id]; return copy; }); }, 900); }} className="w-28 py-2 rounded font-semibold transition-colors bg-amber-600 text-white">Add</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
