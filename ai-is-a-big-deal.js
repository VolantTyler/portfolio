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

// Two-step vote on data centers, shown next to a national survey.
(() => {
  const vote = document.querySelector("#data-center-poll");
  if (!vote) return;

  const steps = [...vote.querySelectorAll("[data-vote-step]")];
  const intro = vote.querySelector("[data-vote-intro]");
  const results = vote.querySelector("[data-vote-results]");
  const summary = vote.querySelector("[data-vote-summary]");
  const actions = vote.querySelector("[data-vote-actions]");
  const next = actions.querySelector('[type="submit"]');
  const again = vote.querySelector("[data-vote-again]");
  let step = 0;

  // step 0 or 1 asks a question; step 2 shows the results.
  function show(target) {
    step = target;
    const asking = step < steps.length;
    vote.dataset.view = asking ? "ask" : "results";
    steps.forEach((el, index) => {
      el.hidden = index !== step;
      // Only the question on screen should be required.
      el.querySelectorAll("input").forEach((input) => { input.required = index === step; });
    });
    intro.hidden = !asking;
    actions.hidden = !asking;
    results.hidden = asking;
    again.hidden = asking;
    next.textContent = step === 0 ? "Next question" : "Show the results";
  }

  function reveal(text) {
    show(steps.length);
    summary.textContent = text;
    summary.focus({ preventScroll: true });
  }

  vote.addEventListener("submit", (event) => {
    event.preventDefault();
    if (step === 0) {
      show(1);
      steps[1].querySelector("input").focus({ preventScroll: true });
      return;
    }
    const answers = new FormData(vote);
    const before = answers.get("before");
    const after = answers.get("after");
    const yours = before === after
      ? `You voted ${before} both times.`
      : `You went from ${before} to ${after}.`;
    reveal(`${yours} Among U.S. adults, the share in favor went from 22% to 70%.`);
  });
  vote.querySelector("[data-vote-skip]").addEventListener("click", () => {
    reveal("Percent of U.S. adults in favor, September 2026");
  });
  again.querySelector("button").addEventListener("click", () => {
    vote.reset();
    show(0);
    steps[0].querySelector("input").focus({ preventScroll: true });
  });

  show(0);
})();
