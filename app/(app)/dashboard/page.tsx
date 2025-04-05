import  UploadDocumentDialog  from "@/components/client/UploadDocumentDialog"
import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <Button className="w-full" variant="outline" size="lg">
      <span className="text-lg font-semibold">Upload Document</span>
      <span className="text-sm text-muted-foreground">Upload new documents to your account</span>
      <UploadDocumentDialog />
    </Button>
  )
}
