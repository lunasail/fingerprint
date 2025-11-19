import { Icon } from "@iconify/react";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import {
  getSmartSignalIcon,
  getSmartSignalLabel,
  getSuspectScoreColor,
  getSuspectScoreLabel,
} from "@/lib/smart-signals";

interface SmartSignalsDisplayProps {
  suspectScore?: number | null;
  smartSignals?: Record<string, boolean> | null;
}

export function SmartSignalsDisplay({ suspectScore, smartSignals }: SmartSignalsDisplayProps) {
  const hasData = suspectScore !== null && suspectScore !== undefined;
  const hasSignals = smartSignals && Object.keys(smartSignals).length > 0;

  if (!hasData && !hasSignals) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Smart Signals</CardTitle>
          <CardDescription>Device intelligence and risk analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            No Smart Signals data available
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Smart Signals</CardTitle>
        <CardDescription>Device intelligence and risk analysis</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasData && (
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Suspect Score</span>
            <div className="flex items-center gap-2">
              <Badge variant={getSuspectScoreColor(suspectScore)}>
                {Math.round(suspectScore || 0)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {getSuspectScoreLabel(suspectScore)}
              </span>
            </div>
          </div>
        )}

        {hasSignals ? (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Active Signals</h4>
            <div className="space-y-2">
              {Object.keys(smartSignals).map((signalKey) => (
                <div
                  key={signalKey}
                  className="flex items-center gap-2 p-2 bg-muted rounded-md"
                >
                  <Icon icon={getSmartSignalIcon(signalKey)} className="w-4 h-4 text-destructive" />
                  <span className="text-sm">{getSmartSignalLabel(signalKey)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="pt-2 border-t">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon icon="mdi:check-circle" className="w-4 h-4 text-green-600" />
              <span>No suspicious activity detected</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

