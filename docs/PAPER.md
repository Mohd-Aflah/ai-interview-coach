# Practice with checked praise: an interview coach that counts what it can and quotes what it praises

Mohammed Aflah, 2026. Technical report, not peer reviewed.

## Abstract

People who practise for a job interview want feedback, but feedback from a language model can praise things that were never said. This report describes a practice tool with two layers. The first layer needs no AI. It counts words, figures, soft words and sentence length, and looks for the parts of a story with fixed word lists. The second layer is optional: a free model on the user's own computer, or a paid one, gives marks and advice in a fixed form. The program shows praise only when its quote stands in the answer. On quotes made by a program from twelve made-up answers, this check kept every true quote and left out every changed one. It also kept quotes of a single word, which prove little. The word lists did badly. Only 1 of 12 complete stories was recognised as complete, because most of the stories used words that are not on the lists. No model was run, no user was studied, and the quality of the marks and advice was not measured. The tool is for practice and must not be used to choose between candidates.

## Introduction

Many interviews ask for examples from past work. A common piece of advice is to tell such an example in order: the situation, what you did, and the result. Practising this alone is hard, because nobody answers.

Language models can answer. They bring two problems. They tend to please, and they can invent. Praise for words that the person did not say is worse than no feedback, because it hides what is missing.

This report asks:

1. What can a program say about an answer without any model?
2. Can praise from a model be tied to the real words of the answer?
3. How far can the simple checks be trusted?

The third question turned out to matter most. The measurement below shows a clear weakness of this tool.

## Related work

Research on job interviews has found for a long time that structure helps. Interviews with the same questions and a scoring guide for all candidates predict later work better than free talks [1, 2]. A newer analysis corrects older figures and still places structured interviews among the best single methods [3]. That research is about choosing people. This tool only borrows the idea of a scoring guide for practice.

MACH, an earlier system, let people practise with a virtual interviewer and gave feedback on speech and face [4]. The tool here looks at words only.

Hattie and Timperley reviewed studies on feedback [5]. Feedback on the task helps more than praise of the person, which is why the tool asks for quotes and concrete changes.

Models can be used as judges of text, but they have known biases, for example towards long answers [6]. Models also tend to agree with what people seem to want [7], and they produce statements that their source does not support [8]. For this reason the marks here are shown as an opinion.

## Data

No data was used for training, and no answers of real people were collected.

| Material | Size | Origin |
|---|---|---|
| Question bank | 36 questions for six kinds of job | Written by hand for this project |
| Scoring guide | 4 areas, with the marks 1, 3 and 5 described | Written by hand for this project |
| Test answers | 12 made-up answers, each in three marked parts | Written for this report, in `research/stories.mjs` |

The twelve answers come from different kinds of work, such as a shop, a hospital ward and a school. They were written in one go before the measurement was run, and were not changed afterwards. Whoever wrote them could know the word lists, so they are not an independent test set. All material is under the MIT licence of the project.

## Method

**Checks without a model**

| Check | Passes when |
|---|---|
| Length | The answer has 60 to 320 words |
| Your own part | "I" or "my" occurs at least as often as "we" or "our" |
| Order of the story | A situation, an action and a result are found |
| Numbers | There is at least one figure, in digits or words |
| Soft words | Fewer than three different ones are used, such as "basically" or "maybe" |
| Longest sentence | It has 35 words or fewer |

The limits are rules of thumb and not results of a study. Technical questions are not checked for a story or for the own part.

The order of the story uses three patterns. A sentence is taken as the situation when it holds words such as "last year" or "when I". It is taken as the action when "I" is followed by one of 55 verbs, and as the result when it holds words such as "as a result" or "fell by". The page shows which sentence it took, so that the user can see a wrong choice.

**Feedback from a model.** The model gets the job, one question, the answer and the same scoring guide that the page shows. It must return marks from 1 to 5 for relevance, structure, evidence and clarity, up to three pieces of praise with a quote, one to three changes, a better order and a next question. A reply in another form is refused. The prompt forbids comments on age, gender, nationality, health, religion or family, and asks the model to ignore spelling and accent-related mistakes.

The default is Ministral 3 with 3 billion parameters [9], run on the user's computer. Claude, a paid model, can be used instead.

**The quote check.** The program turns the quote and the answer into lower case and replaces everything except letters and digits by a space. Praise is kept only when the quote then stands in the answer as whole words in the same order. The check runs for both models.

**Progress.** The tool keeps the average marks of up to 50 interviews in the browser. It compares the last three with the three before, and says nothing with fewer than six.

## Experiments

`research/check.mjs` measures two things.

**Quotes.** Every run of six words was cut from the twelve answers, which gives 436 quotes. Each was given to the quote check as if a model had returned it, once unchanged and once with each of eight changes made by rule.

**Story parts.** For each answer, the program notes whether each of the three parts is found in its own sentence. Then the part is removed, and the program notes whether the check says that it is missing. Finally, "I" is changed to "I never" once in each answer, to see whether any check reacts to a change of meaning.

No baseline for the story check was measured. In addition, 37 automatic tests run the program against stand-ins for both models.

## Results

**Quote check**

