import { Text, View, Pressable, FlatList, TextInput, ScrollView, Switch, } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../styles";
import { useState, useEffect } from "react";
import { Task, TaskType } from "../modules/Task"
import { WheelPicker } from "../modules/WheelPicker";
import { InteractivePressable } from "../modules/InteractivePressable";
import { NavMenu } from "../modules/navMenu"
import { scheduleTaskReminder } from "../modules/Reminders";
import { TaskManager } from "../modules/TaskManager";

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
function nextWeekday(weekday, hour, minute) {
	const next = new Date();
	next.setHours(hour, minute, 0, 0);
	next.setDate(next.getDate() + (weekday - next.getDay() + 7) % 7);
	if (next.getTime() <= Date.now()) {
		next.setDate(next.getDate() + 7);
	}
	return next.getTime();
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
	const [endYear, setEndYear] = useState(d.getFullYear());
	const [endMonth, setEndMonth] = useState(d.getMonth());
	const [endDay, setEndDay] = useState(d.getDate());
	const [endHour, setEndHour] = useState((d.getHours() + 1) % 24);
	const [endMinute, setEndMinute] = useState(d.getMinutes());
	const [reminderOn, setReminderOn] = useState(false);
	const [reminderDays, setReminderDays] = useState(0);
	const [reminderHours, setReminderHours] = useState(1);
	const [reminderMins, setReminderMins] = useState(0);
	const [template, setTemplate] = useState(0);
	const [taskWeekday, setTaskWeekday] = useState(d.getDay());
	const [endWeekday, setEndWeekday] = useState(d.getDay());

	const isRecurring = template === 1 || template === 3;
	const hasRange = template === 2 || template === 3;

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
	const createTask = () => {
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
		const reminder = reminderOn ? Math.round(reminderDays) * 1440 + Math.round(reminderHours) * 60 + Math.round(reminderMins) : -1;
		setNewTask(new Task(taskName, taskDescription, type, start, end, undefined, reminder, isRecurring ? taskWeekday : -1));
	};
	const setHour12 = (hour) => setTaskHour((hour % 12) + (taskHour >= 12 ? 12 : 0));
	const setPeriod = (period) => setTaskHour((taskHour % 12) + (period === 1 ? 12 : 0));
	const setEndHour12 = (hour) => setEndHour((hour % 12) + (endHour >= 12 ? 12 : 0));
	const setEndPeriod = (period) => setEndHour((endHour % 12) + (period === 1 ? 12 : 0));

	const taskManager = new TaskManager();

    useEffect(() => {
        if(newTask == null) return;
        taskManager.uploadTask(newTask);
        scheduleTaskReminder(newTask);
        navigation.goBack();
    }, [newTask])

    const startSummary = !isRecurring
        ? monthStringify(taskMonth)+" "+taskDay+", "+taskYear+" at "+timeSelect(taskHour, taskMinute)
        : "Every "+WEEKDAYS[taskWeekday]+" at "+timeSelect(taskHour, taskMinute);
    const endSummary = !isRecurring
        ? monthStringify(endMonth)+" "+endDay+", "+endYear+" at "+timeSelect(endHour, endMinute)
        : "Every "+WEEKDAYS[endWeekday]+" at "+timeSelect(endHour, endMinute);

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.h1}>Create New Task</Text>
            <ScrollView style={{flex: 1}} contentContainerStyle={{gap: 10}}>
				<TextInput
					style={[styles.textInput, {color: "#ffffff"}]}
					placeholder="Task Name"
					placeholderTextColor={styles.textInput.placeholder.colour}
					value={taskName}
					onChangeText={setTaskName}
				/>
				<TextInput
					style={[styles.textInput, {color: "#ffffff"}]}
					placeholder="Description"
					placeholderTextColor={styles.textInput.placeholder.colour}
					value={taskDescription}
					onChangeText={setTaskDescription}
				/>
				<View style={styles.timeSelect}>
					<WheelPicker label={"Template"} rows={3} items={TEMPLATE_ITEMS} value={template} onValueChange={setTemplate}/>
				</View>
				<View style={styles.timeSelect}>
					{hasRange && <Text style={styles.timeSelect.text}>Start</Text>}
					<Text style={styles.timeSelect.text}>{hasRange ? startSummary : (!isRecurring ? "Start: "+startSummary : "Start: "+startSummary)}</Text>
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
						<ScrollView>
							<Text style={styles.timeSelect.text}>{reminderStringify(reminderDays, reminderHours, reminderMins)}</Text>
							<View style={styles.wheelPicker.row}>
								<WheelPicker label={"Days"} items={REMINDER_DAY_ITEMS} value={reminderDays} onValueChange={setReminderDays}/>
								<WheelPicker label={"Hours"} items={REMINDER_HOUR_ITEMS} value={reminderHours} onValueChange={setReminderHours}/>
								<WheelPicker label={"Minutes"} items={REMINDER_MINUTE_ITEMS} value={reminderMins} onValueChange={setReminderMins}/>
							</View>
						</ScrollView>
					)}
				</View>
				<InteractivePressable
					style={styles.button}
					onPress={createTask}
					text={"Create New Task"}
				/>
            </ScrollView>
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
}
