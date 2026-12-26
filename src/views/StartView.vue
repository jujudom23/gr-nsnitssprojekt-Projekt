<template>
  <header>
    <div v-bind:class="['hamburger', { 'close': !hideNav }]" v-on:click="toggleNav">
    </div>
    <div class="logo">
      <img src="/img/logo.png">
      Coursy course polling tool
      <img src="../assets/logo.svg">
    </div>
  </header>
  <ResponsiveNav v-bind:hideNav="hideNav">
    <button v-on:click="switchLanguage">
      {{ uiLabels.changeLanguage }}
    </button>

    <router-link to="/game/">
      {{ uiLabels.playGame }}
    </router-link>

    <a href="">
      {{ uiLabels.about }}
    </a>
    <a href="">FAQ</a>
  </ResponsiveNav>

  <main class="start">
    <h1>{{ uiLabels.salesPitch }}</h1>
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
<ComparePanel :lang="lang" :ui-labels="uiLabels" />
</template> 
  <h1>{{ uiLabels["salesPitch"] }}</h1>
  <h2>{{ uiLabels.subHeading }}</h2>
  <label>
    {{ uiLabels.enterPollID }}:
    <input type="text" v-model="newPollId">
  </label>
  <router-link v-bind:to="'/lobby/' + newPollId">
    {{ uiLabels.participatePoll }}
  </router-link>

  <ComparePanel /><!--Tillfällig-->
</template>

<script>
import ResponsiveNav from '@/components/ResponsiveNav.vue';
import ComparePanel from "@/components/ComparePanel.vue";
import { socket } from '../socket.js';

export default {
  name: 'StartView',
  components: {
    ResponsiveNav,
    ComparePanel
  },
  data: function () {
    return {
      uiLabels: {},
      newGameId: "",
      lang: localStorage.getItem("lang") || "en",
      hideNav: true,
      showJoin: false
    }
  },
  created: function () {
    socket.on("uiLabels", labels => this.uiLabels = labels);
    socket.emit("getUILabels", this.lang);
  },
  methods: {
    switchLanguage: function () {
      if (this.lang === "en") {
        this.lang = "sv"
      }
      else {
        this.lang = "en"
      }
      localStorage.setItem("lang", this.lang);
      socket.emit("getUILabels", this.lang);
    },
    toggleNav: function () {
      this.hideNav = !this.hideNav;
    }
  }
}
</script>
<style scoped>
header {
  background-color: gray;
  width: 100%;
  display: grid;
  grid-template-columns: 2em auto;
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

.hamburger {
  color: white;
  width: 1em;
  display: flex;
  align-items: center;
  justify-content: left;
  padding: 0.5rem;
  top: 0;
  left: 0;
  height: 2rem;
  cursor: pointer;
  font-size: 1.5rem;
}

.start {
  max-width: 400px;
  margin: 3rem auto;
  padding: 0 1rem;
  /*rem anpassar sig efter visningsinställningar till skillnad från px*/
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

  .hamburger::before {
    content: "☰";
  }

  .close::before {
    content: "✕";
  }

  .hide {
    left: -12em;
  }
}
</style>
