import { test, expect } from "@playwright/test";
import JSZip from "jszip";
import { readFile } from "node:fs/promises";
test("public portfolio contains single-page navigation and assets",async({page})=>{
 await page.goto("/");
 await expect(page.getByRole("heading",{name:"Malik Hamza Shahid"})).toBeVisible();
 for(const id of ["about","education","skills","certifications","resume","contact"])await expect(page.locator("#"+id)).toHaveCount(1);
 await expect(page.locator(".p-portrait img")).toBeVisible();
 expect(await page.locator(".p-portrait img").evaluate((i:HTMLImageElement)=>i.naturalWidth)).toBeGreaterThan(0);
 await page.getByRole("navigation",{name:"Portfolio navigation"}).getByRole("link",{name:"Skills"}).click();
 await expect(page).toHaveURL(/#skills$/);
 await expect(page.locator("a[download]")).toHaveCount(1);
});
test("dashboard editing, persistence and draft isolation",async({page})=>{
 await page.goto("/admin/");
 await expect(page.getByRole("heading",{name:"Welcome, Malik"})).toBeVisible();
 await page.getByRole("button",{name:"Profile & about",exact:true}).click();
 await page.getByLabel("Heading",{exact:true}).first().fill("Draft Test Name");
 await page.getByRole("button",{name:"Save draft",exact:true}).click();
 await expect(page.getByRole("status")).toContainText("Draft saved");
 await page.reload();
 await page.getByRole("button",{name:"Profile & about",exact:true}).click();
 await expect(page.getByLabel("Heading",{exact:true}).first()).toHaveValue("Draft Test Name");
 await page.getByRole("button",{name:"Preview",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Draft Test Name"})).toBeVisible();
 await page.goto("/");
 await expect(page.getByRole("heading",{name:"Malik Hamza Shahid"})).toBeVisible();
 await expect(page.getByText("Draft Test Name",{exact:true})).toHaveCount(0);
});
test("project entry CRUD, file upload, ZIP and backup",async({page})=>{
 await page.goto("/admin/");
 await page.getByRole("navigation",{name:"Admin navigation"}).getByRole("button",{name:"Projects",exact:true}).click();
 await page.getByRole("button",{name:"Add entry"}).click();
 await page.getByLabel("Title",{exact:true}).fill("Synthetic test project");
 await page.getByLabel("Description",{exact:true}).last().fill("Example content");
 await page.getByLabel("GitHub / project link",{exact:true}).fill("https://example.com/repo");
 await page.getByLabel("Upload Screenshot / Image").setInputFiles({name:"test.png",mimeType:"image/png",buffer:await readFile("public/assets/student-management.png")});
 await expect(page.getByRole("status")).toContainText("File added");
 await expect(page.getByText("test.png",{exact:true}).first()).toBeVisible();
 await page.getByLabel("Upload additional screenshot").setInputFiles({name:"gallery-test.png",mimeType:"image/png",buffer:await readFile("public/assets/civsync-login.png")});
 await expect(page.getByRole("status")).toContainText("File added");
 await page.getByRole("button",{name:"Save draft",exact:true}).click();
 await expect(page.getByRole("status")).toContainText("Draft saved");
 await page.getByRole("button",{name:"Export for GitHub",exact:true}).click();
 const pub=page.waitForEvent("download");
 await page.getByRole("button",{name:"Download publication ZIP"}).click();
 const path=await (await pub).path();
 const zip=await JSZip.loadAsync(await readFile(path));
 const site=JSON.parse(await zip.file("public/content.json")!.async("string"));
 const row=site.pages[0].sections.find((s:any)=>s.type==="projects").content.items.find((i:any)=>i.title==="Synthetic test project");
 expect(row.image).toBeTruthy();
 expect(row.gallery).toHaveLength(1);
 expect(zip.file("public/"+site.assets.find((a:any)=>a.id===row.gallery[0]).path)).toBeTruthy();
 expect(zip.file("public/"+site.assets.find((a:any)=>a.id===row.image).path)).toBeTruthy();
 await page.getByRole("button",{name:"Settings",exact:true}).click();
 const bk=page.waitForEvent("download");
 await page.getByRole("button",{name:"Download backup"}).click();
 const backup=await (await bk).path();
 expect(JSON.parse(await readFile(backup,"utf8")).format).toBe("mhs-studio-backup-v1");
 await page.getByLabel("Restore backup").setInputFiles({name:"backup.json",mimeType:"application/json",buffer:await readFile(backup)});
 await expect(page.getByRole("status")).toContainText("Content loaded");
 await page.getByRole("navigation",{name:"Admin navigation"}).getByRole("button",{name:"Projects",exact:true}).click();
 await expect(page.getByText("Synthetic test project",{exact:true})).toBeVisible();
 page.once("dialog",d=>d.accept());
 await page.getByRole("button",{name:"Delete Synthetic test project"}).click();
 await expect(page.getByText("Synthetic test project",{exact:true})).toHaveCount(0);
});
test("invalid URLs are rejected instead of saved",async({page})=>{
 await page.goto("/admin/");
 await page.getByRole("navigation",{name:"Admin navigation"}).getByRole("button",{name:"Profile & about"}).click();
 await page.getByLabel("Button link",{exact:true}).fill("javascript:alert(1)");
 await page.getByRole("button",{name:"Save draft",exact:true}).click();
 await expect(page.getByRole("alert")).toContainText("Could not save");
});
test("mobile menu and admin navigation fit the viewport",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/");
 await expect(page.getByRole("button",{name:"Toggle navigation"})).toBeVisible();
 await page.getByRole("button",{name:"Toggle navigation"}).click();
 await page.getByRole("navigation",{name:"Portfolio navigation"}).getByRole("link",{name:"Skills"}).click();
 await expect(page).toHaveURL(/#skills$/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.goto("/admin/");
 await page.getByRole("button",{name:"Open menu"}).click();
 await page.getByRole("navigation",{name:"Admin navigation"}).getByRole("button",{name:"Skills",exact:true}).click();
 await expect(page.getByRole("heading",{name:"Skills",level:1})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test("advanced editor remains optional",async({page})=>{
 await page.goto("/admin/");
 await page.getByRole("navigation",{name:"Admin navigation"}).getByRole("button",{name:"Settings",exact:true}).click();
 await page.getByRole("button",{name:"Open advanced editor"}).click();
 await expect(page).toHaveURL(/advanced=1/);
 await expect(page.getByText("Portfolio Studio",{exact:true})).toBeVisible();
 await page.getByRole("link",{name:"Back to dashboard"}).click();
 await expect(page.getByRole("heading",{name:"Welcome, Malik"})).toBeVisible();
});

test("dark/light theme persists and hidden projects remain excluded",async({page})=>{
 await page.goto("/");
 await expect(page.locator(".signal-portfolio")).toHaveClass(/signal-dark/);
 await expect(page.locator("#projects")).toHaveCount(0);
 await expect(page.getByRole("navigation",{name:"Portfolio navigation"}).getByRole("link",{name:"Projects",exact:true})).toHaveCount(0);
 await page.getByRole("button",{name:"Switch to light mode"}).click();
 await expect(page.locator(".signal-portfolio")).toHaveClass(/signal-light/);
 await page.reload();
 await expect(page.locator(".signal-portfolio")).toHaveClass(/signal-light/);
 await page.getByRole("button",{name:"Switch to dark mode"}).click();
 await expect(page.locator(".signal-portfolio")).toHaveClass(/signal-dark/);
});
test("portfolio guide uses public data only and closes on escape",async({page})=>{
 await page.goto("/");
 await page.getByRole("button",{name:"Open portfolio assistant"}).click();
 await page.getByRole("button",{name:"What are his skills?"}).click();
 await expect(page.getByRole("dialog",{name:"Portfolio assistant"})).toContainText("GitHub Actions");
 await page.getByRole("textbox",{name:"Ask a question"}).fill("What projects has he deployed?");
 await page.getByRole("button",{name:"Send question"}).click();
 await expect(page.getByRole("dialog",{name:"Portfolio assistant"})).toContainText("Finished projects are not currently showcased");
 await page.getByRole("textbox",{name:"Ask a question"}).fill("What is his private phone number?");
 await page.getByRole("button",{name:"Send question"}).click();
 await expect(page.getByRole("dialog",{name:"Portfolio assistant"})).toContainText("don't have private information");
 await page.getByRole("textbox",{name:"Ask a question"}).press("Escape");
 await expect(page.getByRole("dialog",{name:"Portfolio assistant"})).toHaveCount(0);
});
test("reduced motion is respected and local guide works on mobile",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 await expect(page.locator(".signal-portfolio")).not.toHaveClass(/signal-motion/);
 await page.getByRole("button",{name:"Open portfolio assistant"}).click();
 await page.getByRole("button",{name:"Where does he study?"}).click();
 await expect(page.getByRole("dialog",{name:"Portfolio assistant"})).toContainText("Riphah International University");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test("on-device AI adapter runs with prompt API available, without server calls",async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(window,"LanguageModel",{configurable:true,value:{
    availability:async()=> "available",
    create:async()=>({prompt:async(input:string)=> {
     const {verifiedPortfolioAnswer}=JSON.parse(input);
     return "AI reformulation: "+verifiedPortfolioAnswer;
    },destroy:()=>{}})
  }});
 });
 await page.goto("/");
 await page.getByRole("button",{name:"Open portfolio assistant"}).click();
 await page.getByRole("button",{name:"Enable on-device AI"}).click();
 await expect(page.getByText("On-device AI is ready.",{exact:false})).toBeVisible();
 await page.getByRole("button",{name:"Who is Hamza?"}).click();
 await expect(page.getByText("AI reformulation:",{exact:false})).toBeVisible();
 await expect(page.getByRole("dialog",{name:"Portfolio assistant"})).toContainText("Riphah International University");
 await page.getByRole("button",{name:"Use basic guide instead"}).click();
});
