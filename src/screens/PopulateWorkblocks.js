import { Text, View, Pressable, ScrollView, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";

import { styles } from "../styles";
import { NavMenu } from "../modules/navMenu";
import { InteractivePressable } from "../modules/InteractivePressable";
import { WheelPicker } from "../modules/WheelPicker";
import { TaskManager } from "../modules/TaskManager";
import { Task, TaskStatus } from "../modules/Task";

const COUNT_ITEMS = Array.from({length: 7}, (_, i) => ({label: String(i + 1), value: i + 1}));
const TIME_ITEMS = [
    {label: "Morning (9 AM)", value: 9},
    {label: "Afternoon (2 PM)", value: 14},
    {label: "Evening (7 PM)", value: 19},
];
const PROMPTS = [
    "Which task needs workblocks?",
    "How many workblocks this week?",
    "When do you want to work?",
];

// Picks the times for the workblocks: one per day at the chosen hour over the next 7 days, spread out evenly and always before the task is due
function getWorkblockTimes(task, count, hour){
    const slots = [];

    for(let offset = 0; offset < 7; offset++){
        const slot = new Date();
        slot.setDate(slot.getDate() + offset);
        slot.setHours(hour, 0, 0, 0);

        if(slot.getTime() > Date.now() && slot.getTime() < task.start){
            slots.push(slot.getTime());
        }
    }

    const total = Math.min(count, slots.length);
    return Array.from({length: total}, (_, i) => slots[Math.floor(i * slots.length / total)]);
}

// Screen that walks the user through picking a task, how many workblocks, and what time of day, then adds them as tasks
export default function PopulateWorkblocks({navigation}){
    const taskManager = new TaskManager();

    const [step, setStep] = useState(0);
    const [tasks, setTasks] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [count, setCount] = useState(3);
    const [hour, setHour] = useState(9);
    const [message, setMessage] = useState(null);

    useFocusEffect(
        useCallback(() => {
            setStep(0);
            setSelectedTask(null);
            setMessage(null);

            taskManager.getTasks().then((result) => {
                const upcoming = result.filter((task) => {
                    return task.taskStatus !== TaskStatus.COMPLETE && task.start > Date.now() && !task.name.endsWith(" Workblock");
                });
                setTasks(upcoming.sort((a, b) => a.start - b.start));
            });
        }, [])
    );

    const populate = async () => {
        const times = getWorkblockTimes(selectedTask, count, hour);

        if(times.length === 0){
            setMessage("There are no open time slots before this task is due.");
            setStep(3);
            return;
        }

        for(const time of times){
            await taskManager.uploadTask(new Task(selectedTask.name + " Workblock", "Workblock for " + selectedTask.name, undefined, time));
        }

        setMessage("Added " + times.length + (times.length === 1 ? " workblock" : " workblocks") + " for " + selectedTask.name + ".");
        setStep(3);
    };

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.taskrScreen.title}>{step < 3 ? PROMPTS[step] : "All done!"}</Text>
            <ScrollView style={{flex: 1}} contentContainerStyle={{gap: 10}}>
                {step === 0 && (tasks.length === 0 ? (
                    <Text style={styles.timeSelect.text}>No upcoming tasks to plan workblocks for.</Text>
                ) : tasks.map((task) => (
                    <Pressable
                        key={task.id}
                        style={styles.taskBlock}
                        onPress={() => {
                            setSelectedTask(task);
                            setStep(1);
                        }}
                    >
                        <Text style={styles.taskBlock.title}>{task.name}</Text>
                        <Text style={styles.taskBlock.date}>Do by: {new Date(task.start).toLocaleString("en-US")}</Text>
                    </Pressable>
                )))}
                {step === 1 && (
                    <>
                        <View style={styles.timeSelect}>
                            <WheelPicker items={COUNT_ITEMS} value={count} onValueChange={setCount}/>
                        </View>
                        <InteractivePressable style={styles.button} onPress={() => setStep(2)} text={"Next"}/>
                        <InteractivePressable style={styles.button} onPress={() => setStep(0)} text={"Back"}/>
                    </>
                )}
                {step === 2 && (
                    <>
                        <View style={styles.timeSelect}>
                            <WheelPicker rows={3} items={TIME_ITEMS} value={hour} onValueChange={setHour}/>
                        </View>
                        <InteractivePressable style={styles.button} onPress={populate} text={"Populate Workblocks"}/>
                        <InteractivePressable style={styles.button} onPress={() => setStep(1)} text={"Back"}/>
                    </>
                )}
                {step === 3 && (
                    <>
                        <Text style={styles.timeSelect.text}>{message}</Text>
                        <InteractivePressable style={styles.button} onPress={() => navigation.navigate("agenda", {filter: null})} text={"View Agenda"}/>
                        <InteractivePressable style={styles.button} onPress={() => navigation.navigate("taskr")} text={"Done"}/>
                    </>
                )}
            </ScrollView>
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    );
}
