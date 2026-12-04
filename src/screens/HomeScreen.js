import { Text, View, Pressable, } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Calendar } from "../modules/Calendar"

const SMALL_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

import { styles } from "../styles";
import { NavMenu } from "../modules/navMenu";
import { useCallback, useEffect, useState } from "react";
import { Checkbox } from 'expo-checkbox'
import { TaskManager } from "../modules/TaskManager";
import { TaskStatus } from "../modules/Task";

export default function HomeScreen({navigation}){
    let date = new Date();
    const taskManager = new TaskManager();

    const [taskList, setTaskList] = useState([]);
    const [taskList_all, setTaskList_all] = useState([]);

    const filterTasks = async () => {
        let tasks = await taskManager.getTasks();

        tasks = tasks.sort((a, b) => {
            return new Date(a.start).getTime() - new Date(b.start).getTime();
        });
        setTaskList_all(tasks);
        
        tasks = tasks.filter((task) => task.taskStatus != TaskStatus.COMPLETE);
        setTaskList(tasks);
    }

    useFocusEffect(
        useCallback(() => {
            filterTasks();
        }, [])
    );

    return (
        <SafeAreaView style={styles.viewportContainer}>
            <View style={[{height: 0}]}><View style={styles.devUserIcon}/></View>
            <Text style={styles.h2}>Today is</Text>
            <Text style={styles.h1}>{date.toDateString()}</Text>
            
            <View style={styles.hr}/>
            <Text style={styles.h2}>Upcoming</Text>

            {taskList.length == 0 && (
                <Text style={styles.h2}>No tasks! Good Job!</Text>
            )}
            {taskList.length > 0 && (
                <View style={styles.taskBlock}>
                    <Checkbox 
                        style={styles.taskBlock.checkBox}
                        hitSlop={SMALL_HIT_SLOP}
                        color={ taskList[0].taskStatus === TaskStatus.IN_PROGRESS ? '#f7b024' : '#53e93f' }
                        value={taskList[0].taskStatus != 0} 
                        onValueChange={() => taskManager.updateTaskStatus(taskList[0].id, (taskList[0].taskStatus + 1) % 3).then(() => filterTasks())}/>
                    <Text style={styles.taskBlock.date}>Do by: {new Date(taskList[0].start).toLocaleString("en-US")}</Text>
                    <Text style={styles.taskBlock.title}>{taskList[0].name}</Text>
                    <Text style={styles.taskBlock.description}>{taskList[0].description}</Text>
                    <Pressable
                        hitSlop={SMALL_HIT_SLOP}
                        onPress={() => navigation.navigate("editTask", {task: taskList[0], navigation: navigation})}>
                        <Text style={styles.taskBlock.editButton}>Edit</Text>
                    </Pressable>
                </View>
            )}
            
            <View style={styles.hr}/>

	        <Calendar taskList={taskList_all}/>

            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    );
}
