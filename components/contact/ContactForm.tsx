"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "react-hot-toast";
import { Loader2, Send } from "lucide-react";

export default function ContactForm() {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (value: string) => {
        setFormData(prev => ({ ...prev, subject: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Mock success
        toast.success("Message sent successfully! We'll get back to you soon.");
        setFormData({
            name: "",
            email: "",
            subject: "",
            message: ""
        });
        setLoading(false);
    };

    return (
        <div className="bg-card border border-border rounded-xl p-5 md:p-8 shadow-sm">
            <h2 className="text-lg md:text-xl text-center font-serif font-medium mb-6">Send a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-5 md:space-y-6">
                <div className="grid grid-cols-1 gap-5">
                    <div>
                        <Label htmlFor="name" className="text-sm">Name</Label>
                        <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="John Doe"
                            required
                            className="mt-1.5 text-base"
                        />
                    </div>

                    <div>
                        <Label htmlFor="email" className="text-sm">Email</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="john@example.com"
                            required
                            className="mt-1.5 text-base"
                        />
                    </div>
                </div>

                <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Select value={formData.subject} onValueChange={handleSelectChange}>
                        <SelectTrigger className="mt-2">
                            <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Inquiry">General Inquiry</SelectItem>
                            <SelectItem value="Support">Technical Support</SelectItem>
                            <SelectItem value="Writing">Writing for Quota</SelectItem>
                            <SelectItem value="Partnership">Partnership</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Your message here..."
                        rows={5}
                        required
                        className="mt-2"
                    />
                </div>

                <Button
                    type="submit"
                    className="w-full h-11 md:h-10 text-base md:text-sm" // Slightly taller button for easier mobile tapping
                    disabled={loading}
                >
                    {loading ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                    ) : (
                        <><Send className="mr-2 h-4 w-4" /> Send Message</>
                    )}
                </Button>
            </form>
        </div>
    );
}
