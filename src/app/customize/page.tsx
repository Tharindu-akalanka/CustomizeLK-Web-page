import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CustomizationStudio from "@/components/customize/CustomizationStudio";

export const metadata: Metadata = {
    title: "Customize Shoes & T-Shirts | CustomizeLK",
    description: "Upload your artwork and preview custom Nike Air Force 1 shoes or T-shirts. Choose your placement and request your custom order.",
};

export default function CustomizePage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 container mx-auto px-4 py-10 md:py-16">
                <CustomizationStudio />
            </main>
            <Footer />
        </div>
    );
}
