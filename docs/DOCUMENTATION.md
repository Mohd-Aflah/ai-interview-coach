# AI Interview Coach: documentation

## Files

| File | Purpose |
|---|---|
| `src/coach.js` | Questions, feedback and the quote check |
| `src/local.js` | Talks to the local model, checks its replies, and chooses between it and Claude |
| `src/server.js` | Local web server |
| `src/files.js` | Hands out the files in `public/` and nothing else |
| `public/bank.js` | The question bank and the example answers |
| `public/measure.js` | The checks that need no AI |
| `public/practice.js` | Timing, pace and averages |
| `public/guide.js` | The scoring guide, shown on the page and given to the model |
| `public/progress.js` | Marks from past interviews |
| `public/app.js` | The page and voice input |
| `public/kit/` | Shared frame, typeface and icons |
| `site/` | Menu, address and chapters of the site, and `build.mjs`, which writes the documentation pages |
| `docs/PAPER.md` | The research paper: question, method, data, results, limits and references |
| `standin/` | A stand-in for Ollama, used by the tests |
| `test/` | Tests |
| `research/` | Made-up answers, to test the quote check and the story check (`check.mjs`), and the results |

## Settings

| Variable | Meaning | Default |
|---|---|---|
| `AI` | `local` or `claude`. Without it, the local model answers when Claude has no key or sign-in and Ollama is running | none |
| `LOCAL_MODEL` | Local model to use, by its name in the [Ollama library](https://ollama.com/library) | `ministral-3:3b` |
| `LOCAL_CONTEXT` | How much text the local model can hold, in tokens (parts of words). More needs more memory | `8192` |
| `ANTHROPIC_API_KEY` | Your API key, if you do not use `ant auth login` | none |
| `MODEL` | Claude model to use | `claude-opus-5-6` |
| `PORT` | Port to listen on | `3000` |

In Bash, write a setting before the command: `AI=local npm start`. In PowerShell, use `$env:AI = 'local'; npm start`.

## The local model

`src/local.js` talks to [Ollama](https://docs.ollama.com/api) at `http://127.0.0.1:11434`, on the same computer. What you type is sent nowhere else.

- Ollama is given the form that the reply must have. The program checks each reply against that form again, asks once more when it does not fit, and then gives up with a message
- A reply that was cut off, or that stopped before its last line, is not shown as complete
- Text that is too long is refused, not shortened without a word. An older Ollama may not know this setting
- Models that run on Ollama's own servers are refused, because your text would leave the computer
- Stopping or closing the page ends the request to Ollama

These paths were tested only against `standin/ollama.js`, a small stand-in that holds no model. The app has not yet been run with a real Ollama, and the quality of the replies has not been measured.

## Requests

| Address | Send | Get back |
|---|---|---|
| `GET /api/ai` | nothing | `kind` (`local` or `claude`), `model`, and `problem` when something is missing |
| `POST /api/questions` | `job`, `about`, `level` | `role` and five `questions` |
| `POST /api/feedback` | `role`, `question`, `answer` | `marks`, `summary`, `worked`, `improve`, `outline`, `follow_up` |

## How an answer is measured

| Check | Passes when | Used for |
|---|---|---|
| Length | 60 to 320 words, about half a minute to a little over two | Every question |
| Your own part | "I" or "my" at least as often as "we" or "our" | All but technical questions |
| Order of the story | A situation, an action and a result are found, see below | Behaviour and situation questions |
| Numbers | At least one figure, in digits or words | Every question |
| Soft words | Fewer than three different ones, such as "basically" or "maybe" | Every question |
| Longest sentence | 35 words or fewer | Every question |

For the order of the story the program first looks for the action: "I" with a past form such as "phoned" or "wrote", but not "I never phoned" or "I wanted". The situation is a sentence in the past before it, or an opening such as "When the lift broke" in the same sentence. The result comes after it and holds a sign of an outcome, such as "since then", "fell to" or a figure. When only the place speaks for the last sentence, the page says that it cannot tell. It understands stories told in the past in English, and it cannot judge what they mean.

The limits are rules of thumb chosen for this project, not results of a study. The page shows which sentence it took for each part of the story, so you can see when it is wrong. The seconds aloud assume 140 words a minute.

## How the AI marks

The model gets the job, one question, your answer and the marking guide that the page shows. It returns marks from 1 to 5, quotes, changes and a stronger order in a fixed format. `honest()` in `src/coach.js` drops praise whose quote is not in your answer, or has fewer than four words. An answer that is shorter may be quoted whole.

## Fairness

The instructions tell the model to ignore spelling and accent-related mistakes, and never to ask about or guess age, family, health, religion or nationality. This lowers the risk of unfair feedback but cannot rule it out.

## Support

support@aflah.xyz

Copyright © 2026 Mohammed Aflah
