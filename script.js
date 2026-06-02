/* ============================================================
   UNDERTONE FINDER — script.js
   All interactive behaviour: quiz, palettes, outfits, compare,
   dark mode, scroll reveal, animated palette generator.
============================================================ */

/* ----------------------------------------
   DATA
---------------------------------------- */
const outfitData = [
  { type:'warm',    title:'Earth Tone Chic',  desc:'Mustard blouse with camel trousers and terracotta accessories.',      colors:['#D4A017','#C4956A','#D4875A'], bg:'linear-gradient(135deg,#fde8c8,#f5d4a8)', icon:'👗' },
  { type:'warm',    title:'Boho Warmth',       desc:'Olive wrap dress paired with warm brown leather boots.',              colors:['#6B7C5B','#7B4F3A','#E8B870'], bg:'linear-gradient(135deg,#d8e4c8,#c8b890)', icon:'🧥' },
  { type:'warm',    title:'Sunset Set',        desc:'Coral top with warm brown wide-leg pants and gold jewelry.',          colors:['#E8705A','#7B4F3A','#D4A017'], bg:'linear-gradient(135deg,#fdd4c8,#e8c4a0)', icon:'👚' },
  { type:'cool',    title:'Sapphire Chic',     desc:'Navy blazer over lavender shirt with charcoal trousers.',             colors:['#1F5FA6','#B39BC8','#4A4F5C'], bg:'linear-gradient(135deg,#c8d8f0,#d4c8e8)', icon:'🧣' },
  { type:'cool',    title:'Berry Dream',       desc:'Emerald blouse with icy pink skirt and silver accents.',              colors:['#2E8B57','#F0B8C0','#4A4F5C'], bg:'linear-gradient(135deg,#c0e0d0,#f4d4d8)', icon:'💃' },
  { type:'cool',    title:'Icy Minimalist',    desc:'Charcoal tailored suit with lavender silk blouse inside.',            colors:['#4A4F5C','#B39BC8','#F0B8C0'], bg:'linear-gradient(135deg,#d0d4de,#e4d8ec)', icon:'🎽' },
  { type:'neutral', title:'Dusty Rose Day',    desc:'Dusty rose knit with taupe trousers and mauve bag.',                  colors:['#C48B8B','#9E9080','#A0788C'], bg:'linear-gradient(135deg,#edd8d8,#e0d4c8)', icon:'👒' },
  { type:'neutral', title:'Teal & Taupe',      desc:'Soft teal blouse with taupe wide-leg pants and nude heels.',          colors:['#3D9E9E','#9E9080','#C48B8B'], bg:'linear-gradient(135deg,#c0dede,#e0d4c8)', icon:'🌿' },
  { type:'neutral', title:'Navy Soft',         desc:'Soft navy coat with mauve scarf and dusty rose sweater.',             colors:['#3A5068','#A0788C','#C48B8B'], bg:'linear-gradient(135deg,#c4d0dc,#e8d0d4)', icon:'🧶' },
];

const colorNames = {
  '#D4A017':'Mustard',   '#6B7C5B':'Olive',      '#E8705A':'Coral',
  '#C4956A':'Camel',     '#7B4F3A':'Warm Brown',  '#2E8B57':'Emerald',
  '#1F5FA6':'Sapphire',  '#B39BC8':'Lavender',    '#F0B8C0':'Icy Pink',
  '#4A4F5C':'Charcoal',  '#C48B8B':'Dusty Rose',  '#3D9E9E':'Teal',
  '#3A5068':'Soft Navy', '#9E9080':'Taupe',        '#A0788C':'Mauve',
};

const paletteColors = {
  warm:    ['#D4A017','#C4956A','#E8705A','#7B4F3A','#E8B870','#D4875A','#8C6A3A','#F5C87A'],
  cool:    ['#1F5FA6','#2E8B57','#B39BC8','#F0B8C0','#4A4F5C','#6B8FB5','#9AB4CC','#7A4A7A'],
  neutral: ['#C48B8B','#3D9E9E','#3A5068','#9E9080','#A0788C','#B8A898','#7A8C8A','#C4B0A0'],
};

