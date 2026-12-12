#  Barn Rush

A casual 2D farm management game for Android, built with React Native and Expo. Buy animals, collect their products, process them in factories and send the truck to the city to earn money before time runs out.

<p align="center">
  <img src="assets/screenshots/SS-1.jpeg" width="47%" />
  <img src="assets/screenshots/SS-2.jpeg" width="47%" />
  <img src="assets/screenshots/SS-3.jpeg" width="47%" />
  <img src="assets/screenshots/SS-4.jpeg" width="47%" />
  <img src="assets/screenshots/SS-5.jpeg" width="47%" />
  <img src="assets/screenshots/SS-6.jpeg" width="47%" />
  <img src="assets/screenshots/SS-7.jpeg" width="47%" />
</p>

## 📲 Download

**[Download the latest APK](https://expo.dev/accounts/sasindukavishka/projects/barn-rush/builds/a452d242-581f-4433-8a40-20b5ddb8eb19)**

1. Open the link on your Android phone and tap **Install**.
2. If Android asks, allow installs from this source.
3. Open **Barn Rush** and play.

## 🎮 How to play

- **Buy animals** from the shop at the top left: chickens (eggs), cows (milk) and sheep (wool).
- **Tap products** on the ground to store them in the warehouse. If the warehouse is full, products stay on the ground and spoil.
- **Process goods in factories:** tap a factory to turn eggs into bread, milk into cheese, or wool into t-shirts, which are worth more.
- **Load the truck:** tap the warehouse, choose what to sell, and send the truck to the city. Money arrives when it returns.
- **Upgrade** the warehouse, the truck and the factories to carry and process more.
- **Reach every goal** to complete the level. Finish under the target time for the bonus star.

## ✨ Features

- 10 levels with different goals, start money and animals
- 3 animals, 6 products and 3 upgradeable factories
- Warehouse and truck with a selectable cargo panel
- Star ratings, level unlocking and saved progress
- Sound effects, background music
- Landscape layout with animated panels

## 🛠️ Built with

- [React Native](https://reactnative.dev/) and [Expo](https://expo.dev/) (Expo Router)
- TypeScript
- `expo-audio` for sound and music
- `@react-native-async-storage/async-storage` for saved progress
- EAS Build for the Android APK

## 🧩 How it works

The game logic lives in a plain TypeScript engine, separate from the UI.

```
app/                 Expo Router routes (home, levels, play/[levelId])
src/
  engine/            Game engine, config (animals, products, factories, levels)
  hooks/             Game loop hook
  components/        Entity layer, panels, overlays
  screens/           Home, level select and game screens
  audio/             Audio manager and sound definitions
  save/              Progress storage and context
assets/              Images, icons and sounds
```

- **Engine:** owns all game state and an `update(dt)` method. It has no React code.
- **Game loop:** calls the engine every frame. The entity layer re-renders every frame, and the HUD updates about 10 times per second.
- **Config-driven:** animals, products, factories, upgrades and levels are all data in `src/engine/config.ts`, so adding content means adding entries.
- **Events:** the engine queues events (truck arrived, factory done) and the game loop plays the matching sounds.

## 🚀 Run locally

```bash
git clone https://github.com/sasinduKavishka-123/Farm-Game.git
cd farm-game
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone, or press `a` to open an Android emulator.

## 🎨 Credits

- Art: generated with Gemini AI
- Sound effects and music: [Pixabay](https://pixabay.com/)
- Inspired by the time-management genre of games like Farm Frenzy.  

  ### **All art, names and code in this project are original**.

## 👤 Author

### [Sasindu Kavishka](https://github.com/sasinduKavishka-123)