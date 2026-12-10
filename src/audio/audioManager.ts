import { SOUND_DEFS, SoundName } from "./sounds";
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio"

const pools: Partial<Record<SoundName, AudioPlayer[]>> = {}
const cursor: Partial<Record<SoundName, number>> = {}
const lastPlayed: Partial<Record<SoundName, number>> = {}

let ready = false
let soundOn = true

export type MusicTrack = "menu" | "game"

const TRACKS = {
    menu: { file: require("../../assets/sounds/main_music.mp3"), volume: 0.5 },
    game: { file: require("../../assets/sounds/music.mp3"), volume: 0.3 }
}

const players: Partial<Record<MusicTrack, AudioPlayer>> = {}
let current: MusicTrack | null = null
let musicOn = true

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

function getPlayer(track: MusicTrack) {
    let p = players[track]
    if (!p) {
        p = createAudioPlayer(TRACKS[track].file)
        p.loop = true
        p.volume = TRACKS[track].volume
        players[track] = p
    }
    return p
}

export function playMusic(track: MusicTrack) {
    if (current && current !== track) {
        try {
            const old = players[current]
            old?.pause()
            old?.seekTo(0)
        } catch { }
    }
    current = track
    if (!musicOn) return

    try {
        const p = getPlayer(track)
        if (!p.playing) p.play()
    } catch { }
}

export function pauseMusic(){
    try{
        if(current) players[current]?.pause()
    }catch{}
}

export function resumeMusic(){
    if(!current || !musicOn) return
    try{
        getPlayer(current).play()
    }catch{}
}

export function setMusicEnabled(on: boolean) {
  musicOn = on;
  if (!on) pauseMusic();
  else resumeMusic();
}