/* ----------------------------------------
   DARK MODE TOGGLE
---------------------------------------- */
const darkToggle = document.getElementById('darkToggle');
darkToggle.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'light' : 'dark';
});

/* ----------------------------------------
   SMOOTH SCROLL
---------------------------------------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

/* ----------------------------------------
   SCROLL REVEAL
---------------------------------------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ----------------------------------------
   QUIZ LOGIC
---------------------------------------- */
let quizAnswers = { 1: null, 2: null, 3: null };
let currentStep = 1;

// Attach click handlers to every quiz option
document.querySelectorAll('.quiz-options').forEach(group => {
  group.querySelectorAll('.quiz-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const stepNum = parseInt(group.id.split('-')[1]);
      group.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      quizAnswers[stepNum] = opt.dataset.val;
    });
  });
});

/** Move to the next quiz step (validates current answer first). */
function nextStep(step) {
  if (!quizAnswers[step - 1]) {
    alert('Please select an answer before continuing.');
    return;
  }
  showStep(step);
}

/** Go back to a previous quiz step without validation. */
function prevStep(step) { showStep(step); }

/** Activate a quiz step by number and update the progress bar. */
function showStep(step) {
  currentStep = step;
  document.querySelectorAll('.quiz-step').forEach(s => s.classList.remove('active'));
  const target = document.querySelector(`.quiz-step[data-step="${step}"]`);
  if (target) target.classList.add('active');
  document.getElementById('quizProgress').style.width = ((step - 1) / 3 * 100) + '%';
}

/** Tally answers and reveal the result panel. */
function showResult() {
  if (!quizAnswers[3]) { alert('Please select an answer before continuing.'); return; }
  const votes = { warm: 0, cool: 0, neutral: 0 };
  Object.values(quizAnswers).forEach(v => { if (v) votes[v]++; });
  const result = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
  displayResult(result);
}

const resultData = {
  warm: {
    emoji: '🌅',
    bg:    'linear-gradient(135deg,#fde8c8,#f5c49a)',
    label: 'Warm Undertone',
    desc:  'Your skin has golden, peachy, or yellow undertones. You glow in earth tones, warm browns, olive greens, and rich corals. Gold jewelry is your best friend!',
    palette: 'warm',
  },
  cool: {
    emoji: '❄️',
    bg:    'linear-gradient(135deg,#daeaf6,#c4b8e8)',
    label: 'Cool Undertone',
    desc:  'Your skin has pink, rosy, or bluish undertones. You shine in cool jewel tones — sapphire, emerald, lavender, and crisp whites. Silver jewelry flatters you beautifully.',
    palette: 'cool',
  },
  neutral: {
    emoji: '🌸',
    bg:    'linear-gradient(135deg,#ede6de,#d8ccc0)',
    label: 'Neutral Undertone',
    desc:  'Lucky you — your skin is beautifully balanced with a mix of warm and cool. Almost every color works for you; dusty, muted tones are especially stunning.',
    palette: 'neutral',
  },
};

/** Populate and show the quiz result panel. */
function displayResult(type) {
  const r = resultData[type];
  document.querySelectorAll('.quiz-step').forEach(s => s.classList.remove('active'));
  document.getElementById('quizBody').style.display = 'none';

  const result = document.getElementById('quizResult');
  result.classList.add('active');

  document.getElementById('resultOrb').style.background = r.bg;
  document.getElementById('resultOrb').textContent      = r.emoji;
  document.getElementById('resultLabel').textContent    = 'Your Result';
  document.getElementById('resultType').textContent     = r.label;
  document.getElementById('resultDesc').textContent     = r.desc;

  document.getElementById('seePaletteBtn').onclick = () => {
    showPalette(r.palette, null);
    document.querySelector(`[onclick="showPalette('${r.palette}',this)"]`)?.click();
    document.getElementById('palettes').scrollIntoView({ behavior: 'smooth' });
  };

  document.getElementById('quizProgress').style.width = '100%';
}

