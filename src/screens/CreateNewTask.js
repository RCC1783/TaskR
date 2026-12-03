import { Text, View, Pressable, FlatList, TextInput, ScrollView, Switch, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../styles";
import { useState, useEffect } from "react";
import { collection, doc, getDocs, setDoc, Timestamp } from "firebase/firestore";
import { firestoreDB } from "../firebaseConfig";
import { Task } from "../modules/Task"
import { WheelPicker } from "../modules/WheelPicker";
import { InteractivePressable } from "../modules/InteractivePressable";
import { NavMenu } from "../modules/navMenu"
import { scheduleTaskReminder } from "../modules/Reminders";

// Uploads inputed task to firestore database
async function UploadTask(newTask) {
    try{
        const docRef = doc(collection(firestoreDB, 'test'));
        setDoc(docRef, {
            ...newTask
        });
    } catch{
        console.error("Fail to create task");
    }
}
function monthStringify(month) {
	const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	return months[Math.round(month)];
}
function timeSelect(hour, minute) {
	const morn = (hour >= 12) ? "PM" : "AM";
	if (hour == 0 || hour == 12) {
		hour = 12;
	} else {
		hour = hour % 12;
	}
	minute = (minute < 10) ? "0"+minute : minute;
	return hour+":"+minute+morn;
}

function reminderStringify(days, hours, minutes) {
	return Math.round(days)+"d "+Math.round(hours)+"h "+Math.round(minutes)+"m before due";
}

function daysInMonth(year, month) {
	return new Date(year, month + 1, 0).getDate();
}
function numberItems(start, end, pad=false) {
	return Array.from({length: end - start + 1}, (_, i) => {
		const n = start + i;
		return {label: (pad && n < 10) ? "0"+n : String(n), value: n};
	});
}

const THIS_YEAR = new Date().getFullYear();
const MONTH_ITEMS = Array.from({length: 12}, (_, i) => ({label: monthStringify(i), value: i}));
const YEAR_ITEMS = numberItems(THIS_YEAR, THIS_YEAR + 30);
const HOUR_ITEMS = numberItems(1, 12);
const MINUTE_ITEMS = numberItems(0, 59, true);
const PERIOD_ITEMS = [{label: "AM", value: 0}, {label: "PM", value: 1}];
const REMINDER_DAY_ITEMS = numberItems(0, 30);
const REMINDER_HOUR_ITEMS = numberItems(0, 23);
const REMINDER_MINUTE_ITEMS = numberItems(0, 59);

// Screen where user is able to input task details and create the task
export default function CreateNewTask({navigation}){
	const d = new Date(Date.now());
    const [taskName, setTaskName] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [newTask, setNewTask] = useState(null);
	const [taskYear, setTaskYear] = useState(d.getFullYear());
	const [taskMonth, setTaskMonth] = useState(d.getMonth());
	const [taskDay, setTaskDay] = useState(d.getDate());
	const [taskHour, setTaskHour] = useState(d.getHours());
	const [taskMinute, setTaskMinute] = useState(d.getMinutes());
	const [reminderOn, setReminderOn] = useState(false);
	const [reminderDays, setReminderDays] = useState(0);
	const [reminderHours, setReminderHours] = useState(1);
	const [reminderMins, setReminderMins] = useState(0);
	const dayItems = numberItems(1, daysInMonth(taskYear, taskMonth));
	const changeMonth = (month) => {
		setTaskMonth(month);
		setTaskDay(Math.min(taskDay, daysInMonth(taskYear, month)));
	};
	const changeYear = (year) => {
		setTaskYear(year);
		setTaskDay(Math.min(taskDay, daysInMonth(year, taskMonth)));
	};
	const setHour12 = (hour) => setTaskHour((hour % 12) + (taskHour >= 12 ? 12 : 0));
	const setPeriod = (period) => setTaskHour((taskHour % 12) + (period === 1 ? 12 : 0));

    useEffect(() => {
        if(newTask == null) return;
        UploadTask(newTask);
        scheduleTaskReminder(newTask);
        navigation.goBack();
    }, [newTask])

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.h1}>Create New Task</Text>
            <ScrollView style={{flex: 1}} contentContainerStyle={{gap: 10}}>
            <TextInput
                style={[styles.textInput, {color: "#ffffff"}]}
                placeholderTextColor={styles.textInput.placeholder.colour}
                placeholder="Task Name"
                value={taskName}
                onChangeText={setTaskName}
            />
            <TextInput
                style={[styles.textInput, {color: "#ffffff"}]}
                placeholderTextColor={styles.textInput.placeholder.colour}
                placeholder="Description"
                value={taskDescription}
                onChangeText={setTaskDescription}
            />
	    <View style={styles.timeSelect}>
	    <Text style={styles.timeSelect.text}>{"Time: "+monthStringify(taskMonth)+" "+taskDay+", "+taskYear+" at "+timeSelect(taskHour, taskMinute)}</Text>
	    <View style={styles.wheelPicker.row}>
		<WheelPicker flex={2} items={MONTH_ITEMS} value={taskMonth} onValueChange={changeMonth}/>
		<WheelPicker items={dayItems} value={taskDay} onValueChange={setTaskDay}/>
		<WheelPicker flex={1.3} items={YEAR_ITEMS} value={taskYear} onValueChange={changeYear}/>
	    </View>
	    <View style={styles.wheelPicker.row}>
		<WheelPicker items={HOUR_ITEMS} value={taskHour % 12 || 12} onValueChange={setHour12}/>
		<WheelPicker items={MINUTE_ITEMS} value={taskMinute} onValueChange={setTaskMinute}/>
		<WheelPicker items={PERIOD_ITEMS} value={taskHour >= 12 ? 1 : 0} onValueChange={setPeriod}/>
	    </View>
	    </View>
	    <View style={styles.timeSelect}>
	    <View style={styles.reminderHeader}>
	    <Text style={styles.timeSelect.text}>Reminder</Text>
	    <Switch
		value={reminderOn}
		onValueChange={setReminderOn}
		trackColor={{false: "#240046", true: "#7B2CBF"}}
		thumbColor={"#E0AAFF"}
	    />
	    </View>
	    {reminderOn && (
	    <>
	    <Text style={styles.timeSelect.text}>{reminderStringify(reminderDays, reminderHours, reminderMins)}</Text>
	    <View style={styles.wheelPicker.row}>
		<WheelPicker label={"Days"} items={REMINDER_DAY_ITEMS} value={reminderDays} onValueChange={setReminderDays}/>
		<WheelPicker label={"Hours"} items={REMINDER_HOUR_ITEMS} value={reminderHours} onValueChange={setReminderHours}/>
		<WheelPicker label={"Minutes"} items={REMINDER_MINUTE_ITEMS} value={reminderMins} onValueChange={setReminderMins}/>
	    </View>
	    </>
	    )}
	    </View>
            <InteractivePressable
                style={styles.button}
                onPress={() => setNewTask(new Task(taskName, taskDescription, undefined, new Date(taskYear, taskMonth, taskDay, taskHour, taskMinute).getTime(), undefined, undefined, reminderOn ? Math.round(reminderDays) * 1440 + Math.round(reminderHours) * 60 + Math.round(reminderMins) : -1))}
                text={"Create New Task"}
            />
            </ScrollView>
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
}
