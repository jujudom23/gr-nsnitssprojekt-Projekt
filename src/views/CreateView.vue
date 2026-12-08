<template>
  <div>
    <div id="pollId">
        <h2>Rumskod: {{ pollId }}</h2>
    </div>
    <div id="host-join" v-if="!hostJoined">
      <label for="hostName">Your name</label><br>
      <input type="text" id="hostName" v-model="hostName" placeholder="Name">
      <button v-on:click="joinAsPlayer">Enter as player</button>
    </div>
    <p v-if="hostJoined">You are: <b>{{ hostName }}</b></p>

  <div id="participants">
    <h3>Participants</h3>
    <ul>
      <li v-for="p in pollData.participants" v-bind:key="p.name">
        {{ p.name }}
      </li>
    </ul>
  </div>
  <div>
    <button v-on:click="startPoll">
      Starta spelet
    </button>
  </div>


  <!-- Från skelettkod, sparat ifall det behövs senare
    <div>
      {{ uiLabels.question }}:
      <input type="text" v-model="question">
      <div>
        Answers:
        <input v-for="(_, i) in answers" 
               v-model="answers[i]" 
               v-bind:key="'answer' + i">
        <button v-on:click="addAnswer">
          Add answer alternative
        </button>
      </div>
    </div>
    <button v-on:click="addQuestion">
      Add question
    </button>
    <button v-on:click="getRandomCourseQuestion">
      {{ uiLabels.randomCourseQuestion }}
    </button>
    <input type="number" v-model="questionNumber">
    <button v-on:click="startPoll">
      Start poll
    </button>
    <button v-on:click="runQuestion">
      Run question
    </button>
    <router-link v-bind:to="'/result/' + pollId">Check result</router-link>
    Data: {{ pollData }}
    -->
  </div>
</template>

<script>
import io from 'socket.io-client';
const socket = io("localhost:3000");

export default {
  name: 'CreateView',
  data: function () {
    return {
      lang: localStorage.getItem("lang") || "en",
      pollId: "",
      question: "",
      answers: ["", ""],
      questionNumber: 0,
      pollData: {},
      uiLabels: {},
      hostName: "",
      hostJoined: false
    }
  },
  created: function () {

    this.pollId = Math.floor(1000 + Math.random() * 9000).toString();
    socket.on( "uiLabels", labels => this.uiLabels = labels );
    socket.on( "pollData", data => this.pollData = data );
    socket.on( "participantsUpdate", p => this.pollData.participants = p );
    socket.on( "startPoll", () => this.$router.push("/play/" + this.pollId) );
    socket.on( "randomCourseQuestion", question => {
      this.question = question.q;
      this.answers = question.a;
      this.addQuestion();
    });
    socket.emit( "getUILabels", this.lang );
    this.createPoll();
  },
  methods: {
    createPoll: function () {
      socket.emit("createPoll", {pollId: this.pollId, lang: this.lang })
      socket.emit("joinPoll", this.pollId);
    },
    startPoll: function () {
      socket.emit("startPoll", this.pollId)
    },
    joinAsPlayer: function () {
      socket.emit("participateInPoll", { pollId: this.pollId, name: this.hostName });
      this.hostJoined = true;
    },

    addQuestion: function () {
      socket.emit("addQuestion", {pollId: this.pollId, q: this.question, a: this.answers } )
    },
    getRandomCourseQuestion: function () {
      socket.emit("getRandomCourseQuestion", this.lang);
    },
    addAnswer: function () {
      this.answers.push("");
    },
    runQuestion: function () {
      socket.emit("runQuestion", {pollId: this.pollId, questionNumber: this.questionNumber})
    }
  }
}
</script>
