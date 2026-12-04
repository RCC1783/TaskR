import { Text, View, Pressable, } from "react-native";
import { styles } from "../styles";
import { Timestamp } from "firebase/firestore"
// some example tasks
export const TaskType = {
	EVENT: 0,
	DUE_DATE: 1,
	REMINDER: 2
};
export const TaskStatus = {
	INCOMPLETE: 0,
	IN_PROGRESS: 1,
	COMPLETE: 2
};
// Task is a data class which contains all relevant task information.
export class Task {
	name;
	description;
	type;
	start;
	end;
	taskStatus;
	reminderMinutes;
	recurringDay;
	constructor(name='',description='No description provided', type=TaskType.REMINDER, start=Date.now(), end=-1, taskStatus=TaskStatus.INCOMPLETE, reminderMinutes=-1, recurringDay=-1) {
		this.name=name;
		this.description=description;
		this.type = type;
		this.start = start;
		this.end = end;
		this.taskStatus = taskStatus;
		this.reminderMinutes = reminderMinutes;
		this.recurringDay = recurringDay;
	}
}	
// CalendarTask is the visual display of a given task in the Calendar component. displays task name and time, as well as the task's completion.
export function CalendarTask({task, dynamicStyle}) {
	const timeText = (task.type === TaskType.EVENT) ? new Date(task.start).toLocaleTimeString("en-US") + " - " + new Date(task.end).toLocaleTimeString("en-US")
		: new Date(task.start).toLocaleTimeString("en-US");
	const isCompleted = (task.taskStatus === TaskStatus.COMPLETE) ? dynamicStyle.calTask.completed : 0;
	return (
	<Pressable style={dynamicStyle.calTask}>
		<Text style={[dynamicStyle.calTask.taskHeader, isCompleted]}>{dynamicStyle.isMobile ? null : timeText}</Text>	
		<Text style={dynamicStyle.calTask.titleText}>{dynamicStyle.isMobile ? null : task.name}</Text>
	</Pressable>
	);
}
// function called by each instance of TaskContainer. search through all tasks and create a list of CalendarTask components for each task corresponding to the calling components given day, and hour values 
export function insertTasksForDayAndHour(dayDelta, stamp, dynamicStyle, taskList) {
	const tasksNow = [];
	const unixTimeDayDelta = Date.UTC(2000, 0, 2, 0, 0) - Date.UTC(2000, 0, 1, 0, 0);
	const unixTimeHourDelta = Date.UTC(2000, 0, 2, 2, 0) - Date.UTC(2000, 0, 2, 1, 0);
	const taskBlockTimeStamp = stamp + dayDelta * unixTimeDayDelta;
	for (let i=0; i<taskList.length; i+=1) {
		if ((taskList[i].start >= taskBlockTimeStamp && taskList[i].start < taskBlockTimeStamp + unixTimeHourDelta)) {
			tasksNow.push(
				<CalendarTask dynamicStyle={dynamicStyle} key={i} task={taskList[i]}/>	
			);
		}
	}
	return tasksNow;
}
