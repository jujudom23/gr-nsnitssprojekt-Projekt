<script>
export default {
    name: 'SpectrumGrid', 
    props: {
        xLeftLabel: { type: String, default: 'Theory' },
        xRightLabel: { type: String, default: 'Hands-On' },
        yTopLabel: { type: String, default: 'Tech' },
        yBottomLabel: { type: String, default: 'Bio & Nature' },
        truth: { type: Object, default: null },
        locked: { type: Boolean, default: false },
        otherPins: { type: Array, default: () => [] }
    },
    emits: ['place-pin'],
    data() {
        return {
            myPin: null
        }
    },
    
    methods: {
        handlePointerDown(event) {
            if (this.locked) {
                return
            };
            const rect = event.currentTarget.getBoundingClientRect()
            const rawX = ((event.clientX - rect.left) / rect.width) *100

            //Flip Y so 0 is at the bottm and 100 is at the top

            const rawY = 100 - ((event.clientY - rect.top) / rect.height) *100

            const x = Math.round(Math.max(0, Math.min(100, rawX)))
            const y = Math.round(Math.max(0, Math.min(100, rawY)))

            this.myPin = {x, y}
            this.$emit('place-pin', {x, y })
        }
    }
}
</script>


<template>

    <div class="grid-wrapper">
        <div class="axis-label top"> {{ yTopLabel }}</div>

        <div class="middle-row">
            <div class="axis-label left">{{ xLeftLabel }}</div>

            <svg
            class="spectrum-svg"
            viewBox="0 0 100 100"
            @pointerdown="handlePointerDown"
            >

            <!--Background -->
            <rect x="0" y="0" width="100" height="100" fill="#faf8f5" />

            <!--Grid lines -->
            <line x1="25" y1="0" x2="25" y2="100" stroke="#e2e8f0" stroke-width="0.5" />
            <line x1="75" y1="0" x2="75" y2="100" stroke="#e2e8f0" stroke-width="0.5" />
            <line x1="0" y1="25" x2="100" y2="25" stroke="#e2e8f0" stroke-width="0.5" />
            <line x1="0" y1="75" x2="100" y2="75" stroke="#e2e8f0" stroke-width="0.5" />

            <!-- main center crosshairs -->
            <line x1="50" y1="0" x2="50" y2="100" stroke="#1e293b" stroke-width="1" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="#1e293b" stroke-width="1" />

            <g v-for="p in otherPins" :key="p.playerId">
                <circle 
                    :cx="p.x"
                    :cy="100-p.y"
                    r="3"
                    fill="#6366f1"
                    stroke="#ffffff"
                    stroke-width="1"
                />
                <text
                :x="p.x"
                :y="100-p.y"
                text-anchor="middle"
                font-size="4"
                fill="#1e293b"
                >{{ p.nickname}}</text>
            </g>

            <!-- player pin (convert Y back to SVG coordinates: 100-y) --> 
            <circle 
                v-if="myPin"
                :cx="myPin.x"
                :cy="100-myPin.y"
                r="4"
                fill="#0d9488"
                stroke="#ffffff"
                stroke-width="1.2"

            />
            <circle
                v-if="truth"
                :cx="truth.x"
                :cy="100 - truth.y"
                r="4"
                fill="#dc2626"
                stroke="#ffffff"
                stroke-width="1.2"
            />
        </svg>

        <div class="axis-label right"> {{ xRightLabel }} </div>
    </div>

    <div class="axis-label bottom">{{ yBottomLabel }}</div>
    </div>
 </template>

 <style scoped>
 .grid-wrapper {
    display: flex; 
    flex-direction: column;
    align-items: center; 
    gap: 0.5rem; 
    width: 100%; 
    max-width: 420px; 
    margin: 0 auto;
 }

 .middle-row {
    display: flex; 
    align-items: center; 
    gap: 0.5rem; 
    width: 100%;
 }

 .spectrum-svg {
    width: 100%;
    aspect-ratio: 1 / 1; 
    border: 2px solid #1e293b;
    border-radius: 8px; 
    cursor: crosshair;
    touch-action: none;
 }

.axis-label { 
    font-size: 0.85rem;
    font-weight: 600;
    color: #1e293b;
    text-align: center; 
}

</style>