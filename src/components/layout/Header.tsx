"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import MobileMenu from "./MobileMenu";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import CartSheet from "@/components/cart/CartSheet";

export default function Header() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <header
            className={cn(
                "sticky top-0 z-40 w-full bg-background transition-shadow duration-300",
                scrolled ? "shadow-md" : "border-b"
            )}
        >
            <div className="container mx-auto px-4 h-16 md:h-20 flex items-center justify-between">
                {/* Mobile Menu & Logo */}
                <div className="flex items-center gap-4">
                    <div className="lg:hidden">
                        <MobileMenu />
                    </div>

                    <Link href="/" className="flex items-center gap-2">
                        <Image
                            src="/pre logo.png"
                            alt="CustomizeLK Brand Icon"
                            width={50}
                            height={50}
                            className="h-10 md:h-12 w-auto object-contain"
                            priority
                        />
                        <Image
                            src="/logo.png"
                            alt="CustomizeLK Logo"
                            width={150}
                            height={40}
                            className="h-6 sm:h-8 md:h-10 w-auto object-contain"
                            priority
                        />
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-5">
                    <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                        Home
                    </Link>
                    <DropdownMenu>
                        <DropdownMenuTrigger className="text-sm font-medium hover:text-primary transition-colors focus:outline-none flex items-center gap-1">
                            Shop
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuItem asChild>
                                <Link href="/shop?collection=shoes" className="w-full">Custom Shoes</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/tshirts" className="w-full">T-Shirts</Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href="/shop?sort=new" className="w-full">New Arrivals</Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Link href="/shop?collection=shoes" className="text-sm font-medium hover:text-primary transition-colors">Custom Shoes</Link>
                    <Link href="/tshirts" className="text-sm font-medium hover:text-primary transition-colors">T-Shirts</Link>

                    <Link href="/customize" className="text-sm font-medium hover:text-primary transition-colors">
                        Customize
                    </Link>
                    <Link href="/contact" className="text-sm font-medium hover:text-primary transition-colors">
                        Contact
                    </Link>
                </nav>

                {/* Right Icons */}
                <div className="flex items-center gap-2 md:gap-4">
                    <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
                        <a href="https://wa.me/94784770089" target="_blank" rel="noopener noreferrer" aria-label="Chat with CustomizeLK on WhatsApp"><MessageCircle className="h-5 w-5" /></a>
                    </Button>
                    <CartSheet />
                </div>
            </div>
        </header>
    );
}
