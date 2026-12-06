
import { Pressable, Text } from "react-native"
import "../global.css"
import GameScreen from "@/screens/GameScreen"
import { useProgress } from "@/save/ProgressContext"

const index = () => {

  const {save, completeLevel, resetProgress} = useProgress()

  return (
    // <GameScreen/>
    <Pressable onPress={()=> completeLevel(1,2)} style={{ position: "absolute", top: 100, left: 200, zIndex: 50 }}>
      <Text>stars: {JSON.stringify(save.stars)} (tap to save)</Text>
    </Pressable>
  )
}

export default index