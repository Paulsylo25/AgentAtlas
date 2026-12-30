export const questions = [
  "Which AI agents should I build?",
  "Which capabilities can I reuse?",
  "What does ServiceNow already provide?",
  "What requires custom development?",
  "Which integrations are needed?",
  "How will the solution work end to end?",
  "How many tokens might it consume?",
  "How should I govern these agents?",
];

export function answerGuide(root, answers) {
  if (answers.length !== questions.length || answers.some((a) => !a))
    throw Error("Incomplete solution answers");
  const lines = [];
  const grid = document.createElement("dl");
  grid.className = "answers";
  questions.forEach((question, i) => {
    const label = i + 1 + ". " + question;
    const card = document.createElement("div");
    const title = document.createElement("dt");
    const detail = document.createElement("dd");
    title.textContent = label;
    detail.textContent = answers[i];
    card.append(title, detail);
    grid.append(card);
    lines.push(label + "\n" + answers[i]);
  });
  root?.replaceChildren(grid);
  return lines;
}

export function tokenExample({ input, output, calls }, volume = 0) {
  const total = input + output;
  const number = (n) => n.toLocaleString("en-US");
  return (
    "Example estimate per request: " +
    number(total) +
    " tokens (" +
    number(input) +
    " input + " +
    number(output) +
    " output across " +
    calls +
    (calls === 1 ? " model call)." : " model calls).") +
    (volume > 0
      ? " At " +
        number(Number(volume)) +
        " requests per month, that’s " +
        number(total * volume) +
        " tokens."
      : "") +
    " Check actual usage in a pilot."
  );
}
