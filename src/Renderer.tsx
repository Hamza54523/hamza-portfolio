import { CSSProperties, MouseEvent, useEffect, useRef, useState } from "react";
import PortfolioAssistant from "./PortfolioAssistant";
import {
  ArrowUpRight,
  ArrowRight,
  Download,
  Mail,
  ExternalLink,
  Image as ImageIcon,
  Menu,
  X,
  GripVertical,
  Smartphone, Building2, Code2, Sun, Moon, Terminal, GitBranch, Layers, GraduationCap, Award, Monitor, ChevronDown,
} from "lucide-react";
import {
  Device,
  Page,
  Section,
  Site,
  Style,
  Theme,
  effectiveStyle,
  resolveLink,
  sitePath,
} from "./model";
export type Target = {
  sectionId: string;
  field?: "heading" | "image" | "body" | "item";
  itemId?: string;
};
export const font = (f: Theme["fontFamily"]) =>
  ({
    Inter: "Inter, system-ui, sans-serif",
    Georgia: "Georgia, serif",
    Arial: "Arial, sans-serif",
    Monospace: "ui-monospace, monospace",
  })[f];
const shadow = (s: Style["shadow"]) =>
  s === "soft"
    ? "0 12px 40px #00000013"
    : s === "strong"
      ? "0 18px 48px #00000030"
      : s === "none"
        ? "none"
        : undefined;
const align = (v: Style["align"]) =>
  v === "start" ? "flex-start" : v === "end" ? "flex-end" : v;
