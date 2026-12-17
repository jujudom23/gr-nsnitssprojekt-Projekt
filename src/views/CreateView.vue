<template>
  <div>
    <h2>{{ uiLabels.roomCode }} {{ roomCode }}</h2>

    <div v-if="!hostJoined">
      <label for="hostName">{{ uiLabels.yourName }}</label><br />
      <input type="text" id="hostName" v-model="hostName" :placeholder="uiLabels.namePlaceholder" />
      <button v-on:click="joinAsPlayer" :disabled="!hostName || !roomCode">
        {{ uiLabels.enterAsPlayer }}
      </button>
    </div>
    <p v-else>
      {{ uiLabels.youAre }}: <b>{{ hostName }}</b>
    </p>

    <div id="participants">
      <h3>{{ uiLabels.participants }}</h3>
      <ul>
        <li v-for="p in players" v-bind:key="p.playerId">{{ p.nickname }}</li>
      </ul>
    </div>

    <button v-if="hostJoined" v-on:click="startRound">{{uiLabels.startGame}}</button>
  </div>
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
