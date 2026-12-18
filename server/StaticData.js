'use strict';
import {readFileSync} from "fs";

const loadJSON = fileName =>
  JSON.parse(readFileSync(new URL(`./data/${fileName}`, import.meta.url), "utf8"));

function StaticData() {
  this.studyData = {
    courses: loadJSON("all_courses.json"),
    programNames: {
      en: loadJSON("program_names_en.json"),
      sv: loadJSON("program_names_sv.json")
    },
    courseNames: {
      en: loadJSON("course_names_en.json"),
      sv: loadJSON("course_names_sv.json")
    },
    classificationsProfiles_en: loadJSON("classifications-profiles_en.json")
  };
  this.programData = loadJSON("programs.json"); // läser in rätt fil nu alla data hämtas
}

StaticData.prototype.getDimensions = function () {
  return this.programData.dimensions;
}

// välj slump program, skippar de i excludeIds alltså redan använda
StaticData.prototype.getRandomScoredProgram = function (excludeIds = []) {
  const allIds = Object.keys(this.programData.programs);
  let programIds = allIds.filter(id => !excludeIds.includes(id));
  if (programIds.lengt === 0) {
    programIds = allIds; // alla program har använts, kan köras om
  }
  const programId = programIds[Math.floor(Math.random() * programIds.length)];
  return { programId, scores: this.programData.programs[programId].scores };
}

StaticData.prototype.getProgramName = function (programId, lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "en";
  return this.programData.programs[programId]?.name?.[lang]
    || this.studyData.programNames[lang][programId]?.[0]
    || programId;
}

// Metoder för att slumpa bland program som har poäng. Liknar de befintliga prototyp-metoderna

//Modifierad för en json fil
StaticData.prototype.getUILabels = function (lang) {
  if (!["en", "sv"].some(el => el === lang))      //.some kollar om språket finns med, annars används "en" som standard
    lang = "en";
  const all = loadJSON("labels.json");            //sparar json filen som "all"
  const labels = {};                              //tomt objekt vi sedan fyller med det valda språket
  for (const key in all) {                   
    labels[key] = all[key][lang] ?? all[key].en;  //kopplar labeln med motsvarande text, ?? ger engelska ifall undefined 
  }
  return labels;
}

StaticData.prototype.getRandomCourseQuestion = function (lang) {
  if (!["en", "sv"].some(el => el === lang))
    lang = "en";

  const courses = this.studyData.courses;
  const courseNames = this.studyData.courseNames[lang];
  const programNames = this.studyData.programNames[lang];

  // Choose a random course from all_courses.json
  const courseIds = Object.keys(courses);
  const courseIndex = Math.floor(Math.random() * courseIds.length);
  const courseId = courseIds[courseIndex];
  const course = courses[courseId];
  const courseName = courseNames[courseId]?.[0] || courseId;

  // Get the names of programs that include this course.
  const includedProgramNames = [];
  for (const entry of course.in_programs || []) {
    const programName = programNames[entry.program]?.[0] || entry.program;
    if (!includedProgramNames.includes(programName)) {
      includedProgramNames.push(programName);
    }
  }

  // this should never happen but just to be safe
  if (includedProgramNames.length === 0) {
    throw new Error(`${courseId} is not in any program!`);
  }

  // Randomly choose one included program as the correct answer.
  const correctProgramIndex = Math.floor(Math.random() * includedProgramNames.length);
  const correctProgramName = includedProgramNames[correctProgramIndex];

  // Gather program names from the dictionary for possible wrong answers.
  const allProgramNames = [];
  for (const programId of Object.keys(programNames)) {
    const programName = programNames[programId]?.[0] || programId;
    if (!allProgramNames.includes(programName)) {
      allProgramNames.push(programName);
    }
  }
  // Filter out the included program names to get wrong options.
  const wrongNames = allProgramNames.filter(
    name => !includedProgramNames.includes(name)
  );


  // Pick three wrong answers, then place the correct answer at a random position.
  const answers = [];
  for (let i = 0; i < 3; i++) {
    const wrongAnswerIndex = Math.floor(Math.random() * wrongNames.length);
    const wrongAnswer = wrongNames.splice(wrongAnswerIndex, 1)[0];
    answers.push(wrongAnswer);
  }

  const correctAnswerPosition = Math.floor(Math.random() * (answers.length + 1));
  answers.splice(correctAnswerPosition, 0, correctProgramName);

  return {
    q: lang === "sv"
      ? `Vilket program innehåller kursen ${courseName}?`
      : `Which program includes the course ${courseName}?`,
    a: answers
  };
};

export { StaticData };
