import { ROUND_SECONDS } from "./Data.js";

const roundTimers = {};
function endRound(io, data, roomCode) {
  clearTimeout(roundTimers[roomCode]);
  delete roundTimers[roomCode];
  const result = data.revealRound(roomCode);
  if (result !== null) {
    io.to(roomCode).emit('roundRevealed', result);
  }
}

// tar bort spelare från varje rum hen är i samt berättar för de andra spelarna
function handlePlayerLeft(io, socket, data) {
  const roomCodes = data.removePlayer(socket.id);
  for (const roomCode of roomCodes) {
    socket.leave(roomCode);
    io.to(roomCode).emit('roomUpdate', data.getPublicRoom(roomCode));
    if (data.allPlayersHaveGuessed(roomCode)) {
      endRound(io, data, roomCode);
    }
  }
}

function sockets(io, socket, data, staticData) {
  
  socket.on('getUILabels', function(lang) {
    socket.emit('uiLabels', staticData.getUILabels(lang));
  });

  socket.on('getRandomCourseQuestion', function(lang) {
    socket.emit('randomCourseQuestion', staticData.getRandomCourseQuestion(lang));
  });

  socket.on('createPoll', function(d) {
    data.createPoll(d.pollId, d.lang)
    socket.emit('pollData', data.getPoll(d.pollId));
  });

  socket.on('addQuestion', function(d) {
    data.addQuestion(d.pollId, {q: d.q, a: d.a});
    socket.emit('questionUpdate', data.activateQuestion(d.pollId));
  });

  socket.on('joinPoll', function(pollId) {
    socket.join(pollId);
    socket.emit('questionUpdate', data.activateQuestion(pollId))
    socket.emit('submittedAnswersUpdate', data.getSubmittedAnswers(pollId));
  });

  socket.on('participateInPoll', function(d) {
    data.participateInPoll(d.pollId, d.name);
    io.to(d.pollId).emit('participantsUpdate', data.getParticipants(d.pollId));
  });
  socket.on('startPoll', function(pollId) {
    io.to(pollId).emit('startPoll');
  })
  socket.on('runQuestion', function(d) {
    let question = data.activateQuestion(d.pollId, d.questionNumber);
    io.to(d.pollId).emit('questionUpdate', question);
    io.to(d.pollId).emit('submittedAnswersUpdate', data.getSubmittedAnswers(d.pollId));
  });

  socket.on('submitAnswer', function(d) {
    data.submitAnswer(d.pollId, d.answer);
    io.to(d.pollId).emit('submittedAnswersUpdate', data.getSubmittedAnswers(d.pollId));
  });
  
  function publicRoundWithNames(roomCode) {
    const round = data.getPublicRound(roomCode);
    if (round === null) {
      return null;
    }
    round.programName = {
      sv: staticData.getProgramName(round.programId, 'sv'),
      en: staticData.getProgramName(round.programId, 'en')
    };
    return round;
  }

  socket.on('createRoom', function () {
    const room = data.createRoom(socket.id);
    socket.emit('roomCreated', { roomCode: room.roomCode });
  })

  socket.on('joinRoom', function (d) {
    const room = data.joinRoom(d.roomCode, socket.id, d.nickname);
    if (room === null) {
      socket.emit('roomError', { error: 'roomNotFound' });
      return;
    }
    socket.join(room.roomCode);
    io.to(room.roomCode).emit('roomUpdate', data.getPublicRoom(room.roomCode));
  });

    socket.on('startRound', function (roomCode) {
    const room = data.getRoom(roomCode);
    if (room === null || room.hostPlayerId !== socket.id) {
      return;
    }
    const round = data.startRound(roomCode, staticData);
    if (round === null) {
      return;
    }
    clearTimeout(roundTimers[roomCode]);
    roundTimers[roomCode] = setTimeout(function () {
      endRound(io, data, roomCode);
    }, ROUND_SECONDS * 1000);
    io.to(roomCode).emit('roundStarted', publicRoundWithNames(roomCode));
  });

    

  socket.on('getRound', function (roomCode) {
    if (!data.isPlayerInRoom(roomCode, socket.id)) {
      socket.emit('roomError', { error: 'notInRoom'}); 
      return;
    }
    const round = publicRoundWithNames(roomCode);
    if (round !== null) {
      socket.emit('roundStarted', round);
    }
  });

  socket.on('submitGuess', function (d) {
    const result = data.submitGuess(d.roomCode, socket.id, d.x, d.y);
    if (result === null) {
      return;
    }
    socket.emit('guessReceived');
    if (result.everyoneHasGuessed) {
      endRound(io, data, d.roomCode);
    }
  });

  socket.on('leaveRoom', function () {
    handlePlayerLeft(io, socket, data);
  });

  socket.on('disconnect', function () {
    handlePlayerLeft(io, socket, data);
  });

}
export { sockets };