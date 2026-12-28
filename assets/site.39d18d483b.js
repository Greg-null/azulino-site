(() => {
  const player = new Audio();
  let holder = null;
  const release = () => {
    if (holder) holder.classList.remove("is-playing");
    holder = null;
  };
  player.addEventListener("ended", release);
  player.addEventListener("error", release);
  window.azulinoPlay = (source, element, onTime) => {
    release();
    holder = element;
    element.classList.add("is-playing");
    player.src = source;
    player.ontimeupdate = onTime ? () => onTime(player.currentTime / (player.duration || 1)) : null;
    player.play().catch(release);
  };

  document.addEventListener("click", (event) => {
    const word = event.target.closest("[data-say]");
    if (word) window.azulinoPlay(word.dataset.say, word);
    const tile = event.target.closest(".wall i");
    if (tile) {
      const turned = (parseInt(tile.style.getPropertyValue("--t"), 10) || 0) + 90;
      tile.style.setProperty("--t", turned + "deg");
    }
  });

  const agent = navigator.userAgent;
  const store = /Android/.test(agent) ? "android" : /iPhone|iPad|iPod/.test(agent) ? "ios" : null;
  if (store) {
    document.querySelectorAll(".stores").forEach((row) => {
      const mine = row.querySelector(`[data-store="${store}"]`);
      if (mine) row.prepend(mine);
    });
    const direct = document.querySelector(`[data-store="${store}"]`);
    const get = document.querySelector("[data-get]");
    if (direct && get) get.href = direct.href;
  }

  const german = (navigator.languages || [navigator.language]).some((code) => /^de/i.test(code));
  const english = document.getElementById("en");
  const deutsch = document.getElementById("de");
  if (english && deutsch) {
    if (!german && location.hash !== "#de") {
      deutsch.before(english);
      if (!location.hash) window.scrollTo(0, 0);
    } else if (location.hash === "#en") {
      deutsch.before(english);
    }
  }
})();
