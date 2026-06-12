const canvas = document.getElementById("textureCanvas");
const ctx = canvas.getContext("2d");
const saveButton = document.getElementById("saveBtn");
const textInputs = Array.from(document.querySelectorAll(".text-input"));
const textColor = "#0E59AB";
const cellWidth = 1024;
const cellHeight = 384;
const fontSize = 170;
const lineHeight = 160;
const fontFamily = "Source Han Sans VF";
const storageCookieName = "afk-kanban-texts";
const storageMaxAge = 60 * 60 * 24 * 30; // 30 日

async function init() {
  await loadFont();
  restoreInputsFromCookie();
  textInputs.forEach((textarea) => textarea.addEventListener("input", handleInputChange));
  saveButton.addEventListener("click", handleSave);
  render();
}

async function loadFont() {
  const fontString = `900 ${fontSize}px "${fontFamily}"`;
  await document.fonts.load(fontString);
  await document.fonts.ready;
}

function render() {
  drawTexture(ctx, true);
}

function drawTexture(renderCtx, includeGuides = true) {
  renderCtx.setTransform(1, 0, 0, 1, 0, 0);
  renderCtx.clearRect(0, 0, canvas.width, canvas.height);
  renderCtx.fillStyle = "#FFFFFF";
  renderCtx.fillRect(0, 0, canvas.width, canvas.height);

  renderCtx.font = `900 ${fontSize}px "${fontFamily}"`;
  renderCtx.textAlign = "center";
  renderCtx.textBaseline = "middle";
  renderCtx.fillStyle = textColor;

  if (includeGuides) {
    renderCtx.strokeStyle = "#9CA3AF";
    renderCtx.lineWidth = 2;
    renderCtx.beginPath();
    renderCtx.moveTo(canvas.width / 2, 0);
    renderCtx.lineTo(canvas.width / 2, canvas.height);

    for (let row = 1; row <= 5; row += 1) {
      const y = cellHeight * row;
      renderCtx.moveTo(0, y);
      renderCtx.lineTo(canvas.width, y);
    }
    renderCtx.stroke();
  }

  for (let index = 0; index < 10; index += 1) {
    const cellX = (index % 2) * cellWidth;
    const cellY = Math.floor(index / 2) * cellHeight;
    const lines = getCellLines(index);

    if (lines.length === 0) {
      continue;
    }

    renderCtx.save();
    renderCtx.setTransform(0.704, 0, 0, 1, 0, 0);
    const centerX = (cellX + cellWidth / 2) / 0.704;
    const centerY = cellY + cellHeight / 2;

    if (lines.length === 1) {
      renderCtx.fillText(lines[0], centerX, centerY);
    } else {
      renderCtx.fillText(lines[0], centerX, centerY - lineHeight / 2);
      renderCtx.fillText(lines[1], centerX, centerY + lineHeight / 2);
    }
    renderCtx.restore();
  }
}

function getCellLines(index) {
  const raw = textInputs[index]?.value || "";
  const normalized = raw.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n").slice(0, 2).map((line) => line.trim());
  return lines.filter((line) => line.length > 0);
}

function handleInputChange() {
  saveInputsToCookie();
  render();
}

function restoreInputsFromCookie() {
  const cookieString = document.cookie;
  const cookieMatch = cookieString.match(new RegExp(`(?:^|; )${storageCookieName}=([^;]*)`));
  if (!cookieMatch) {
    return;
  }

  try {
    const savedValue = decodeURIComponent(cookieMatch[1]);
    const values = JSON.parse(savedValue);
    if (!Array.isArray(values)) {
      return;
    }

    values.forEach((value, index) => {
      if (typeof value === "string" && textInputs[index]) {
        textInputs[index].value = value;
      }
    });
  } catch (error) {
    console.warn("Cookie の復元に失敗しました:", error);
  }
}

function saveInputsToCookie() {
  const values = textInputs.map((textarea) => textarea.value);
  const cookieValue = encodeURIComponent(JSON.stringify(values));
  document.cookie = `${storageCookieName}=${cookieValue}; path=/; max-age=${storageMaxAge}; samesite=lax`;
}

function handleSave() {
  render();
  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = canvas.width;
  exportCanvas.height = canvas.height;
  const exportCtx = exportCanvas.getContext("2d");

  drawTexture(exportCtx, false);

  const dataUrl = exportCanvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = "afk-kanban-texture.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

document.addEventListener("DOMContentLoaded", init);
