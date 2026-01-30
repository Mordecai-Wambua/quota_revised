
import { useCallback } from "react"
import { Editor } from "@tiptap/react"
import { createArticle, updateArticle } from "@/lib/api"
import toast from "react-hot-toast"

export interface SaveOptions {
    editor: Editor
    slug?: string
    category?: string
    featured?: boolean
    onSuccess?: (newSlug: string) => void
}

export function useSaveEditor() {
    const saveEditor = useCallback(async ({ editor, slug, category, featured, onSuccess }: SaveOptions) => {
        try {
            const content = editor.getJSON()
            // Extract title/desc from content (assuming specific node types match what ArticleEditor uses)
            const titleNode = content.content?.find((n: any) => n.type === "title")
            const descNode = content.content?.find((n: any) => n.type === "description")

            // Helper to get text
            const getText = (node: any) => {
                if (!node?.content) return ""
                return node.content.map((c: any) => c.text).join("")
            }

            const title = getText(titleNode) || "Untitled Draft"
            const description = getText(descNode) || "No description"

            const payload = {
                title,
                description,
                content,
                category: category || "Development",
                featured: featured || false
            }

            let newSlug = slug

            if (slug) {
                await updateArticle(slug, payload)
                toast.success("Saved changes")
            } else {
                const res = await createArticle(payload)
                newSlug = res.slug
                toast.success("Created new article")
            }

            if (onSuccess && newSlug) {
                onSuccess(newSlug)
            }
        } catch (error) {
            console.error("Save failed", error)
            toast.error("Failed to save")
        }
    }, [])

    return saveEditor
}
