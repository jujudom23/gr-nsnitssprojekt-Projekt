'use strict';

import { distance, pointsFor } from "./scoring.js";
const ROUND_SECONDS = 30;
const MAX_ROUNDS = 5;

// Store data in an object to keep the global namespace clean. In an actual implementation this would be interfacing a database...
function Data() {
  this.polls = {};
  this.rooms = {};
  this.polls['test'] = {
    lang: "en",
    questions: [
      {q: "How old are you?", 
       a: ["0-13", "14-18", "19-25", "26-35", "36-45","45-"]
      },
      {q: "How much do you enjoy coding?", 
       a: ["1", "2", "3", "4", "5"]
      }
    ],
    answers: [],
    currentQuestion: 0,
    participants: []
  }
}

/***********************************************
For performance reasons, methods are added to the
prototype of the Data object/class
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures
***********************************************/

Data.prototype.pollExists = function (pollId) {
  return typeof this.polls[pollId] !== "undefined"
}

Data.prototype.createPoll = function(pollId, lang="en") {
  if (!this.pollExists(pollId)) {
    let poll = {};
    poll.lang = lang;  
    poll.questions = [];
    poll.answers = [];
    poll.participants = [];
    poll.currentQuestion = 0;              
    this.polls[pollId] = poll;
    console.log("poll created", pollId, poll);
  }
  return this.polls[pollId];
}

Data.prototype.getPoll = function(pollId) {
  if (this.pollExists(pollId)) {
    return this.polls[pollId];
  }
  return {};
}

Data.prototype.participateInPoll = function(pollId, name) {
  console.log("participant will be added to", pollId, name);
  if (this.pollExists(pollId)) {
    this.polls[pollId].participants.push({name: name, answers: []})
  }
}

Data.prototype.getParticipants = function(pollId) {
  const poll = this.polls[pollId];
  console.log("participants requested for", pollId);
  if (this.pollExists(pollId)) { 
    return this.polls[pollId].participants
  }
  return [];
}

Data.prototype.addQuestion = function(pollId, q) {
  if (this.pollExists(pollId)) {
    this.polls[pollId].questions.push(q);
  }
}

Data.prototype.activateQuestion = function(pollId, qId = null) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];
    if (qId !== null) {
      poll.currentQuestion = qId;
    }
    return poll.questions[poll.currentQuestion];
  }
  return {}
}

Data.prototype.getSubmittedAnswers = function(pollId) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];
    const answers = poll.answers[poll.currentQuestion];
    if (typeof poll.questions[poll.currentQuestion] !== 'undefined') {
      return answers;
    }
  }
  return {}
}

Data.prototype.submitAnswer = function(pollId, answer) {
  if (this.pollExists(pollId)) {
    const poll = this.polls[pollId];
    let answers = poll.answers[poll.currentQuestion];
    // create answers object if no answers have yet been submitted
    if (typeof answers !== 'object') {
      answers = {};
      answers[answer] = 1;
      poll.answers.push(answers);
    }
    // create answer property if that specific answer has not yet been submitted
    else if (typeof answers[answer] === 'undefined') {
      answers[answer] = 1;
    }
    // if the property already exists, increase the number
    else
      answers[answer] += 1
    console.log("answers looks like ", answers, typeof answers);
  }
}

/*** Room methods ***/

Data.prototype.roomExists = function (roomCode) {
  return typeof this.rooms[roomCode] !== "undefined";
}

Data.prototype.createRoom = function(hostPlayerId) {
  let roomCode;
  do {
    roomCode = String(Math.floor(1000 + Math.random() * 9000)); // Koden är en sträng mellan 1000 och 9999
  } while (this.roomExists(roomCode)); // do-while gör att samma kod inte kan användas för fler än ett rum

  this.rooms[roomCode] = {
    roomCode: roomCode,
    phase: "lobby",
    hostPlayerId: hostPlayerId,
    players: {},
    rounds: [],
    currentRound: -1
  };

  return this.rooms[roomCode];
}

Data.prototype.joinRoom = function(roomCode, playerId, nickname) {
  if (!this.roomExists(roomCode)) {
    return null;
  }
  const room = this.rooms[roomCode];
  if (room.hostPlayerId === null) {
    room.hostPlayerId = playerId; // Första spelaren som joinar blir host
  }
  room.players[playerId] = {
    playerId: playerId,
    nickname: nickname,
    totalScore: 0
  }; // objekt med playerId som nyckel inte array
  return room;
}

Data.prototype.getRoom = function(roomCode) {
  if (this.roomExists(roomCode)) {
    return this.rooms[roomCode];
  }
  return null;
}

Data.prototype.getPublicRoom = function(roomCode) {
  const room = this.getRoom(roomCode);
  if (room === null) {
    return null;
  }
  return {
    roomCode: room.roomCode,
    phase: room.phase,
    hostPlayerId: room.hostPlayerId,
    players: room.players
  };
}

