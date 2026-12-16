<script>
import { socket, addListeners } from "../socket.js";
import SpectrumGrid from "../components/SpectrumGrid.vue";
import ScoreBoard from "../components/ScoreBoard.vue";

export default {
  name: "PlayView",
  components: { SpectrumGrid, ScoreBoard },
  data() {
    return {
      lang: localStorage.getItem("lang") || "en",
      uiLabels: {},
      roomCode: "",
      round: null,
      selectedCoords: null,
      state: "guessing",
      result: null,
      myPlayerId: "",
      secondsLeft: 0,
      timerId: null
    };
  },
  computed: {
    question() {
      if (!this.round || !this.uiLabels.whereDoesProgramLand) return "";
      return this.uiLabels.whereDoesProgramLand.replace(
        "{program}",
        this.round.programName[this.lang]
      );
    },
    axisLabels() {
      if (!this.round) return {};
      const l = this.uiLabels;
      return {
        xLeft: l["dim_" + this.round.xDimensionId + "_low"],
        xRight: l["dim_" + this.round.xDimensionId + "_high"],
        yBottom: l["dim_" + this.round.yDimensionId + "_low"],
        yTop: l["dim_" + this.round.yDimensionId + "_high"],
      };
    },
    otherPins() {
      if (!this.result) return [];
      return Object.keys(this.result.guesses)
        .filter((id) => id !== this.myPlayerId)
        .filter((id) => this.result.players[id])
        .map((id) => ({
          playerId: id,
          nickname: this.result.players[id].nickname,
          x: this.result.guesses[id].x,
          y: this.result.guesses[id].y,
        }));
    },
    isHost() {
      return this.round !== null && this.round.hostPlayerId === this.myPlayerId;
    },
    winner() {
      if (!this.result) return null;
      return Object.values(this.result.players).reduce(
        (best, p) => (best === null || p.totalScore > best.totalScore ? p : best),
        null
      );
    },
    roundText() {
      if (!this.round || !this.uiLabels.roundOf) return "";
      return this.uiLabels.roundOf
        .replace("{round}", this.round.roundNumber)
        .replace("{total}", this.round.totalRounds);
    },
    timerText() {
      return (this.uiLabels.secondsLeft || "{seconds} s").replace("{seconds}", this.secondsLeft);
    }
  },
  created() {
    this.roomCode = this.$route.params.id;
    this.removeListeners = addListeners({
      uiLabels: (labels) => (this.uiLabels = labels),
      roundStarted: (round) => {
        this.round = round;
        this.myPlayerId = socket.id,
        this.selectedCoords = null;
        this.result = null;
        this.state = "guessing";
        this.startCountDown(round.msLeft);
      },
      guessReceived: () => (this.state = "waiting"),
      roundRevealed: (result) => {
        this.result = result;
        this.state = "reveal";
        this.stopCountdown();
      },
      roomUpdate: (room) => {
        if (this.round) this.round.hostPlayerId = room.hostPlayerId;
      },
      roomError: () => this.$router.push("/"),
    });
    socket.emit("getUILabels", this.lang);
    socket.emit("getRound", this.roomCode);
  },
  unmounted() {
    this.removeListeners();
    this.stopCountdown();
  },
  methods: {
    startCountDown(msLeft) {
      this.stopCountdown();
      const endsAt = Date.now() + msLeft;
      const tick = () => {
        this.secondsLeft = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
        if (this.secondsLeft === 0) this.stopCountdown();
      };
      tick();
      this.timerId = setInterval(tick, 250);
    },
    stopCountdown() {
      clearInterval(this.timerId);
      this.timerId = null;
    },
    onPinPlaced(coords) {
      this.selectedCoords = coords;
    },
    lockIn() {
      if (!this.selectedCoords) return;
      socket.emit("submitGuess", {
        roomCode: this.roomCode,
        x: this.selectedCoords.x,
        y: this.selectedCoords.y,
      });
    },
    nextRound() {
      socket.emit("startRound", this.roomCode);
    },
    leaveGame() {
      socket.emit("leaveRoom");
      this.$router.push("/");
    }
  },
};
</script>

<template>
  <main class="play-page">
    <header class="play-header">
      <span>{{ roundText }}</span>
      <button class="leave" @click="leaveGame">{{ uiLabels.leaveGame }}</button>
    </header>

    <p v-if="!round">{{ uiLabels.waitingForRound }}</p>

    <template v-else>
      <h1>{{ question }}</h1>

      <p v-if="state !== 'reveal'" class="timer" :class="{ urgent: secondsLeft <= 5 }">
        {{ timerText }}
      </p>

      <SpectrumGrid
        :key="round.roundNumber"
        :x-left-label="axisLabels.xLeft"
        :x-right-label="axisLabels.xRight"
        :y-bottom-label="axisLabels.yBottom"
        :y-top-label="axisLabels.yTop"
        :truth="result ? result.truth : null"
        :locked="state !== 'guessing'"
        :other-pins="otherPins"
        @place-pin="onPinPlaced"
      />

      <template v-if="state === 'guessing'">
        <p v-if="selectedCoords">
          {{ uiLabels.selectedPosition }}: X = {{ selectedCoords.x }}, Y = {{ selectedCoords.y }}
        </p>
        <p v-else>{{ uiLabels.tapAnywhereToPlace }}</p>
        <button :disabled="!selectedCoords" @click="lockIn">{{ uiLabels.lockIn }}</button>
      </template>

      <p v-if="state === 'waiting'">{{ uiLabels.waitingForPlayers }}</p>

      <div v-if="state === 'reveal'" class="reveal">
        <template v-if="result.isLastRound">
          <h2>{{ uiLabels.gameOver }}</h2>
          <p v-if="winner && uiLabels.winner" class="winner">
            {{ uiLabels.winner.replace("{name}", winner.nickname) }}
          </p>
        </template>
        <h2 v-else>{{ uiLabels.results }}</h2>

        <ScoreBoard :result="result" :ui-labels="uiLabels" :my-player-id="myPlayerId" />

        <button v-if="result.isLastRound" @click="leaveGame">{{ uiLabels.backToStart }}</button>
        <button v-else-if="isHost" @click="nextRound">{{ uiLabels.nextRound }}</button>
        <p v-else>{{ uiLabels.waitingForNextRound }}</p>
      </div>
    </template>
  </main>
</template>

<style scoped>
.play-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
}

button {
  padding: 0.75rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  background-color: #0d9488;
  color: white;
  cursor: pointer;
}

button:disabled {
  background-color: #94a3b8;
  cursor: not-allowed;
}

.reveal {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: 100%;
}

.play-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 420px;
  font-size: 0.9rem;
  color: #475569;
}

button.leave {
  padding: 0.4rem 0.9rem;
  font-size: 0.85rem;
  background-color: transparent;
  color: #475569;
  border: 1px solid #cbd5e1;
}

.timer {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.timer.urgent {
  color: #dc2626;
}

.winner {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0d9488;
}

</style>
