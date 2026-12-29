# AI Interview Coach

Paste a job advert, answer five interview questions by voice or keyboard, and get specific feedback on every answer.

![AI Interview Coach screenshot](docs/screenshot.png)

## Features

- Questions written for the job and, if you like, your background
- Three levels: warm-up, realistic and tough
- Answer aloud, with timing and speaking pace
- Marks for relevance, structure, evidence and clarity, by a scoring guide you can read
- A stronger order for your own answer and a likely follow-up question
- Praise is shown only when it quotes words you really said
- Progress over time: your last three interviews against the three before

## Run it

You need [Node.js 20 or newer](https://nodejs.org) and access to the Claude API, which is paid.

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

The model writes five questions with a note on what each looks for. For each answer it returns marks, quotes and changes in a fixed format. The program checks every quote against your answer. Timing and pace are worked out in your browser.

More detail is in [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md).

## Limits

- The question and feedback in the screenshot are examples written by hand
- Marks are a model's opinion for practice. They do not predict a real interview, and must not be used to choose between candidates
- The same answer can get slightly different marks on different days, so small changes in your progress mean little
- The job, background and answers you enter are sent to Anthropic's API. Leave out your address and phone number
- Voice input depends on the browser and works in Chrome, Edge and Safari. Some browsers send the audio to their own maker's servers
- It hears words, not tone, eye contact or body language
- Questions and answers are not saved, so closing the page ends the interview. The job title and average marks of finished interviews are kept in your browser until you clear them
- The default model, Claude Opus 5.6, needs 30-day data retention on the API account
- Made for one person on one computer. It has no sign-in, so do not put it on a public server

## Credits

- AI model: [Claude API](https://platform.claude.com/docs) by Anthropic

## Support

Questions or bugs: [support@aflah.xyz](mailto:support@aflah.xyz)

## Licence and copyright

Copyright © 2026 Mohammed Aflah ([aflah.xyz](https://aflah.xyz)). Released under the [MIT Licence](LICENSE). Third-party parts keep their own licences.
