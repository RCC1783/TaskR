import { Text, View, Pressable, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";

import { styles } from "../styles";
import { NavMenu } from "../modules/navMenu";
import { TaskManager } from "../modules/TaskManager";
import { TaskStatus } from "../modules/Task";
import { cancelTaskReminder } from "../modules/Reminders";

const PROMPTS = ["What's the plan?", "What would you like to do today?"];

// Marks every unfinished task due today as complete, returns how many were changed
async function completeTodaysTasks(){
    const taskManager = new TaskManager();
    const tasks = await taskManager.getTasks();
    const today = new Date().toDateString();
    const todays = tasks.filter((task) => new Date(task.start).toDateString() === today && task.taskStatus !== TaskStatus.COMPLETE);

    for(const task of todays){
        await taskManager.updateTask(task.id, {taskStatus: TaskStatus.COMPLETE});
        cancelTaskReminder(task);
    }

    return todays.length;
}

// Screen that asks the user what they want to do and shows the options as big buttons
export default function TaskRScreen({navigation}){
    const [prompt] = useState(() => PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);

    const [doneMessage, setDoneMessage] = useState(null);

    const markTodayComplete = () => {
        completeTodaysTasks().then((count) => {
            setDoneMessage(count === 0 ? "No Tasks Left Today" : count + (count === 1 ? " Task" : " Tasks") + " Completed");
            setTimeout(() => setDoneMessage(null), 2500);
        }).catch(console.warn);
    };

    const options = [
        [
            {text: "Create Task", color: "#7B2CBF", onPress: () => navigation.navigate("newTask")},
            {text: doneMessage ?? "Mark Today's Tasks Complete", color: "#9D4EDD", onPress: markTodayComplete},
        ],
        [
            {text: "View To-Do", color: "#5A189A", onPress: () => navigation.navigate("agenda", {filter: "todo"})},
            {text: "Populate Workblocks", color: "#6930C3", onPress: () => navigation.navigate("populateWorkblocks")},
        ],
    ];

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.taskrScreen.title}>{prompt}</Text>
            <View style={styles.taskrScreen.grid}>
                {options.map((row, i) => (
                    <View key={i} style={styles.taskrScreen.row}>
                        {row.map((option, j) => (
                            <Pressable
                                key={i + "-" + j}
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
