"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { PRODUCTS, Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import ProductCompareBar from "@/components/ProductCompareBar";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import SolarexCallToAction from "@/components/SolarexCallToAction";
import { 
  Star, 
  ShieldCheck, 
  Check, 
  ShoppingBag, 
  Zap, 
  SlidersHorizontal, 
  X,
  ChevronDown,
  ArrowRight,
  Scale
} from "lucide-react";

export default function ProductsPage() {
  const { addToCart } = useCart();

  // Filters state
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedCapacity, setSelectedCapacity] = useState<string>("all");
  const [selectedWarranty, setSelectedWarranty] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Compare state (up to 3 products)
  const [compareList, setCompareList] = useState<Product[]>([]);

  const handleToggleCompare = (product: Product) => {
    if (compareList.some((p) => p.id === product.id)) {
      setCompareList(compareList.filter((p) => p.id !== product.id));
    } else {
      if (compareList.length >= 3) {
        alert("You can compare up to 3 products at a time.");
        return;
      }
      setCompareList([...compareList, product]);
    }
  };

  // Filter logic
  const filteredProducts = useMemo(() => {
    let result = [...PRODUCTS];

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (selectedCapacity !== "all") {
      result = result.filter((p) => p.capacity.toLowerCase().includes(selectedCapacity.toLowerCase()));
    }
    if (selectedWarranty !== "all") {
      result = result.filter((p) => p.warranty.includes(selectedWarranty));
    }

    if (sortBy === "price-asc") {
      result.sort((a, b) => a.sellingPrice - b.sellingPrice);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.sellingPrice - a.sellingPrice);
    }

    return result;
  }, [selectedCategory, selectedCapacity, selectedWarranty, sortBy]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedCapacity("all");
    setSelectedWarranty("all");
    setSortBy("featured");
  };

  return (
    <div className="bg-solarex-light min-h-screen font-sans">
      
      {/* Solarex Photographic Page Header with Breadcrumbs */}
      <SolarexPageHeader
        tagline="OFFICIAL FACTORY DIRECT CATALOG"
        title="Tall Tubular & Power Backup"
        highlight="Energy Catalog"
        description="Engineered in Bengaluru for erratic Indian grids. Heavy-duty tall tubular batteries (150AH, 200AH, 220AH Jumbo) and pure sine wave inverters with doorstep HeltronCare warranty."
        breadcrumbs={[{ label: "Products Catalog" }]}
        backgroundImage="/images/corporate/battery-production-line.jpg"
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10">
        
        {/* Top Control Bar */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-100 mb-8 solarex-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Showing <span className="text-[#E31B23] font-black">{filteredProducts.length}</span> Verified Energy Systems
            </div>
            <div className="text-sm font-semibold text-gray-700 mt-0.5">
              Instant Bengaluru & South India Delivery with On-Site Installation Support
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-2 bg-solarex-light hover:bg-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-700 transition"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#E31B23]" />
              <span>Filters ({filteredProducts.length})</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500 hidden sm:inline font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                aria-label="Sort products by"
                className="bg-solarex-light border border-gray-200 rounded-xl px-4 py-2.5 font-bold text-gray-800 text-xs focus:outline-hidden focus:border-[#E31B23]"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main 2-Column E-commerce Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Filter Facet Sidebar (3 Cols) */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs space-y-6 sticky top-24">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-heltron-red" />
                <span>Filter By</span>
              </h3>
              {(selectedCategory !== "all" || selectedCapacity !== "all" || selectedWarranty !== "all") && (
                <button
                  onClick={resetFilters}
                  className="text-[11px] font-semibold text-heltron-red hover:underline"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* Category Facet */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">Category</h4>
              <div className="space-y-2">
                {[
                  { id: "all", label: "All Categories" },
                  { id: "tubular_batteries", label: "Tubular Batteries" },
                  { id: "solar_solutions", label: "Solar Solutions" },
                  { id: "inverters_ups", label: "Inverters & UPS" },
                  { id: "mobility_traction", label: "E-Ride Traction" },
                ].map((cat) => (
                  <label
                    key={cat.id}
                    className="flex items-center gap-2.5 text-xs text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === cat.id}
                      onChange={() => setSelectedCategory(cat.id)}
                      className="accent-heltron-red w-3.5 h-3.5"
                    />
                    <span>{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Battery Capacity Facet */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">Capacity</h4>
              <div className="space-y-2">
                {[
                  { id: "all", label: "Any Capacity" },
                  { id: "100Ah", label: "100 Ah" },
                  { id: "150Ah", label: "150 Ah (Most Popular)" },
                  { id: "200Ah", label: "200 Ah (Heavy Duty)" },
                  { id: "220Ah", label: "220 Ah (Max Life)" },
                ].map((cap) => (
                  <label
                    key={cap.id}
                    className="flex items-center gap-2.5 text-xs text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="capacity"
                      checked={selectedCapacity === cap.id}
                      onChange={() => setSelectedCapacity(cap.id)}
                      className="accent-heltron-red w-3.5 h-3.5"
                    />
                    <span>{cap.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Warranty Facet */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">Warranty</h4>
              <div className="space-y-2">
                {[
                  { id: "all", label: "All Warranties" },
                  { id: "36", label: "36 Months" },
                  { id: "48", label: "48 Months" },
                  { id: "60", label: "60 Months (5 Years)" },
                ].map((warr) => (
                  <label
                    key={warr.id}
                    className="flex items-center gap-2.5 text-xs text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="warranty"
                      checked={selectedWarranty === warr.id}
                      onChange={() => setSelectedWarranty(warr.id)}
                      className="accent-heltron-red w-3.5 h-3.5"
                    />
                    <span>{warr.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Factory Trust Note */}
            <div className="pt-4 border-t border-gray-100 bg-[#FAFBFD] p-3 rounded-xl border border-gray-100 text-[11px] text-gray-600 space-y-1">
              <span className="font-bold text-gray-900 block">Direct From Nelamangala</span>
              <p>100% factory sealed, tested, and dispatched directly from our Bengaluru plant.</p>
            </div>
          </aside>

          {/* Right Column: Clean White E-commerce Grid (9 Cols) */}
          <main className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between text-xs text-gray-500 px-1">
              <span>Showing <strong>{filteredProducts.length}</strong> products</span>
              <span>All products include GST & Doorstep Warranty</span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-200/80 space-y-4">
                <p className="text-gray-600 text-sm">No products found matching your active filters.</p>
                <button
                  onClick={resetFilters}
                  className="bg-heltron-red text-white text-xs font-bold px-5 py-2.5 rounded-lg hover:bg-heltron-red-hover transition"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-gray-200/80 hover:border-gray-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                  >
                    <div>
                      {/* Product Image Area */}
                      <Link href={`/products/${p.slug}`} className="block relative h-52 bg-white p-4 overflow-hidden border-b border-gray-100">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                        {p.badge && (
                          <div className="absolute top-3 left-3 bg-heltron-red text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-sm shadow-xs">
                            {p.badge}
                          </div>
                        )}
                        <div className="absolute top-3 right-3 bg-gray-50 border border-gray-200 text-gray-700 text-[10px] font-bold px-2 py-0.5 rounded-sm">
                          {p.capacity}
                        </div>
                      </Link>

                      {/* Product Metadata */}
                      <div className="p-5 space-y-2.5">
                        {/* Rating & Compare Row */}
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 font-bold px-1.5 py-0.5 rounded-sm text-[10px]">
                            <span>4.8</span>
                            <Star className="w-2.5 h-2.5 fill-emerald-800" />
                            <span className="text-gray-400 font-normal ml-0.5">| 124</span>
                          </div>

                          <label className="flex items-center gap-1.5 text-[11px] text-gray-600 font-bold cursor-pointer select-none hover:text-heltron-red">
                            <input
                              type="checkbox"
                              checked={compareList.some((item) => item.id === p.id)}
                              onChange={() => handleToggleCompare(p)}
                              className="w-3.5 h-3.5 rounded-sm border-gray-300 text-heltron-red focus:ring-heltron-red accent-heltron-red cursor-pointer"
                            />
                            <span>Compare</span>
                          </label>
                        </div>

                        {/* Title */}
                        <Link href={`/products/${p.slug}`}>
                          <h3 className="text-sm font-bold text-gray-900 group-hover:text-heltron-red transition line-clamp-2 leading-snug">
                            {p.name}
                          </h3>
                        </Link>

                        <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                          {p.shortDescription}
                        </p>

                        {/* Specs Highlights */}
                        <div className="pt-2 border-t border-gray-100 space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
                            <ShieldCheck className="w-3.5 h-3.5 text-heltron-red shrink-0" />
                            <span>Warranty: <strong>{p.warranty}</strong></span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-gray-600">
                            <Zap className="w-3.5 h-3.5 text-[#0052CC] shrink-0" />
                            <span>Application: {p.subCategory}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Price and Cart Row (Exact Luminous Card Action) */}
                    <div className="p-5 pt-0">
                      <div className="flex items-baseline justify-between mb-3 pt-3 border-t border-gray-100">
                        <div>
                          <span className="text-xs text-gray-400 line-through mr-1.5">
                            ₹{p.mrp.toLocaleString()}
                          </span>
                          <span className="text-xl font-black text-gray-900">
                            ₹{p.sellingPrice.toLocaleString()}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-sm">
                          {p.discountPercent}% OFF
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => addToCart(p, 1)}
                          className="w-full bg-solarex-light hover:bg-[#E31B23] hover:text-white text-gray-800 border border-gray-200 py-2.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </button>
                        <Link
                          href={`/products/${p.slug}`}
                          className="w-full bg-solarex-slateDark hover:bg-[#E31B23] text-white py-2.5 rounded-xl font-bold text-xs text-center transition shadow-xs"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

        </div>

      </div>

      {/* Floating Product Comparison Bar */}
      <ProductCompareBar
        selectedProducts={compareList}
        onRemoveProduct={(id) => setCompareList(compareList.filter((p) => p.id !== id))}
        onClearAll={() => setCompareList([])}
      />

      {/* Solarex Call To Action Banner */}
      <SolarexCallToAction />
    </div>
  );
}
