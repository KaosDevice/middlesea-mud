// Quest givers and quests: plain data, kept apart from the code so it is
// easy to edit (build step 8). Claude's draft of all the text, for the
// user to change. The quests themselves (three daily patrols for Captain
// Vorta, one story for Fire Master Harg) come in half B, after the user
// approves their text.
//
// people: who can be talked to ("talk <name>"). Each stands in one room.
//   name, keywords, room, here (shown with "look"), greet (said before an
//   offer), nothing (said when there's no work).
//
// quests: { id: quest }. A quest:
//   giver: a person's id. title. daily: true for patrols (again 24 real
//   hours after you hand one in); otherwise a story quest, done once.
//   level: the suggested level (shown, not enforced).
//   offer: what the giver says when offering it. accept: said on "accept".
//   steps: done in order (see below). handIn: said when you hand it in.
//   reward: { coins (copper bits), xp, items: [item ids] }.
//
// Steps. Each has "journal": what your journal says to do next, and may
// have "done": a line shown when the step is finished.
//   { type: 'kill', monster: 'area/id', count }  kill that many.
//   { type: 'bring', item: 'area/id', count }  have them on you; the
//       giver takes them when you hand the quest in.
//   { type: 'go', room: 'area/id' }  get there.
//   { type: 'talk', person: id }  "talk" to that person.
//   { type: 'task', room, hint, and any of: fight: { monster },
//       sneak: text, talk: text, pray: text, study: { read: [words], text } }
//       solved the grey zone's ways: kill, sneak, say, pray or read.
// After the last step, you return to the giver and "talk" to hand in.

module.exports = {
  people: {
    vorta: {
      name: 'Captain Tyrus Vorta',
      keywords: ['vorta', 'tyrus', 'captain'],
      room: 'west-square/west-gate',
      here: 'Captain Tyrus Vorta of the militia stands in the gateway with a slate of duty rosters, watching the road.',
      greet: 'Captain Vorta looks you over. "Another one out of the fog. Good. The militia always needs hands."',
      nothing: '"Nothing for you today," says Captain Vorta. "Come back tomorrow; the road never stays quiet for long."',
    },
    harg: {
      name: 'Fire Master Harg',
      keywords: ['harg', 'fire', 'master', 'priest'],
      room: 'west-square/krakatal-temple',
      here: 'Fire Master Harg, high priest of Krakatal, tends the forge, sleeves rolled to the shoulder.',
      greet: 'Fire Master Harg looks up from the coals. "Krakatal\'s fire burns for anyone willing to work. Are you?"',
      nothing: 'Fire Master Harg turns back to the forge. "Not today. The fire will tell me when I need you."',
    },
  },

  quests: {},
};
