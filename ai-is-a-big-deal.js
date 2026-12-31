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
      ? `You checked ${count} of ${boxes.length}. The pies show the percent of U.S. adults who say the same.`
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

// Votes with one or more questions, shown next to a national survey.
// describe(answers) returns the sentence a voter sees above the results.
function setUpVote(selector, describe) {
  const vote = document.querySelector(selector);
  if (!vote) return;

  const steps = [...vote.querySelectorAll("[data-vote-step]")];
  const intro = vote.querySelector("[data-vote-intro]");
  const results = vote.querySelector("[data-vote-results]");
  const summary = vote.querySelector("[data-vote-summary]");
  const actions = vote.querySelector("[data-vote-actions]");
  const next = actions.querySelector('[type="submit"]');
  const again = vote.querySelector("[data-vote-again]");
  const surveyLabel = summary.textContent;
  let step = 0;

  // Each step asks a question; the one after the last shows the results.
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
    next.textContent = step < steps.length - 1 ? "Next question" : "Show the results";
  }

  function reveal(text) {
    show(steps.length);
    summary.textContent = text;
    summary.focus({ preventScroll: true });
  }

  vote.addEventListener("submit", (event) => {
    event.preventDefault();
    if (step < steps.length - 1) {
      show(step + 1);
      steps[step].querySelector("input").focus({ preventScroll: true });
      return;
    }
    reveal(describe(new FormData(vote)));
  });
  vote.querySelector("[data-vote-skip]").addEventListener("click", () => {
    reveal(surveyLabel);
  });
  again.querySelector("button").addEventListener("click", () => {
    vote.reset();
    show(0);
    steps[0].querySelector("input").focus({ preventScroll: true });
  });

  show(0);
}

setUpVote("#data-center-poll", (answers) => {
  const before = answers.get("before");
  const after = answers.get("after");
  const yours = before === after
    ? `You voted ${before} both times.`
    : `You went from ${before} to ${after}.`;
  return `${yours} Among U.S. adults, the share in favor went from 22% to 70%.`;
});

setUpVote("#govern-poll", (answers) =>
  `You picked ${answers.get("govern")}. Here’s who U.S. adults say should have the final say on AI safety, June 2026.`);
