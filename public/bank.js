// Practice questions, written by hand. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
const q = (kind, question, looks_for) => ({ kind, question, looks_for });
export const BANK = {
  'Software engineer': [
    q('Background', 'Walk me through a system you built and the part of it you are proudest of.', 'A clear picture of the system, your own part in it, and why that part was hard.'),
    q('Technical', 'A page that used to load in one second now takes eight. How do you find out why?', 'Measuring before guessing, narrowing it down step by step, and proving the fix.'),
    q('Technical', 'When would you choose a relational database over a document store?', 'Reasons tied to the data and its use, with a cost named for each choice.'),
    q('Behaviour', 'Tell me about a bug that reached your users. What did you do?', 'Ownership, limiting the damage first, and a change that stops it from happening again.'),
    q('Behaviour', 'Describe a code review where you disagreed with a colleague.', 'Respect, reasons instead of rank, and a decision both could work with.'),
    q('Situation', 'You are asked to ship on Friday, but the tests for payments are failing. What do you do?', 'Naming the risk to the right person and offering a safe smaller release.'),
  ],
  'AI engineer': [
    q('Background', 'Which AI feature have you taken furthest, and who used it?', 'Real use beyond a notebook, and what changed once people touched it.'),
    q('Technical', 'Your question answering system gives confident wrong answers. How do you find the cause?', 'Telling search failures from writing failures, with a test set for each.'),
    q('Technical', 'How do you decide between a better prompt, retrieval and fine-tuning?', 'Starting from the kind of failure and the cheapest thing that could fix it.'),
    q('Technical', 'How would you test a feature whose output is different every time?', 'Fixed cases, checks a program can do, judged samples, and honest ranges.'),
    q('Behaviour', 'Tell me about a time your model did worse than a simple rule.', 'Having a baseline at all, reporting it plainly, and what you did next.'),
    q('Situation', 'A manager wants the assistant to send refunds without approval. What do you say?', 'Limits enforced outside the model, a small safe start and a way back.'),
  ],
  'Data analyst': [
    q('Background', 'Tell me about an analysis that changed a decision.', 'The decision first, then the finding, then what happened after it.'),
    q('Technical', 'Sales fell by ten percent last month. How do you look into it?', 'Checking the data first, then splitting the fall by time, place and product.'),
    q('Technical', 'How do you tell whether an A/B test result is real or luck?', 'Sample size decided before, a range instead of one number, and one main measure.'),
    q('Behaviour', 'Describe a time you found a mistake in your own numbers.', 'Telling people quickly, correcting it, and a check that now catches it.'),
    q('Situation', 'Two teams report different revenue for the same month. How do you settle it?', 'Comparing definitions before blaming anyone, and writing one definition down.'),
    q('Situation', 'A director asks for a chart that hides a bad quarter. What do you do?', 'Honesty with tact: the whole picture, plus the context the director needs.'),
  ],
  'Product manager': [
    q('Background', 'Tell me about a product you shaped from an idea to real use.', 'A real problem, a choice about what to leave out, and a measured outcome.'),
    q('Technical', 'How would you measure whether a new search feature works?', 'One main measure tied to what people came for, and one that guards against harm.'),
    q('Behaviour', 'Describe a feature you decided not to build.', 'Evidence, the people who wanted it, and how you told them.'),
    q('Behaviour', 'Tell me about a launch that went badly.', 'Your own part in it, what you did that week, and what you do differently.'),
    q('Situation', 'Engineering says three months, sales promised six weeks. What do you do?', 'Finding what the customer needs first, and cutting scope in the open.'),
    q('Situation', 'You have ten requests and room for two. How do you choose?', 'A stated goal, a rough size for each, and saying no with reasons.'),
  ],
  'Business analyst': [
    q('Background', 'Which business process have you understood best, and how did you learn it?', 'Time with the people who do the work, not only with documents.'),
    q('Technical', 'How do you turn a vague request into something a team can build?', 'Questions about the outcome, examples, and conditions that can be checked.'),
    q('Technical', 'How would you work out whether an automation pays for itself?', 'Hours and errors today, full cost of the change, and when it breaks even.'),
    q('Behaviour', 'Tell me about two stakeholders who wanted opposite things.', 'Finding the interest behind each demand, and a decision with an owner.'),
    q('Behaviour', 'Describe a time a requirement turned out to be wrong.', 'How early it was found, what it cost and what you changed in your way of working.'),
    q('Situation', 'Staff keep using a spreadsheet instead of the new system. What do you do?', 'Asking what the spreadsheet does better before forcing anyone.'),
  ],
  'Any job': [
    q('Background', 'Tell me about yourself.', 'Two minutes that end at this job: where you are, how you got here, why this is next.'),
    q('Background', 'Why do you want to leave your present job, or start here?', 'What you are going towards, without complaints about anyone.'),
    q('Behaviour', 'Tell me about a goal you missed.', 'A real miss, your part in it, and something you do differently since.'),
    q('Behaviour', 'Describe a time you had to win someone over.', 'Understanding their worry first, and what changed their mind.'),
    q('Situation', 'Your manager gives you two urgent tasks with the same deadline. What do you do?', 'Asking which matters more and why, early, with a proposal.'),
    q('Behaviour', 'What piece of feedback was hard to hear, and what did you do with it?', 'A specific piece of feedback and a change someone else noticed.'),
  ],
};
/** Five questions for one interview: a background question first, the rest in a random order. */
export function pick(role, random = Math.random) {
  const all = BANK[role] ?? BANK['Any job'],
    [first, ...rest] = all,
    left = [...rest],
    out = [first];
  while (out.length < 5 && left.length) out.push(left.splice(Math.floor(random() * left.length), 1)[0]);
  return { role: BANK[role] ? role : 'Any job', questions: out };
}
/** Two made-up answers to try the checks with. */
export const EXAMPLES = {
  question: BANK['Software engineer'][3],
  vague:
    'So basically we had some issues with the app and I think it was kind of a big deal. We just worked really hard as a team and we fixed it, and maybe everyone was happy in the end. I am a real team player and I always give my best.',
  specific:
    'In March, when I was looking after the checkout at an online shop, a rounding change charged 212 customers twice. I saw the alert at nine in the morning and switched the change off within ten minutes. Then I listed every double charge from the payment log and agreed the refunds with our finance lead, so all of them went out the same day. As a result nobody had to ask for their money. Afterwards I added a test that compares each charge with its order, and it has caught two mistakes since.',
};
