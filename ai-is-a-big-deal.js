// The poll compares a reader's answers with published national surveys.
// Answers never leave the page. Without JavaScript, the results simply show.
(() => {
  const poll = document.querySelector("#poll");
  if (!poll) return;

  const boxes = [...poll.querySelectorAll('input[type="checkbox"]')];
  const intro = poll.querySelector("[data-poll-intro]");
  const summary = poll.querySelector("[data-poll-summary]");
  const actions = poll.querySelector("[data-poll-actions]");
  const again = poll.querySelector("[data-poll-again]");
  const results = poll.querySelectorAll("[data-poll-result]");

  function show(view) {
    const asking = view === "ask";
    poll.dataset.view = view;
    intro.hidden = !asking;
    actions.hidden = !asking;
    summary.hidden = asking;
    again.hidden = asking;
    results.forEach((el) => { el.hidden = asking; });
    boxes.forEach((box) => { box.disabled = !asking; });
  }

  function reveal(voted) {
    const count = boxes.filter((box) => box.checked).length;
    show(voted ? "voted" : "skipped");
    summary.textContent = voted
      ? `You checked ${count} of ${boxes.length}. The bars show the percent of U.S. adults who say the same.`
      : "Percent of U.S. adults who say each one is true for them.";
    summary.focus({ preventScroll: true });
  }

  poll.addEventListener("submit", (event) => {
    event.preventDefault();
    reveal(true);
  });
  poll.querySelector("[data-poll-skip]").addEventListener("click", () => reveal(false));
  again.querySelector("button").addEventListener("click", () => {
    show("ask");
    boxes[0].focus({ preventScroll: true });
  });

  show("ask");
})();
