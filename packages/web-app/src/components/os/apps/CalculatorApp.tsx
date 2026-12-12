"use client";

// ============================================================================
// CYBER ARENA OS — Calculator app
// ============================================================================

import { useState } from "react";
import { useEffectiveEnvironment } from "@/lib/os/store";
import type { AppProps } from "@/lib/os/apps";

export default function CalculatorApp(_props: AppProps) {
  const { env, accent } = useEffectiveEnvironment();
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);

  const inputDigit = (d: string) => {
    if (fresh) {
      setDisplay(d);
      setFresh(false);
    } else {
      setDisplay((prev) => (prev === "0" && d !== "." ? d : prev.length < 14 ? prev + d : prev));
    }
  };

  const setOperator = (nextOp: string) => {
    const cur = parseFloat(display);
    if (acc === null) {
      setAcc(cur);
    } else if (op && !fresh) {
      const result = compute(acc, cur, op);
      setAcc(result);
      setDisplay(formatResult(result));
    }
    setOp(nextOp);
    setFresh(true);
  };

  const compute = (a: number, b: number, operator: string): number => {
    switch (operator) {
      case "+": return a + b;
      case "−": return a - b;
      case "×": return a * b;
      case "÷": return b === 0 ? NaN : a / b;
      case "%": return a % b;
      default: return b;
    }
  };

  const equals = () => {
    if (op === null || acc === null) return;
    const cur = parseFloat(display);
    const result = compute(acc, cur, op);
    setDisplay(formatResult(result));
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const clear = () => {
    setDisplay("0");
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const formatResult = (n: number): string => {
    if (isNaN(n)) return "Error";
    if (!isFinite(n)) return "∞";
    const str = String(parseFloat(n.toPrecision(12)));
    return str.length > 14 ? n.toExponential(6) : str;
  };

  const buttons: { label: string; kind: "num" | "op" | "fn"; action?: string }[] = [
    { label: "C", kind: "fn", action: "clear" },
    { label: "±", kind: "fn", action: "neg" },
    { label: "%", kind: "op", action: "%" },
    { label: "÷", kind: "op", action: "÷" },
    { label: "7", kind: "num" }, { label: "8", kind: "num" }, { label: "9", kind: "num" }, { label: "×", kind: "op", action: "×" },
    { label: "4", kind: "num" }, { label: "5", kind: "num" }, { label: "6", kind: "num" }, { label: "−", kind: "op", action: "−" },
    { label: "1", kind: "num" }, { label: "2", kind: "num" }, { label: "3", kind: "num" }, { label: "+", kind: "op", action: "+" },
    { label: "0", kind: "num" }, { label: ".", kind: "num" }, { label: "=", kind: "fn", action: "equals" },
  ];

  const handle = (b: (typeof buttons)[number]) => {
    if (b.kind === "num") inputDigit(b.label);
    else if (b.action === "clear") clear();
    else if (b.action === "neg") setDisplay((d) => (d.startsWith("-") ? d.slice(1) : d === "0" ? d : "-" + d));
    else if (b.action === "equals") equals();
    else if (b.action) setOperator(b.action);
  };

  const activeOp = op;

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "#0d1117", padding: 12, gap: 10, fontFamily: env.theme.font }}>
      <div
        style={{
          flexShrink: 0,
          background: "#0a0d12",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 10,
          padding: "14px 16px",
          textAlign: "right",
          color: "#e6edf3",
          fontSize: 26,
          fontWeight: 700,
          fontFamily: env.theme.monoFont,
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}
      >
        {display}
      </div>
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
        {buttons.map((b) => {
          const isOp = b.kind === "op";
          const isActive = isOp && activeOp === b.action;
          return (
            <button
              key={b.label}
              onClick={() => handle(b)}
              style={{
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                fontSize: 17,
                fontWeight: 700,
                background: b.kind === "fn"
                  ? "#1a2029"
                  : isOp
                  ? isActive ? accent : "#14202e"
                  : "#161b22",
                color: isOp ? accent : "#e6edf3",
                fontFamily: env.theme.monoFont,
              }}
            >
              {b.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
