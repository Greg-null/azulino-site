(() => {
  const german = (navigator.languages || [navigator.language]).some((code) => /^de/i.test(code));
  const other = document.querySelector(".nav-lang");
  if (document.documentElement.lang === "de" && !german && other) {
    const hint = document.createElement("div");
    hint.className = "hint";
    hint.lang = "en";
    const link = document.createElement("a");
    link.href = other.href;
    link.textContent = "Read this page in English";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Close";
    close.addEventListener("click", () => hint.remove());
    hint.append(link, close);
    document.querySelector("main").before(hint);
  }

  const quiz = document.querySelector(".quiz");
  const rounds = JSON.parse(quiz.querySelector("script").textContent);
  const play = quiz.querySelector(".quiz-play");
  const pick = quiz.querySelector(".quiz-pick");
  const say = quiz.querySelector(".quiz-say");
  const bars = [...quiz.querySelectorAll(".wave i")];
  const [first, second] = pick.querySelectorAll("button");
  let round = 0;
  let answer = "a";
  let heard = false;

  const listen = () => {
    const now = rounds[round];
    heard = true;
    bars.forEach((bar, i) => {
      bar.style.setProperty("--h", now[answer + "w"][i]);
      bar.classList.remove("on");
    });
    window.azulinoPlay(now[answer + "a"], play, (share) => {
      bars.forEach((bar, i) => bar.classList.toggle("on", i / bars.length < share));
    });
  };

  const setUp = (index) => {
    round = index;
    heard = false;
    answer = Math.random() < 0.5 ? "a" : "b";
    first.textContent = rounds[round].a;
    second.textContent = rounds[round].b;
    pick.classList.toggle("is-long", rounds[round].a.length > 3);
    [first, second].forEach((button) => {
      button.disabled = false;
      button.className = "";
    });
    bars.forEach((bar) => {
      bar.style.setProperty("--h", 0.12);
      bar.classList.remove("on");
    });
    say.replaceChildren();
  };

  play.addEventListener("click", listen);
  pick.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    if (!heard) {
      listen();
      return;
    }
    const right = button.dataset.pick === answer;
    [first, second].forEach((option) => {
      option.disabled = true;
      option.classList.add(option.dataset.pick === answer ? "is-it" : "is-other");
    });
    const last = round === rounds.length - 1;
    const line = document.createElement("p");
    const verdict = document.createElement("strong");
    verdict.textContent = (right ? quiz.dataset.right : quiz.dataset.wrong) + " ";
    const note = document.createElement("span");
    note.innerHTML = rounds[round].note;
    line.append(verdict, note);
    say.append(line);
    if (last) {
      const end = document.createElement("p");
      end.textContent = quiz.dataset.end;
      say.append(end);
    }
    const next = document.createElement("button");
    next.type = "button";
    next.textContent = last ? quiz.dataset.again : quiz.dataset.next;
    next.addEventListener("click", () => {
      setUp(last ? 0 : round + 1);
      listen();
      play.focus({ preventScroll: true });
    });
    say.append(next);
  });
  setUp(0);

  const day = document.querySelector(".day");
  const steps = [...day.querySelectorAll(".step")];
  const screens = [...day.querySelectorAll(".stage img")];
  const sun = day.querySelector(".sun");
  let current = -1;
  const show = (index) => {
    if (index === current) return;
    current = index;
    const { sky, x, y, sun: color } = steps[index].dataset;
    day.style.setProperty("--sky", sky);
    day.classList.toggle("is-dark", "dark" in steps[index].dataset);
    sun.style.setProperty("--x", x);
    sun.style.setProperty("--y", y);
    sun.style.setProperty("--sun-color", color);
    steps.forEach((step, i) => step.classList.toggle("is-on", i === index));
    screens.forEach((screen, i) => screen.classList.toggle("on", i === index));
  };
  const follow = () => {
    const middle = innerHeight * 0.55;
    let index = 0;
    steps.forEach((step, i) => {
      if (step.getBoundingClientRect().top < middle) index = i;
    });
    show(index);
  };
  let waiting = false;
  addEventListener("scroll", () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      follow();
    });
  }, { passive: true });
  follow();

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = (tab, focus) => {
    tabs.forEach((other) => {
      const on = other === tab;
      other.setAttribute("aria-selected", on);
      other.tabIndex = on ? 0 : -1;
      document.getElementById(other.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (move) select(tabs[(i + move + tabs.length) % tabs.length], true);
    });
  });
})();
