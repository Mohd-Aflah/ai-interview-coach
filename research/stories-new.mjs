// New made-up answers for research/check.mjs. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
// Written after the story check was changed, and before this set was run for the first time. Not changed since.
const s = (situation, action, result) => ({ situation, action, result });
/** Complete answers in three marked parts, in different voices. */
export const STORIES = [
  s(
    'Two years ago I was a junior nurse on a children’s ward, and the night handover took almost an hour.',
    'I drafted a one-page form with the six things that matter and tried it with my own patients first.',
    'Within a month the whole ward used it, and handover took twenty minutes.',
  ),
  s(
    'Our bakery threw away a crate of bread every evening.',
    'I wrote down what was left for three weeks and moved the last baking from four to two o’clock.',
    'Waste halved, and the owner copied the idea in her second shop.',
  ),
  s(
    'My manager was on leave when a supplier went bankrupt.',
    'I called the three next names on our list, compared their prices and signed a contract for one month.',
    'Production did not stop for a single day.',
  ),
  s(
    'The new booking app was finished, but the reception team refused to use it.',
    'I sat with them for a morning, watched where they got stuck and had two screens redrawn.',
    'They switched the week after, and the old book went into the bin.',
  ),
  s(
    'At university I was in a group of five where one member did nothing.',
    'I spoke to him alone, learned that he was caring for his father, and gave him tasks he could do at night.',
    'We handed in on time and he wrote the best chapter.',
  ),
  s(
    'We ran a survey every year, and hardly anyone answered.',
    'So I cut it from forty questions to seven and sent it on a Tuesday instead of a Friday.',
    'Answers went from 9 percent to 34 percent.',
  ),
  s(
    'The museum had a school tour booked and the guide fell ill that morning.',
    'I took over the tour, and because I knew little about the paintings I turned it into a quiz.',
    'The teacher asked for the same tour again in spring.',
  ),
  s(
    'Customers kept ringing to ask where their parcel was.',
    'I suggested a text message with a tracking link, built the first version in a weekend and showed it to the head of service.',
    'Calls about parcels are down by a third.',
  ),
  s(
    'There was a disagreement between design and engineering about the size of a button, of all things.',
    'I set up a test with both versions and let two hundred visitors decide.',
    'The bigger one won, and nobody argued about it again.',
  ),
  s(
    'While I was team lead in the warehouse, two people nearly got hit by a forklift.',
    'I closed the crossing that day, painted a separate path and walked it with every shift.',
    'There has been no near miss in the fourteen months since.',
  ),
  s(
    'The charity I volunteer for had no idea who its donors were.',
    'I merged four address lists, removed the doubles and phoned forty people to ask why they give.',
    'The next letter brought in twice as much as the one before.',
  ),
  s(
    'An important client hated our first draft.',
    'I asked her to show me three things she did like and began again from those.',
    'She accepted the second draft without changes.',
  ),
  s(
    'I had just started as a data analyst and found that the sales report was wrong.',
    'I checked it twice, told my manager the same afternoon and corrected the last six months.',
    'He was not happy, but the board got the right figures.',
  ),
  s(
    'The heating in our office failed in January.',
    'I borrowed heaters from the building next door, made a list of who could work from home and got a repair for the next day.',
    'Everyone kept working.',
  ),
  s(
    'Our app was slow in India.',
    'I measured each request from Mumbai, saw that the pictures were the problem and had them stored closer to the users.',
    'The start page now opens in under two seconds.',
  ),
  s(
    'Last spring we lost two people in a team of six, right before the audit.',
    'I listed all open work, dropped what could wait and took on the bank papers myself.',
    'The auditors found one small mistake, and the team had no night shifts.',
  ),
];
/** Answers with something missing. `missing` names the parts that a careful listener would not hear. */
export const INCOMPLETE = [
  {
    missing: ['result'],
    text: 'Last autumn our shop had long queues at lunch. I opened a second till and put the coffee orders on a separate counter.',
  },
  {
    missing: ['result'],
    text: 'The printer in the clinic broke every week. I called the maker, ordered new rollers and wrote down how to change them. I also told the night team where the spare parts are.',
  },
  {
    missing: ['result'],
    text: 'Two colleagues were not talking to each other. I invited both for a coffee and asked each of them to say what the other does well.',
  },
  {
    missing: ['result'],
    text: 'We were moving to a new office. I planned the boxes, labelled every desk and booked the van. It was a very busy time for all of us.',
  },
  {
    missing: ['situation'],
    text: 'I rewrote the import so that it reads the file in parts. Memory use fell from nine gigabytes to one.',
  },
  {
    missing: ['situation'],
    text: 'I called every customer on the list and offered a new date. In the end only two of them cancelled.',
  },
  { missing: ['situation'], text: 'I trained the new staff on the machines. They now work alone after a week.' },
  {
    missing: ['action'],
    text: 'Our website went down on the busiest day of the year. The team worked through the night. By the morning everything was running again.',
  },
  {
    missing: ['action'],
    text: 'The project was late and the client was angry. We found a way to deliver the main part first, and in the end the client was satisfied.',
  },
  {
    missing: ['action'],
    text: 'There was a fire alarm during the exam. The pupils were led outside, and nobody was hurt.',
  },
  {
    missing: ['situation', 'action', 'result'],
    text: 'I am a very organised person and I always keep calm. People like to work with me, because I listen and I never give up.',
  },
  {
    missing: ['situation', 'action', 'result'],
    text: 'In a case like this I would first talk to everybody and find out what they need. Then I would make a plan and share it.',
  },
  {
    missing: ['action', 'result'],
    text: 'In my last job there were many difficult customers. Some of them were really rude. It was not always easy for me.',
  },
  {
    missing: ['action', 'result'],
    text: 'When I was at school I had a teacher who believed in me. That was important for my life.',
  },
];
