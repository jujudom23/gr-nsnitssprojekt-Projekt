<template>
  <div>
    <h2>Rumskod: {{ roomCode }}</h2>

    <div v-if="!hostJoined">
      <label for="hostName">Your name</label><br>
      <input type="text" id="hostName" v-model="hostName" placeholder="Name">
      <button v-on:click="joinAsPlayer" :disabled="!hostName || !roomCode">
        Enter as player
      </button>
    </div>
    <p v-else>You are: <b>{{ hostName }}</b></p>

    <div id="participants">
      <h3>Participants</h3>
      <ul>
        <li v-for="p in players" v-bind:key="p.playerId">{{ p.nickname }}</li>
      </ul>
    </div>

    <button v-if="hostJoined" v-on:click="startRound">
      Starta spelet
    </button>
  </div>
</template>

<script>
import { socket } from "../socket.js";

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
    socket.on("uiLabels", (labels) => (this.uiLabels = labels));
    socket.on("roomCreated", d => this.roomCode = d.roomCode);
    socket.on("roomUpdate", room => this.players = Object.values(room.players));
    socket.on("roundStarted", () => this.$router.push("/play/" + this.roomCode));
    socket.emit("getUILabels", this.lang);
    socket.emit("createRoom");
  },
  unmounted: function () {
    socket.off("uiLabels");
    socket.off("roomCreated");
    socket.off("roomUpdate");
    socket.off("roundStarted");
  },
  methods: {
    joinAsPlayer: function () {
      socket.emit("joinRoom", { roomCode: this.roomCode, nickname: this.hostName });
      this.hostJoined = true;
    },

    startRound: function () {
      socket.emit("startRound", this.roomCode);
    }
  }
};
</script>
