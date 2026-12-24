// Sample clients and policies used by more than one Backoffice page. Everyone here is made up.
// Developer: load these from the database after login. Never write real people into this file.
const T = 'Term Life', W = 'Whole Life', U = 'Indexed Universal Life', F = 'Final Expense', C = 'Children’s Life';
// Our carriers: [name, logo, what they sell]. Check these product lists with each carrier before launch.
const CARRIERS = [
  ['North American', 'north-american', [T, U]],
  ['Mutual of Omaha', 'mutual-of-omaha', [T, U, F, C]],
  ['National Life Group', 'national-life', [T, W, U]],
  ['F&G', 'fg', [U]],
  ['Corebridge', 'corebridge', [T, U, F]],
];
// name, city, client since, phone ending, [policy, coverage, yearly premium], loved ones, last review, flags
const CLIENTS = [
  ['Angela R.', 'Atlanta, GA', 'Dec 2026', 44, [[T, 500000, 1320]], ['Daniel, husband', 'Mia, 9', 'Leo, 6'], 'Dec 2026', { moment: ['Turns 40 tomorrow', 'birthday'] }],
  ['The Parker Family', 'Atlanta, GA', 'Jan 2026', 61, [[T, 750000, 1680], [C, 25000, 180]], ['Chris and Dana, parents', 'Ella, 4'], 'Today, 2:00 PM', { due: 1, moment: ['1 year protected on Friday', 'year'] }],
  ['Marcus H.', 'Birmingham, AL', 'Dec 2026', 45, [[F, 20000, 840]], ['Renee, wife'], 'Dec 2026', { moment: ['Turns 62 next Tuesday', 'birthday'] }],
  ['Tanya B.', 'Savannah, GA', 'Dec 2026', 46, [[C, 30000, 300]], ['Noah, 2'], 'Dec 2026', {}],
  ['Joel P.', 'Tampa, FL', 'Dec 2026', 47, [[T, 400000, 1680]], ['Erin, wife', 'Sam, 11'], 'Dec 2026', {}],
  ['Christine A.', 'Huntsville, AL', 'Dec 2026', 48, [[W, 250000, 3300]], ['Paige, daughter'], 'Dec 2026', {}],
  ['Dev S.', 'Marietta, GA', 'Dec 2026', 49, [[T, 1000000, 2400]], ['Asha, wife', 'Ravi, 3'], 'Dec 2026', {}],
  ['Gloria M.', 'Mobile, AL', 'Mar 2024', 50, [[F, 15000, 780]], ['Three grown children'], 'Nov 2025', { due: 1, pay: 1 }],
  ['Will and Kate B.', 'Macon, GA', 'Jun 2023', 51, [[T, 1000000, 2280], [W, 100000, 1900]], ['Henry, 7', 'Rose, 5', 'June, 1'], 'Jun 2025', { due: 1 }],
  ['Oscar L.', 'Orlando, FL', 'Aug 2025', 52, [[U, 350000, 4200]], ['Elena, wife'], 'Aug 2026', {}],
  ['Patrice J.', 'Montgomery, AL', 'Feb 2025', 53, [[T, 300000, 690]], ['Jordan, 13'], 'Feb 2026', { pay: 1 }],
  ['Sam and Lee W.', 'Athens, GA', 'Sep 2024', 54, [[T, 800000, 1560]], ['Baby due in April'], 'Sep 2025', { due: 1 }],
  ['Ruth E.', 'Dothan, AL', 'May 2022', 55, [[F, 10000, 610]], ['Walter, husband'], 'May 2026', { mail: 1 }],
  ['Nate C.', 'Auburn, AL', 'Oct 2025', 56, [[T, 450000, 720], [C, 20000, 150]], ['Zoe, 5'], 'Oct 2026', {}],
  ['Isabel G.', 'Miami, FL', 'Apr 2025', 57, [[W, 200000, 2640]], ['Mateo, son', 'Lucia, daughter'], 'Apr 2026', {}],
  ['Curtis D.', 'Columbus, GA', 'Jul 2023', 58, [[T, 250000, 580]], ['Tina, wife'], 'Jul 2025', { due: 1 }],
  ['Amy F.', 'Hoover, AL', 'Nov 2024', 59, [[U, 500000, 5400]], ['Ben, husband', 'Kara, 15'], 'Nov 2026', {}],
  ['Leon T.', 'Jacksonville, FL', 'Jan 2025', 60, [[F, 25000, 990]], ['Denise, sister'], 'Jan 2026', {}],
].map(([name, city, since, ph, pol, loved, review, f], id) => ({ id, name, city, since, pol, loved, review, due: !!f.due, pay: !!f.pay, moment: f.moment, mailOnly: !!f.mail, phone: `(205) 555-01${ph}`, email: name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@example.com', log: [['Became a client', since]] }));

// Applications that aren't policies yet: name, city, phone ending, policy, coverage, yearly premium, carrier, step, next, what's needed
const APPS = [
  ['Denise W.', 'Atlanta, GA', 39, W, 175000, 1980, 'National Life Group', 0, 'Get her signature', 'Denise’s application is ready to sign.'],
  ['Alicia H.', 'Columbus, GA', 42, T, 400000, 890, 'Corebridge', 1, 'Send one more form', 'The carrier asked for one more form.'],
  ['Robert & Lynn P.', 'Mobile, AL', 40, U, 300000, 3600, 'North American', 1, 'Carrier is reviewing', ''],
  ['Tony G.', 'Orlando, FL', 41, T, 500000, 1150, 'Corebridge', 1, 'Health exam Wednesday', ''],
  ['Frank N.', 'Dothan, AL', 43, F, 15000, 720, 'Mutual of Omaha', 1, 'Carrier is reviewing', ''],
];
