// ===============================
// ELEMENTS
// ===============================
const ssidInput = document.getElementById('ssid');
const ssidError = document.getElementById('ssid-error');
const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');
const passwordError = document.getElementById('password-error');
const encSelect = document.getElementById('encryption');
const hiddenCheck = document.getElementById('hidden');

const generateBtn = document.getElementById('generate');
const downloadBtn = document.getElementById('download');
const copyBtn = document.getElementById('copy');
const copyTxtBtn = document.getElementById('copytxt');

const qrcodeContainer = document.getElementById('qrcodeContainer');
const summary = document.getElementById('summary');
const summaryTitle = document.getElementById('summaryTitle');
const passwordField = document.getElementById('passwordField');

const qrColorInput = document.getElementById('qrColor');
const bgColorInput = document.getElementById('bgColor');

let qrcode = null;


// ===============================
// THEME TOGGLE
// ===============================
const themeToggle = document.getElementById('theme-toggle');

function applyTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.checked = theme === 'dark';
}

function initTheme(){
  const saved = localStorage.getItem('theme') || 'light';
  applyTheme(saved);
}

function toggleTheme(){
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  applyTheme(next);
}

initTheme();
themeToggle.addEventListener('change', toggleTheme);


// ===============================
// PASSWORD VISIBILITY
// ===============================
function updatePasswordVisibility(){
  passwordField.style.display =
    encSelect.value === 'nopass' ? 'none' : 'block';
}

encSelect.addEventListener('change', updatePasswordVisibility);
updatePasswordVisibility();

// ===============================
// TOGGLE PASSWORD
// ===============================
togglePassword.addEventListener('change', () => {
  passwordInput.type = togglePassword.checked ? 'text' : 'password';
});


// ===============================
// BUILD WIFI STRING
// ===============================
function buildWifiString(ssid, pwd, enc, hidden){
  const esc = v => String(v).replace(/([\\;,:"])/g,'\\$1');

  let s = `WIFI:T:${enc};S:${esc(ssid)};`;

  if(enc !== 'nopass' && pwd){
    s += `P:${esc(pwd)};`;
  }

  if(hidden){
    s += 'H:true;';
  }

  return s + ';';
}

function checkSSID() {
  if (!ssidInput.value.trim()) {
    ssidInput.classList.add('error');
    ssidError.classList.remove('hide');
    return false;
  } else {
    ssidInput.classList.remove('error');
    ssidError.classList.add('hide');
    return true;
  }
}

function checkPassword() {
  if (encSelect.value !== 'nopass' && !passwordInput.value.trim()) {
    passwordInput.classList.add('error');
    passwordError.classList.remove('hide');
    return false;
  } else {
    passwordInput.classList.remove('error');
    document.getElementById('password-error').classList.add('hide');
    return true;
  }
}

// ===============================
// GENERATE QR
// ===============================
function generateQRCode() {
  if (!checkSSID() || !checkPassword()) return;

  const ssidValue = ssidInput.value.trim();

  const wifiString = buildWifiString(
    ssidValue,
    passwordInput.value,
    encSelect.value,
    hiddenCheck.checked
  );

  qrcodeContainer.innerHTML = '';

  qrcode = new QRCode(qrcodeContainer, {
    text: wifiString,
    width: 236,
    height: 236,
    colorDark: qrColorInput.value,
    colorLight: bgColorInput.value,
    correctLevel: QRCode.CorrectLevel.H
  });

  summaryTitle.textContent = ssidValue;
  summary.textContent = "QR généré";

  setTimeout(() => {
    downloadBtn.disabled =
    copyBtn.disabled =
    copyTxtBtn.disabled = false;
  }, 120);
}



// ===============================
// CREATE FINAL CANVAS (EXPORT)
// ===============================
function createFinalCanvas(){

  const qr = qrcodeContainer.querySelector('canvas');
  if(!qr) return null;

  const pad = 20;
  const labelH = 42; // hauteur du texte SSID

  const c = document.createElement('canvas');
  c.width  = qr.width + pad * 2;
  c.height = qr.height + pad * 2 + labelH;

  const ctx = c.getContext('2d');

  // fond
  ctx.fillStyle = bgColorInput.value;
  ctx.fillRect(0, 0, c.width, c.height);

  // ===== TEXTE SSID EN HAUT =====
  ctx.fillStyle = "#000";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    ssidInput.value,
    c.width / 2,
    pad + labelH / 2
  );

  // ===== QR CODE EN DESSOUS =====
  ctx.drawImage(
    qr,
    pad,
    pad + labelH
  );

  return c;
}


// ===============================
// AUTO REGENERATE ON COLOR CHANGE
// ===============================
[qrColorInput, bgColorInput].forEach(el => {
  el.addEventListener('change', () => {
    if (ssidInput.value.trim()) generateQRCode();
  });
});


// ===============================
// DOWNLOAD PNG
// ===============================
function downloadPNG(){
  const c = createFinalCanvas();
  if(!c) return;
  const a = document.createElement('a');
  const ssidValue = ssidInput.value.trim();
  a.href = c.toDataURL('image/png');
  a.download = `wifi-qr-${ssidValue}.png`;
  a.click();
}


// ===============================
// COPY IMAGE
// ===============================
async function copyImage(){

  const c = createFinalCanvas();
  if(!c) return;

  const blob = await new Promise(r=>c.toBlob(r,'image/png'));

  await navigator.clipboard.write([
    new ClipboardItem({'image/png':blob})
  ]);

  alert("Image copiée");
}


// ===============================
// COPY TEXT
// ===============================
function copyText(){

  const txt = buildWifiString(
    ssidInput.value,
    passwordInput.value,
    encSelect.value,
    hiddenCheck.checked
  );

  navigator.clipboard.writeText(txt);
  alert("Texte copié");
}


// ===============================
// EVENTS
// ===============================
generateBtn.onclick = generateQRCode;
downloadBtn.onclick = downloadPNG;
copyBtn.onclick = copyImage;
copyTxtBtn.onclick = copyText;