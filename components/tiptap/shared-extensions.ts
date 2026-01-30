"use client";

// --- Tiptap Core Extensions ---
import { StarterKit } from "@tiptap/starter-kit"
import { Image } from "@tiptap/extension-image"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TextAlign } from "@tiptap/extension-text-align"
import { Typography } from "@tiptap/extension-typography"
import { Highlight } from "@tiptap/extension-highlight"
import { Subscript } from "@tiptap/extension-subscript"
import { Superscript } from "@tiptap/extension-superscript"
import { Selection } from "@tiptap/extensions"
import Placeholder from "@tiptap/extension-placeholder"

// --- Custom Nodes ---
import { Title } from "@/components/tiptap-node/title-node/title-node-extension"
import { Description } from "@/components/tiptap-node/description-node/description-node-extension"
import { ImageUploadNode } from "@/components/tiptap-node/image-upload-node/image-upload-node-extension"
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"

// --- Styles for Nodes ---
import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"

import { handleImageUpload, MAX_FILE_SIZE } from "@/lib/tiptap-utils"

export const SHARED_EXTENSIONS = [
    Title,
    Description,
    StarterKit.configure({
        horizontalRule: false,
        link: { openOnClick: false, enableClickSelection: true },
    }),
    Placeholder.configure({
        placeholder: ({ node }) => {
            if (node.type.name === "title") return "Title..."
            if (node.type.name === "description") return "Short description..."
            if (node.type.name === "paragraph") return "Tell your story..."
            return ""
        },
        includeChildren: false,
        emptyEditorClass: "is-editor-empty",
        showOnlyCurrent: false,
    }),
    HorizontalRule,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Highlight.configure({ multicolor: true }),
    Image,
    Typography,
    Superscript,
    Subscript,
    Selection,
    ImageUploadNode.configure({
        accept: "image/*",
        maxSize: MAX_FILE_SIZE,
        limit: 3,
        upload: handleImageUpload,
    }),
];
