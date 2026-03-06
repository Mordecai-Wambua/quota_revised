import { ArticleEditor } from '@/components/write/ArticleEditor'
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function CreateArticlePage() {
  return (
    <ProtectedRoute>
    <main className="min-h-screen bg-background">
      <ArticleEditor />
    </main>
    </ProtectedRoute>
  )
}