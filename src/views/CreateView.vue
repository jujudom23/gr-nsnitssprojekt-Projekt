<template>

  <router-link to="/game/" class="exit-button">
    {{ uiLabels.goBack }}
  </router-link>

  <main class="start">

    <p class="roomcodelabel">
      {{ uiLabels.roomCode }}
    </p>
    <p class="roomcode">
      {{ roomCode }}
    </p>

    <div v-if="!hostJoined" class="join-box"> 
      <input type="text" id="hostName" v-model="hostName" :placeholder="uiLabels.namePlaceholder" />
      <button class="big-button" v-on:click="joinAsPlayer" :disabled="!hostName || !roomCode">
        {{ uiLabels.enterAsPlayer }}
      </button>
    </div>

    <div id="you-are" v-else>
      {{ uiLabels.youAre }} 
      <b>{{ hostName }}</b>
    </div>

    <div id="participants">
      <h3>{{ uiLabels.participants }}</h3>
      <ul class="players">
        <li v-for="p in players" v-bind:key="p.playerId">{{ p.nickname }}</li>
      </ul>
    </div>

    <button v-if="hostJoined"  class="big-button" v-on:click="startRound">{{ uiLabels.startGame }}</button>
  </main>
</template>

<script>
import { socket, addListeners } from "../socket.js";

export default {
  name: "CreateView",
  data: function () {
    return {
      lang: localStorage.getItem("lang") || "en",
      uiLabels: {},
      roomCode: "",
      players: [],
      hostName: "",
      hostJoined: false,
    };
  },
  created: function () {
    this.removeListeners = addListeners({
      uiLabels: (labels) => (this.uiLabels = labels),
      roomCreated: (d) => (this.roomCode = d.roomCode),
      roomUpdate: (room) => (this.players = Object.values(room.players)),
      roundStarted: () => this.$router.push("/play/" + this.roomCode),
    });
    socket.emit("getUILabels", this.lang);
    socket.emit("createRoom");
  },
  unmounted: function () {
    this.removeListeners();
  },
  methods: {
    joinAsPlayer: function () {
      socket.emit("joinRoom", { roomCode: this.roomCode, nickname: this.hostName });
      this.hostJoined = true;
    },

    startRound: function () {
      socket.emit("startRound", this.roomCode);
    },
  },
};
</script>


<style scoped>

.exit-button {
  display: block;
  width: fit-content;
  margin: 1rem;
  padding: 0.5rem 1rem;
  color: white;
  background-color: #0d9488;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
}

.start {
  max-width: 400px;
  margin: 3rem auto;
  padding: 0 1rem;  /*rem anpassar sig efter visningsinställningar till skillnad från px*/
  display: flex;
  flex-direction: column;
  gap: 1rem;
  text-align: center;
}

.big-button {
  display: block;
  padding: 1rem;
  font-size: 1.2rem;
  font-weight: 600;
  color: white;
  background-color: #0d9488;
  border: none;
  border-radius: 8px;
  text-decoration: none;
  cursor: pointer;
}

.join-box {
  display: flex;
  gap: 0.5rem;
}

.join-box input {
  flex: 1;
  padding: 1rem;
  font-size: 1.2rem;
  border: 2px solid #0d9488;
  border-radius: 8px;
}

.roomcodelabel {
  margin: 0;
  font-size: 1rem;
  color: gray;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.roomcode {
  margin: 0;
  font-size: 3rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: #0d9488;
}

.players {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}

.players li {
  padding: 0.4rem 0.8rem;
  border: 2px solid #0d9488;
  border-radius: 999px;
  font-weight: 600;
}

.big-button:disabled { /* när man inte skrivit ett namn än */
  background-color: #b0b0b0;
  cursor: not-allowed;
}

#you-are {
  padding: 0.8rem 1rem;
  background-color: #e6f6f4;
  border-radius: 8px;
  font-size: 1.1rem;
}

#you-are b { /* färgar namnet */
  color: #0d9488;
}

</style>
