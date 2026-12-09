import { SOUND_DEFS, SoundName } from "./sounds";
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio"

const pools: Partial<Record<SoundName, AudioPlayer[]>> = {}
const cursor: Partial<Record<SoundName, number>> = {}
const lastPlayed: Partial<Record<SoundName, number>> = {}

let ready = false
let soundOn = true

const MUSIC_VOLUM = 0.35

let music: AudioPlayer | null = null;
let musicOn = true;
let musicWanted = false;

export async function initAudio() {
    if (ready) return
    ready = true
    try {
        await setAudioModeAsync({
            playsInSilentMode: false,
            interruptionMode: "mixWithOthers"
        })
    }
    catch { }

    for (const key in SOUND_DEFS) {
        const name = key as SoundName
        const def = SOUND_DEFS[name]

        pools[name] = Array.from({ length: def.voices }, () => {
            const p = createAudioPlayer(def.file)
            p.volume = def.volume
            return p
        })
        cursor[name] = 0
    }
}

export function play(name: SoundName) {
    if (!soundOn || !ready) return

    const now = Date.now()
    const gap = SOUND_DEFS[name].minGap
    if (now - (lastPlayed[name] ?? 0) < gap) return
    lastPlayed[name] = now

    const pool = pools[name]
    if (!pool) return

    const i = cursor[name] ?? 0
    cursor[name] = (i + 1) % pool.length
    const p = pool[i]
    try {
        p.seekTo(0)
        p.play()
    }
    catch { }
}

export function setSoundEnabled(on: boolean) {
    soundOn = on
}

function getMusic() {
    if (!music) {
        music = createAudioPlayer(require("../../assets/sounds/music.mp3"))
        music.loop = true
        music.volume = MUSIC_VOLUM
    }
    return music
}

export function startMusic() {
    musicWanted = true
    if (!musicOn) return
    try {
        const m = getMusic()
        if (!m.playing) m.play()
    }
    catch { }
}

export function stopMusic() {
    musicWanted = false
    try {
        if (music) {
            music.pause()
            music.seekTo(0)
        }
    }
    catch { }
}

export function pauseMusic() {
    try {
        music?.pause()
    }
    catch { }
}

export function resumeMusic(){
    if(!musicWanted || !musicOn) return
    try{
        getMusic().play()
    }catch{}
}

export function setMusicEnabled(on: boolean){
    musicOn = on
    if(!on) pauseMusic()
    else resumeMusic()
}