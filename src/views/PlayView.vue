<script>
import SpectrumGrid from '../components/SpectrumGrid.vue'

export default {
    name: 'PlayView',
    components: {
        SpectrumGrid
    },
    data() {
        return {
            selectedCoords: null
        }
    },
    methods: {
        onPinPlaced(coords) {
            this.selectedCoords = coords
        },
        lockIn() {
            if (!this.selectedCoords) return
            console.log('Ready to send to sercver:', this.selectedCoords)

        }
    }
}
</script>

<template>

    <main class="play-page">
    <h1>Where does Energisystem land? </h1>

    <SpectrumGrid @place-pin="onPinPlaced" />

    <p v-if="selectedCoords">
        Selected: X = {{ selectedCoords.x }}, Y = {{ selectedCoords.y }}
    </p>
    <p v-else> Tap anywhere on the grid to place your pin. </p>

    <button :disabled="!selectedCoords" @click="lockIn">
        LockIn
    </button>
</main>
</template>

<style scoped>
.play-page {
    display: flex; 
    flex-direction: column; 
    align-items: center; 
    gap: 1rem; 
    padding: 1.5rem;
}

button {
    padding: 0.75 rem 2 rem; 
    font-size: 1rem; 
    font-weight: 600; 
    border: none; 
    border-radius: 8px;
    background-color: #0d9488;
    color: white; 
    cursor: pointer; 
}

button:disabled {
    background-color: #94a3b8;
    cursor: not-allowed;
}

</style>