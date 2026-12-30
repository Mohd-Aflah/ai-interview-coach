# AI Interview Coach

Practise a job interview by voice or keyboard. A program measures every answer, and AI can write questions for a job advert, mark your answers and suggest a stronger order.

**Live:** https://interview.aflah.xyz/ · **Documentation:** https://interview.aflah.xyz/documentation/ · **Paper:** [docs/PAPER.md](docs/PAPER.md)

![Checks on a vague example answer](docs/pictures/check.png)

| An answer measured and marked by the guide | Question bank, dark theme | Documentation in the site |
|---|---|---|
| ![An answer measured and marked by the guide](docs/pictures/practise.png) | ![Question bank, dark theme](docs/pictures/questions-dark.png) | ![Documentation in the site](docs/pictures/documentation.png) |

## Features

- A bank of 36 questions for six kinds of job, with what a strong answer shows
- Checks that need no AI: length, order of the story, your own part, figures, soft words and sentence length
- Answer aloud, with timing and speaking pace
- Marks for relevance, structure, evidence and clarity, by a scoring guide you can read
- AI from a free model on your own computer, or from Claude, which is paid
- With AI: questions written for a job advert and your background, at three levels
- With AI: a stronger order for your own answer and a likely follow-up question
- The model's praise is shown only when it quotes at least four words in a row that you really said
- Progress over time: your last three interviews against the three before

## Run it

The [public page](https://interview.aflah.xyz/) has the question bank, the checks and your progress. There you mark your own answers by the guide. For questions and feedback from AI, run it on your computer.

The free way writes the questions and feedback with a language model on your own computer. It needs no account and no payment. Install [Node.js 20 or newer](https://nodejs.org) and [Ollama](https://ollama.com), then:

```bash
ollama pull ministral-3:3b
npm install
npm start
```

Then open http://localhost:3000. The page says which AI answers.

[Ministral 3 3B](https://ollama.com/library/ministral-3:3b) is a 3.0 GB download under the Apache 2.0 licence and needs Ollama 0.13.1 or newer. It was chosen as small enough for a laptop with 8 GB of memory, but that has not been tried. Small models are weaker than Claude. How good this one is here has not been measured.

### With Claude, which is paid

You need access to the Claude API.

```bash
npm install
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
npm start
```

Once a key or sign-in is found, Claude answers and your account is billed. Start the app with `AI=local` to keep to the free model.

## Test it

```bash
npm test
```

The tests use stand-ins for Ollama and for the Claude API, so they need no model and cost nothing. They do not measure how good the real feedback is.

## How it works

![Architecture of AI Interview Coach](docs/architecture.svg)

The checks count things in your answer, in the browser. With AI on, the model also writes five questions with a note on what each looks for. For each answer it returns marks, quotes and changes in a fixed format. The program checks every quote against your answer, whichever model wrote it. Timing and pace are worked out in your browser.

## Limits

- The checks look at form, not truth. A made-up story in good order passes, and a good answer in unusual words can fail
- The check of the story goes by grammar and place, so it can be wrong. In a test with 16 new made-up complete answers it called 8 complete, could not decide on 7 and wrongly missed a part in 1
- The checks know English only
- The example answers are made up
- Marks are an opinion for practice, yours or the model's. They do not predict a real interview, and must not be used to choose between candidates
- The same answer can get slightly different marks on different days, so small changes in your progress mean little
- Small local models are weaker than Claude and make more mistakes. The free way was tested only against a stand-in for Ollama, not with a real model, and its quality has not been measured
- A local model needs a few GB of memory and can take minutes for one answer
- With Claude, the job, background and answers you enter are sent to Anthropic's API. Leave out your address and phone number. With the local model they stay on your computer
- Voice input depends on the browser and works in Chrome, Edge and Safari. Some browsers send the audio to their own maker's servers
- It hears words, not tone, eye contact or body language
- Questions and answers are not saved, so closing the page ends the interview. The job title and average marks of finished interviews are kept in your browser until you clear them
- The default Claude model, Claude Opus 5.6, needs 30-day data retention on the API account
- Made for one person on one computer. It has no sign-in, so do not put it on a public server

## Documentation

| Page | What it answers |
|---|---|
| [Overview](https://interview.aflah.xyz/documentation/overview/) | What you can practise, and where the feedback comes from. |
| [Run it](https://interview.aflah.xyz/documentation/run/) | Use the public page, or run it with AI feedback on your computer. |
| [Feedback and fairness](https://interview.aflah.xyz/documentation/feedback/) | What is counted, what is judged, and what the model may never comment on. |
| [Code and tests](https://interview.aflah.xyz/documentation/code/) | Where everything is, and what the tests cover. |
| [Limits](https://interview.aflah.xyz/documentation/limits/) | What it cannot tell you, and what is sent where. |
| [Research paper](https://interview.aflah.xyz/documentation/paper/) | Question, method, data, results, failures and references. |

The pages are built from this file and [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md) by `node site/build.mjs`, and the tests fail when they are out of date.

## Credits

- Typeface [Public Sans](https://github.com/uswds/public-sans), SIL Open Font Licence, and icons from [Phosphor](https://phosphoricons.com), MIT
- Free local model: [Ollama](https://github.com/ollama/ollama), MIT Licence, with [Ministral 3 3B](https://ollama.com/library/ministral-3:3b) by Mistral AI, Apache 2.0. Neither is included here
- Paid AI model: [Claude API](https://platform.claude.com/docs) by Anthropic

## Support

Questions or bugs: [support@aflah.xyz](mailto:support@aflah.xyz)

## Licence and copyright

Copyright © 2026 Mohammed Aflah ([aflah.xyz](https://aflah.xyz)). Released under the [MIT Licence](LICENSE). Third-party parts keep their own licences.
