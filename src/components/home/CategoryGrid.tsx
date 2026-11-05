import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { getShopProducts } from "@/lib/shop-data";

export default function CategoryGrid() {
    const products = getShopProducts();
    const shoeImage = products.find(p => p.id === "art-20")?.image || "/images/sneakers-men.jpg";
    return (
        <section className="py-16">
            <div className="container mx-auto px-4">
                <p className="mb-2 text-xs uppercase tracking-widest text-primary font-semibold">The CustomizeLK collections</p>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-8">Find your canvas.</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link href="/shop?collection=shoes" className="group relative h-[320px] overflow-hidden rounded-xl bg-muted">
                        <Image src={shoeImage} alt="Hand-painted CustomizeLK shoes" fill className="object-cover transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 768px) 100vw, 33vw" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                        <div className="absolute bottom-6 left-6 right-6 text-white">
                            <h3 className="text-2xl font-bold mb-2">Custom Shoes</h3>
                            <p className="text-sm text-white/80 mb-4">Hand-painted art. Made to stand out.</p>
                            <span className="text-sm font-medium">Shop the collection →</span>
                        </div>
                    </Link>
                    <Link href="/tshirts" className="group relative h-[320px] overflow-hidden rounded-xl bg-zinc-950 text-white p-6">
                        <Image src="/images/tshirts/colour-pop-cat.jpg" alt="Colourful graphic T-shirt" fill className="object-cover opacity-60 transition-transform duration-500 group-hover:scale-105" sizes="(max-width: 768px) 100vw, 33vw" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                        <span className="relative inline-block rounded-full border border-white/25 px-3 py-1 text-xs">New collection</span>
                        <div className="absolute bottom-6 left-6 right-6">
                            <h3 className="text-2xl font-bold mb-2">T-Shirts</h3>
                            <p className="text-sm text-white/70 mb-4">Your next favourite way to wear your style.</p>
                            <span className="text-sm font-medium inline-flex items-center gap-2">Explore T-shirts <ArrowUpRight className="h-4 w-4" /></span>
                        </div>
                    </Link>
                    <Link href="/customize" className="group relative h-[320px] overflow-hidden rounded-xl bg-blue-50 p-6">
                        <Sparkles className="absolute right-8 top-8 h-24 w-24 text-blue-500/50 transition-transform group-hover:rotate-12" strokeWidth={1} aria-hidden="true" />
                        <div className="absolute bottom-6 left-6 right-6">
                            <h3 className="text-2xl font-bold mb-2 text-zinc-950">Custom Studio</h3>
                            <p className="text-sm text-zinc-600 mb-4">Have an idea? Let’s make it yours.</p>
                            <span className="text-sm font-medium text-blue-700">Discover the studio →</span>
                        </div>
                    </Link>
                </div>
            </div>
        </section>
    );
}
