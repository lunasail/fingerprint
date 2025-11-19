"use client";

import { Icon } from "@iconify/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function DashboardPage() {
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [calcPrevious, setCalcPrevious] = useState("");
  const [calcOperation, setCalcOperation] = useState("");

  const [textInput, setTextInput] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [jsonOutput, setJsonOutput] = useState("");

  const [color, setColor] = useState("#000000");

  const handleCalcNumber = (num: string) => {
    setCalcDisplay((prev) => (prev === "0" ? num : prev + num));
  };

  const handleCalcOperation = (op: string) => {
    setCalcPrevious(calcDisplay);
    setCalcOperation(op);
    setCalcDisplay("0");
  };

  const handleCalcEquals = () => {
    const prev = Number.parseFloat(calcPrevious);
    const current = Number.parseFloat(calcDisplay);
    let result = 0;

    switch (calcOperation) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "*":
        result = prev * current;
        break;
      case "/":
        result = prev / current;
        break;
      default:
        return;
    }

    setCalcDisplay(result.toString());
    setCalcPrevious("");
    setCalcOperation("");
  };

  const handleCalcClear = () => {
    setCalcDisplay("0");
    setCalcPrevious("");
    setCalcOperation("");
  };

  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonOutput(JSON.stringify(parsed, null, 2));
    } catch {
      setJsonOutput("Invalid JSON");
    }
  };

  const minifyJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonOutput(JSON.stringify(parsed));
    } catch {
      setJsonOutput("Invalid JSON");
    }
  };

  const wordCount = textInput.split(/\s+/).filter((word) => word.length > 0).length;
  const charCount = textInput.length;
  const lineCount = textInput.split("\n").length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Quick tools and utilities</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="mdi:calculator" className="w-5 h-5" />
              Calculator
            </CardTitle>
            <CardDescription>Basic calculator</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg text-right text-2xl font-mono min-h-[60px] flex items-center justify-end">
              {calcDisplay}
            </div>
            <div className="grid grid-cols-4 gap-2">
              <Button variant="outline" onClick={() => handleCalcNumber("7")}>
                7
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("8")}>
                8
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("9")}>
                9
              </Button>
              <Button variant="secondary" onClick={() => handleCalcOperation("/")}>
                ÷
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("4")}>
                4
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("5")}>
                5
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("6")}>
                6
              </Button>
              <Button variant="secondary" onClick={() => handleCalcOperation("*")}>
                ×
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("1")}>
                1
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("2")}>
                2
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("3")}>
                3
              </Button>
              <Button variant="secondary" onClick={() => handleCalcOperation("-")}>
                -
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber("0")}>
                0
              </Button>
              <Button variant="outline" onClick={() => handleCalcNumber(".")}>
                .
              </Button>
              <Button onClick={handleCalcEquals}>=</Button>
              <Button variant="secondary" onClick={() => handleCalcOperation("+")}>
                +
              </Button>
            </div>
            <Button variant="destructive" className="w-full" onClick={handleCalcClear}>
              Clear
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="mdi:text" className="w-5 h-5" />
              Text Counter
            </CardTitle>
            <CardDescription>Count words, characters, and lines</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Type or paste your text here..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              rows={8}
            />
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold">{wordCount}</div>
                <div className="text-xs text-muted-foreground">Words</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold">{charCount}</div>
                <div className="text-xs text-muted-foreground">Characters</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold">{lineCount}</div>
                <div className="text-xs text-muted-foreground">Lines</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="mdi:palette" className="w-5 h-5" />
              Color Picker
            </CardTitle>
            <CardDescription>Pick and preview colors</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Choose Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-20 h-10 cursor-pointer"
                />
                <Input type="text" value={color} onChange={(e) => setColor(e.target.value)} />
              </div>
            </div>
            <div className="w-full h-32 rounded-lg border-2" style={{ backgroundColor: color }} />
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">HEX</span>
                <code className="bg-muted px-2 py-1 rounded">{color.toUpperCase()}</code>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">RGB</span>
                <code className="bg-muted px-2 py-1 rounded">
                  {Number.parseInt(color.slice(1, 3), 16)}, {Number.parseInt(color.slice(3, 5), 16)}
                  , {Number.parseInt(color.slice(5, 7), 16)}
                </code>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon icon="mdi:code-braces" className="w-5 h-5" />
              JSON Formatter
            </CardTitle>
            <CardDescription>Format and minify JSON data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Input JSON</Label>
                <Textarea
                  placeholder='{"name":"John","age":30}'
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  rows={10}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-2">
                <Label>Output</Label>
                <Textarea
                  value={jsonOutput}
                  readOnly
                  rows={10}
                  className="font-mono text-xs bg-muted"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={formatJson} className="flex items-center gap-2">
                <Icon icon="mdi:format-align-left" className="w-4 h-4" />
                Format
              </Button>
              <Button variant="outline" onClick={minifyJson} className="flex items-center gap-2">
                <Icon icon="mdi:compress" className="w-4 h-4" />
                Minify
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setJsonInput("");
                  setJsonOutput("");
                }}
                className="flex items-center gap-2"
              >
                <Icon icon="mdi:close" className="w-4 h-4" />
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}