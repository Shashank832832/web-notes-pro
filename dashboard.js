import { getAllScreenshots, deleteScreenshot, clearDatabase } from './db.js';

const grid = document.getElementById('notesGrid');
const masterToggle = document.getElementById('masterToggle');
const cropToggle = document.getElementById('cropToggle');

async function renderUI() {
  const items = await getAllScreenshots();
  grid.innerHTML = '';
  
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <button class="del-btn" data-id="${item.id}" title="Delete screenshot">×</button>
      <img src="${URL.createObjectURL(item.blob)}">
      <div style="font-size:11px; color:#777; margin: 8px 0 2px 0;">Captured: ${item.timestamp}</div>
      <textarea placeholder="Write a note here..." id="note-${item.id}"></textarea>
    `;
    grid.appendChild(card);
  });
}

grid.addEventListener('click', async (e) => {
  if (e.target.classList.contains('del-btn')) {
    const id = parseInt(e.target.dataset.id);
    await deleteScreenshot(id);
    renderUI();
  }
});

chrome.storage.local.get(["extensionEnabled", "cropMode"], (data) => {
  masterToggle.checked = data.extensionEnabled !== false;
  cropToggle.checked = data.cropMode || false;
});

masterToggle.onchange = () => chrome.storage.local.set({ extensionEnabled: masterToggle.checked });
cropToggle.onchange = () => chrome.storage.local.set({ cropMode: cropToggle.checked });

// PDF Generation - Treats Image + Note as one block
document.getElementById('generatePdf').onclick = async () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const items = await getAllScreenshots();
  if (!items.length) return alert("No screenshots to export.");

  const margin = 10;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - (margin * 2);
  let currentY = margin;

  for (let i = 0; i < items.length; i++) {
    const dataUrl = await new Promise(r => {
      const reader = new FileReader();
      reader.onloadend = () => r(reader.result);
      reader.readAsDataURL(items[i].blob);
    });

    const imgProps = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.width, h: img.height });
      img.src = dataUrl;
    });

    // 1. Calculate Image Dimensions
    const ratio = imgProps.h / imgProps.w;
    let imgW = maxWidth;
    let imgH = maxWidth * ratio;
    if (imgH > 100) { imgH = 100; imgW = imgH / ratio; }

    // 2. Calculate Note Text Dimensions
    const noteElement = document.getElementById(`note-${items[i].id}`);
    const noteText = noteElement ? noteElement.value : "";
    doc.setFontSize(10);
    const splitNote = doc.splitTextToSize(noteText, maxWidth);
    const lineHeight = 5;
    const noteHeight = (splitNote.length * lineHeight) + 5;

    // 3. Treat as Single Element: Check if combined height fits
    const totalBlockHeight = imgH + noteHeight + 10; // Image + Text + Spacing

    if (currentY + totalBlockHeight > pageHeight - margin) {
      doc.addPage();
      currentY = margin;
    }

    // 4. Draw Image
    doc.addImage(dataUrl, 'PNG', margin, currentY, imgW, imgH);
    currentY += imgH + 5;

    // 5. Draw Text
    doc.text(splitNote, margin, currentY);
    currentY += noteHeight + 5; // Move Y for the next block
  }
  doc.save("WebNotes_Study.pdf");
};

document.getElementById('clearAll').onclick = async () => {
  if (confirm("Are you sure?")) {
    await clearDatabase();
    renderUI();
  }
};

renderUI();