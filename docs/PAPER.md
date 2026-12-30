# Practice with checked praise: an interview coach that counts what it can and quotes what it praises

Mohammed Aflah, 2026. Technical report, not peer reviewed.

## Abstract

People who practise for a job interview want feedback, but feedback from a language model can praise things that were never said. This report describes a practice tool with two layers. The first layer needs no AI. It counts words, figures, soft words and sentence length, and looks for the situation, the action and the result in a story. The second layer is optional: a free model on the user's own computer, or a paid one, gives marks and advice in a fixed form. The program shows praise only when it quotes at least four words in a row from the answer. On quotes made by a program, this check left out every changed quote. The first version of the story check used word lists and recognised only 1 of 12 complete made-up answers. It was replaced by a check that goes by grammar and place and may say that it cannot tell. On 16 new complete answers, written after the change, it called 8 complete, left 7 undecided and wrongly missed a part in 1. The first version recognised none of these. No model was run, no user was studied, and the quality of the marks and advice was not measured. The tool is for practice and must not be used to choose between candidates.

## Introduction

Many interviews ask for examples from past work. A common piece of advice is to tell such an example in order: the situation, what you did, and the result. Practising this alone is hard, because nobody answers.

Language models can answer. They bring two problems. They tend to please, and they can invent. Praise for words that the person did not say is worse than no feedback, because it hides what is missing.

This report asks:

1. What can a program say about an answer without any model?
2. Can praise from a model be tied to the real words of the answer?
3. How far can the simple checks be trusted?

The third question turned out to matter most. A first measurement showed a clear weakness, and this report describes the correction and a second measurement.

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
| First set of answers | 12 complete made-up answers, each in three marked parts | Written before the first measurement, in `research/stories.mjs` |
| New set of answers | 16 complete ones in three parts, and 14 with something missing | Written after the correction, in `research/stories-new.mjs` |

The answers come from different kinds of work, such as a shop, a hospital ward and a school. The first set showed the weakness and was used to correct the program, so good results on it prove little. The new set was run after the last change to the story check, and neither was changed afterwards. Whoever wrote the answers knew the program. They are not an independent test. All material is under the MIT licence of the project.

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

**The parts of a story.** The first version used one list of words for each part, for example 55 verbs that could follow "I". The present version uses grammar and place:

1. **Action.** The first sentence in which "I" is followed by a past form, with at most a few words such as "then" between. Regular forms end in "-ed", and the irregular ones are listed, because English has only so many. Verbs that describe a state, such as "wanted", do not count, and neither does "I never phoned".
2. **Situation.** A sentence in the past before the action, or an opening such as "When the lift broke" in the same sentence.
3. **Result.** Something after the action with a sign of an outcome, such as "since then", "fell to", "now" or a figure, in a sentence that is not itself about what "I" did. When there is no such sign but the last sentence is in the past, it is only called a possible result.

The check has three answers: all parts found, something not found, and cannot tell. The page shows the sentence that was taken for each part, so that the user can see a wrong choice.

**Feedback from a model.** The model gets the job, one question, the answer and the same scoring guide that the page shows. It must return marks from 1 to 5 for relevance, structure, evidence and clarity, up to three pieces of praise with a quote, one to three changes, a better order and a next question. A reply in another form is refused. The prompt forbids comments on age, gender, nationality, health, religion or family, and asks the model to ignore spelling and accent-related mistakes.

The default is Ministral 3 with 3 billion parameters [9], run on the user's computer. Claude, a paid model, can be used instead.

**The quote check.** The program turns the quote and the answer into lower case and replaces everything except letters and digits by a space. Praise is kept only when the quote then stands in the answer as whole words in the same order and has at least four words. An answer that is shorter may be quoted whole. The first version had no lower limit. The check runs for both models.

**Progress.** The tool keeps the average marks of up to 50 interviews in the browser. It compares the last three with the three before, and says nothing with fewer than six.

## Experiments

`research/check.mjs` measures two things.

**Quotes.** Every run of six words was cut from the complete answers, which gives 436 quotes for the first set and 576 for the new one. Each was given to the quote check as if a model had returned it, once unchanged and then with changes made by rule.

