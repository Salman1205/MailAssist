import { cn } from "@/lib/utils"

interface LegalFooterProps {
  className?: string
}

/** Company disclosure shown on every page. Wording is supplied by the company; do not paraphrase. */
export default function LegalFooter({ className }: LegalFooterProps) {
  return (
    <footer className={cn("shrink-0 px-4 py-2 text-center text-[11px] leading-snug text-muted-foreground", className)}>
      Amanii and MailAssist are products of MAGNETO TOOLS LIMITED, registered in England and Wales. Company number
      11751571. Registered office: 43 Oriel Street, Bolton, Lancashire, BL3 5PF, United Kingdom. Contact:{" "}
      <a href="mailto:access@digitalmarketingroi.co.uk" className="underline underline-offset-2 hover:text-foreground">
        access@digitalmarketingroi.co.uk
      </a>
    </footer>
  )
}
