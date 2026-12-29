# AI Interview Coach: documentation

## Files

| File | Purpose |
|---|---|
| `src/coach.js` | Questions, feedback and the quote check |
| `src/server.js` | Local web server |
| `public/practice.js` | Timing, pace and averages |
| `public/guide.js` | The scoring guide, shown on the page and given to the model |
| `public/progress.js` | Marks from past interviews |
| `public/app.js` | The page and voice input |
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

## Fairness

The instructions tell the model to ignore spelling and accent-related mistakes, and never to ask about or guess age, family, health, religion or nationality. This lowers the risk of unfair feedback but cannot rule it out.

## Support

support@aflah.xyz

Copyright © 2026 Mohammed Aflah
