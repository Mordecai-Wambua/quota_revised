"use client"

import * as React from "react"
import { EditorContent, EditorContext, useEditor } from "@tiptap/react"
import { Editor } from "@tiptap/core"

// --- Me ---
import { useRouter } from "next/navigation"
import { useSaveEditor } from "@/hooks/useSaveEditor"
import { Title } from "@/components/tiptap-node/title-node/title-node-extension"
import { Description } from "@/components/tiptap-node/description-node/description-node-extension"
import Placeholder from "@tiptap/extension-placeholder"
import { PublishDialog } from "./PublishDialog"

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

// --- UI Primitives ---
// import { Button } from "@/components/tiptap-ui-primitive/button"
import { Button } from "@/components/ui/button"
import { Spacer } from "@/components/tiptap-ui-primitive/spacer"
import {
    Toolbar,
    ToolbarGroup,
    ToolbarSeparator,
} from "@/components/tiptap-ui-primitive/toolbar"

// --- Tiptap Node ---
import { ImageUploadNode } from "@/components/tiptap-node/image-upload-node/image-upload-node-extension"
import { HorizontalRule } from "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node-extension"
import "@/components/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss"
import "@/components/tiptap-node/list-node/list-node.scss"
import "@/components/tiptap-node/image-node/image-node.scss"
import "@/components/tiptap-node/heading-node/heading-node.scss"
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss"

// --- Tiptap UI ---
import { HeadingDropdownMenu } from "@/components/tiptap-ui/heading-dropdown-menu"
import { ImageUploadButton } from "@/components/tiptap-ui/image-upload-button"
import { ListDropdownMenu } from "@/components/tiptap-ui/list-dropdown-menu"
import { BlockquoteButton } from "@/components/tiptap-ui/blockquote-button"
import { CodeBlockButton } from "@/components/tiptap-ui/code-block-button"
import {
    ColorHighlightPopover,
    ColorHighlightPopoverButton,
    ColorHighlightPopoverContent,
} from "@/components/tiptap-ui/color-highlight-popover"
import {
    LinkPopover,
    LinkButton,
    LinkContent,
} from "@/components/tiptap-ui/link-popover"
import { MarkButton } from "@/components/tiptap-ui/mark-button"
import { TextAlignButton } from "@/components/tiptap-ui/text-align-button"
import { UndoRedoButton } from "@/components/tiptap-ui/undo-redo-button"

// --- Icons ---
import { ArrowLeftIcon } from "@/components/tiptap-icons/arrow-left-icon"
import { HighlighterIcon } from "@/components/tiptap-icons/highlighter-icon"
import { LinkIcon } from "@/components/tiptap-icons/link-icon"

// --- Hooks ---
import { useIsMobile } from "@/hooks/use-mobile"



// --- Lib ---
import { handleImageUpload, MAX_FILE_SIZE } from "@/lib/tiptap-utils"

// --- Styles ---
import "@/components/write/editor.scss"

// Default content for new articles
const defaultContent = {
    type: "doc",
    content: [
        { type: "title" },
        { type: "description" },
        { type: "paragraph" }
    ]
}

