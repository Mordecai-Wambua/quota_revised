
import { ImageUploadNode } from "@/components/tiptap-node/image-upload-node/image-upload-node-extension"
import { handleImageUpload, MAX_FILE_SIZE } from "@/lib/tiptap-utils"
import { commonExtensions } from "@/lib/tiptap-server-extensions"

export const getExtensions = () => [
    ...commonExtensions,
    ImageUploadNode.configure({
        accept: "image/*",
        maxSize: MAX_FILE_SIZE,
        limit: 3,
        upload: handleImageUpload,
    }),
]

// Re-export common extensions if needed elsewhere
export { commonExtensions, getServerExtensions } from "@/lib/tiptap-server-extensions"
