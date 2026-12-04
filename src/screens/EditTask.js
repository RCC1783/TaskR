import { Text, View, Pressable, FlatList, TextInput, ScrollView, Switch, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../styles";
import { useState, useEffect, useCallback } from "react";
import { collection, doc, getDocs, setDoc, Timestamp } from "firebase/firestore";
import { firestoreDB } from "../firebaseConfig";
import { Task, TaskType } from "../modules/Task"
import { WheelPicker } from "../modules/WheelPicker";
import { scheduleTaskReminder, cancelTaskReminder } from "../modules/Reminders";
import { InteractivePressable } from "../modules/InteractivePressable";
import { NavMenu } from "../modules/navMenu"
import { ConfirmModal } from "../modules/ConfirmModal";
import { firebaseAuth } from "../firebaseConfig";
import { TaskManager } from "../modules/TaskManager";
import { useFocusEffect } from "@react-navigation/native";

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
function nextWeekday(weekday, hour, minute) {
    const next = new Date();
    next.setHours(hour, minute, 0, 0);
    next.setDate(next.getDate() + (weekday - next.getDay() + 7) % 7);
    if (next.getTime() <= Date.now()) {
        next.setDate(next.getDate() + 7);
    }
    return next.getTime();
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
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_ITEMS = WEEKDAYS.map((name, i) => ({label: name, value: i}));
const TEMPLATE_ITEMS = [
    {label: "One Time Task", value: 0},
    {label: "Recurring Task", value: 1},
    {label: "Event", value: 2},
    {label: "Recurring event", value: 3},
];
const REMINDER_DAY_ITEMS = numberItems(0, 30);
const REMINDER_HOUR_ITEMS = numberItems(0, 23);
const REMINDER_MINUTE_ITEMS = numberItems(0, 59);

function getInitialTemplate(task){
    const hasEnd = typeof task.end === "number" && task.end > 0;
    const isEvent = task.type === TaskType.EVENT || hasEnd;
    const isRec = typeof task.recurringDay === "number" && task.recurringDay >= 0;
    if(isEvent && isRec) return 3;
    if(isEvent) return 2;
    if(isRec) return 1;
    return 0;
}

export default function EditTask({ route }){
    const { task, navigation } = route.params;

    const d = new Date(task.start);
    const hasInitialEnd = typeof task.end === "number" && task.end > 0;
    const endD = new Date(hasInitialEnd ? task.end : task.start + 3600000);

    const [taskName, setTaskName] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [newTask, setNewTask] = useState(null);
    const [taskYear, setTaskYear] = useState(d.getFullYear());
    const [taskMonth, setTaskMonth] = useState(d.getMonth());
    const [taskDay, setTaskDay] = useState(d.getDate());
    const [taskHour, setTaskHour] = useState(d.getHours());
    const [taskMinute, setTaskMinute] = useState(d.getMinutes());
    const [endYear, setEndYear] = useState(endD.getFullYear());
    const [endMonth, setEndMonth] = useState(endD.getMonth());
    const [endDay, setEndDay] = useState(endD.getDate());
    const [endHour, setEndHour] = useState(endD.getHours());
    const [endMinute, setEndMinute] = useState(endD.getMinutes());

    const [currentTask, setTask] = useState(null);

    const savedReminder = (typeof task.reminderMinutes === "number" && task.reminderMinutes >= 0) ? task.reminderMinutes : -1;
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [reminderOn, setReminderOn] = useState(savedReminder >= 0);
    const [reminderDays, setReminderDays] = useState(savedReminder >= 0 ? Math.floor(savedReminder / 1440) : 0);
    const [reminderHours, setReminderHours] = useState(savedReminder >= 0 ? Math.floor((savedReminder % 1440) / 60) : 1);
    const [reminderMins, setReminderMins] = useState(savedReminder >= 0 ? savedReminder % 60 : 0);
    const savedRecurring = (typeof task.recurringDay === "number" && task.recurringDay >= 0) ? task.recurringDay : -1;
    const [template, setTemplate] = useState(() => getInitialTemplate(task));
    const [taskWeekday, setTaskWeekday] = useState(savedRecurring >= 0 ? savedRecurring : d.getDay());
    const [endWeekday, setEndWeekday] = useState(savedRecurring >= 0 ? endD.getDay() : endD.getDay());

    const isRecurring = template === 1 || template === 3;
    const hasRange = template === 2 || template === 3;

    const yearItems = numberItems(Math.min(THIS_YEAR, d.getFullYear(), endD.getFullYear()), THIS_YEAR + 30);
    const dayItems = numberItems(1, daysInMonth(taskYear, taskMonth));
    const endDayItems = numberItems(1, daysInMonth(endYear, endMonth));
    const changeMonth = (month) => {
        setTaskMonth(month);
        setTaskDay(Math.min(taskDay, daysInMonth(taskYear, month)));
    };
    const changeYear = (year) => {
        setTaskYear(year);
        setTaskDay(Math.min(taskDay, daysInMonth(year, taskMonth)));
    };
    const changeEndMonth = (month) => {
        setEndMonth(month);
        setEndDay(Math.min(endDay, daysInMonth(endYear, month)));
    };
    const changeEndYear = (year) => {
        setEndYear(year);
        setEndDay(Math.min(endDay, daysInMonth(year, endMonth)));
    };
    const setHour12 = (hour) => setTaskHour((hour % 12) + (taskHour >= 12 ? 12 : 0));
    const setPeriod = (period) => setTaskHour((taskHour % 12) + (period === 1 ? 12 : 0));
    const setEndHour12 = (hour) => setEndHour((hour % 12) + (endHour >= 12 ? 12 : 0));
    const setEndPeriod = (period) => setEndHour((endHour % 12) + (period === 1 ? 12 : 0));

    const taskManager = new TaskManager();

    useEffect(() => {
        taskManager.getSingleTask(task.id).then(result => setTask(result));
        console.log(task);
    }, [])

    useEffect(() => {
        if(currentTask == null) return;
        setTaskName(task.name);
        setTaskDescription(task.description);

        let date = new Date(task.start);
        setTaskYear(date.getFullYear());
        setTaskMonth(date.getMonth());
        setTaskDay(date.getDate());
        setTaskHour(date.getHours());
        setTaskMinute(date.getMinutes());

        const hasEnd = typeof task.end === "number" && task.end > 0;
        const endDate = new Date(hasEnd ? task.end : task.start + 3600000);
        setEndYear(endDate.getFullYear());
        setEndMonth(endDate.getMonth());
        setEndDay(endDate.getDate());
        setEndHour(endDate.getHours());
        setEndMinute(endDate.getMinutes());
        setEndWeekday(endDate.getDay());
    }, [currentTask])

    useEffect(() => {
        if(newTask === null) return;
        taskManager.updateTask(task.id, newTask).then(() => {
            cancelTaskReminder(task);
            scheduleTaskReminder(newTask);
            navigation.goBack();
        });
    }, [newTask])

    const startSummary = !isRecurring
        ? monthStringify(taskMonth)+" "+taskDay+", "+taskYear+" at "+timeSelect(taskHour, taskMinute)
        : "Every "+WEEKDAYS[taskWeekday]+" at "+timeSelect(taskHour, taskMinute);
    const endSummary = !isRecurring
        ? monthStringify(endMonth)+" "+endDay+", "+endYear+" at "+timeSelect(endHour, endMinute)
        : "Every "+WEEKDAYS[endWeekday]+" at "+timeSelect(endHour, endMinute);

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.h1}>Edit Task</Text>
            <TextInput
                style={styles.textInput}
                placeholder="Task Name"
                placeholderTextColor={styles.textInput.placeholder.colour}
                value={taskName}
                onChangeText={setTaskName}
            />
            <TextInput
                style={styles.textInput}
                placeholder="Description"
                placeholderTextColor={styles.textInput.placeholder.colour}
                value={taskDescription}
                onChangeText={setTaskDescription}
            />
        <Text style={styles.timeSelect.text}>{!isRecurring ? "Start: "+monthStringify(taskMonth)+" "+taskDay+", "+taskYear+" at "+timeSelect(taskHour, taskMinute) : "Start: Every "+WEEKDAYS[taskWeekday]+" at "+timeSelect(taskHour, taskMinute)}</Text>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{gap: 10}}>
        <View style={styles.timeSelect}>
            <WheelPicker label={"Template"} rows={3} items={TEMPLATE_ITEMS} value={template} onValueChange={setTemplate}/>
        </View>
        <View style={styles.timeSelect}>
            {hasRange && <Text style={styles.timeSelect.text}>Start</Text>}
            {hasRange && <Text style={styles.timeSelect.text}>{startSummary}</Text>}
            {!isRecurring ? (
                <View style={styles.wheelPicker.row}>
                    <WheelPicker flex={2} items={MONTH_ITEMS} value={taskMonth} onValueChange={changeMonth}/>
                    <WheelPicker items={dayItems} value={taskDay} onValueChange={setTaskDay}/>
                    <WheelPicker flex={1.3} items={YEAR_ITEMS} value={taskYear} onValueChange={changeYear}/>
                </View>
            ) : (
                <View style={styles.wheelPicker.row}>
                    <WheelPicker items={WEEKDAY_ITEMS} value={taskWeekday} onValueChange={setTaskWeekday}/>
                </View>
            )}
            <View style={styles.wheelPicker.row}>
                <WheelPicker items={HOUR_ITEMS} value={taskHour % 12 || 12} onValueChange={setHour12}/>
                <WheelPicker items={MINUTE_ITEMS} value={taskMinute} onValueChange={setTaskMinute}/>
                <WheelPicker items={PERIOD_ITEMS} value={taskHour >= 12 ? 1 : 0} onValueChange={setPeriod}/>
            </View>
        </View>
        {hasRange && (
            <View style={styles.timeSelect}>
                <Text style={styles.timeSelect.text}>End</Text>
                <Text style={styles.timeSelect.text}>{endSummary}</Text>
                {!isRecurring ? (
                    <View style={styles.wheelPicker.row}>
                        <WheelPicker flex={2} items={MONTH_ITEMS} value={endMonth} onValueChange={changeEndMonth}/>
                        <WheelPicker items={endDayItems} value={endDay} onValueChange={setEndDay}/>
                        <WheelPicker flex={1.3} items={YEAR_ITEMS} value={endYear} onValueChange={changeEndYear}/>
                    </View>
                ) : (
                    <View style={styles.wheelPicker.row}>
                        <WheelPicker items={WEEKDAY_ITEMS} value={endWeekday} onValueChange={setEndWeekday}/>
                    </View>
                )}
                <View style={styles.wheelPicker.row}>
                    <WheelPicker items={HOUR_ITEMS} value={endHour % 12 || 12} onValueChange={setEndHour12}/>
                    <WheelPicker items={MINUTE_ITEMS} value={endMinute} onValueChange={setEndMinute}/>
                    <WheelPicker items={PERIOD_ITEMS} value={endHour >= 12 ? 1 : 0} onValueChange={setEndPeriod}/>
                </View>
            </View>
        )}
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
        </ScrollView>
            <InteractivePressable
                style={styles.button}
                onPress={() => {
                    const reminder = reminderOn ? Math.round(reminderDays) * 1440 + Math.round(reminderHours) * 60 + Math.round(reminderMins) : -1;
                    const start = isRecurring
                        ? nextWeekday(taskWeekday, taskHour, taskMinute)
                        : new Date(taskYear, taskMonth, taskDay, taskHour, taskMinute).getTime();

                    let end = -1;
                    if(hasRange){
                        if(isRecurring){
                            const rawEnd = nextWeekday(endWeekday, endHour, endMinute);
                            end = rawEnd <= start ? rawEnd + 7 * 86400000 : rawEnd;
                        }else{
                            end = new Date(endYear, endMonth, endDay, endHour, endMinute).getTime();
                        }
                    }

                    const type = hasRange ? TaskType.EVENT : TaskType.DUE_DATE;
                    setNewTask(new Task(taskName, taskDescription, type, start, end, task.taskStatus, reminder, isRecurring ? taskWeekday : -1));
                }}
                text={"Update Task"}
            />
            <InteractivePressable
                style={styles.button}
                onPress={() => setConfirmDelete(true)}
                text={"Delete Task"}
            />
            <ConfirmModal
                visible={confirmDelete}
                message={"Are you sure you want to delete " + task.name + "?"}
                onConfirm={() => {
                    setConfirmDelete(false);
                    taskManager.deleteSingleTask(task).then(() => navigation.goBack());
                }}
                onCancel={() => setConfirmDelete(false)}
            />
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
}