Data.prototype.startRound = function(roomCode, staticData) {
  const room = this.getRoom(roomCode);
  if (room === null || room.phase === "guessing" || room.rounds.length >= MAX_ROUNDS) {
    return null; // kontroll för om inget rum finns, rundan är redan igång eller så är spelet över
  }

  const dimensions = [...staticData.getDimensions()]; // Kopiera arrayen med dimensioner
  const xIndex = Math.floor(Math.random() * dimensions.length);
  const xDimensionId = dimensions.splice(xIndex, 1)[0]; // Ta bort den valda dimensionen från arrayen
  const yIndex = Math.floor(Math.random() * dimensions.length);
  const yDimensionId = dimensions[yIndex];

  const usedProgramIds = room.rounds.map(r => r.programId); // inga repeats i ett spel
  const program = staticData.getRandomScoredProgram(usedProgramIds);

  const round = {
    roundNumber: room.rounds.length + 1,
    xDimensionId: xDimensionId,
    yDimensionId: yDimensionId,
    targetType: "program",
    programId: program.programId,
    truth: {
      x: program.scores[xDimensionId],
      y: program.scores[yDimensionId]
    },
    endsAt: Date.now() + ROUND_SECONDS * 1000,
    guesses: {}
  };

  room.rounds.push(round);
  room.currentRound = room.rounds.length - 1;
  room.phase = "guessing";
  return round;

}

Data.prototype.getPublicRound = function(roomCode) {
  const room = this.getRoom(roomCode);
  if (room === null || room.currentRound < 0) {
    return null;
  }
  const round = room.rounds[room.currentRound];
  return {
    roundNumber: round.roundNumber,
    xDimensionId: round.xDimensionId,
    yDimensionId: round.yDimensionId,
    targetType: round.targetType,
    programId: round.programId,
    totalRounds: MAX_ROUNDS,
    hostPlayerId: room.hostPlayerId,
    msLeft: Math.max(0, round.endsAt - Date.now())
  };
}

Data.prototype.submitGuess = function(roomCode, playerId, x, y) {
  const room = this.getRoom(roomCode);
  if (room === null || room.phase !== "guessing" || !room.players[playerId]) {
    return null;
  }
  const round = room.rounds[room.currentRound];

  const guess = {
    x: Math.min(100, Math.max(0, Number(x))), // Clamp between 0 and 100
    y: Math.min(100, Math.max(0, Number(y)))
  };
  const dist = distance(guess, round.truth);

  round.guesses[playerId] = {
    x: guess.x,
    y: guess.y,
    distance: Math.round(dist * 10) / 10,
    points: pointsFor(dist)
  };

  const everyoneHasGuessed = 
    Object.keys(round.guesses).length === Object.keys(room.players).length;
  return { everyoneHasGuessed: everyoneHasGuessed };
}

Data.prototype.revealRound = function(roomCode) {
  const room = this.getRoom(roomCode);
  if (room === null || room.phase !== "guessing") {
    return null;
  }
  const round = room.rounds[room.currentRound];

  for (const playerId in round.guesses) {
    room.players[playerId].totalScore += round.guesses[playerId].points;
  }
  room.phase = "reveal";

  return {
    roundNumber: round.roundNumber,
    programId: round.programId,
    truth: round.truth, 
    guesses: round.guesses,
    players: room.players,
    totalRounds: MAX_ROUNDS,
    isLastRound: round.roundNumber >= MAX_ROUNDS
  };
}

Data.prototype.allPlayersHaveGuessed = function(roomCode) {
  const room = this.getRoom(roomCode);
  if (room === null || room.phase !== "guessing") {
    return false;
  }
  const round = room.rounds[room.currentRound];
  const playerCount = Object.keys(room.players).length;
  return playerCount > 0 && Object.keys(round.guesses).length >= playerCount;
}

Data.prototype.isPlayerInRoom = function(roomCode, playerId) {
  const room = this.getRoom(roomCode);
  return room !== null && typeof room.players[playerId] !== "undefined";
}

Data.prototype.removePlayer = function(playerId) {
  const affectedRooms = [];
  for (const roomCode in this.rooms) {
    const room = this.rooms[roomCode];
    if (!room.players[playerId] && room.hostPlayerId !== playerId) {
      continue;
    }
    delete room.players[playerId];
    
    if (room.currentRound >= 0) {
      delete room.rounds[room.currentRound].guesses[playerId];
    }
    
    if (room.hostPlayerId === playerId) {
      const remaining = Object.keys(room.players);
      room.hostPlayerId = remaining.length > 0 ? remaining[0] : null;
    }
    affectedRooms.push(roomCode);
  }
  return affectedRooms;
}

// truth skickas inte till spelarna under rundan, getPublicRound skickar allt förutom truth
// Servern räknar poäng, inte klienten för att undvika fusk
// phase hindrar också fusk, går inte att skicka gissningar utanför phase "guessing"
// ändrar man gissning skrivs den över, guesses har playeId som nyckel
// submitGuess returnerar everyoneHasGuessed, socket använder den för att avgöra när facit ska visas

export { Data, ROUND_SECONDS, MAX_ROUNDS };