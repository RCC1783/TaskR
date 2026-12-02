import { useState, useEffect } from 'react';
import { View, StyleSheet, Button, Alert, Text, Platform } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from '../styles';
import { useAudioRecorder, AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorderState, useAudioPlayer } from 'expo-audio';
import { InteractivePressable } from '../modules/InteractivePressable';
import { NavMenu } from '../modules/navMenu';
import { File, Directory, Paths} from 'expo-file-system'

export function VoiceNotes({navigation}) {
    if(Platform.OS == 'web') return (
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.h1}>Sorry!</Text>
            <Text style={styles.h2}>Saving voice recordings is not currently supported on web. </Text>
        </SafeAreaView>
    )
    const audioRecorder = useAudioRecorder({quality: RecordingPresets.HIGH_QUALITY, directory: 'document'});
    const recorderState = useAudioRecorderState(audioRecorder);
    const player = useAudioPlayer(null, {downloadFirst: true});
    player.volume = 1.0;

    const recordingsDirectory = Directory(Paths.document, "recordings");
    if(!recordingsDirectory.exists){
        recordingsDirectory.create();
    }

    const record = async () => {
        await audioRecorder.prepareToRecordAsync();
        audioRecorder.record();
    };

    const stopRecording = async () => {
        // The recording will be available on `audioRecorder.uri`.
        await audioRecorder.stop();
        
        player.replace(audioRecorder.uri);
    };

    const saveRecording = async (uri) => {
        const file = new File(uri, `recording-${Date.now().toString()}.m4a`);
        file.create();
        file.move(recordingsDirectory);
        console.log(file.uri);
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

    return(
        <SafeAreaView style={styles.viewportContainer}>
            <Text style={styles.h1}>Voice Notes</Text>
            <View style={styles.hr}/>
            <InteractivePressable
                text={recorderState.isRecording ? 'Stop recording' : 'Start recording'}
                onPress={recorderState.isRecording ? stopRecording : record}
                style={styles.button}
            />

            { audioRecorder.uri != null && recorderState.isRecording != true && (
                <InteractivePressable
                    text={"Save"}
                    onPress={() => {
                        saveRecording(audioRecorder.uri);
                    }}
                    style={styles.button}
                />
            )}

            {/* { audioRecorder.uri != null && recorderState.isRecording != true && (
                <InteractivePressable
                    text={"Play"}
                    onPress={() => {
                        player.play();
                    }}
                    style={styles.button}
                />
            )} */}


            <NavMenu navigation={navigation}/>
        </SafeAreaView>
    )
}
