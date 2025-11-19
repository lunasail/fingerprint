"use client";

import { FingerprintJSPro, FpjsProvider } from "@fingerprintjs/fingerprintjs-pro-react";
import { useMemo } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const apiKey = process.env.NEXT_PUBLIC_FINGERPRINT_API_KEY;
  if (!apiKey) {
    throw new Error("NEXT_PUBLIC_FINGERPRINT_API_KEY is not set");
  }

  const loadOptions = useMemo(
    () => ({
      apiKey: apiKey,
      region: "eu" as const,
      endpoint: [
        "https://lunasail.com/n3zzH1aLv5ARdtXO/WrbtphjShj2DqCEd?region=eu",
        FingerprintJSPro.defaultEndpoint,
      ],
      scriptUrlPattern: [
        "https://lunasail.com/n3zzH1aLv5ARdtXO/XSjCuJ8dIhBLubDt?apiKey=<apiKey>&version-=<version>&loaderVersion=<loaderVersion>",
        FingerprintJSPro.defaultScriptUrlPattern,
      ],
      extendedResult: true,
    }),
    [apiKey]
  );

  return (
    <FpjsProvider loadOptions={loadOptions} cacheTimeInSeconds={300}>
      {children}
    </FpjsProvider>
  );
}
