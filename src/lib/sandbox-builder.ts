import { ProjectFile, VisualThemeConfig } from "@/types/atoms";

const STORAGE_GUARD_SCRIPT = `<script>
(function() {
  try {
    var k = "__atoms_storage_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
  } catch (err) {
    var mem = {};
    var fallbackStorage = {
      getItem: function(key) { return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null; },
      setItem: function(key, val) { mem[key] = String(val); },
      removeItem: function(key) { delete mem[key]; },
      clear: function() { mem = {}; }
    };
    try {
      Object.defineProperty(window, "localStorage", { value: fallbackStorage, configurable: true });
    } catch (_) {}
  }
})();
</script>`;

export function buildPreviewHtml(
  files: ProjectFile[],
  visualConfig?: VisualThemeConfig
): string {
  const htmlFile = files.find((f) => f.path === "index.html");
  const cssFile = files.find((f) => f.path === "styles.css");
  const jsFile = files.find((f) => f.path === "app.js");

  let html =
    htmlFile?.content ||
    "<div style='padding:24px;color:#fff'>No index.html found</div>";
  const css = cssFile?.content || "";
  const js = jsFile?.content || "";

  const radiusMap = {
    sharp: "4px",
    rounded: "12px",
    pill: "22px",
  };
  const fontMap = {
    sans: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, Cambria, 'Times New Roman', serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  };
  const paddingScale = visualConfig?.density === "compact" ? "0.85" : "1";

  const visualOverrideCss = visualConfig
    ? `
    :root {
      --atoms-primary: ${visualConfig.primaryColor};
      --atoms-bg: ${visualConfig.backgroundColor};
      --atoms-radius: ${radiusMap[visualConfig.borderRadius]};
      --atoms-font: ${fontMap[visualConfig.fontStyle]};
      --atoms-scale: ${paddingScale};
    }
    body {
      font-family: var(--atoms-font) !important;
      background-color: var(--atoms-bg) !important;
    }
    .atoms-card, .card, .panel, button, input, select, textarea {
      border-radius: var(--atoms-radius) !important;
    }
    .atoms-primary-btn, .btn-primary {
      background: var(--atoms-primary) !important;
      border-color: var(--atoms-primary) !important;
    }
    .atoms-accent-text {
      color: var(--atoms-primary) !important;
    }
  `
    : "";

  if (html.includes("</head>") && html.includes("</body>")) {
    html = html.replace(
      "</head>",
      `${STORAGE_GUARD_SCRIPT}\n<style>${css}\n${visualOverrideCss}</style>\n</head>`
    );
    html = html.replace(
      "</body>",
      `<script>\ntry {\n${js}\n} catch (e) {\n  console.error("Sandbox runtime error:", e);\n}\n</script>\n</body>`
    );
    return html;
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${STORAGE_GUARD_SCRIPT}
  <style>
    ${css}
    ${visualOverrideCss}
  </style>
</head>
<body>
  ${html}
  <script>
    try {
      ${js}
    } catch (e) {
      console.error("Sandbox runtime error:", e);
    }
  </script>
</body>
</html>`;
}
