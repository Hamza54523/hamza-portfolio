import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Site, SiteSchema, base, sitePath } from "./model";
import { useAssetURLs } from "./assets";
import { Portfolio } from "./Renderer";
import SimpleEditor from "./SimpleEditor";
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
  const home = site.pages.find((p) => p.id === site.homepage);
  const existing = site.pages.find((p) => p.slug === route && !p.hidden);
  const legacy = ["about", "projects", "contact", "skills", "certifications", "resume", "education"].includes(route);
  const page = route ? existing || (legacy ? home : undefined) : home;
  useEffect(() => {
    if (!existing && legacy && home) {
      const visible = home.sections.some(s=>s.type===route&&!s.hidden);
      history.replaceState(null, "", sitePath() + (visible?"#"+route:""));
      if(visible) requestAnimationFrame(() => document.getElementById(route)?.scrollIntoView());
    } else if (location.hash) {
      const id=location.hash.slice(1);
      requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView());
    }
  }, [existing, legacy, home, route]);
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
    if (admin) document.title = "Portfolio Manager | Admin";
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
  return admin ? (new URLSearchParams(location.search).get("advanced") === "1" ? <><div className="advanced-return"><a href={sitePath("admin")}>← Back to dashboard</a></div><Editor {...data} /></> : <SimpleEditor {...data} />) : <Public site={data.published} />;
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

import "./signal.css";
