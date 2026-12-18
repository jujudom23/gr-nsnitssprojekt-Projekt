<template>
  <section class="compare">
    <h1>Jämför utbildningar</h1>

    <div class="programs">
<ProgramCard :name="programA.name" :subjects="programA.subjects"/>
<ProgramCard :name="programB.name" :subjects="programB.subjects" :compare-to="programA.subjects"/>
    </div>
  </section>
</template>

<script>
import ProgramCard from "@/components/ProgramCard.vue";

export default {
  name: "ComparePanel",
  components: { ProgramCard },
  data() {
    return {
      programA: {
        name: "System i teknik och samhälle",
        subjects: [
          { label: "Matematik", percent: 60 },
          { label: "Programmering", percent: 55 },
          { label: "Teori", percent: 45 },
          { label: "Hållbarhet", percent: 85 },
          { label: "Naturvetenskap", percent: 70 },
        ],
      },
      programB: {
        name: "Datateknik",
        subjects: [
          { label: "Matematik", percent: 75 },
          { label: "Programmering", percent: 90 },
          { label: "Teori", percent: 70 },
          { label: "Hållbarhet", percent: 20 },
          { label: "Naturvetenskap", percent: 50 },
        ],
      },
    };
  },
};
</script>

<style scoped>
.programs {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
</style>