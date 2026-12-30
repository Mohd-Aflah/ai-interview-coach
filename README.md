# AI Interview Coach

Practise a job interview by voice or keyboard. A program measures every answer, and AI can write questions for a job advert, mark your answers and suggest a stronger order.

**Live:** https://interview.aflah.xyz/ · **Documentation:** https://interview.aflah.xyz/documentation/

![Checks on a vague example answer](docs/pictures/check.png)

| An answer measured and marked by the guide | Question bank, dark theme | Documentation in the site |
|---|---|---|
| ![An answer measured and marked by the guide](docs/pictures/practise.png) | ![Question bank, dark theme](docs/pictures/questions-dark.png) | ![Documentation in the site](docs/pictures/documentation.png) |

## Features

- A bank of 36 questions for six kinds of job, with what a strong answer shows
- Checks that need no AI: length, order of the story, your own part, figures, soft words and sentence length
- Answer aloud, with timing and speaking pace
- Marks for relevance, structure, evidence and clarity, by a scoring guide you can read
- With AI: questions written for a job advert and your background, at three levels
- With AI: a stronger order for your own answer and a likely follow-up question
- The model's praise is shown only when it quotes words you really said
- Progress over time: your last three interviews against the three before

## Run it

The [public page](https://interview.aflah.xyz/) has the question bank, the checks and your progress. There you mark your own answers by the guide.

For questions and feedback from AI, run it on your computer. You need [Node.js 20 or newer](https://nodejs.org) and access to the Claude API, which is paid.

```bash
npm install
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
npm start
```

Then open http://localhost:3000.

## Test it

```bash
npm test
```

The tests use a stand-in for the Claude API, so they cost nothing. They do not measure how good the real feedback is.

## How it works

![Architecture of AI Interview Coach](docs/architecture.svg)

The checks count things in your answer, in the browser. With AI on, the model also writes five questions with a note on what each looks for. For each answer it returns marks, quotes and changes in a fixed format. The program checks every quote against your answer. Timing and pace are worked out in your browser.

## Limits

- The checks look at form, not truth. A made-up story in good order passes, and a good answer in unusual words can fail
- The checks know English only
- The example answers are made up
- Marks are an opinion for practice, yours or the model's. They do not predict a real interview, and must not be used to choose between candidates
- The same answer can get slightly different marks on different days, so small changes in your progress mean little
- With AI on, the job, background and answers you enter are sent to Anthropic's API. Leave out your address and phone number
- Voice input depends on the browser and works in Chrome, Edge and Safari. Some browsers send the audio to their own maker's servers
- It hears words, not tone, eye contact or body language
- Questions and answers are not saved, so closing the page ends the interview. The job title and average marks of finished interviews are kept in your browser until you clear them
- The default model, Claude Opus 5.6, needs 30-day data retention on the API account
- Made for one person on one computer. It has no sign-in, so do not put it on a public server

## Documentation

| Page | What it answers |
|---|---|
| [Overview](https://interview.aflah.xyz/documentation/overview/) | What you can practise, and where the feedback comes from. |
| [Run it](https://interview.aflah.xyz/documentation/run/) | Use the public page, or run it with AI feedback on your computer. |
| [Feedback and fairness](https://interview.aflah.xyz/documentation/feedback/) | What is counted, what is judged, and what the model may never comment on. |
| [Code and tests](https://interview.aflah.xyz/documentation/code/) | Where everything is, and what the tests cover. |
| [Limits](https://interview.aflah.xyz/documentation/limits/) | What it cannot tell you, and what is sent where. |

The pages are built from this file and [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md) by `node site/build.mjs`, and the tests fail when they are out of date.

## Credits

- Typeface [Public Sans](https://github.com/uswds/public-sans), SIL Open Font Licence, and icons from [Phosphor](https://phosphoricons.com), MIT
- AI model: [Claude API](https://platform.claude.com/docs) by Anthropic

## Support

Questions or bugs: [support@aflah.xyz](mailto:support@aflah.xyz)

## Licence and copyright

Copyright © 2026 Mohammed Aflah ([aflah.xyz](https://aflah.xyz)). Released under the [MIT Licence](LICENSE). Third-party parts keep their own licences.
