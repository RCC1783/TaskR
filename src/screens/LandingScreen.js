import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from '../styles';

export default function LandingScreen() {
  return (
    <View style={styles.viewportContainer}>
      <Text style={styles.logotype} fontFamily="comfortaa">
        TaskR
      </Text>
      <Text style={styles.h1} fontFamily="comfortaa" fontWeight="bold" marginTop={40}>
        What's the plan?
      </Text>

      <View style={{...styles.container, justifyContent: 'space-around', alignItems: 'center'}}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => {}}
          activeOpacity={0.5}
        >
          <Text style={styles.button.text}>Create New Task</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => {}}
          activeOpacity={0.5}
        >
          <Text style={styles.button.text}>My Agenda</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => {}}
          activeOpacity={0.5}
        >
          <Text style={styles.button.text}>Calendar View</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={() => {}}
          activeOpacity={0.5}
        >
          <Text style={styles.button.text}>Settings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
