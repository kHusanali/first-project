// Konfiguratsiya: shu yerda o'zingiz haqingizdagi ma'lumotlarni o'zgartiring
const profile = {
  fullName: "Ism Familiya",
  title: "Lavozim / Yo'nalish (masalan: Frontend dasturchi)",
  location: "Toshkent, O'zbekiston",
  bio: "Qisqacha bio: tajribangiz, qiziqishlaringiz yoki maqsadingiz haqida yozing.",
  email: "example@gmail.com",
  cvUrl: "#", // Google Drive yoki boshqa joydagi CV havolasi
  avatarUrl: "https://avatars.githubusercontent.com/u/9919?s=200&v=4", // Rasm URL (ixtiyoriy)
  links: [
    { label: "GitHub", url: "https://github.com/username", icon: "💻" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/username/", icon: "🔗" },
    { label: "Telegram", url: "https://t.me/username", icon: "✈️" },
    { label: "X (Twitter)", url: "https://x.com/username", icon: "🐦" },
    { label: "Portfolio", url: "https://your-portfolio.example.com", icon: "🌐" },
  ],
};

// Mavzuni (light/dark) saqlash va tiklash
const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.add('light');
  } else {
    root.classList.remove('light');
  }
}

function initTheme() {
  const saved = localStorage.getItem('theme');
  const theme = saved || (prefersDark ? 'dark' : 'light');
  applyTheme(theme);
  const btn = document.getElementById('themeToggle');
  btn.textContent = theme === 'light' ? '🌙' : '☀️';
  btn.addEventListener('click', () => {
    const current = document.documentElement.classList.contains('light') ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('theme', next);
    btn.textContent = next === 'light' ? '🌙' : '☀️';
  });
}

// DOMni ma'lumot bilan to'ldirish
function populate() {
  const avatar = document.getElementById('avatar');
  const fullName = document.getElementById('fullName');
  const title = document.getElementById('title');
  const location = document.getElementById('location');
  const bio = document.getElementById('bio');
  const emailBtn = document.getElementById('emailBtn');
  const cvBtn = document.getElementById('cvBtn');
  const linksGrid = document.getElementById('linksGrid');
  const emailText = document.getElementById('emailText');
  const year = document.getElementById('year');
  const footerText = document.getElementById('footerText');

  if (profile.avatarUrl) {
    avatar.src = profile.avatarUrl;
  } else {
    avatar.style.display = 'none';
  }

  fullName.textContent = profile.fullName;
  title.textContent = profile.title;
  location.textContent = profile.location || '';
  bio.textContent = profile.bio;

  if (profile.email) {
    emailBtn.href = `mailto:${profile.email}`;
    emailText.href = `mailto:${profile.email}`;
    emailText.textContent = profile.email;
  } else {
    emailBtn.style.display = 'none';
  }

  if (profile.cvUrl && profile.cvUrl !== '#') {
    cvBtn.href = profile.cvUrl;
  } else {
    cvBtn.style.display = 'none';
  }

  // Havolalar ro'yxatini yaratish
  linksGrid.innerHTML = '';
  (profile.links || []).forEach(link => {
    const a = document.createElement('a');
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.className = 'link-item';

    const icon = document.createElement('div');
    icon.className = 'link-icon';
    icon.textContent = link.icon || '🔗';

    const label = document.createElement('span');
    label.textContent = link.label;

    a.appendChild(icon);
    a.appendChild(label);
    linksGrid.appendChild(a);
  });

  // Footer
  year.textContent = new Date().getFullYear();
  footerText.innerHTML = `© ${new Date().getFullYear()} ${profile.fullName}. Barcha huquqlar himoyalangan.`;
}

window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  populate();
});
