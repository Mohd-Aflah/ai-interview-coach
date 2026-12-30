# AI Interview Coach: documentation

## Files

| File | Purpose |
|---|---|
| `src/coach.js` | Questions, feedback and the quote check |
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
| `test/` | Tests |

## Settings

| Variable | Meaning | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | Your API key, if you do not use `ant auth login` | none |
| `MODEL` | Model to use | `claude-opus-5-6` |
| `PORT` | Port to listen on | `3000` |

## Requests

| Address | Send | Get back |
|---|---|---|
| `POST /api/questions` | `job`, `about`, `level` | `role` and five `questions` |
| `POST /api/feedback` | `role`, `question`, `answer` | `marks`, `summary`, `worked`, `improve`, `outline`, `follow_up` |

## How an answer is measured

| Check | Passes when | Used for |
|---|---|---|
| Length | 60 to 320 words, about half a minute to a little over two | Every question |
| Your own part | "I" or "my" at least as often as "we" or "our" | All but technical questions |
| Order of the story | Words that usually mark a situation, an action and a result are found | Behaviour and situation questions |
| Numbers | At least one figure, in digits or words | Every question |
| Soft words | Fewer than three different ones, such as "basically" or "maybe" | Every question |
| Longest sentence | 35 words or fewer | Every question |

The limits are rules of thumb chosen for this project, not results of a study. The page shows which sentence it took for each part of the story, so you can see when it is wrong. The seconds aloud assume 140 words a minute.

## How the AI marks

The model gets the job, one question, your answer and the marking guide that the page shows. It returns marks from 1 to 5, quotes, changes and a stronger order in a fixed format. `honest()` in `src/coach.js` drops praise whose quote is not in your answer.

## Fairness

The instructions tell the model to ignore spelling and accent-related mistakes, and never to ask about or guess age, family, health, religion or nationality. This lowers the risk of unfair feedback but cannot rule it out.

## Support

support@aflah.xyz

Copyright © 2026 Mohammed Aflah
