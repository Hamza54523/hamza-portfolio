import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Site, SiteSchema, base, sitePath } from "./model";
import { useAssetURLs } from "./assets";
import { Portfolio } from "./Renderer";
import Editor from "./Editor";
import "./styles.css";
async function read(name: string) {
  const res = await fetch(base + name, { cache: "no-cache" });
  if (!res.ok) throw Error("Unable to load " + name);
  return SiteSchema.parse(await res.json());
}
function Public({ site }: { site: Site }) {
  const urls = useAssetURLs(site.assets),
    route = location.pathname.startsWith(base)
      ? location.pathname.slice(base.length).replace(/^\/+|\/+$/g, "")
      : location.pathname.replace(/^\/+|\/+$/g, "");
  const page = route
    ? site.pages.find((p) => p.slug === route && !p.hidden)
    : site.pages.find((p) => p.id === site.homepage);
  useEffect(() => {
    document.title = page
      ? site.title + " | " + page.name
      : site.title + " | Page not found";
  }, [site, page]);
  return page ? (
    <Portfolio site={site} page={page} urls={urls} />
  ) : (
    <main className="load-screen">
      <h1>Page not found</h1>
      <a href={sitePath()}>Back to homepage</a>
    </main>
  );
}
function App() {
  const [data, setData] = useState<{ published: Site; defaults: Site } | null>(
      null,
    ),
    [error, setError] = useState("");
  const admin =
    location.pathname.replace(/\/$/, "") === base.replace(/\/$/, "") + "/admin";
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const published = await read("content.json"),
          defaults = admin ? await read("default-content.json") : published;
        if (live) setData({ published, defaults });
      } catch (e) {
        if (live) setError((e as Error).message);
      }
    })();
    return () => {
      live = false;
    };
  }, [admin]);
  useEffect(() => {
    if (admin) document.title = "Portfolio Studio | Visual Editor";
  }, [admin]);
  if (error)
    return (
      <main className="load-screen">
        <h1>Unable to load portfolio</h1>
        <p>{error}</p>
        <button onClick={() => location.reload()}>Retry</button>
      </main>
    );
  if (!data)
    return (
      <main className="load-screen">
        <div className="loader" />
        <p>Loading portfolio…</p>
      </main>
    );
  return admin ? <Editor {...data} /> : <Public site={data.published} />;
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
