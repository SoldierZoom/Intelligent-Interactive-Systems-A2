import fs from "node:fs/promises";
import { Presentation, PresentationFile } from "@oai/artifact-tool";
import { resolvePresentationFont } from "C:/Users/willi/.codex/plugins/cache/openai-primary-runtime/presentations/26.1205.10035/skills/presentations/container_tools/artifact_tool_utils.mjs";

const outDir = ".codex-presentation-build";
await fs.mkdir(outDir, { recursive: true });
const font = resolvePresentationFont();
const ppt = Presentation.create({ slideSize: { width: 1280, height: 720 } });
const slide = ppt.slides.add();
slide.background.fill = "#F7F5F0";

const C = {
  ink: "#152A3A",
  muted: "#516371",
  teal: "#087E83",
  tealLight: "#DCEFED",
  gold: "#E5AF45",
  white: "#FFFFFF",
  line: "#D7DFDE",
  pale: "#EAF0EF",
};

function box(name, x, y, w, h, fill = "none", radius = false) {
  return slide.shapes.add({
    name,
    geometry: radius ? "roundRect" : "rect",
    position: { left: x, top: y, width: w, height: h },
    fill,
    line: { style: "solid", fill: "none", width: 0 },
  });
}

function txt(name, value, x, y, w, h, size, color = C.ink, bold = false, opts = {}) {
  const s = slide.shapes.add({
    name,
    geometry: "textbox",
    position: { left: x, top: y, width: w, height: h },
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  s.text = value;
  s.text.style = {
    typeface: font,
    fontSize: `${size}pt`,
    color,
    bold,
    verticalAlignment: opts.verticalAlignment ?? "middle",
    insets: 0,
    wrap: true,
  };
  return s;
}

// Heading and short context line
box("title accent", 64, 66, 8, 52, C.teal);
txt("Slide title", "Why show evidence beside each claim?", 92, 60, 1118, 58, 31, C.ink, true);
txt("Slide subtitle", "Research on verification shaped ClaimCheck’s evidence-first interface.", 92, 122, 1090, 34, 17, C.muted);

// Two-column evidence-to-design composition
txt("Research section heading", "RESEARCH INSIGHT", 70, 204, 430, 26, 13, C.teal, true);
box("research accent", 70, 242, 5, 194, C.gold);
txt("Research finding one", "Passage retrieval offered a useful balance of speed and accuracy.", 94, 244, 392, 83, 23, C.ink, true);
box("finding divider", 94, 343, 386, 1, C.line);
txt("Research finding two", "Participants using LLM explanations were less likely to detect errors.", 94, 360, 392, 79, 18, C.muted);
txt("Research citation", "Irons et al. (2026) · arXiv:2603.11393", 70, 465, 430, 24, 12, C.muted);

box("column divider", 534, 197, 1, 328, C.line);
txt("Design section heading", "DESIGN RESPONSE IN CLAIMCHECK", 580, 204, 630, 26, 13, C.teal, true);

// AI mode row
box("AI mode band", 580, 245, 630, 116, C.white, true);
box("AI mode marker", 580, 245, 7, 116, C.teal);
txt("AI mode label", "AI MODE", 608, 260, 120, 24, 12, C.teal, true);
txt("AI mode detail", "AI proposes a support label", 608, 291, 242, 44, 20, C.ink, true);
box("AI mode separator", 872, 266, 1, 72, C.line);
txt("AI evidence detail", "Relevant source passage stays visible for the user to inspect.", 896, 269, 286, 66, 17, C.muted);

// Non-AI mode row
box("Non-AI mode band", 580, 381, 630, 116, C.pale, true);
box("Non-AI mode marker", 580, 381, 7, 116, C.gold);
txt("Non-AI mode label", "NON-AI MODE", 608, 396, 150, 24, 12, C.teal, true);
txt("Non-AI mode detail", "OpenIE extracts claims; BM25 retrieves passages.", 608, 427, 254, 48, 18, C.ink, true);
box("Non-AI mode separator", 872, 402, 1, 72, C.line);
txt("User judgement detail", "The user decides whether the evidence supports each claim.", 896, 405, 286, 66, 17, C.muted);

// Closing design principle
box("takeaway band", 70, 553, 1140, 78, C.ink, true);
txt("Design principle label", "DESIGN PRINCIPLE", 94, 568, 180, 21, 11, "#93D6D0", true);
txt("Design principle", "Show the evidence. Keep the judgement inspectable.", 94, 589, 1080, 30, 22, C.white, true);

txt("Source footer", "Source: Irons, J. et al. (2026), To Believe or Not To Believe, arXiv:2603.11393.", 70, 662, 1140, 22, 11, C.muted);

slide.speakerNotes.text = [
  "Narration cue: My literature review found that the format of supporting information matters. In one study, retrieved passages offered a useful balance of speed and accuracy, while participants given LLM explanations were less likely to detect errors. That led me to show passages beside claims. ClaimCheck’s AI mode adds a support label, but keeps the passage visible. In non-AI mode, the system retrieves passages and the user makes the support judgement.",
  "Source: Irons, J., Cooper, P., Bolucu, N., Timmer, R., Yang, H., Lee, C., Jin, B., Duenser, A. and Wan, S. (2026). To Believe or Not To Believe: Comparing Supporting Information Tools to Aid Human Judgments of AI Veracity. arXiv:2603.11393. https://arxiv.org/abs/2603.11393",
].join("\n\n");

const png = await ppt.export({ slide, format: "png", scale: 1 });
await fs.writeFile(`${outDir}/why-this-design.png`, new Uint8Array(await png.arrayBuffer()));
const draft = await PresentationFile.exportPptx(ppt);
await draft.save(`${outDir}/why-this-design-draft.pptx`);
console.log(JSON.stringify({ font, slideCount: ppt.slides.items.length, rendered: `${outDir}/why-this-design.png`, draft: `${outDir}/why-this-design-draft.pptx` }));
