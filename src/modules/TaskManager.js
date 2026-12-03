import { collection, deleteDoc, getDocs, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { firebaseAuth, firestoreDB } from "../firebaseConfig";

// class which organzes all functions which send and retrieve task data to and from firebase.
export class TaskManager{
    async getTasks(){
        const currentUser = firebaseAuth.currentUser;
        const querySnapshot = await getDocs(collection(firestoreDB, currentUser.email));
    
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
        const currentUser = firebaseAuth.currentUser;
        const taskRef = doc(firestoreDB, currentUser.email, taskID);

        let task = await getDoc(taskRef);
        console.log(task.data());
        return task.data();
    }

    // Uploads inputed task to firestore database
    async uploadTask(newTask) {
        const currentUser = firebaseAuth.currentUser;
        try{
            const docRef = doc(collection(firestoreDB, currentUser.email));
            setDoc(docRef, {
                ...newTask
            });
        } catch{
            console.error("Fail to create task");
        }
    }
	// used to mark tasks as complete.
    async updateTaskStatus(taskID, newStatus) {
        const currentUser = firebaseAuth.currentUser;
        const taskRef = doc(firestoreDB, currentUser.email, taskID);
    
        await updateDoc(taskRef, {taskStatus: newStatus});
    
        return this.getTasks();
    }

    async updateTask(taskID, updatedTask){
        const currentUser = firebaseAuth.currentUser;
        const taskRef = doc(firestoreDB, currentUser.email, taskID)

        await updateDoc(taskRef, {...updatedTask})
    }

    async deleteTasks() {
        const currentUser = firebaseAuth.currentUser;
        const query = await getDocs(collection(firestoreDB, currentUser.email));
        query.forEach(async (docSnapshot) => {
            await deleteDoc(doc(firestoreDB, "test", docSnapshot.id));
        });
    }
}
