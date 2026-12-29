// The list at the top of the home page: every finished task moves Chipi one
// step along the road and into the next world.
(() => {
  const hero = document.querySelector(".hero");
  const list = hero.querySelector(".today");
  const boxes = [...list.querySelectorAll("input")];
  const lands = [...hero.querySelectorAll(".lands img")];
  const again = list.querySelector("button");
  const says = hero.dataset.says.split("|");
  const places = hero.dataset.places.split("|");
  let walking;

  const load = () => {
    hero.querySelectorAll("[data-srcset]").forEach((source) => {
      source.srcset = source.dataset.srcset;
      source.removeAttribute("data-srcset");
    });
    hero.querySelectorAll("[data-src]").forEach((image) => {
      image.src = image.dataset.src;
      image.removeAttribute("data-src");
    });
  };
  addEventListener("load", () => setTimeout(load, 1200));

  const show = () => {
    load();
    const step = boxes.filter((box) => box.checked).length;
    hero.dataset.world = step;
    lands.forEach((land, i) => land.classList.toggle("on", i === step));
    hero.querySelector(".says").textContent = says[step];
    list.querySelector(".today-place").textContent = places[step];
    again.hidden = step < boxes.length;
    hero.classList.add("walking");
    clearTimeout(walking);
    walking = setTimeout(() => hero.classList.remove("walking"), 900);
    // On a phone Chipi walks below the list, so bring both into view.
    const walker = hero.querySelector(".walker");
    if (step && innerWidth <= 860 && innerHeight >= 640 && walker.getBoundingClientRect().bottom > innerHeight) {
      walker.scrollIntoView({ block: "end" });
    }
  };

  list.addEventListener("change", show);
  list.addEventListener("reset", () => {
    setTimeout(show);
    boxes[0].focus();
  });
  // Coming back to the page can restore ticks.
  addEventListener("pageshow", () => boxes.some((box) => box.checked) && show());
  list.addEventListener("submit", (event) => event.preventDefault());
})();
