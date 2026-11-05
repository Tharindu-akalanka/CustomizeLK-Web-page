import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CustomizationStudio from "@/components/customize/CustomizationStudio";

export const metadata: Metadata = {
    title: "Customize Nike Air Force 1 | CustomizeLK",
    description: "Apply your artwork to a Nike Air Force 1 mockup, design each shoe, download your previews and request a custom order.",
};

export default function CustomizeShoesPage() {
    return <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-10 md:py-16"><CustomizationStudio initialProduct="shoes" /></main>
        <Footer />
    </div>;
}