**Story parts.** For each complete answer, the program notes whether each part is found in its own sentence. Then the part is removed, and the program notes what the check says about it. The 14 incomplete answers were written as they are, with a note of the parts that a careful listener would not hear.

Both were run with the present program and with the first version, which is commit 147bb15 of the repository. The first version is the baseline. In addition, 41 automatic tests run the program against stand-ins for both models.

## Results

**Quote check, new set**

| Quote | Quotes | Shown, first version | Shown, present version |
|---|---|---|---|
| Copied exactly | 576 | 576 | 576 |
| Capitals and punctuation changed | 576 | 576 | 576 |
| One word changed | 576 | 0 | 0 |
| One word left out | 576 | 0 | 0 |
| One word added | 576 | 0 | 0 |
| Order turned round | 576 | 0 | 0 |
| Joined from two places | 560 | 0 | 0 |
| Taken from another answer | 576 | 0 | 0 |
| One single word of the answer | 576 | 576 | 0 |
| Three words of the answer | 576 | 576 | 9 |
| Four words of the answer | 576 | 576 | 576 |

The nine quotes of three words that were still shown hold a word with a hyphen or an apostrophe, which the program counts as two.

**Complete answers**

| Set | Version | Answers | Called complete | Cannot tell | Part said to be missing |
|---|---|---|---|---|---|
| First | First | 12 | 1 | 0 | 11 |
| First | Present | 12 | 12 | 0 | 0 |
| New | First | 16 | 0 | 0 | 16 |
| New | Present | 16 | 8 | 7 | 1 |

**Parts of the 16 new complete answers, present version**

| Part | Found | Perhaps | Not found | Noticed when removed |
|---|---|---|---|---|
| Situation | 16 | 0 | 0 | 15 |
| Action | 15 | 0 | 1 | 16 |
| Result | 8 | 7 | 1 | 16 |

**The 14 incomplete answers**

| Version | Called complete | Cannot tell | Missing parts noticed | Present parts found |
|---|---|---|---|---|
| First | 0 | 0 | 20 of 20 | 11 of 22 |
| Present | 0 | 1 | 18 of 20 | 19 of 22 |

**Not measured:** whether the marks are fair or stable, whether the advice is good, whether the questions fit a job, and whether practice with the tool helps anybody. The free path has not been run with a real model.

## Discussion

The quote check does its narrow job. A quote with one changed word is not shown, and harmless changes of case and punctuation do no damage. The first version also accepted a single word, even "the". This gap is closed. The check still says nothing about the reason given beside the quote, which can be wrong.

The story check shows how a list of words can look fine and fail. The two example answers on the page passed the old check, and a test made sure of it, because they were written next to the rules. On ordinary answers the lists found few parts. A person who wrote "I phoned her" was told that no action was found.

Grammar turned out to be a better guide than a longer list. The action is now found in 15 of 16 new answers. The one that was missed begins with "I sat with them", because "sat" counts as a state, and the actions after it have no "I" of their own. The result is the hard part. Seven of the new answers end with a sentence such as "Everyone kept working", which holds no word for an outcome. Only its place says what it is. The program then says that it cannot tell. This is less helpful than a yes, but it is true.

A stricter check misses good answers, and a looser one praises incomplete ones. The present version was looser in 2 of 20 missing parts: once it took "I am a very organised person" for a situation, because "organised" looks like a past form, and once it held a remark about a busy time for a possible result. No incomplete answer was called complete.

All checks look at form. An invented story in good order passes.

## Limits

- The 42 made-up answers are too few for a reliable rate. Answers and program come from the same project. Real people speak in longer and less tidy sentences.
- The story check knows English only. A story told in the present tense, or mainly with "we", is not recognised.
- When no action is found, the program does not look for a result.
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

The last command takes a few seconds and writes `research/results.json`, which holds the counts of the present version. Those of the first version are in `research/results-before.json`. The answers are in `research/stories.mjs` and `research/stories-new.mjs`. A fair study of the marks would need answers from real people who agreed to it, marks from several trained interviewers, and repeated runs of the model.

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
