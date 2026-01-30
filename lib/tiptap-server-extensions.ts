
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
import { Title } from "@/components/tiptap-node/title-node/title-node-extension"
import { Description } from "@/components/tiptap-node/description-node/description-node-extension"
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"

export const commonExtensions = [
    Title,
    Description,
    StarterKit.configure({
        horizontalRule: false,
        link: { openOnClick: false, enableClickSelection: true },
    }),
    Placeholder.configure({
        placeholder: ({ node }) => {
            if (node.type.name === "title") return "Title..."
            if (node.type.name === "description") return "Description..."
            if (node.type.name === "paragraph") return "Start writing your article..."
            return ""
        },
        includeChildren: false,
        emptyEditorClass: "is-editor-empty",
        showOnlyCurrent: false,
        showOnlyWhenEditable: false,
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
]

export const getServerExtensions = () => [
    ...commonExtensions
]
