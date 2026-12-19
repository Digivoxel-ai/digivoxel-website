#!/usr/bin/env node
// Offline tests for the generated portfolio and the actual filter handler.
// Run after npm run build. The full browser suite remains separate.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const work = read("site/cases/index.html");
const home = read("site/index.html");
const detail = read("site/cases/the-good-pantry/index.html");
const css = read("site/assets/css/style.css");
const source = read("site/assets/js/main.js");
const projects = [...work.matchAll(/<article class="portfolio-project[^"]*" id="([^"]+)" data-project-categories="([^"]+)">/g)].map(m => ({id:m[1],dataset:{projectCategories:m[2]},hidden:false}));
assert.deepEqual(projects.map(p=>p.id),["dealdirect","woah","the-good-pantry"]);
assert(!/Creative Explorations|data-portfolio-carousel|explore-slider/.test(work));
assert(!/data-cases-slider|class="cases-slider"|id="cases"/.test(home));
assert(home.includes('id="testimonials"') && home.includes("30+") && home.includes("100K+"));
assert(work.includes('href="/cases/the-good-pantry/"') && detail.includes("The Good Pantry"));
assert(work.includes('https://www.instagram.com/digivoxel/') && work.includes('https://x.com/Digivoxel9'));
assert(read("site/sitemap.xml").includes("/cases/the-good-pantry/"));
assert(work.indexOf("Live website previews") < work.indexOf("Brand identity &amp; packaging"));
assert(!work.includes("UI/UX design"), "No empty Figma section");
assert(detail.includes("The design brief") && detail.includes("The monogram") && detail.includes("Beyond the label"));
assert.equal([...detail.matchAll(/class="pantry-art-crop"/g)].length,6);
assert(!detail.includes("pantry-gallery") && detail.includes("#A3A915") && detail.includes("#3F3929"));
assert(css.includes("portfolio-group[hidden]") && css.includes(".pantry-identity-grid"));

assert(css.includes(".portfolio-card:hover .portfolio-arrow") && css.includes(".portfolio-card:focus-visible .portfolio-arrow"));
const filterKeys=[...work.matchAll(/data-portfolio-filter="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(filterKeys,["websites","branding"]);
const buttons = filterKeys.map(value => ({
  dataset:{portfolioFilter:value}, setAttribute(key,v){this[key]=v;},
  addEventListener(type,cb){this.click=cb;}
}));
const filters={hidden:true}, status={textContent:""};
const groups=[projects.slice(0,2),projects.slice(2)].map(members=>({hidden:false,querySelector(){return members.find(p=>!p.hidden);}}));
const code=source.split("/* ---------------- Portfolio category filters ---------------- */")[1].split('/* ---------------- "goal"')[0];
vm.runInNewContext(code,{
  $: (sel) => sel === "[data-portfolio-filters]" ? filters : status,
  $$: (sel) => sel === "[data-portfolio-filter]" ? buttons : sel === "[data-portfolio-group]" ? groups : projects
});
assert.equal(filters.hidden,false);
const all=["dealdirect","woah","the-good-pantry"];
const website=["dealdirect","woah"];
const branding=["woah","the-good-pantry"];
const visible=()=>projects.filter(p=>!p.hidden).map(p=>p.id);
assert.deepEqual(visible(),all);
assert.equal(buttons.filter(b=>b["aria-pressed"]==="true").length,0);
for(const [i,expected,active,brandHidden] of [[0,website,0,true],[0,all,null,false],[1,branding,1,false],[0,website,0,true],[0,all,null,false]]){
  buttons[i].click();
  assert.deepEqual(visible(),expected);
  assert.equal(buttons.filter(b=>b["aria-pressed"]==="true").length,active===null?0:1);
  if(active!==null) assert.equal(buttons[active]["aria-pressed"],"true");
  assert(status.textContent.startsWith(String(expected.length)));
  assert.equal(groups[0].hidden,false);
  assert.equal(groups[1].hidden,brandHidden);
}
assert(!source.includes('const slider = $("[data-cases-slider]")'));
console.log("PASS: real artwork, retired sections absent, linked case page, sitemap, social links, client stats and two toggle filters and reset; hover/focus CSS present.");
