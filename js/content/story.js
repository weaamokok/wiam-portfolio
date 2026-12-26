// The words of the story. `at` is where in the scroll each chapter starts (0 to 1).
// The pictures that go with a chapter are timed in scenes/story.js.

export const chapters = [
  {
    at: 0,
    kicker: '',
    title: "Hi, I'm Wiam.",
    body: "Anyone can ship an app now. Here's why you'd still call me.",
    role: '> software engineer',
  },
  {
    at: 0.12,
    kicker: '## chapter one',
    title: 'AI writes the code now.',
    body: "You get pages of it in seconds. Knowing Flutter used to be enough to get you hired. It isn't now.",
  },
  {
    at: 0.27,
    kicker: '## so',
    title: 'Code is cheap now.',
    body: '<span class="scrawl">So what do you need me for?</span>',
  },
  {
    at: 0.37,
    kicker: '## the details',
    title: 'I care about the small stuff.',
    body: "The padding that's two pixels off, the blank screen while it loads, the layout that breaks in Arabic. You might never notice. I would.",
  },
  {
    at: 0.5,
    kicker: '## the right call',
    title: 'Simple, or dynamic?',
    body: "A fixed list, or a screen you can change without a new release? Both are quick to build now. The hard part is knowing which one you'll need in a year.",
  },
  {
    at: 0.62,
    kicker: '## does it work?',
    title: 'After release, I keep watching.',
    body: 'I read the crash reports and the reviews, and I look at where people get stuck. Then I fix that.',
  },
  {
    at: 0.74,
    kicker: '## production',
    title: 'Real users find every bug.',
    body: "Bad network, an old phone, someone tapping the button twice because it's slow. I've seen what breaks in apps people use every day, so I plan for it now.",
  },
  {
    at: 0.88,
    kicker: '## the proof',
    title: "Here's where I learned it.",
    body: 'Follow the red string.',
  },
];

/** Phones say this above the big name, in place of the first title. */
export const PHONE_GREETING = "> hi, i'm";

export const SEESAW_VERDICTS = ['too much?', 'too little?', 'just right.'];

const snippets = [
  `class FocusTimer extends StatefulWidget {
  final int minutes;
  @override
  State createState() => _S();
}`,
  `  State createState() => _S();
}
Timer.periodic(sec, (_) {
  setState(() => left -= sec);
});`,
  `  setState(() => left -= sec);
});
ListView.builder(
  itemCount: items.length,
  itemBuilder: (c, i) =>`,
];

/** The sheets of code that pile up: where each lands (% of the screen) and its tilt. */
export const codeSheets = [
  { code: snippets[0], x: 52, y: 22, tilt: -8 },
  { code: snippets[1], x: 70, y: 20, tilt: 5 },
  { code: snippets[2], x: 60, y: 42, tilt: -3 },
  { code: snippets[0], x: 82, y: 36, tilt: 9 },
  { code: snippets[1], x: 48, y: 48, tilt: -12 },
  { code: snippets[2], x: 74, y: 54, tilt: 4 },
  { code: snippets[0], x: 62, y: 30, tilt: -6 },
  { code: snippets[1], x: 83, y: 18, tilt: 10 },
  { code: snippets[2], x: 56, y: 62, tilt: -2 },
];
