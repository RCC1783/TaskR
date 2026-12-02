import { Text, View, Pressable, ScrollView, Dimensions} from "react-native";
import { styles } from "../styles";
import { /*TaskType, TaskStatus,*/ insertTasksForDayAndHour } from "../modules/Task";
// TimeStamp component is a container which orders and spaces an entire row of TaskContainers at a specific time. eg. sunday to saturday at 1:00pm. 
// current is extra css used to bolden the current time.
function TimeStamp({time, children, nextDay, current, dynamicStyle}) {
	return (
		<View style={[styles.hr, dynamicStyle.calender.tsContainer, nextDay]}>
			<Text style={[dynamicStyle.calender.timeStamp, current]}>{time}</Text>
			{children}	
		</View>
	);
}
// TaskContainer component loads all task for a given day and hour (determined by day, and stamp) and shrinks them to fit into a single cell in the Calender grid. 
function TaskContainer({taskList, curDay, day, stamp, dynamicStyle}) {
	const curDayStyle = (curDay === day) ? dynamicStyle.calender.taskContainer.curDay : 0;
	const tasks = insertTasksForDayAndHour(day-curDay, stamp, dynamicStyle, taskList);
	const shrinkPadding = (tasks.length != 0) ? {paddingTop: 0, paddingBottom: 0} : 0;
	return (
		<View style={[dynamicStyle.calender.taskContainer, curDayStyle, shrinkPadding]}>
			{tasks}
		</View>
	);

}
// A row of the days Sunday to Saturday
// curDay is used to bolden the current day of the week
function CalenderHeader({curDay, days, dynamicStyle}) {
	return (
		<View style={dynamicStyle.calender.header}>
			{days.map((day, index) => {
				const styleCurDay = (curDay===day) ? dynamicStyle.calender.headerLabels.curDay : 0;
				return (<Text key={index} style={[dynamicStyle.calender.headerLabels, styleCurDay]}>{day}</Text>);
			})}
		</View>
	);
}

// the calender grid, contains rows of TimeStamp components which format CalenderTask components into a weekly schedule view.
export function Calender({taskList}) {
	// on mobile tasks are shrunk into coloured lines to keep the screen readable.
	const surveyWidth = Dimensions.get("window").width <= 767;
	const dynamicStyle = surveyWidth ? styles.mobileCalenderStyles : styles.calenderStyles;
	const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
	const curDay = new Date(Date.now()).getDay();
	const curHour = new Date(Date.now()).getHours();
	const curDate = new Date(Date.now()).getDate();
	const curMonth = new Date(Date.now()).getMonth();
	const curYear = new Date(Date.now()).getFullYear();

	const curUnixTimeStamp = new Date(curYear, curMonth, curDate, 0).getTime();
	const unixTimeHourDelta = Date.UTC(2000, 0, 1, 2, 0) - Date.UTC(2000, 0, 1, 1, 0);
	let timeStampUnixTimeDate = curUnixTimeStamp;
	const startHour = 0;
	let timestamps = [];
	let suffix = "AM";
	for (let i=0; i<24; i++) {
		let t = (startHour+i) % 12;
		const ot = (startHour+i) % 24;
		if (ot > 11 && ot != 0) {
			suffix = "PM";
		} else {
			suffix = "AM";
		}
		if (t===0) {
			t = 12;
		}
		timestamps.push((<TimeStamp 
			dynamicStyle={dynamicStyle}
			key={i}
			nextDay={(ot===23) ? dynamicStyle.calender.daySeperator : {}} 
			current={(ot===curHour) ? dynamicStyle.calender.currentTime : {}}
			time={t+":00 "+suffix}
			children={days.map((day, index) =>{return (<TaskContainer taskList={taskList} dynamicStyle={dynamicStyle} key={index} stamp={timeStampUnixTimeDate} day={index} curDay={curDay}/>)})}
			/>));
		timeStampUnixTimeDate += unixTimeHourDelta;
	}

	return (
		<ScrollView style={dynamicStyle.calender}>
			<CalenderHeader dynamicStyle={dynamicStyle} curDay={days[curDay]} days={days}/>
			{timestamps}
		</ScrollView>
	);
}
