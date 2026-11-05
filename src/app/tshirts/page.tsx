import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TshirtStudio from "@/components/customize/TshirtStudio";

export const metadata: Metadata = {
    title: "T-Shirts | CustomizeLK",
    description: "Shop ready-designed T-shirts around Rs. 2,500 or upload your artwork, preview your custom tee and request an order with CustomizeLK.",
};

export default function TshirtsPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 container mx-auto px-4 py-12 md:py-20">
                <p className="mb-6 text-sm text-muted-foreground"><Link href="/" className="hover:underline">Home</Link> / T-Shirts</p>
                <TshirtStudio />
            </main>
            <Footer />
        </div>
    );
}
