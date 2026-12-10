import { ReactNode, useEffect, useRef, useState } from "react"
import { Animated, Easing, Pressable, StyleSheet } from "react-native"

type Props = {
    visible: boolean
    children: ReactNode
    zIndex?: number
    startDuration?: number
    onBackdropPress?: () => void
}

export default function PopOverlay({ visible, children, zIndex = 20,startDuration=280, onBackdropPress }: Props) {
    const anim = useRef(new Animated.Value(0)).current
    const [mounted, setMounted] = useState(visible)

    useEffect(() => {
        if (visible) {
            setMounted(true)
            Animated.timing(anim, {
                toValue: 1,
                duration: startDuration,
                easing: Easing.out(Easing.back(1.6)),
                useNativeDriver: true
            }).start()
        }
        else {
            Animated.timing(anim, {
                toValue: 0,
                duration: 160,
                easing: Easing.in(Easing.quad),
                useNativeDriver: true
            }).start(({ finished }) => {
                if (finished) setMounted(false)
            })
        }
    }, [visible, anim])

    if (!mounted) return null

    const opacity = anim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
        extrapolate: "clamp"
    })

    return (
        <Animated.View
            pointerEvents={visible ? "auto" : "none"}
            style={{
                position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: "rgba(0,0,0,0.55)",
                alignItems: "center", justifyContent: "center",
                zIndex, elevation: zIndex,
                opacity,
            }}
        >
            <Pressable
                style={StyleSheet.absoluteFill}
                onPress={onBackdropPress}
                disabled={!onBackdropPress}
            />
                <Animated.View
                    style={{
                        transform: [
                            { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                            { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
                        ]
                    }}
                >
                    {children}
                </Animated.View>
        </Animated.View>
    )
}
