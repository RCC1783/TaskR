import { Text, View, Pressable, FlatList, } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Checkbox } from 'expo-checkbox'
// import { InteractivePressable } from "../modules/InteractivePressable"

import { styles } from "../styles";
import { NavMenu } from "../modules/navMenu";
import { useCallback, useEffect, useState } from "react";
import { TaskManager } from "../modules/TaskManager";
import { TaskStatus } from "../modules/Task";

// Screen to display all tasks chronologically from oldest to newest
export default function AgendaScreen({navigation}) {
    let date = new Date();
    const taskManager = new TaskManager();
    
    const [taskList, setTaskList] = useState([]);
    
    useFocusEffect(
        useCallback(() => {
            taskManager.getTasks().then(result => { setTaskList(result);});
        }, [])
    );

    useEffect(() => {
        taskList.sort((a, b) => {
            return a.start - b.start;
        })
    }, [taskList])

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <View style={[{height: 0}]}><View style={styles.devUserIcon}/></View>
            <Text style={styles.h2}>Today is</Text>
            <Text style={styles.h1}>{date.toDateString()}</Text>
            
            <View style={styles.hr}/>
            <Text style={styles.h2}>All</Text>
            <FlatList
                data={taskList}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                    <View style={styles.taskBlock}>
                        <Checkbox
                            style={styles.taskBlock.checkBox} 
                            color={item.taskStatus === TaskStatus.IN_PROGRESS ? '#f7b024' : '#53e93f' }
                            value={item.taskStatus != 0} 
                            onValueChange={() => taskManager.updateTaskStatus(item.id, (item.taskStatus + 1) % 3).then(result => {setTaskList(result)})}/>
                        <Text style={styles.taskBlock.date}>Do by: {new Date(item.start).toLocaleString("en-US")}</Text>
                        <Text style={styles.taskBlock.title}>{item.name}</Text>
                        <Text style={styles.taskBlock.description}>{item.description}</Text>
                        <Pressable
                            onPress={() => navigation.navigate("editTask", {taskID: item.id, navigation: navigation})}
                        >
                            <Text style={styles.taskBlock.editButton}>Edit</Text>
                        </Pressable>
                    </View>
                )}
            />
            
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
}
