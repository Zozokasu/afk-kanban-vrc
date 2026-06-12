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
  drawTexture();
}

function drawTexture() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = `900 ${fontSize}px "${fontFamily}"`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = textColor;

  ctx.strokeStyle = "#9CA3AF";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  
  ctx.moveTo(0,0);
  ctx.lineTo(canvas.width, 0);
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(0, canvas.height);
ctx.lineTo(0, 0);

  for (let row = 1; row <= 5; row += 1) {
    const y = cellHeight * row;
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
  }
  ctx.stroke();

  for (let index = 0; index < 10; index += 1) {
    const cellX = (index % 2) * cellWidth;
    const cellY = Math.floor(index / 2) * cellHeight;
    const lines = getCellLines(index);

    if (lines.length === 0) {
      continue;
    }

    ctx.save();
    ctx.setTransform(0.704, 0, 0, 1, 0, 0);
    const centerX = (cellX + cellWidth / 2) / 0.704;
    const centerY = cellY + cellHeight / 2;

    if (lines.length === 1) {
      ctx.fillText(lines[0], centerX, centerY);
    } else {
      ctx.fillText(lines[0], centerX, centerY - lineHeight / 2);
      ctx.fillText(lines[1], centerX, centerY + lineHeight / 2);
    }
    ctx.restore();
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
  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = "afk-kanban-texture.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

document.addEventListener("DOMContentLoaded", init);
