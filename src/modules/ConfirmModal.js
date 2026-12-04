import { Modal, Text, View, } from "react-native";
import { styles } from "../styles";
import { InteractivePressable } from "./InteractivePressable";

// popup that asks the user to confirm before deleting something
export function ConfirmModal({visible, message, onConfirm, onCancel}) {
    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
            <View style={styles.confirmModal.overlay}>
                <View style={styles.confirmModal.box}>
                    <Text style={styles.confirmModal.text}>{message}</Text>
                    <InteractivePressable style={styles.button} onPress={onConfirm} text={"Delete"}/>
                    <InteractivePressable style={styles.button} onPress={onCancel} text={"Cancel"}/>
                </View>
            </View>
        </Modal>
    );
}
