"use client";

import { useState } from "react";
import { Shirt, Footprints } from "lucide-react";
import { Button } from "@/components/ui/button";
import TshirtStudio from "./TshirtStudio";
import ShoeStudio from "./ShoeStudio";

export default function CustomizationStudio({ initialProduct = "shirts" }: { initialProduct?: "shirts" | "shoes" }) {
    const [product, setProduct] = useState<"shirts" | "shoes">(initialProduct);
    return <div>
        <div className="mb-8 space-y-4">
            <p className="text-sm text-muted-foreground">Your idea, your canvas.</p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">The Custom Studio</h1>
            <div className="flex flex-wrap gap-3" aria-label="Choose what to customize">
                <Button aria-pressed={product === "shirts"} variant={product === "shirts" ? "default" : "outline"} onClick={() => setProduct("shirts")} className="gap-2"><Shirt className="h-4 w-4" /> T-Shirts</Button>
                <Button aria-pressed={product === "shoes"} variant={product === "shoes" ? "default" : "outline"} onClick={() => setProduct("shoes")} className="gap-2"><Footprints className="h-4 w-4" /> Shoes</Button>
            </div>
        </div>
        <div hidden={product !== "shirts"}><TshirtStudio initialMode="custom" /></div>
        <div hidden={product !== "shoes"}><ShoeStudio /></div>
    </div>;
}
