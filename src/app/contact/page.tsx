"use client";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Mail, Phone } from "lucide-react";

export default function ContactPage() {
    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Header />
            <main className="flex-1 container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Contact Info */}
                    <div className="space-y-8">
                        <div className="space-y-2">
                            <h1 className="text-4xl font-bold tracking-tight">Contact Us</h1>
                            <p className="text-muted-foreground">
                                Looking for custom shoes or T-shirts? Ask about designs, sizes, prices or an existing order.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <Mail className="h-6 w-6 text-primary mt-1" />
                                <div>
                                    <h3 className="font-semibold">Email Us</h3>
                                    <p className="text-sm text-muted-foreground">CustomizeYourOwn@hotmail.com</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <Phone className="h-6 w-6 text-primary mt-1" />
                                <div>
                                    <h3 className="font-semibold">Call / WhatsApp</h3>
                                    <p className="text-sm text-muted-foreground">0784770089</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8">
                            <Button asChild className="w-full sm:w-auto gap-2 bg-green-600 hover:bg-green-700">
                                <a href="https://wa.me/94784770089" target="_blank" rel="noopener noreferrer"><MessageCircle className="h-5 w-5" /> Chat on WhatsApp</a>
                            </Button>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="bg-muted/30 p-8 rounded-lg border">
                        <form className="space-y-6" onSubmit={(e) => {
                            e.preventDefault();
                            const fields = new FormData(e.currentTarget);
                            const message = `Hi CustomizeLK!\nName: ${fields.get("name")}\nEmail: ${fields.get("email") || "Not provided"}\n\n${fields.get("message")}`;
                            window.open(`https://wa.me/94784770089?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
                        }}>
                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium">Name</label>
                                <Input id="name" name="name" required maxLength={100} autoComplete="name" placeholder="Your name" />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium">Email</label>
                                <Input id="email" name="email" autoComplete="email" type="email" placeholder="your@email.com" />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="message" className="text-sm font-medium">Message</label>
                                <textarea
                                    id="message" name="message" required maxLength={1500}
                                    className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Tell us about your custom idea..."
                                />
                            </div>
                            <Button type="submit" className="w-full">Continue on WhatsApp</Button>
                            <p className="text-xs text-muted-foreground">WhatsApp opens with your message ready. Review it and tap send there.</p>
                        </form>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
