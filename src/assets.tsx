import { useEffect, useState } from "react";
import { Asset, assetURL } from "./model";
import { readAsset } from "./storage";
export function useAssetURLs(assets: Asset[]) {
  const [state, setState] = useState<Record<string, string>>({});
  const signature = JSON.stringify(assets);
  useEffect(() => {
    let cancelled = false;
    const created: string[] = [];
    const urls: Record<string, string> = {};
    for (const a of assets) {
      const url = assetURL(a);
      if (url) urls[a.id] = url;
    }
    setState(urls);
    Promise.all(
      assets
        .filter((a) => !a.path)
        .map(async (a) => {
          try {
            const blob = await readAsset(a);
            if (cancelled) return;
            const url = URL.createObjectURL(blob);
            created.push(url);
            urls[a.id] = url;
            setState({ ...urls });
          } catch {
            if (!cancelled) setState((v) => ({ ...v, [a.id]: "" }));
          }
        }),
    );
    return () => {
      cancelled = true;
      created.forEach(URL.revokeObjectURL);
    };
  }, [signature]);
  return state;
}
