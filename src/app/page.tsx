import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-4 space-y-8 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Fingerprint Fraud Detection
          </h1>
          <p className="text-xl text-muted-foreground">
            Advanced device fingerprinting to detect and prevent fraudulent account creation
          </p>
        </div>

        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/signup">Get Started</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">Sign In</Link>
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">
          Powered by{" "}
          <a
            href="https://fingerprint.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary transition-colors"
          >
            Fingerprint.com
          </a>
        </p>
      </div>
    </div>
  );
}
