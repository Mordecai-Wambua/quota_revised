"use client"

import dynamic from 'next/dynamic'
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { Loader2 } from "lucide-react"

const ArticleEditor = dynamic(
  () => import('@/components/write/ArticleEditor').then((mod) => mod.ArticleEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
  }
)

export default function CreateArticlePage() {
  return (
    <ProtectedRoute>
      <main className="min-h-screen bg-background">
        <ArticleEditor />
      </main>
    </ProtectedRoute>
  )
}