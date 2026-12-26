<template>
  <div class="program-card">
    <h3>{{ name }}</h3>
    <img src="/img/comingSoon.jpeg" />
    <ul>
      <li v-for="s in subjects" :key="s.label">
        <span class="label">{{ subjectLabel(s.label) }}</span>
        <div class="bar">
          <div class="fill" :style="{ width: basePercent(s) + '%' }"></div>
          <div class="fill extra" :style="{ width: extraPercent(s) + '%' }"></div>
          <div class="fill missing" :style="{ width: missingPercent(s) + '%' }"></div>
        </div>
        <span class="percent">{{ s.percent }}%</span>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  name: "ProgramCard",
  props: {
    name: { type: String, default: "" },
    subjects: { type: Array, default: () => [] },
    compareTo: { type: Array, default: () => [] },
    uiLabels: { type: Object, default: () => ({}) },
  },
  methods: {
    subjectLabel(id) {
      return this.uiLabels[id] || id;
    },
    otherPercent(s) {
      const other = this.compareTo.find((x) => x.label === s.label);
      return other ? other.percent : null;
    },
    extraPercent(s) {
      const o = this.otherPercent(s);
      return o === null ? 0 : Math.max(0, s.percent - o);
    },
    missingPercent(s) {
      const o = this.otherPercent(s);
      return o === null ? 0 : Math.max(0, o - s.percent);
    },
    basePercent(s) {
      const o = this.otherPercent(s);
      return o === null ? s.percent : Math.min(s.percent, o);
    },
  },
};
</script>

<style scoped>
.program-card {
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 1rem;
  width: 100%;
  max-width: 30rem;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

li {
  display: grid;
  grid-template-columns: 8rem 1fr 3rem;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.bar {
  background: #e2e8f0;
  height: 0.6rem;
  border-radius: 4px;
  display: flex;
  overflow: hidden;
}

.fill {
  background: #0d9488;
  height: 100%;
}

.fill.extra {
  background: #16a34a;
}

.fill.missing {
  background: #dc2626;
}

h3 {
  height: 3rem;
  padding: 0.3rem;
  margin: 0 0 1rem;
  display: flex;
  align-items: center;
}

.percent {
  text-align: right;
}

img {
  width: 100%;
  height: 250px;
  object-fit: cover;
  object-position: center bottom;
  margin-bottom: 1rem;
}
</style>
