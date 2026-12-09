<template>
  <div>
    <h2>Rumskod: {{ roomCode }}</h2>

    <div v-if="!joined">
      <label for="name">Namn</label><br />
      <input type="text" id="name" v-model="userName" placeholder="T.ex. Namn" /><br />
      <button v-on:click="joinRoom" :disabled="!userName">
        {{ uiLabels.participateInPoll }}
      </button>
      <p v-if="error">Rummet {{ roomCode }} finns inte.</p>
    </div>

    <div v-else>
      <p>
        You are: <b>{{ userName }}</b>
      </p>
      <p>Waiting for host to start game</p>
      <p>Participants:</p>
      <ul>
        <li v-for="p in players" v-bind:key="p.playerId">{{ p.nickname }}</li>
      </ul>
    </div>
  </div>
</template>

<script>
import { socket, addListeners } from "../socket.js";

export default {
  name: "LobbyView",
  data: function () {
    return {
      lang: localStorage.getItem("lang") || "en",
      uiLabels: {},
      roomCode: "",
      userName: "",
      joined: false,
      error: false,
      players: [],
    };
  },
  created: function () {
    this.roomCode = this.$route.params.id;
    this.removeListeners = addListeners({
      uiLabels: (labels) => (this.uiLabels = labels),
      roomUpdate: (room) => {
        this.players = Object.values(room.players);
        this.joined = true;
      },
      roomError: () => (this.error = true),
      roundStarted: () => this.$router.push("/play/" + this.roomCode),
    });
    socket.emit("getUILabels", this.lang);
  },
  unmounted: function () {
    this.removeListeners();
  },
  methods: {
    joinRoom: function () {
      this.error = false;
      socket.emit("joinRoom", { roomCode: this.roomCode, nickname: this.userName });
    },
  },
};
</script>
