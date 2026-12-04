import { Text, View, Pressable, FlatList, } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Checkbox } from 'expo-checkbox'

const SMALL_HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };

import { styles } from "../styles";
import { NavMenu } from "../modules/navMenu";
import { ConfirmModal } from "../modules/ConfirmModal";
import { useCallback, useEffect, useState } from "react";
import { TaskManager } from "../modules/TaskManager";
import { TaskStatus } from "../modules/Task";

export default function AgendaScreen({navigation, route}) {
    let date = new Date();
    const taskManager = new TaskManager();
    
    const [taskList, setTaskList] = useState([]);
    const [taskToDelete, setTaskToDelete] = useState(null);
    const [confirmVisible, setConfirmVisible] = useState(false);
    const [todoOnly, setTodoOnly] = useState(route?.params?.filter === "todo");

    const filterTasks = async () => {
        let tasks = await taskManager.getTasks();

        tasks = tasks.sort((a, b) => {
            return new Date(a.start).getTime() - new Date(b.start).getTime();
        });

        setTaskList(tasks);
    }

    useEffect(() => {
        setTodoOnly(route?.params?.filter === "todo");
    }, [route?.params?.filter]);
    
    useFocusEffect(
        useCallback(() => {
            filterTasks();
        }, [])
    );

    const visibleTasks = todoOnly ? taskList.filter((task) => task.taskStatus !== TaskStatus.COMPLETE) : taskList;

    const removeTask = (task) => {
        taskManager.deleteSingleTask(task)
            .then(() => setTaskList(taskList.filter((item) => item.id !== task.id)))
            .catch(console.error);
    }

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <View style={[{height: 0}]}><View style={styles.devUserIcon}/></View>
            <Text style={styles.h2}>Today is</Text>
            <Text style={styles.h1}>{date.toDateString()}</Text>
            
            <View style={styles.hr}/>
            <View style={{flexDirection: 'row', gap: 20}}>
                <Pressable hitSlop={SMALL_HIT_SLOP} onPress={() => setTodoOnly(false)}>
                    <Text style={[styles.h2, {opacity: todoOnly ? 0.4 : 1}]}>All</Text>
                </Pressable>
                <Pressable hitSlop={SMALL_HIT_SLOP} onPress={() => setTodoOnly(true)}>
                    <Text style={[styles.h2, {opacity: todoOnly ? 1 : 0.4}]}>To-Do</Text>
                </Pressable>
            </View>
            <FlatList
                data={visibleTasks}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                    <View style={styles.taskBlock}>
                        <Checkbox
                            style={styles.taskBlock.checkBox}
                            hitSlop={SMALL_HIT_SLOP}
                            color={item.taskStatus === TaskStatus.IN_PROGRESS ? '#f7b024' : '#53e93f' }
                            value={item.taskStatus != 0} 
                            onValueChange={() => taskManager.updateTaskStatus(item.id, (item.taskStatus + 1) % 3).then(() => filterTasks())}/>
                        <Text style={styles.taskBlock.date}>Do by: {new Date(item.start).toLocaleString("en-US")}</Text>
                        <Text style={styles.taskBlock.title}>{item.name}</Text>
                        <Text style={styles.taskBlock.description}>{item.description}</Text>
                        <View style={styles.taskBlock.actions}>
                            <Pressable
                              hitSlop={SMALL_HIT_SLOP}
                              onPress={() => navigation.navigate("editTask", {task: item, navigation: navigation})}
                            >
                                <Text style={[styles.taskBlock.editButton, {width: 'auto'}]}>Edit</Text>
                            </Pressable>
                            <Pressable hitSlop={SMALL_HIT_SLOP} onPress={() => {
                                setTaskToDelete(item);
                                setConfirmVisible(true);
                            }}>
                                <Text style={styles.taskBlock.deleteButton}>Delete</Text>
                            </Pressable>
                        </View>
                    </View>
                )}
            />
            
            <ConfirmModal
                visible={confirmVisible}
                message={"Are you sure you want to delete " + (taskToDelete?.name ?? "this task") + "?"}
                onConfirm={() => {
                    removeTask(taskToDelete);
                    setConfirmVisible(false);
                }}
                onCancel={() => setConfirmVisible(false)}
            />
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
}
