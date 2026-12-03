import { collection, deleteDoc, getDocs, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { firebaseAuth, firestoreDB } from "../firebaseConfig";
import { cancelTaskReminder } from "./Reminders"

// class which organzes all functions which send and retrieve task data to and from firebase.
export class TaskManager{
    currentUser = firebaseAuth.currentUser;

    async getTasks(){
        const querySnapshot = await getDocs(collection(firestoreDB, this.currentUser.email));
    
        let allDocs = [];
        querySnapshot.forEach((doc) => {
            allDocs.push({
                ...doc.data(),
                id: doc.id
            });
        });
        
        return allDocs;
    }

    async getSingleTask(taskID){
        try {
            const taskRef = doc(firestoreDB, this.currentUser.email, taskID);

            let task = await getDoc(taskRef);
            console.log(task.data());

            return task.data();
        } catch (error) {
            console.warn("Failed to get single task. " + error);
            return null;
        }
    }

    // Uploads inputed task to firestore database
    async uploadTask(newTask) {
        try{
            const docRef = doc(collection(firestoreDB, this.currentUser.email));
            setDoc(docRef, {
                ...newTask
            });
        } catch{
            console.error("Fail to create task");
        }
    }

	// Update the task status property of a single task.
    async updateTaskStatus(taskID, newStatus) {
        try {
            const taskRef = doc(firestoreDB, this.currentUser.email, taskID);
            await updateDoc(taskRef, {taskStatus: newStatus});
        
        } catch (error) {
            console.warn("Failed to update task status. " + error);
        }
        return this.getTasks();
    }

    // Update all of the properties of a task
    async updateTask(taskID, updatedTask){
        try {
            const taskRef = doc(firestoreDB, this.currentUser.email, taskID);

            await updateDoc(taskRef, {...updatedTask});
        } catch (error) {
            console.warn("Failed to update task. " + error);
        }
    }

    // Debug function for deleting all user tasks
    async deleteTasks() {
        try {
            const query = await getDocs(collection(firestoreDB, this.currentUser.email));
            query.forEach(async (docSnapshot) => {
                await deleteDoc(doc(firestoreDB, currentUser.email, docSnapshot.id));
            });
        } catch (error) {
            console.warn("Failed to delete all tasks. Warning: Some tasks may have deleted while others did not. " + error);
        }
    }

    // Delete a task from firestore database using the tasks ID
    async deleteSingleTask(task){
        try {
            await deleteDoc(doc(firestoreDB, this.currentUser.email, task.id));
            cancelTaskReminder(task);
        } catch (error) {
            console.warn("Failed to delete task. " + error);
        }
    }
}
