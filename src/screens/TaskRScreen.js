import { Text, View, Pressable, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";

import { styles } from "../styles";
import { NavMenu } from "../modules/navMenu";

const PROMPTS = ["What's the plan?", "What would you like to do today?"];

// Screen that asks the user what they want to do and shows the options as big buttons
export default function TaskRScreen({navigation}){
    const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);

    const options = [
        [
            {text: "Create Task", color: "#7B2CBF", onPress: () => navigation.navigate("newTask")},
            {text: "Mark Task as Complete", color: "#9D4EDD", onPress: () => 0},
        ],
        [
            {text: "Add New Template", color: "#5A189A", onPress: () => 0},
            {text: "Populate Workblocks", color: "#6930C3", onPress: () => 0},
        ],
    ];

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.taskrScreen.title}>{prompt}</Text>
            <View style={styles.taskrScreen.grid}>
                {options.map((row, i) => (
                    <View key={i} style={styles.taskrScreen.row}>
                        {row.map((option) => (
                            <Pressable
                                key={option.text}
                                style={({pressed}) => [styles.taskrScreen.tile, {backgroundColor: option.color, opacity: pressed ? 0.8 : 1}]}
                                onPress={option.onPress}
                            >
                                <Text style={styles.taskrScreen.tileText}>{option.text}</Text>
                            </Pressable>
                        ))}
                    </View>
                ))}
            </View>
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    );
}
