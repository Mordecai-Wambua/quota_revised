export default function Loading() {
    return (
        <div className="flex items-center justify-center p-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent text-muted-foreground" />
            <span className="sr-only">Loading...</span>
        </div>
    );
}
