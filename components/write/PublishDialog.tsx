"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

import { categories } from "@/components/constants"
import { useIsMobile } from "@/hooks/use-mobile" // Imported hook
import { cn } from "@/lib/utils"

interface PublishDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSave: (data: { category: string; featured: boolean }) => Promise<void>
    defaultCategory?: string
    defaultFeatured?: boolean
}

export function PublishDialog({
    open,
    onOpenChange,
    onSave,
    defaultCategory = categories[0],
    defaultFeatured = false,
}: PublishDialogProps) {
    const [category, setCategory] = React.useState(defaultCategory)
    const [featured, setFeatured] = React.useState(defaultFeatured)
    const [loading, setLoading] = React.useState(false)
    const isMobile = useIsMobile() // Hook usage

    const handleSave = async () => {
        setLoading(true)
        try {
            await onSave({ category, featured })
            onOpenChange(false)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    // Reset state when dialog opens
    React.useEffect(() => {
        if (open) {
            setCategory(defaultCategory)
            setFeatured(defaultFeatured)
        }
    }, [open, defaultCategory, defaultFeatured])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    "sm:max-w-[425px]",
                    isMobile && "fixed bottom-0 top-auto left-0 translate-x-0 translate-y-0 w-full max-w-full rounded-t-xl rounded-b-none border-x-0 border-b-0"
                )}
            >
                <DialogHeader className={cn(isMobile && "text-left")}>
                    <DialogTitle>Publish Article</DialogTitle>
                    <DialogDescription>
                        Set the category and settings for your article before publishing.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="category" className={cn("text-right", isMobile && "text-left col-span-4")}>
                            Category
                        </Label>
                        <div className={cn("col-span-3", isMobile && "col-span-4")}>
                            <Select value={category} onValueChange={setCategory}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="featured" className={cn("text-right", isMobile && "text-left col-span-3")}>
                            Featured
                        </Label>
                        <div className="flex items-center space-x-2 col-span-3">
                            <Switch
                                id="featured"
                                checked={featured}
                                onCheckedChange={setFeatured}
                            />
                            <span className="text-sm text-muted-foreground">
                                Display on home page
                            </span>
                        </div>
                    </div>
                </div>
                <DialogFooter className={cn(isMobile && "flex-col-reverse gap-2")}>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading} className={cn(isMobile && "w-full mt-2")}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={loading} className={cn(isMobile && "w-full")}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Publish
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
