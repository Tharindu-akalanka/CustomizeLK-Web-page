import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TshirtLaunch() {
    return (
        <section className="overflow-hidden rounded-2xl bg-zinc-950 text-white">
            <div className="grid md:grid-cols-2">
                <div className="flex flex-col items-start justify-center gap-5 p-8 md:p-12">
                    <span className="rounded-full border border-white/25 px-3 py-1 text-xs tracking-widest uppercase">New collection · T-Shirts</span>
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Your style.<br />Now on a tee.</h2>
                    <p className="max-w-md text-zinc-300 leading-relaxed">T-shirts have joined the CustomizeLK family. A new canvas for self-expression, alongside the custom shoes you already love.</p>
                    <p className="text-sm text-zinc-400">Ready designs around Rs. 2,500. Or upload your artwork and create your own.</p>
                    <Button asChild variant="secondary" className="gap-2">
                        <Link href="/tshirts">Shop & customize T-shirts <ArrowUpRight className="h-4 w-4" /></Link>
                    </Button>
                </div>
                <div className="relative min-h-[420px] bg-zinc-100">
                    <Image src="/images/tshirts/collection-mockups.png" alt="CustomizeLK graphic T-shirt collection mockups" fill className="object-contain" sizes="(max-width: 768px) 100vw, 50vw" />
                </div>
            </div>
        </section>
    );
}
