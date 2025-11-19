import {
  type DecryptionAlgorithm,
  unsealEventsResponse,
} from "@fingerprintjs/fingerprintjs-pro-server-api";

export interface SmartSignalsData {
  visitorId?: string;
  confidence?: number;
  suspectScore?: number;
  signals: Record<string, boolean>;
}

interface BotDetectionResult {
  data: {
    bot: {
      result: string;
    };
  };
}

interface VpnResult {
  data: {
    result: boolean;
  };
}

interface IncognitoResult {
  data: {
    result: boolean;
  };
}

interface TamperingResult {
  data: {
    result: boolean;
    anomalyScore: number;
  };
}

interface VirtualMachineResult {
  data: {
    result: boolean;
  };
}

interface PrivacySettingsResult {
  data: {
    result: boolean;
  };
}

interface DeveloperToolsResult {
  data: {
    result: boolean;
  };
}

interface Products {
  identification?: {
    data?: {
      visitorId?: string;
      confidence?: {
        score: number;
      };
    };
  };
  suspectScore?: {
    data: {
      result: number;
    };
  };
  botd?: BotDetectionResult;
  ipInfo?: {
    data?: {
      v4?: {
        address: string;
        geolocation?: {
          city?: { name?: string };
          country?: { name?: string };
        };
      };
    };
  };
  vpn?: VpnResult;
  incognito?: IncognitoResult;
  tampering?: TamperingResult;
  virtualMachine?: VirtualMachineResult;
  privacySettings?: PrivacySettingsResult;
  developerTools?: DeveloperToolsResult;
}

interface UnsealedResponse {
  products?: Products;
}

export async function unsealSmartSignals(sealedResult: string): Promise<SmartSignalsData | null> {
  try {
    const sealedKey = process.env.FINGERPRINT_SEALED_KEY;

    if (!sealedKey) {
      console.warn("FINGERPRINT_SEALED_KEY not configured, skipping Smart Signals");
      return null;
    }

    const unsealed = (await unsealEventsResponse(Buffer.from(sealedResult, "base64"), [
      {
        key: Buffer.from(sealedKey, "base64"),
        algorithm: "aes-256-gcm" as DecryptionAlgorithm,
      },
    ])) as UnsealedResponse;

    const products = unsealed.products;
    const visitorId = products?.identification?.data?.visitorId;
    const confidence = products?.identification?.data?.confidence?.score;

    if (!products) {
      console.warn("No products in unsealed response");
      return null;
    }

    return {
      visitorId,
      confidence,
      ...extractSmartSignals(products),
    };
  } catch (error) {
    console.error("Error unsealing Smart Signals:", error);
    return null;
  }
}

function extractSmartSignals(products: Products): SmartSignalsData {
  const signals: Record<string, boolean> = {};

  if (products.botd?.data?.bot?.result) {
    signals.botDetection = products.botd.data.bot.result === "bad";
  }

  if (products.vpn?.data?.result !== undefined) {
    signals.vpn = products.vpn.data.result;
  }

  if (products.incognito?.data?.result !== undefined) {
    signals.incognito = products.incognito.data.result;
  }

  if (products.tampering?.data?.result !== undefined) {
    signals.tampering = products.tampering.data.result;
  }

  if (products.virtualMachine?.data?.result !== undefined) {
    signals.virtualMachine = products.virtualMachine.data.result;
  }

  if (products.privacySettings?.data?.result !== undefined) {
    signals.privacySettings = products.privacySettings.data.result;
  }

  if (products.developerTools?.data?.result !== undefined) {
    signals.developerTools = products.developerTools.data.result;
  }

  const trueSignals = Object.fromEntries(
    Object.entries(signals).filter(([_, value]) => value === true)
  );

  return {
    suspectScore: products.suspectScore?.data?.result,
    signals: trueSignals,
  };
}

export function getSmartSignalLabel(signalKey: string): string {
  const labels: Record<string, string> = {
    botDetection: "Bot Detected",
    vpn: "VPN Detected",
    incognito: "Incognito Mode",
    tampering: "Browser Tampering",
    virtualMachine: "Virtual Machine",
    privacySettings: "Privacy-Focused Settings",
    developerTools: "Developer Tools Open",
  };

  return labels[signalKey] || signalKey;
}

export function getSmartSignalIcon(signalKey: string): string {
  const icons: Record<string, string> = {
    botDetection: "mdi:robot",
    vpn: "mdi:shield-lock",
    incognito: "mdi:incognito",
    tampering: "mdi:alert-circle",
    virtualMachine: "mdi:laptop",
    privacySettings: "mdi:shield-account",
    developerTools: "mdi:code-tags",
  };

  return icons[signalKey] || "mdi:alert";
}

export function getSuspectScoreColor(score?: number): "default" | "secondary" | "destructive" {
  if (!score) return "default";
  if (score < 30) return "default";
  if (score < 70) return "secondary";
  return "destructive";
}

export function getSuspectScoreLabel(score?: number): string {
  if (!score) return "No Risk";
  if (score < 30) return "Low Risk";
  if (score < 70) return "Medium Risk";
  return "High Risk";
}
