<template>
  <header>
    <div class="logo">
      <img src="/img/logo.png">
      Coursy course polling tool
      <img src="../assets/logo.svg">
    </div>
  </header>

<router-link to="/" class="exit-button">
    {{ uiLabels.goBack }}
</router-link>

  <main class="start">
    <h1>{{ uiLabels["sales-pitch"] }}</h1>
    <h2>{{ uiLabels.subHeading }}</h2>

    <router-link to="/create/" class="big-button">
      {{ uiLabels.createGame }}
    </router-link>

    <button class="big-button" v-on:click="showJoin = !showJoin">
      {{ uiLabels.participateInGame }}
    </button>

    <div v-if="showJoin" class="join-box">
      <input type="text" v-model="newGameId" :placeholder="uiLabels.enterGameID">
      <router-link v-bind:to="'/lobby/' + newGameId" class="big-button">
        {{ uiLabels.joinRoom }}
      </router-link>
    </div>
  </main>
</template> 


<script>
import { socket } from '../socket.js';

export default {
  name: 'GameView',
  data: function () {
    return {
      uiLabels: {},
      newGameId: "",
      lang: localStorage.getItem("lang") || "en",
      showJoin: false
    }
  },
  created: function () {
    socket.on("uiLabels", labels => this.uiLabels = labels);
    socket.emit("getUILabels", this.lang);
  }
}
</script>


<style scoped>
header {
  background-color: gray;
  width: 100%;
}

.logo {
  text-transform: uppercase;
  letter-spacing: 0.25em;
  font-size: 2.5rem;
  color: white;
  padding-top: 0.2em;
}

.logo img {
  height: 2.5rem;
  vertical-align: bottom;
  margin-right: 0.5rem;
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

@media screen and (max-width:50em) {
  .logo {
    font-size: 5vw;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}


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

</style>
