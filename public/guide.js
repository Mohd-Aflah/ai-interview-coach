// The scoring guide. The page shows it and the model marks by it. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
export const GUIDE = {
  Relevance: {
    1: 'the question is not answered',
    3: 'the question is answered, with parts that do not belong',
    5: 'every part of the question is answered and nothing distracts from it',
  },
  Structure: {
    1: 'there is no order a listener could follow',
    3: 'there is a beginning and an end, but steps are missing or out of order',
    5: 'the situation, what the person did and the result come in a clear order',
  },
  Evidence: {
    1: 'there are only general claims',
    3: 'there is one real example without details or a result',
    5: 'there is a specific example with details and a result that can be pictured or measured',
  },
  Clarity: {
    1: 'the main point cannot be found',
    3: 'the main point is there but takes effort to find',
    5: 'the main point is plain on first hearing',
  },
};
