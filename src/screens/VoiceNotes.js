import { useState, useEffect } from 'react';
import { View, StyleSheet, Button, Alert, Text, Platform, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from '../styles';
import { useAudioRecorder, AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorderState, useAudioPlayer } from 'expo-audio';
import { InteractivePressable } from '../modules/InteractivePressable';
import { NavMenu } from '../modules/navMenu';
import { File, Directory, Paths} from 'expo-file-system'

export function VoiceNotes({navigation}) {
    const [refresh, setRefresh] = useState(false);

    if(Platform.OS == 'web') return (
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.h1}>Sorry!</Text>
            <Text style={styles.h2}>Saving voice recordings is not currently supported on web. </Text>
            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
    const audioRecorder = useAudioRecorder({quality: RecordingPresets.HIGH_QUALITY, directory: 'document'});
    const recorderState = useAudioRecorderState(audioRecorder);
    const player = useAudioPlayer(null, {downloadFirst: true});
    player.volume = 1.0;

    const recordingsDirectory = new Directory(Paths.document, "recordings");

    const record = async () => {
        await audioRecorder.prepareToRecordAsync();
        audioRecorder.record();
    };

    const stopRecording = async () => {
        // The recording will be available on `audioRecorder.uri`.
        await audioRecorder.stop();
    };

    const saveRecording = async (uri) => {
        try {
            console.log(uri);
            const file = new File(uri);
            file.rename(`recording-${Date.now().toLocaleString()}`);
            file.move(recordingsDirectory);
            console.log(file.uri);
        } catch (error) {
            console.log("Unable to save recording: " + error);
        }
    };

    useEffect(() => {
        (async () => {
            const status = await AudioModule.requestRecordingPermissionsAsync();
            if (!status.granted) {
                Alert.alert('Permission to access microphone was denied');
            }

            setAudioModeAsync({
                playsInSilentMode: true,
                allowsRecording: true,
                // To record in the background, also set allowsBackgroundRecording: true
                // and enable the enableBackgroundRecording config plugin option.
            });
        })();
    }, []);

    useEffect(() => {
        if(!recordingsDirectory.exists){
            recordingsDirectory.create();
        }
    })

    useEffect(() => {
        console.log("wawa");
    }, [refresh]);

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.h1}>Voice Notes</Text>
            <View style={styles.hr}/>
            <InteractivePressable
                text={recorderState.isRecording ? 'Stop recording' : 'Start recording'}
                onPress={recorderState.isRecording ? stopRecording : record}
                style={styles.button}
            />

            { audioRecorder.uri !== null && recorderState.isRecording != true && (
                <InteractivePressable
                    text={"Save"}
                    onPress={() => {
                        saveRecording(audioRecorder.uri);
                        setRefresh(!refresh);
                    }}
                    style={styles.button}
                />
            )}

            <FlatList
                data={recordingsDirectory.exists ? recordingsDirectory.list() : null}
                keyExtractor={item => item.name}
                renderItem={({item}) => (
                    <View style={styles.taskBlock}>
                        <Text style={styles.taskBlock.description}>{item.name}</Text>
                        <Pressable onPress={() => {
                            player.replace(item.uri);
                            player.seekTo(0);
                            player.play();
                        }}>
                            <Text style={styles.taskBlock.editButton}>Play</Text>
                        </Pressable>
                        <Pressable onPress={() => {
                            item.delete();
                            setRefresh(!refresh);
                        }}>
                            <Text style={styles.taskBlock.editButton}>Delete</Text>
                        </Pressable>
                    </View>
                )}
            />

            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
}