| Quote | Quotes | Left out | Shown |
|---|---|---|---|
| Copied exactly | 436 | 0 | 436 |
| Capitals and punctuation changed | 436 | 0 | 436 |
| One word changed | 436 | 436 | 0 |
| One word left out | 436 | 436 | 0 |
| One word added | 436 | 436 | 0 |
| Order turned round | 436 | 436 | 0 |
| Joined from two places | 424 | 424 | 0 |
| Taken from another answer | 436 | 436 | 0 |
| One single word of the answer | 436 | 0 | 436 |

**Parts of a story, twelve complete answers**

| Part | Found in its sentence | Found in another sentence | Not found | Noticed when removed |
|---|---|---|---|---|
| Situation | 3 | 0 | 9 | 12 |
| Action | 6 | 0 | 6 | 12 |
| Result | 3 | 0 | 9 | 12 |

Only 1 of the 12 complete stories passed the check "Order of the story". All 12 answers gave the same results after "I" was changed to "I never".

**Not measured:** whether the marks are fair or stable, whether the advice is good, whether the questions fit a job, and whether practice with the tool helps anybody. The free path has not been run with a real model.

## Discussion

The quote check does its narrow job. A quote with one changed word is not shown, and harmless changes of case and punctuation do no damage. It has a gap at the short end. A quote of one word, even "the", passes. A lower limit of a few words would close this gap and is a sensible next change. The check also says nothing about the reason given beside the quote, which can still be wrong.

The story check is a different matter. It never saw a part that was not there, but it missed most parts that were. A person who writes "I phoned her", "I walked the route" or "I kept a log" is told that no clear action was found, because these verbs are not on the list. Of the two possible errors, this is the more annoying one: good answers are criticised. The perfect column "Noticed when removed" must be read with this in mind. A check that finds little will also find little when the part is gone.

The two example answers on the page did not show this problem. The better example passes every check, and a test makes sure of it. This is a useful warning: examples written next to the rules make the rules look better than they are.

Until the lists are improved, the result of this check should be read as a question to the user, "Is this part in your answer?", and not as a finding. The measurement also gives a fixed set of cases to test better rules on, although new answers by other people would then be needed for a fair test.

Finally, all checks look at form. An invented story in good order passes, and a denied action passes too.

## Limits

- Twelve made-up answers are too few for a reliable rate. Both the answers and the lists come from the same project.
- The lists know English only, and only some of its verbs.
- The marking of the model was not compared with people.
- The same answer can get different marks on different days, so small changes in progress mean little.
- Voice input depends on the browser and may leave out filler words. Tone and body language are not seen.
- Nothing in this report shows that the tool improves real interviews.

## Ethics and safe use

The tool is made for a person who practises. It must not be used to select, rank or reject candidates. The marks are not tested for such a use, and nobody has checked them for unfair differences between groups of people. The prompt asks for fairness, but a prompt cannot promise it.

With the local model, the answers stay on the computer. With the paid model they are sent to that service, so names, addresses and phone numbers should be left out. Some browsers send speech to their maker's servers. Questions and answers are not stored. Job title and average marks stay in the browser until the user clears them.

## Reproducing this work

With Node.js 22 or newer, and without a model or network:

```
npm install
npm test
node research/check.mjs
```

The last command takes a few seconds and writes `research/results.json`, which holds every count in the results. The answers are in `research/stories.mjs`. A fair study of the marks would need answers from real people who agreed to it, marks from several trained interviewers, and repeated runs of the model.

## References

1. M. A. Campion, D. K. Palmer, J. E. Campion. A review of structure in the selection interview. Personnel Psychology 50(3), 655-702, 1997. https://doi.org/10.1111/j.1744-6570.1997.tb00709.x
2. J. Levashina, C. J. Hartwell, F. P. Morgeson, M. A. Campion. The Structured Employment Interview: Narrative and Quantitative Review of the Research Literature. Personnel Psychology 67(1), 241-293, 2013. https://doi.org/10.1111/peps.12052
3. P. R. Sackett, C. Zhang, C. M. Berry, F. Lievens. Revisiting meta-analytic estimates of validity in personnel selection: Addressing systematic overcorrection for restriction of range. Journal of Applied Psychology 107(11), 2040-2068, 2022. https://doi.org/10.1037/apl0000994
4. M. Hoque, M. Courgeon, J.-C. Martin, B. Mutlu, R. W. Picard. MACH: My Automated Conversation coacH. ACM International Joint Conference on Pervasive and Ubiquitous Computing, 697-706, 2013. https://doi.org/10.1145/2493432.2493502
5. J. Hattie, H. Timperley. The Power of Feedback. Review of Educational Research 77(1), 81-112, 2007. https://doi.org/10.3102/003465430298487
6. L. Zheng, W.-L. Chiang, Y. Sheng, and others. Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena. 2023. https://arxiv.org/abs/2306.05685
7. M. Sharma, M. Tong, T. Korbak, and others. Towards Understanding Sycophancy in Language Models. 2023. https://arxiv.org/abs/2310.13548
8. J. Maynez, S. Narayan, B. Bohnet, R. McDonald. On Faithfulness and Factuality in Abstractive Summarization. 2020. https://arxiv.org/abs/2005.00661
9. A. H. Liu, K. Khandelwal, S. Subramanian, and others. Ministral 3. 2026. https://arxiv.org/abs/2601.08584
