import { ScrollView, View, } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InteractivePressable } from "./InteractivePressable"
import { styles } from "../styles";

// Reusable Navigation bar to switch between screens. Add to bottom of other screens to use
export const NavMenu = ({navigation}) => {
    const insets = useSafeAreaInsets();

    if(navigation == null) return;
    // Might replace w icons later
    return(
        <View style={{flexDirection: 'row', padding: 10, alignItems: 'center', justifyContent: 'center', gap: 15, width: '100%', position: 'fixed', left: 0, bottom: 0}}>
            <ScrollView contentContainerStyle={styles.navMenu} horizontal={true} nestedScrollEnabled={true}>
                <InteractivePressable 
                    style={styles.navMenu.button}
                    onPress={() => navigation.navigate('home')}
                    text={"Home"}
                />
                <InteractivePressable 
	    		style={styles.navMenu.button}
	    		onPress={() => navigation.navigate('taskr')}
                    	text={"TaskR"}
                />
                <InteractivePressable 
	    		onPress={() => navigation.navigate('agenda', {filter: null})}
                	style={styles.navMenu.button}
	    		    text={"Agenda"}
	    	    />
                <InteractivePressable 
                    onPress={() => navigation.navigate('voiceNotes')}
                    style={styles.navMenu.button}
                    text={"Record"}
                />
            </ScrollView>
            <InteractivePressable 
                style={[styles.button, {maxWidth: '15%', minWidth: 50}]}
                onPress={() => navigation.navigate("newTask")}
                text={"+"}
            />
        </View>
    );
}
