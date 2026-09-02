const COVER =
  "https://d3wo5wojvuv7l.cloudfront.net/images.spreaker.com/original/65c96b9f18638f81cfa362b57f4007b7.jpg";

const state = {
  episodes: [],
  filtered: [],
  index: 0,
  playing: false,
};

const els = {
  list: document.getElementById("episode-list"),
  empty: document.getElementById("empty-state"),
  search: document.getElementById("search"),
  audio: document.getElementById("audio"),
  title: document.getElementById("player-title"),
  sub: document.getElementById("player-sub"),
  cover: document.getElementById("player-cover"),
  play: document.getElementById("btn-play"),
  prev: document.getElementById("btn-prev"),
  next: document.getElementById("btn-next"),
  seek: document.getElementById("seek"),
  current: document.getElementById("time-current"),
  total: document.getElementById("time-total"),
  rate: document.getElementById("rate"),
  iconPlay: document.getElementById("icon-play"),
  iconPause: document.getElementById("icon-pause"),
  playLatest: document.getElementById("play-latest"),
};

function pad(n) {
  return String(n).padStart(2, "0");
}

function formatDuration(ms) {
  if (!ms && ms !== 0) return "—";
  const total = Math.round(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function formatTime(sec) {
  if (!Number.isFinite(sec)) return "0:00";
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${m}:${pad(r)}`;
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function episodeNumber(title) {
  const m = String(title).match(/epis[oó]dio\s+(\d+)/i);
  return m ? m[1] : "";
}

function renderList() {
  const html = state.filtered
    .map((ep) => {
      const i = state.episodes.indexOf(ep);
      const active = i === state.index ? " active" : "";
      const num = episodeNumber(ep.title);
      const badge = num ? `Ep. ${num}` : "Episódio";
      const desc = ep.description
        ? ep.description.split("\n")[0]
        : "Toque para ouvir esta pílula científica.";
      return `
        <article class="episode-card${active}" data-index="${i}" role="button" tabindex="0">
          <button class="ep-play" type="button" aria-label="Ouvir ${ep.title}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72L19 12 8 5.14z"/></svg>
          </button>
          <div class="ep-body">
            <h3>${ep.title}</h3>
            <p>${desc}</p>
          </div>
          <div class="ep-meta">
            <div>${badge}</div>
            <div>${formatDate(ep.published_at)}</div>
            <div>${formatDuration(ep.duration)}</div>
          </div>
        </article>`;
    })
    .join("");

  els.list.innerHTML = html;
  els.empty.classList.toggle("hidden", state.filtered.length > 0);
}

function loadEpisode(index, autoplay) {
  if (index < 0 || index >= state.episodes.length) return;
  state.index = index;
  const ep = state.episodes[index];
  els.audio.src = ep.playback_url;
  els.title.textContent = ep.title;
  els.sub.textContent = `${formatDate(ep.published_at)} · ${formatDuration(ep.duration)}`;
  els.cover.src = ep.image_url || COVER;
  els.total.textContent = formatDuration(ep.duration);
  els.current.textContent = "0:00";
  els.seek.value = 0;
  document.title = `${ep.title} — Pílulas científicas`;
  renderList();
  if (autoplay) {
    els.audio.play().catch(() => {});
  }
}

function togglePlay() {
  if (!els.audio.src) {
    loadEpisode(0, true);
    return;
  }
  if (els.audio.paused) {
    els.audio.play().catch(() => {});
  } else {
    els.audio.pause();
  }
}

function setPlaying(on) {
  state.playing = on;
  els.iconPlay.classList.toggle("hidden", on);
  els.iconPause.classList.toggle("hidden", !on);
  els.play.setAttribute("aria-label", on ? "Pausar" : "Reproduzir");
}

function filterEpisodes(q) {
  const query = q.trim().toLowerCase();
  if (!query) {
    state.filtered = state.episodes;
  } else {
    state.filtered = state.episodes.filter((ep) => {
      const hay = `${ep.title} ${ep.description || ""}`.toLowerCase();
      return hay.includes(query);
    });
  }
  renderList();
}

function initConstellation() {
  const canvas = document.getElementById("constellation");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let points = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(70, Math.floor((w * h) / 22000));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(94, 234, 212, 0.55)";
    for (const p of points) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(94, 234, 212, 0.08)";
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i];
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          ctx.globalAlpha = 1 - dist / 120;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  tick();
}

async function init() {
  initConstellation();
  const res = await fetch("data/podcast.json");
  const data = await res.json();
  state.episodes = data.episodes || [];
  state.filtered = state.episodes;
  renderList();
  if (state.episodes[0]) loadEpisode(0, false);

  els.list.addEventListener("click", (e) => {
    const card = e.target.closest(".episode-card");
    if (!card) return;
    loadEpisode(Number(card.dataset.index), true);
  });

  els.list.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".episode-card");
    if (!card) return;
    e.preventDefault();
    loadEpisode(Number(card.dataset.index), true);
  });

  els.search.addEventListener("input", (e) => filterEpisodes(e.target.value));
  els.play.addEventListener("click", togglePlay);
  els.playLatest.addEventListener("click", () => loadEpisode(0, true));
  els.prev.addEventListener("click", () => loadEpisode(state.index + 1, true));
  els.next.addEventListener("click", () => loadEpisode(state.index - 1, true));

  els.audio.addEventListener("play", () => setPlaying(true));
  els.audio.addEventListener("pause", () => setPlaying(false));
  els.audio.addEventListener("ended", () => {
    if (state.index > 0) loadEpisode(state.index - 1, true);
    else setPlaying(false);
  });
  els.audio.addEventListener("timeupdate", () => {
    const { currentTime, duration } = els.audio;
    els.current.textContent = formatTime(currentTime);
    if (duration) {
      els.total.textContent = formatTime(duration);
      els.seek.value = Math.round((currentTime / duration) * 1000);
    }
  });
  els.seek.addEventListener("input", () => {
    if (!els.audio.duration) return;
    els.audio.currentTime = (Number(els.seek.value) / 1000) * els.audio.duration;
  });
  els.rate.addEventListener("change", () => {
    els.audio.playbackRate = Number(els.rate.value);
  });
}

init().catch((err) => {
  console.error(err);
  els.empty.classList.remove("hidden");
  els.empty.textContent = "Não foi possível carregar os episódios agora.";
});
