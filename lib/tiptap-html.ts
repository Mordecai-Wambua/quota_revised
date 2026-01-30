import { generateHTML as tiptapGenerateHTML } from '@tiptap/html'
import { getServerExtensions } from './tiptap-server-extensions'

export const generateHTML = (json: any) => {
    return tiptapGenerateHTML(json, getServerExtensions())
}
