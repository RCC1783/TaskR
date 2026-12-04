import { Text, View, ScrollView, Pressable } from "react-native";
import { useEffect, useRef } from "react";
import { styles } from "../styles";

const ITEM_HEIGHT = 36;
const VISIBLE_ITEMS = 5;

export function WheelPicker({items, value, onValueChange, label, flex=1, rows=VISIBLE_ITEMS}){
    const padding = ITEM_HEIGHT * Math.floor(rows / 2);
    const scrollRef = useRef(null);
    const timer = useRef(null);
    const found = items.findIndex((item) => item.value === value);
    const index = found < 0 ? 0 : found;
    const settled = useRef(index);

    useEffect(() => {
        if(index !== settled.current){
            settled.current = index;
            scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: true });
        }
    }, [index]);

    useEffect(() => {
        return () => clearTimeout(timer.current);
    }, []);

    const settle = (y) => {
        const next = Math.min(items.length - 1, Math.max(0, Math.round(y / ITEM_HEIGHT)));
        settled.current = next;

        if(Math.abs(y - next * ITEM_HEIGHT) > 0.5){
            scrollRef.current?.scrollTo({ y: next * ITEM_HEIGHT, animated: true });
        }

        if(items[next].value !== value){
            onValueChange(items[next].value);
        }
    };

    const handleScroll = (event) => {
        const y = event.nativeEvent.contentOffset.y;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => settle(y), 100);
    };

    return(
        <View style={{flex: flex}}>
            {label ? <Text style={styles.wheelPicker.label}>{label}</Text> : null}
            <View style={{height: ITEM_HEIGHT * rows}}>
                <View style={[styles.wheelPicker.highlight, {top: padding, height: ITEM_HEIGHT}]}/>
                <ScrollView
                    ref={scrollRef}
                    nestedScrollEnabled
                    showsVerticalScrollIndicator={false}
                    snapToInterval={ITEM_HEIGHT}
                    decelerationRate="fast"
                    scrollEventThrottle={16}
                    overScrollMode="never"
                    contentOffset={{x: 0, y: index * ITEM_HEIGHT}}
                    onContentSizeChange={() => scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: false })}
                    onScroll={handleScroll}
                    contentContainerStyle={{paddingVertical: padding}}
                >
                    {items.map((item, i) => (
                        <Pressable
                            key={item.value}
                            style={[styles.wheelPicker.item, {height: ITEM_HEIGHT}]}
                            onPress={() => scrollRef.current?.scrollTo({ y: i * ITEM_HEIGHT, animated: true })}
                        >
                            <Text style={[styles.wheelPicker.text, {opacity: Math.max(0.2, 1 - 0.3 * Math.abs(i - index))}]}>{item.label}</Text>
                        </Pressable>
                    ))}
                </ScrollView>
            </View>
        </View>
    );
}
