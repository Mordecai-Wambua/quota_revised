"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import { SHARED_EXTENSIONS } from "@/components/tiptap/shared-extensions";
import "@/components/tiptap-templates/simple/simple-editor.scss";

interface ArticleViewerProps {
    content: any; // JSON content
}

export default function ArticleViewer({ content }: ArticleViewerProps) {
    const editor = useEditor({
        extensions: SHARED_EXTENSIONS,
        content: content,
        editable: false,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: "simple-editor focus:outline-none",
            },
        },
    });

    if (!editor) {
        return null;
    }

    return (
        <div className="simple-editor-wrapper">
            <EditorContent editor={editor} className="simple-editor-content" />
        </div>
    );
}