function sectionStyles(s: Style, urls: Record<string, string>): CSSProperties {
  const bg = s.backgroundImage && urls[s.backgroundImage];
  return {
    color: s.textColor,
    backgroundColor: s.background,
    backgroundImage: bg
      ? 'url("' + bg + '")'
      : s.gradientEnd
        ? "linear-gradient(135deg," +
          (s.background || "var(--p-bg)") +
          ", " +
          s.gradientEnd +
          ")"
        : undefined,
    backgroundSize: "cover",
    backgroundPosition: "center",
    padding: s.padding !== undefined ? s.padding + "px" : undefined,
    marginBlock: s.margin,
    borderRadius: s.radius,
    borderWidth: s.borderWidth,
    borderStyle: s.borderWidth ? "solid" : undefined,
    borderColor: s.borderColor,
    boxShadow: shadow(s.shadow),
    opacity: s.opacity,
    width: s.width ? s.width + "%" : undefined,
    minHeight: s.minHeight,
    fontFamily: s.fontFamily ? font(s.fontFamily) : undefined,
    fontSize: s.fontSize,
    lineHeight: s.lineHeight,
    letterSpacing: s.letterSpacing,
    textAlign: s.textAlign,
    "--heading-size": s.headingSize ? s.headingSize + "px" : undefined,
    "--heading-color": s.headingColor,
    "--heading-weight": s.fontWeight,
    "--section-gap": s.gap !== undefined ? s.gap + "px" : undefined,
    "--inner-max": s.maxWidth ? s.maxWidth + "px" : undefined,
    "--columns": s.columns,
    "--items-display":
      s.layout === "flex" ? "flex" : s.layout === "grid" ? "grid" : undefined,
    "--items-align": align(s.align),
    "--items-justify": align(s.justify as Style["align"]),
    "--image-size": s.imageSize ? s.imageSize + "px" : undefined,
    "--image-radius":
      s.imageRadius !== undefined ? s.imageRadius + "%" : undefined,
    "--image-fit": s.imageFit,
  } as CSSProperties;
}
const split = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export function Portfolio({
  site,
  page,
  urls,
  device: forced,
  selected,
  onSelect,
  onPage,
  onDrop,
  onDrag,
  preview = false,
}: {
  site: Site;
  page: Page;
  urls: Record<string, string>;
  device?: Device;
  selected?: Target;
  onSelect?: (t: Target) => void;
  onPage?: (id: string) => void;
  onDrop?: (sectionId: string) => void;
  onDrag?: (id: string) => void;
  preview?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null),
    [auto, setAuto] = useState<Device>("desktop"),
    [menu, setMenu] = useState(false);
  const [scheme,setScheme]=useState<"dark"|"light">(()=>{
    if(preview||onSelect)return "dark";
    try{return localStorage.getItem("mhs-color-mode")==="light"?"light":"dark"}catch{return "dark"}
  });
  const [scrollProgress,setScrollProgress]=useState(0);
  const [motion,setMotion]=useState(()=>!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const publicMode=!preview&&!onSelect;
  useEffect(()=>{
    if(!publicMode)return;
    const m=window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange=()=>setMotion(!m.matches);
    m.addEventListener("change",onChange);return()=>m.removeEventListener("change",onChange);
  },[publicMode]);
  useEffect(()=>{
    if(!publicMode)return;
    const update=()=>{const h=document.documentElement.scrollHeight-innerHeight;setScrollProgress(h>0?Math.max(0,Math.min(100,scrollY/h*100)):0)};
    update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);return()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update)};
  },[publicMode]);
  useEffect(()=>{
    if(!publicMode||!motion||!ref.current)return;
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("signal-revealed");observer.unobserve(e.target)}}),{threshold:.12});
    const sections=Array.from(ref.current.querySelectorAll(".p-section:not(.p-hero)"));
    sections.forEach(e=>{if(e.getBoundingClientRect().top>window.innerHeight)e.classList.add("signal-pending");else e.classList.add("signal-revealed");observer.observe(e)});
    return()=>{observer.disconnect();sections.forEach(e=>e.classList.remove("signal-pending","signal-revealed"))};
  },[publicMode,motion,page.id]);
  const changeScheme=()=>{const next=scheme==="dark"?"light":"dark";setScheme(next);if(publicMode)try{localStorage.setItem("mhs-color-mode",next)}catch{}};

  useEffect(() => {
    if (!ref.current || forced) return;
    const observer = new ResizeObserver(([e]) =>
      setAuto(
        e.contentRect.width < 740
          ? "mobile"
          : e.contentRect.width < 1050
            ? "tablet"
            : "desktop",
      ),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [forced]);
  const device = forced || auto,
    t = site.theme;
  const dark=scheme==="dark";
  const visual=dark?{primary:"color-mix(in srgb, "+t.primary+" 40%, #9adfff)",secondary:"#132a43",background:"#081321",surface:"#101f30",text:"#EDF5FF",muted:"#A7B8CD",accent:t.accent}:t;
  const css = {
    "--p-primary": visual.primary,
    "--p-secondary": visual.secondary,
    "--p-bg": visual.background,
    "--p-surface": visual.surface,
    "--p-text": visual.text,
    "--p-muted": visual.muted,
    "--p-accent": visual.accent,
    "--p-radius": t.radius + "px",
    "--p-space": t.spacing,
    "--p-font": font(t.fontFamily),
  } as CSSProperties;
  const visible = page.sections.filter((s) => !s.hidden);
  const navKinds = ["about", "education", "skills", "projects", "certifications", "resume", "contact"];
  const anchor = (s: Section) => page.sections.find(x => x.type === s.type)?.id === s.id ? s.type : s.id;
  const go = (p: Page, e: MouseEvent) => {
    if (onPage) {
      e.preventDefault();
      onPage(p.id);
      setMenu(false);
    }
  };
  return (
    <div
      ref={ref}
      className={
        "portfolio signal-portfolio signal-"+scheme+(publicMode?" signal-public":"")+(motion&&publicMode?" signal-motion":"")+" device-" +
        device +
        " buttons-" +
        t.buttonStyle +
        (onSelect ? " editing" : "")
      }
      style={css}
    >
      {publicMode&&<div className="signal-scroll-progress" style={{width:scrollProgress+"%"}} aria-hidden="true"/>}
      <header className="p-header">
        <a
          className="p-brand"
          href={sitePath()}
          onClick={(e) =>
            go(site.pages.find((p) => p.id === site.homepage)!, e)
          }
        >
          <span className="p-mark">{site.brand.slice(0, 3)}</span>
          <span>{site.title}</span>
        </a>
        <div className="signal-header-actions"><button className="signal-theme-toggle" aria-label={dark?"Switch to light mode":"Switch to dark mode"} title={dark?"Switch to light mode":"Switch to dark mode"} onClick={changeScheme}>{dark?<Sun size={19}/>:<Moon size={18}/>}<span>{dark?"Light":"Dark"}</span></button>
        <button
          className="p-mobile-menu"
          aria-label="Toggle navigation"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X size={20} /> : <Menu size={20} />}
        </button></div>
        <nav className={menu ? "open" : ""} aria-label="Portfolio navigation">
          {visible.filter((s) => navKinds.includes(s.type)).map((s) => (
            <a key={s.id} href={"#" + anchor(s)} onClick={(e) => {
              setMenu(false);
              if (onSelect) { e.preventDefault(); onSelect({ sectionId: s.id }); }
            }}>{s.type === "resume" ? "Resume" : s.type.charAt(0).toUpperCase() + s.type.slice(1)}</a>
          ))}
          {site.pages.filter(p => !p.hidden && p.id !== page.id).map(p => (
            <a key={p.id} href={sitePath(p.id === site.homepage ? "" : p.slug)} onClick={(e) => go(p,e)}>{p.name}</a>
          ))}
        </nav>
      </header>
      <main className="p-main">
        {page.sections
          .filter((s) => onSelect || !s.hidden)
          .map((s) => {
            const style = effectiveStyle(s, device),
              c = s.content,
              chosen = selected?.sectionId === s.id;
            const hit =
              (field: Target["field"], itemId?: string) => (e: MouseEvent) => {
                if (onSelect) {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelect({ sectionId: s.id, field, itemId });
                }
              };
            const image = (
              id: string,
              alt: string,
              field: Target["field"] = "image",
              itemId?: string,
            ) =>
              id && urls[id] ? (
                <img src={urls[id]} alt={alt} onClick={hit(field, itemId)} />
              ) : (
                <div className="p-image-empty" onClick={hit(field, itemId)}>
                  <ImageIcon size={28} />
                  <span>{id ? "Media unavailable" : "Select an image"}</span>
                </div>
              );
            const action = (label: string, url: string, secondary = false) =>
              label && url ? (
                <a
                  className={"p-btn " + (secondary ? "secondary" : "")}
                  href={resolveLink(url, site)}
                  onClick={(e) => {
                    if (onSelect) {
                      e.preventDefault();
                      e.stopPropagation();
                      onSelect({ sectionId: s.id });
                    } else if (onPage && url.startsWith("/")) {
                      const p = site.pages.find((p) => p.slug === url.slice(1));
                      if (p) {
                        e.preventDefault();
                        onPage(p.id);
                      }
                    }
                  }}
                >
                  {label}
                  {secondary ? (
                    <ArrowUpRight size={15} />
                  ) : (
                    <ArrowRight size={16} />
                  )}
                </a>
              ) : null;
            const heading = () =>
              c.title && <h2 onClick={hit("heading")}>{c.title}</h2>;
            const top = () => (
              <>
                {c.eyebrow && <p className="p-kicker">{c.eyebrow}</p>}
                {heading()}
                {c.body && (
                  <p className="p-body" onClick={hit("body")}>
                    {c.body}
                  </p>
                )}
              </>
            );
            const tags = (str: string) =>
              str && (
                <div className="p-tags">
                  {split(str).map((v, i) => (
                    <span key={i}>{v}</span>
                  ))}
                </div>
              );
            const links = (i: (typeof c.items)[number]) => (
              <div className="p-card-links">
                {i.href && (
                  <a
                    href={resolveLink(i.href, site)}
                    onClick={hit("item", i.id)}
                    target={onSelect ? undefined : "_blank"}
                    rel="noreferrer"
                  >
                    {s.type === "projects" ? "View repository" : "View link"} <ArrowUpRight size={14} />
                  </a>
                )}
                {i.demo && (
                  <a
                    href={resolveLink(i.demo, site)}
                    onClick={hit("item", i.id)}
                    target={onSelect ? undefined : "_blank"}
                    rel="noreferrer"
                  >
                    {i.demo.includes("github.com/") && i.demo.includes("/actions/runs/") ? "Workflow run" : "Live demo"} <ExternalLink size={14} />
                  </a>
                )}
              </div>
            );
            const items = () => (
              <div className={"p-grid " + s.type + "-grid"}>
                {c.items.map((i, idx) => (
                  <article
                    key={i.id}
                    className="p-card"
                    onClick={hit("item", i.id)}
                  >
                    {i.image && (
                      <div className="p-card-image">
                        {s.type === "projects" && !onSelect && urls[i.image] ? <a href={urls[i.image]} target="_blank" rel="noreferrer" aria-label={"Open screenshot of " + i.title}>{image(i.image, i.title, "item", i.id)}</a> : image(i.image, i.title, "item", i.id)}
                      </div>
                    )}
                    {s.type === "projects" && !i.image && (
                      <div className="p-project-number">
                        <div className="p-project-placeholder"><span>{i.tags.toLowerCase().includes("flutter") ? <Smartphone size={36}/> : i.tags.toLowerCase().includes("php") ? <Building2 size={36}/> : <Code2 size={36}/>}</span><small>{i.tags.toLowerCase().includes("flutter") ? "Mobile project" : i.tags.toLowerCase().includes("php") ? "Web application" : "Software project"}</small></div>
                        <span className="p-project-index">{String(idx+1).padStart(2,"0")}</span>
                      </div>
                    )}
                    {s.type==="skills"&&<div className="signal-skill-icon">{idx===0?<Terminal size={23}/>:idx===1?<Monitor size={23}/>:idx===2?<Smartphone size={23}/>:<GitBranch size={23}/>}</div>}
                    {s.type==="certifications"&&<div className="signal-cert-icon"><Award size={21}/></div>}
                    {s.type==="education"&&<div className="signal-skill-icon"><GraduationCap size={24}/></div>}
                    {i.subtitle && (
                      <div className="p-card-sub">{i.subtitle}</div>
                    )}
                    {i.title && <h3>{i.title}</h3>}
                    {i.body && <p>{i.body}</p>}
                    {tags(i.tags)}
                    {s.type==="projects" && i.gallery.length>0 && <div className="p-project-gallery" aria-label="Additional project screenshots">{i.gallery.filter(id=>urls[id]).map((id,j)=><a key={id+j} href={urls[id]} target="_blank" rel="noreferrer" onClick={hit("item",i.id)} aria-label={"Open additional screenshot "+(j+1)+" of "+i.title}><img loading="lazy" src={urls[id]} alt={"Screenshot "+(j+1)+" of "+i.title}/></a>)}</div>}
                    {links(i)}
                  </article>
                ))}
              </div>
            );
            let inner;
            switch (s.type) {
              case "hero":
                inner = (
                  <div
                    className={
                      "p-hero-grid image-" + (style.imagePosition || "right")
                    }
                  >
                    <div className="p-hero-copy">
                      <div className="signal-hero-label"><span>{site.brand.toUpperCase()}</span><span>PERSONAL PORTFOLIO</span></div>
                      {c.eyebrow && (
                        <p className="p-kicker">
                          {c.eyebrow}
                        </p>
                      )}
                      <h1 onClick={hit("heading")}>{c.title.includes(" ") ? <>{c.title.split(" ")[0]}<br/><span>{c.title.split(" ").slice(1).join(" ")}</span></> : c.title}</h1>
                      <p className="p-body" onClick={hit("body")}>
                        {c.body}
                      </p>
                      <div className="p-actions">
                        {action(c.buttonLabel, c.buttonHref)}
                        {action(c.secondaryLabel, c.secondaryHref, true)}
                      </div>
                      {page.sections.some(x=>x.type==="skills"&&!x.hidden)&&<div className="signal-focus-row"><span>CURRENT FOCUS</span><div>{page.sections.find(x=>x.type==="skills"&&!x.hidden)!.content.items.slice(1,4).map(x=><span key={x.id}>{x.title==="Development & testing tools"?"DevOps & testing":x.title}</span>)}</div></div>}
                    </div>
                    <div className="p-portrait">
                      <div className="signal-portrait-frame">
                        <div className="signal-portrait-top"><span><Terminal size={15}/> {site.brand.toLowerCase()}.profile</span><span className="signal-portrait-dots" aria-hidden="true"><i/><i/><i/></span></div>
                        <div className="signal-portrait-image">{image(c.image, c.title || "Profile")}</div>
                        <div className="signal-portrait-caption"><div><strong>{c.title}</strong><span>{c.eyebrow}</span></div><div className="signal-profile-mark">{site.brand.slice(0,3).toUpperCase()}</div></div>
                      </div>
                      <div className="signal-orbit one" aria-hidden="true"/><div className="signal-orbit two" aria-hidden="true"/>
                    </div>
                  </div>
                );
                break;
              case "about":
                inner = (
                  <div className="signal-about-layout">
                    <div>{top()}</div>
                    <div className="signal-about-details">
                    {c.image && (
                      <div className="p-standalone-image">
                        {image(c.image, c.title)}
                      </div>
                    )}
                    {c.items.length > 0 && items()}
                    </div>
                  </div>
                );
                break;
              case "contact":
                inner = (
                  <div className="p-contact">
                    <div>
                      {top()}
                      {c.buttonLabel && action(c.buttonLabel, c.buttonHref)}
                    </div>
                    <div className="p-contact-list">
                      {c.items.map((i) => (
                        <div
                          className="p-contact-row"
                          key={i.id}
                          onClick={hit("item", i.id)}
                        >
                          <span>{i.title}</span>
                          {i.href ? (
                            <a
                              href={resolveLink(i.href, site)}
                              onClick={hit("item", i.id)}
                            >
                              {i.subtitle || i.href}
                              <ArrowUpRight size={15} />
                            </a>
                          ) : (
                            <strong>{i.subtitle || i.body}</strong>
                          )}
                        </div>
                      ))}
                      {c.items.some((i) => i.href.startsWith("mailto:")) && (
                        <form
                          className="p-email-form"
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (onSelect) return;
                            const data = new FormData(e.currentTarget),
                              recipient = c.items.find((i) =>
                                i.href.startsWith("mailto:"),
                              )!.href;
                            location.href =
                              recipient +
                              "?subject=" +
                              encodeURIComponent(String(data.get("subject"))) +
                              "&body=" +
                              encodeURIComponent(String(data.get("message")));
                          }}
                        >
                          <label>
                            Subject
                            <input
                              name="subject"
                              required
                              placeholder="What would you like to discuss?"
                            />
                          </label>
                          <label>
                            Message
                            <textarea
                              name="message"
                              required
                              rows={3}
                              placeholder="Your message"
                            />
                          </label>
                          <button className="p-btn" type="submit">
                            <Mail size={16} /> Open email app
                          </button>
                          <small>
                            Opens your email client; nothing is sent
                            automatically.
                          </small>
                        </form>
                      )}
                    </div>
                  </div>
                );
                break;
              case "footer":
                inner = (
                  <div className="p-footer">
                    {c.title && (
                      <strong onClick={hit("heading")}>{c.title}</strong>
                    )}
                    {c.body && <span onClick={hit("body")}>{c.body}</span>}
                    {c.items.length > 0 && items()}
                  </div>
                );
                break;
              case "resume":
                inner = (
                  <div className="p-resume">
                    <div>{top()}</div>
                    {c.file && urls[c.file] && (
                      <a
                        className="p-btn"
                        href={urls[c.file]}
                        download={
                          site.assets.find((a) => a.id === c.file)?.name
                        }
                        onClick={hit("image")}
                      >
                        <Download size={17} />
                        {c.buttonLabel || "Download CV"}
                      </a>
                    )}
                  </div>
                );
                break;
              case "image":
                inner = (
                  <>
                    {top()}
                    <div className="p-standalone-image">
                      {image(c.image, c.title || "Image")}
                    </div>
                  </>
                );
                break;
              case "button":
                inner = (
                  <>
                    {top()}
                    <div className="p-actions">
                      {action(c.buttonLabel, c.buttonHref)}
                    </div>
                  </>
                );
                break;
              case "divider":
                inner = <hr className="p-divider" />;
                break;
              case "text":
                inner = top();
                break;
              default:
                inner = (
                  <>
                    {top()}
                    {items()}
                  </>
                );
            }
            return (
              <section
                key={s.id}
                id={onSelect ? undefined : anchor(s)}
                data-section-id={s.id}
                data-section-type={s.type}
                className={
                  "p-section p-" +
                  s.type +
                  (chosen ? " selected" : "") +
                  (s.hidden ? " is-hidden" : "")
                }
                style={sectionStyles(style, urls)}
                onClick={
                  onSelect ? () => onSelect({ sectionId: s.id }) : undefined
                }
                onDragOver={onDrop ? (e) => e.preventDefault() : undefined}
                onDrop={
                  onDrop
                    ? (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onDrop(s.id);
                      }
                    : undefined
                }
              >
                {onSelect && chosen && (
                  <div
                    className="selection-tag"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", s.id);
                      onDrag?.(s.id);
                    }}
                  >
                    <GripVertical size={13} />
                    {s.name}
                    {s.hidden ? " · Hidden" : ""}
                  </div>
                )}
                <div className="p-inner">
                  {inner}
                  {onSelect && s.hidden && (
                    <div className="hidden-indicator">
                      Hidden from published site
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        {page.sections.length === 0 && (
          <div className="p-empty">
            {" "}
            {preview
              ? "This page has no sections."
              : "This page is under construction."}{" "}
          </div>
        )}
      </main>
      {publicMode&&<PortfolioAssistant site={site} page={page} urls={urls}/>}
    </div>
  );
}
