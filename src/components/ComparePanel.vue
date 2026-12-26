<template>
  <section class="compare">
    <h1>{{uiLabels.compareTitle}}</h1>

    <div class="columns">
      <div class="column">
        <ProgramCard
          :name="programA.name[lang]"
          :subjects="subjectsA"
          :ui-labels="uiLabels"
        />
        <select id="program-a" v-model="selectedA" class="button">
          <option v-for="(program, code) in allPrograms" :key="code" :value="code">
            {{ program.name[lang] }}
          </option>
        </select>
      </div>

      <div class="column">
        <ProgramCard
          :name="programB.name[lang]"
          :subjects="subjectsB"
          :compare-to="subjectsA"
          :ui-labels="uiLabels"
        />
        <select id="program-b" v-model="selectedB" class="button">
          <option
            v-for="(program, code) in allPrograms"
            :key="code"
            :value="code"
            class="buttonText"
          >
            {{ program.name[lang] }}
          </option>
        </select>
      </div>
    </div>
  </section>
</template>

<script>
import ProgramCard from "@/components/ProgramCard.vue";
import programs from "../../server/data/programs.json";

function toSubjects(program) {
  return Object.entries(program.scores).map(([label, percent]) => ({
    label,
    percent,
  }));
}

export default {
  name: "ComparePanel",
  components: { ProgramCard },
  props: {
    lang: {
      type: String,
      required: true,
    },
    uiLabels: {
      type: Object,
      required: true,
    },
  },

  data() {
    return {
      allPrograms: programs.programs,
      selectedA: "TST2Y",
      selectedB: "TDV1K",
    };
  },

  computed: {
    programA() {
      return this.allPrograms[this.selectedA];
    },
    programB() {
      return this.allPrograms[this.selectedB];
    },
    subjectsA() {
      return this.programA ? toSubjects(this.programA) : [];
    },
    subjectsB() {
      return this.programB ? toSubjects(this.programB) : [];
    },
  },
};
</script>

<style scoped>
.columns {
  display: flex;
  justify-content: center;
  gap: 5.5rem;
  margin-bottom: 8rem;
}

.column {
  flex: 0 1 20rem;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.button {
  width: 110%;
  box-sizing: border-box;
  padding: 0.75rem 0.5rem;
  margin-top: 1rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: white;
  background-color: #0d9488;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}
</style>
