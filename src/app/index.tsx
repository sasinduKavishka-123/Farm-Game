import { Text, View } from "react-native"
import "../global.css"

const index = () => {
  return (
    <View className="flex-1 justify-center items-center">
      <Text className="m-1 bg-blue-500">Hello World</Text>
      <Text className="m-1 bg-yellow-500">Hello World</Text>
      <Text className="m-1 bg-red-500">Hello World</Text>
      <Text className="m-1 bg-slate-500">Hello World</Text>
      <Text className="m-1 bg-orange-500">Hello World</Text>
    </View>
  )
}

export default index