const MainToolbarContent = ({
                              onHighlighterClick,
                              onLinkClick,
                              isMobile,
                              editor,
                              previewMode,
                              setPreviewMode,
                              onSaveClick,
                            }: {
  onHighlighterClick: () => void
  onLinkClick: () => void
  isMobile: boolean
  editor: Editor | null
  previewMode: boolean
  setPreviewMode: React.Dispatch<React.SetStateAction<boolean>>
  onSaveClick: () => void
}) => {
  const router = useRouter()

  return (
    <>
      <ToolbarGroup>
        <Button
          onClick={() => router.push("/profile")}
          title="Back to Profile"
          variant="ghost" // Use a lighter variant for secondary actions
          size="sm"
        >
          <ArrowLeftIcon className="size-4 md:mr-2" />
          {!isMobile && "Profile"}
        </Button>
      </ToolbarGroup>

      <ToolbarSeparator />

      {!previewMode && (
        <>
          {/* History Group */}
          <ToolbarGroup>
            <UndoRedoButton action="undo" />
            <UndoRedoButton action="redo" />
          </ToolbarGroup>

          <ToolbarSeparator />

          {/* Structure Group */}
          <ToolbarGroup>
            <HeadingDropdownMenu levels={[1, 2, 3, 4]} portal={isMobile} />
            <ListDropdownMenu types={["bulletList", "orderedList", "taskList"]} portal={isMobile} />
          </ToolbarGroup>

          <ToolbarSeparator />

          {/* Core Formatting Group */}
          <ToolbarGroup>
            <MarkButton type="bold" />
            <MarkButton type="italic" />
            <MarkButton type="underline" />
            {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
          </ToolbarGroup>

          <ToolbarSeparator />

          {/* Color & Advanced Group */}
          <ToolbarGroup>
            {!isMobile ? <ColorHighlightPopover /> : <ColorHighlightPopoverButton onClick={onHighlighterClick} />}
            <BlockquoteButton />
            <CodeBlockButton />
            {/* If you have a dropdown for "More", put Strike/Code/Sub/Super here */}
            <MarkButton type="strike" />
          </ToolbarGroup>

          <ToolbarSeparator />

          {/* Alignment Dropdown (Recommended to replace individual buttons) */}
          <ToolbarGroup>
            <TextAlignButton align="left" />
            <TextAlignButton align="center" />
            {/* Hide right/justify on mobile to save space */}
            {!isMobile && <TextAlignButton align="right" />}
            {!isMobile && <TextAlignButton align="justify" />}
          </ToolbarGroup>

          <ToolbarSeparator />

          <ToolbarGroup>
            <ImageUploadButton text={isMobile ? "" : "Add"} />
          </ToolbarGroup>
        </>
      )}

      <Spacer />

      {/* Action Group */}
      <ToolbarGroup className="space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPreviewMode((prev) => !prev)}
        >
          {previewMode ? "Edit" : "Preview"}
        </Button>

        <Button
          size="sm"
          className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
          onClick={onSaveClick}
        >
          Save
        </Button>
      </ToolbarGroup>
    </>
  )
}

const MobileToolbarContent = ({
    type,
    onBack,
}: {
    type: "highlighter" | "link"
    onBack: () => void
}) => (
    <>
        <ToolbarGroup>
            <Button data-style="ghost" onClick={onBack}>
                <ArrowLeftIcon className="tiptap-button-icon" />
                {type === "highlighter" ? (
                    <HighlighterIcon className="tiptap-button-icon" />
                ) : (
                    <LinkIcon className="tiptap-button-icon" />
                )}
            </Button>
        </ToolbarGroup>

        <ToolbarSeparator />

        {type === "highlighter" ? (
            <ColorHighlightPopoverContent />
        ) : (
            <LinkContent />
        )}
    </>
)

export function ArticleEditor({ initialContent, slug, initialCategory, initialFeatured }: { initialContent?: any, slug?: string, initialCategory?: string, initialFeatured?: boolean }) {
    const isMobile = useIsMobile()

    const router = useRouter()
    const [mobileView, setMobileView] = React.useState<"main" | "highlighter" | "link">("main")
    const toolbarRef = React.useRef<HTMLDivElement>(null)

    // State
    const [previewMode, setPreviewMode] = React.useState(false)
    const [isPublishDialogOpen, setIsPublishDialogOpen] = React.useState(false)

    // Hooks
    const saveEditor = useSaveEditor()

    const editor = useEditor({
        immediatelyRender: false,
        shouldRerenderOnTransaction: false,
        editable: !previewMode,
        editorProps: {
            attributes: {
                autocomplete: "off",
                autocorrect: "off",
                autocapitalize: "off",
                "aria-label": "Main content area, start typing to enter text.",
                class: "simple-editor",
            },
        },
        extensions: [
            Title,
            Description,
            StarterKit.configure({
                horizontalRule: false,
                link: {
                    openOnClick: false,
                    enableClickSelection: true,
                },
            }),
            Placeholder.configure({
                placeholder: ({ node }) => {
                    switch (node.type.name) {
                        case "title":
                            return "Title..."
                        case "description":
                            return "Description..."
                        case "paragraph":
                            return "Start writing your article..."
                        default:
                            return ""
                    }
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
            ImageUploadNode.configure({
                accept: "image/*",
                maxSize: MAX_FILE_SIZE,
                limit: 3,
                upload: handleImageUpload,
                onError: (error) => console.error("Upload failed:", error),
            }),
        ],
        content: initialContent ?? defaultContent,
    })



    React.useEffect(() => {
        if (!isMobile && mobileView !== "main") {
            setMobileView("main")
        }
    }, [isMobile, mobileView])

    React.useEffect(() => {
        if (editor) {
            editor.setEditable(!previewMode)
        }
    }, [previewMode, editor])

    const handlePublish = async (data: { category: string, featured: boolean }) => {
        if (!editor) return

        await saveEditor({
            editor,
            slug,
            category: data.category,
            featured: data.featured,
            onSuccess: (newSlug) => {
                if (newSlug !== slug) {
                    router.replace(`/write/${newSlug}`)
                }
            },
        })
    }

    return (
        <div className="simple-editor-wrapper">
            <EditorContext.Provider value={{ editor }}>
              <Toolbar
                ref={toolbarRef}
                className={`
    mx-auto
    w-full
    max-w-5xl
    px-4
    py-2
    flex
    items-center
    gap-2
    border-b
    bg-background
    sticky
    top-0
    z-50
    ${isMobile ? "overflow-x-auto" : ""}
  `}
              >
                    {mobileView === "main" ? (
                        <MainToolbarContent
                            onHighlighterClick={() => setMobileView("highlighter")}
                            onLinkClick={() => setMobileView("link")}
                            isMobile={isMobile}
                            editor={editor}
                            previewMode={previewMode}
                            setPreviewMode={setPreviewMode}
                            onSaveClick={() => setIsPublishDialogOpen(true)}
                        />
                    ) : (
                        <MobileToolbarContent
                            type={mobileView === "highlighter" ? "highlighter" : "link"}
                            onBack={() => setMobileView("main")}
                        />
                    )}
                </Toolbar>

              <EditorContent
                editor={editor}
                role="presentation"
                className={`simple-editor-content ${previewMode ? "is-preview" : ""} ${isMobile ? "pb-20" : ""}`}
              />
            </EditorContext.Provider>

            <PublishDialog
                open={isPublishDialogOpen}
                onOpenChange={setIsPublishDialogOpen}
                onSave={handlePublish}
                defaultCategory={initialCategory}
                defaultFeatured={initialFeatured}
            />
        </div>
    )
}
