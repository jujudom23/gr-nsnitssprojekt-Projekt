<script>
export default {
  name: 'ScoreBoard',
  props: {
    result: { type: Object, required: true },
    uiLabels: { type: Object, required: true },
    myPlayerId: { type: String, default: '' }
  },
  computed: {
    // Built from players, not guesses, so players who didn't guess are still listed
    rows() {
      return Object.values(this.result.players)
        .map(p => {
          const guess = this.result.guesses[p.playerId]
          return {
            playerId: p.playerId,
            nickname: p.nickname,
            roundPoints: guess ? guess.points : 0,
            distance: guess ? guess.distance : null,
            totalScore: p.totalScore
          }
        })
        .sort((a, b) => b.totalScore - a.totalScore)
    }
  },
  methods: {
    distanceText(distance) {
      if (distance === null) return this.uiLabels.noGuess
      return (this.uiLabels.distanceAway || '').replace('{distance}', distance)
    }
  }
}
</script>

<template>
  <table class="scoreboard">
    <thead>
      <tr>
        <th>#</th>
        <th>{{ uiLabels.player }}</th>
        <th>{{ uiLabels.roundPoints }}</th>
        <th>{{ uiLabels.totalScore }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(r, i) in rows" :key="r.playerId" :class="{ me: r.playerId === myPlayerId }">
        <td>{{ i + 1 }}</td>
        <td>{{ r.nickname }}</td>
        <td>
          +{{ r.roundPoints }}
          <span class="distance">{{ distanceText(r.distance) }}</span>
        </td>
        <td class="total">{{ r.totalScore }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.scoreboard {
  width: 100%;
  max-width: 420px;
  border-collapse: collapse;
  font-size: 0.95rem;
}

th, td {
  padding: 0.5rem;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

th {
  font-size: 0.8rem;
  color: #64748b;
  font-weight: 600;
}

.distance {
  display: block;
  font-size: 0.75rem;
  color: #64748b;
}

.total {
  font-weight: 700;
}

.me {
  background-color: #ccfbf1;
}
</style>