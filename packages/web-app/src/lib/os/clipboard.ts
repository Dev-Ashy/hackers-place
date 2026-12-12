import { useCallback, useState } from "react";

export function useClipboard() {
  const [text, setText] = useState<string>("");
  const copy = useCallback((value: string) => {
    setText(value);
    try {
      void navigator.clipboard?.writeText(value);
    } catch {
      // clipboard unavailable
    }
  }, []);
  return { text, copy };
}
