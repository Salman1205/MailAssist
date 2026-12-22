import Link from "next/link"
import LegalFooter from "@/components/legal-footer"

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col">
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <Link href="/" className="text-sm text-primary underline underline-offset-4">
          Go to MailAssist
        </Link>
      </main>
      <LegalFooter />
    </div>
  )
}