/** Reset the quiz back to question 1. */
function resetQuiz() {
  quizAnswers = { 1: null, 2: null, 3: null };
  currentStep = 1;
  document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
  document.getElementById('quizResult').classList.remove('active');
  document.getElementById('quizBody').style.display = 'block';
  showStep(1);
}

/* ----------------------------------------
   PALETTE TABS
---------------------------------------- */
/** Switch the active color-palette panel. */
function showPalette(type, btn) {
  document.querySelectorAll('.palette-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('palette-' + type).classList.add('active');

  document.querySelectorAll('.palette-tab').forEach(t => t.classList.remove('active'));
  if (btn) {
    btn.classList.add('active');
  } else {
    document.querySelectorAll('.palette-tab').forEach(t => {
      if (t.textContent.toLowerCase().includes(type)) t.classList.add('active');
    });
  }
}

/* ----------------------------------------
   ANIMATED PALETTE GENERATOR
---------------------------------------- */
function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

/** Pick 5 random colors for the selected undertone and animate them. */
function generatePalette() {
  const type   = document.getElementById('genUndertone').value;
  const colors = shuffle(paletteColors[type]).slice(0, 5);
  document.querySelectorAll('.gen-swatch').forEach((s, i) => {
    setTimeout(() => {
      s.style.background = colors[i];
      s.style.transform  = 'scale(1.08)';
      setTimeout(() => { s.style.transform = 'scale(1)'; }, 300);
    }, i * 80);
  });
}

// Initial render + auto-cycle every 4 s
generatePalette();
setInterval(generatePalette, 4000);

/* ----------------------------------------
   OUTFIT GALLERY
---------------------------------------- */
/** Render outfit cards, optionally filtered by undertone type. */
function renderOutfits(filter = 'all') {
  const grid     = document.getElementById('outfitGrid');
  const filtered = filter === 'all' ? outfitData : outfitData.filter(o => o.type === filter);

  grid.innerHTML = filtered.map(o => `
    <div class="outfit-card">
      <div class="outfit-visual" style="background:${o.bg};">
        <div class="outfit-icon">${o.icon}</div>
        <div class="outfit-palette-strip">
          ${o.colors.map(c => `<span style="background:${c};"></span>`).join('')}
        </div>
      </div>
      <div class="outfit-body">
        <span class="badge badge-${o.type}" style="margin-bottom:10px;">
          ${o.type.charAt(0).toUpperCase() + o.type.slice(1)}
        </span>
        <h3>${o.title}</h3>
        <p>${o.desc}</p>
        <div class="outfit-colors">
          ${o.colors.map(c => `<div class="outfit-dot" style="background:${c};" title="${colorNames[c] || c}"></div>`).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

/** Filter outfit cards and update the active filter button. */
function filterOutfits(filter, btn) {
  document.querySelectorAll('.outfit-filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderOutfits(filter);
}

// Initial render
renderOutfits();

/* ----------------------------------------
   BEFORE/AFTER COLOR COMPARISON
---------------------------------------- */
/** Sync the comparison swatches with the current dropdown selections. */
function updateComparison() {
  const hexA = document.getElementById('colorA').value;
  const hexB = document.getElementById('colorB').value;

  document.getElementById('compareA').style.background  = hexA;
  document.getElementById('compareB').style.background  = hexB;
  document.getElementById('compareAName').textContent   = colorNames[hexA] || hexA;
  document.getElementById('compareBName').textContent   = colorNames[hexB] || hexB;
  document.getElementById('compareAHex').textContent    = hexA;
  document.getElementById('compareBHex').textContent    = hexB;
}
